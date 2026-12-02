import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../', import.meta.url));
const project = resolve(process.argv[2] || resolve(site, '../maotu'));
const read = (file) => readFile(resolve(project, file), 'utf8');
const sections = {
  editor: ['编辑器与画布', '编辑器界面', '编辑器快捷键', '画面主题', '画布适配与图元名称'],
  library: ['图元、图表与装饰', '声明式自定义 SVG', '编辑器组件分类', '图表与文字'],
  runtime: ['管道、设备操控与调试', '连线与管道', '设备操控与故障处置面板', '预览调试抽屉'],
  data: ['实时数据接入', '画面数据源', '本地实时测试后端'],
  integration: ['画面格式与脚本执行', '画面数据版本与迁移', '自定义代码与安全'],
  ai: ['编辑器 AI 助手', 'AI 助手'],
  industry: ['行业大屏与示例', '本地示例']
};
const manuals = {
  handbook: 'docs/guide/editor.md', 'scene-skill': 'docs/ai-scene-skill.md',
  'svg-skill': 'docs/ai-svg-skill.md', idc: 'docs/idc-scada.md', factory: 'docs/factory-scada.md',
  hvac: 'docs/hvac-scada.md', chem: 'docs/chem-scada.md'
};
const README = (await read('README.md')).replace(/\r\n/g, '\n');
const headings = new Map(Array.from(README.matchAll(/^## (.+)$/gm), (m) => [m[1], m.index]));
function section(name) {
  const start = headings.get(name);
  if (start === undefined) throw new Error('主项目缺少章节 ' + name);
  const end = [...headings.values()].find((index) => index > start);
  return README.slice(start, end).trim();
}
async function writePage(slug, markdown) {
  const folder = resolve(site, 'guide/current');
  await mkdir(folder, { recursive: true });
  let body = markdown.replace(/\r\n/g, '\n');
  for (const [page, source] of Object.entries(manuals)) body = body.replaceAll('](' + source, '](/guide/current/' + page);
  body = body.replace(/(\/guide\/current\/[\w-]+)\.md/g, '$1')
    .replaceAll('../../README.md#', '/guide/current/data#')
    .replace(/\[([^\]]+)\]\((src\/[^)]+)\)/g, (_, label, path) => label + '（' + String.fromCharCode(96) + path + String.fromCharCode(96) + '）');
  const intro = await readFile(resolve(site, 'scripts/introductions', slug + '.md'), 'utf8');
  const [title, ...lines] = body.trim().split('\n');
  if (!title.startsWith('# ')) throw new Error('专题缺少标题 ' + slug);
  const reference = lines.join('\n').trim();
  const extra = slug.endsWith('-skill')
    ? '::: details 展开供模型使用的完整规范\n\n' + reference + '\n\n:::'
    : reference;
  await writeFile(resolve(folder, slug + '.md'), [title, intro.trim(), extra].join('\n\n') + '\n');
}
for (const [slug, [title, ...names]] of Object.entries(sections)) {
  await writePage(slug, '# ' + title + '\n\n' + names.map(section).join('\n\n'));
}
for (const [slug, file] of Object.entries(manuals)) await writePage(slug, await read(file));
for (const file of ['adapter.ts', 'chat/knowledge.ts', 'chat/markdown.ts', 'chat/conversation.ts']) {
  const target = resolve(site, '.vitepress/assistant/core', file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(resolve(project, 'src/components/mt-edit/ai', file), target);
}
await mkdir(resolve(site, 'public/current'), { recursive: true });
const screenshots = ['edit', 'edit-load', 'fit-preview', 'realtime-test', 'power-scada',
  'idc-scada', 'factory-scada', 'hvac-scada', 'chem-scada'];
for (const name of screenshots) {
  await copyFile(resolve(project, 'public/imgs', name + '.png'), resolve(site, 'public/current', name + '.png'));
}
await copyFile(resolve(project, 'public/imgs/scada-demo.png'), resolve(site, 'public/current/pump-station.png'));
await copyFile(resolve(project, 'src/components/mt-edit/ai/pump-sketch.svg'), resolve(site, 'public/current/pump-sketch.svg'));
execFileSync(process.execPath, [resolve(site, 'scripts/render-pressure-demo.cjs'), project], { stdio: 'inherit' });
