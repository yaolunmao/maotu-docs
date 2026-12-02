import process from 'node:process';
import { scenarios } from './model.mjs';
import { parseOptions } from './options.mjs';
import { startMockServer } from './server.mjs';

const keys = Object.keys(scenarios);
const shortcuts = keys.map((name, i) => i + ' ' + scenarios[name]).join('  /  ');
const usage = `用法：pnpm mock [选项]
  --services ws,http,mqtt-ws,mqtt-tcp   仅启动列出的服务
  --ws-port 8090       --http-port 8091
  --mqtt-ws-port 8083  --mqtt-tcp-port 1883
  --interval 1000      采样间隔（毫秒）
  --cert <证书> --key <私钥>    HTTP 与 WebSocket 启用 TLS
  -h, --help           显示帮助`;

async function main() {
  const options = parseOptions(process.argv.slice(2));
  if (options.help) return console.log(usage);
  const server = await startMockServer(options);
  console.log('泵站实时测试后端 · 每 ' + options.interval + ' ms 采样');
  for (const [name, url] of Object.entries(server.urls)) console.log('  ' + name.padEnd(9) + url);
  console.log('演示页 /realtime-test   |   场景按键：' + shortcuts);
  if (server.urls.http) console.log('切换场景：POST /api/scenario/<场景名>  ' + keys.join(' | '));
  console.log('Ctrl+C 退出；pnpm mock --help 查看端口与服务选项。');

  const stdin = process.stdin;
  const wasRaw = stdin.isRaw;
  async function stop() {
    if (stdin.isTTY) {
      stdin.off('data', onKey);
      stdin.setRawMode(!!wasRaw);
      stdin.pause();
    }
    await server.close();
    console.log('连接已关闭。');
  }
  function onKey(data) {
    const key = data.toString();
    if (key === '\x03') void stop();
    else if (/^\d$/.test(key) && keys[Number(key)]) {
      const { scenario } = server.setScenario(keys[Number(key)]);
      console.log('当前场景：' + scenarios[scenario]);
    }
  }
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  if (stdin.isTTY) {
    stdin.setRawMode(true);
    stdin.on('data', onKey);
    stdin.resume();
  }
}

main().catch((err) => {
  console.error('启动失败：' + err.message);
  process.exitCode = 1;
});
