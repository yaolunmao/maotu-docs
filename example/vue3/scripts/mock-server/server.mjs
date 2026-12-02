import { Buffer } from 'node:buffer';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { Aedes } from 'aedes';
import { WebSocketServer, WebSocket, createWebSocketStream } from 'ws';
import { sampleStation, scenarios } from './model.mjs';
import { parseOptions } from './options.mjs';

const host = '127.0.0.1';

export async function startMockServer(options = parseOptions()) {
  const started = Date.now();
  const listeners = [];
  const sockets = new Set();
  const websocketServers = [];
  const urls = {};
  let scenario = 'normal';
  let snapshot;
  let realtime;
  let broker;
  let timer;
  let closing;

  function acceptMqtt(stream, req) {
    // Aedes 在 readable 事件中用 read(null) 取一批字节。Node 26 此时只返回第一块，
    // 一个 CONNECT 分为多帧时，缓冲区内其余字节不会再次触发 readable。
    const read = stream.read.bind(stream);
    stream.read = (size) => read(size === null ? stream.readableLength || undefined : size);
    broker.handle(stream, req);
  }

  function sample() {
    const timestamp = Date.now();
    snapshot = { timestamp, scenario, points: sampleStation(timestamp - started, scenario) };
    const message = JSON.stringify(snapshot);
    for (const ws of realtime?.clients ?? []) {
      if (ws.readyState === WebSocket.OPEN) ws.send(message);
    }
    if (broker) {
      for (const [id, value] of Object.entries(snapshot.points)) {
        broker.publish(
          {
            topic: 'plant/' + id.replace('.', '/'),
            payload: Buffer.from(JSON.stringify(value)),
            qos: 0,
            retain: true
          },
          (err) => {
            if (err) console.error('发布点位失败', err.message);
          }
        );
      }
    }
    return snapshot;
  }
  function setScenario(name) {
    if (!Object.hasOwn(scenarios, name)) throw new RangeError('未知场景：' + name);
    scenario = name;
    return sample();
  }
  function api(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const path = req.url.split('?')[0];
    if (req.method === 'OPTIONS') {
      res.writeHead(204).end();
    } else if (req.method === 'GET' && path === '/api/points') {
      res.end(JSON.stringify(snapshot));
    } else if (req.method === 'POST' && path.startsWith('/api/scenario/')) {
      const name = path.slice('/api/scenario/'.length);
      if (Object.hasOwn(scenarios, name)) res.end(JSON.stringify(setScenario(name)));
      else res.writeHead(400).end(JSON.stringify({ error: '未知场景', scenarios }));
    } else res.writeHead(404).end(JSON.stringify({ error: '接口不存在' }));
  }
  async function listen(name, server, protocol, path = '') {
    listeners.push(server);
    server.on('connection', (socket) => {
      sockets.add(socket);
      socket.once('close', () => sockets.delete(socket));
    });
    server.listen(options[name + '-port'], host);
    await once(server, 'listening');
    urls[name] = protocol + '://' + host + ':' + server.address().port + path;
  }
  function close() {
    if (closing) return closing;
    clearInterval(timer);
    closing = (async () => {
      const stopped = listeners
        .filter((s) => s.listening)
        .map((s) => new Promise((done) => s.close(done)));
      for (const wss of websocketServers) {
        for (const client of wss.clients) client.terminate();
        stopped.push(new Promise((done) => wss.close(done)));
      }
      // 也释放未完成 HTTP 握手或 MQTT CONNECT 的套接字。
      for (const socket of sockets) socket.destroy();
      await Promise.all(stopped);
      if (broker) await new Promise((done) => broker.close(done));
    })();
    return closing;
  }

  try {
    const tls = options.cert && {
      cert: await readFile(options.cert),
      key: await readFile(options.key)
    };
    const makeHttp = (handler) =>
      tls ? https.createServer(tls, handler) : http.createServer(handler);
    const services = options.services;
    if (services.some((s) => s.startsWith('mqtt-'))) broker = await Aedes.createBroker();
    sample();
    for (const name of services) {
      if (urls[name]) continue;
      if (name === 'http') await listen(name, makeHttp(api), tls ? 'https' : 'http', '/api/points');
      else if (name === 'mqtt-tcp') await listen(name, net.createServer(acceptMqtt), 'mqtt');
      else {
        const server = makeHttp((_req, res) => res.writeHead(404).end());
        const path = name === 'ws' ? '/realtime' : '/mqtt';
        const wss = new WebSocketServer({ server, path });
        websocketServers.push(wss);
        if (name === 'ws') {
          realtime = wss;
          wss.on('connection', (ws) => {
            ws.on('error', () => ws.terminate());
            ws.send(JSON.stringify(snapshot));
          });
        } else wss.on('connection', (ws, req) => acceptMqtt(createWebSocketStream(ws), req));
        // ws 会转发底层监听错误，启动失败由 listen 统一回滚。
        wss.on('error', (err) => console.error('WebSocket 服务错误', err.message));
        await listen(name, server, tls ? 'wss' : 'ws', path);
      }
    }
    timer = setInterval(sample, options.interval);
    return { urls, setScenario, close };
  } catch (err) {
    await close();
    throw err;
  }
}
