import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

const read = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('压力滑杆的每一档都有对应读数，弧长连续增加并在两个阈值变色', async () => {
  const { steps } = JSON.parse(await read('.vitepress/theme/pressure-gauge.json'));
  assert.equal(steps.length, 101);
  let previous = -1;
  for (const [tick, [dash, color, value]] of steps.entries()) {
    assert.equal(Number(value), tick / 100);
    const arc = Number.parseFloat(dash);
    assert.ok(arc > previous, '压力升高时弧长应增加');
    previous = arc;
    assert.equal(color, tick < 50 ? '#00e5ff' : tick < 60 ? '#ffab00' : '#ff1744');
  }
});

let vite;
let chat;
let prompt;
before(async () => {
  vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const { indexKnowledge } = await vite.ssrLoadModule('/.vitepress/assistant/core/chat/knowledge.ts');
  chat = await vite.ssrLoadModule('/.vitepress/assistant/core/chat/conversation.ts');
  const pages = await Promise.all(['library', 'data', 'industry'].map(async (slug) => ({
    title: slug, markdown: await read('guide/current/' + slug + '.md')
  })));
  prompt = chat.prepareQuestion(indexKnowledge(pages), '压力值怎样同时改变弧长、颜色和读数？', []);
});
after(async () => { await vite?.close(); });

test('从同步后的读者指南检索到实际的表盘说明', () => {
  assert.equal(prompt.sources[0].document, 'library');
  assert.match(prompt.sources[0].text, /0\.49 MPa/);
});

test('回答能引用命中的原文，越界引用触发出处提示', async () => {
  const respond = (reply) => chat.answerQuestion(async () => reply, prompt, new AbortController().signal, () => {});
  const reply = await respond('压力值改变弧长、颜色和读数。[1]');
  assert.deepEqual(reply.citations, [1]);
  const invalid = await respond('压力表有五个量程。[99]');
  assert.deepEqual(invalid.citations, []);
  assert.match(invalid.answer, /缺少可核对的文档出处/);
});
