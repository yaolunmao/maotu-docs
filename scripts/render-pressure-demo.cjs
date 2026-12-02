// 从主项目的设备定义和渲染器生成一份 SVG 模板及其 101 组绑定值。
// 在文档仓库运行 node scripts/render-pressure-demo.cjs ../maotu。
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const project = path.resolve(process.argv[2] || path.join(__dirname, '../../maotu'));
const fromProject = createRequire(path.join(project, 'package.json'));
const ts = fromProject('typescript');
const { JSDOM } = fromProject('jsdom');

// 依赖取自主项目，文档站正常构建只读取生成好的模板及绑定值。
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  });
  module._compile(outputText, filename);
};

const { window } = new JSDOM('');
for (const name of ['DOMParser', 'XMLSerializer', 'Node']) globalThis[name] = window[name];

const { waterDevices } = fromProject('./src/components/test/devices/water.ts');
const { renderSvgDefinition, validateSvgDefinition } = fromProject('./src/components/mt-edit/utils/svg-binding.ts');
const gauge = waterDevices.find(device => device.id === 'device-gauge');
if (!gauge) throw new Error('未找到水处理压力表 device-gauge');

const errors = validateSvgDefinition(gauge).filter(issue => issue.level === 'error');
if (errors.length) throw new Error(JSON.stringify(errors));
const example = path.join(__dirname, '../public/library/pressure-gauge.json');
fs.mkdirSync(path.dirname(example), { recursive: true });
fs.writeFileSync(example, JSON.stringify(gauge, null, 2) + '\n');

const initial = 32;
const steps = [];
let svg;
for (let tick = 0; tick <= 100; tick++) {
  const rendered = renderSvgDefinition(gauge.svg, gauge.bindings, { value: tick / 100 }, {
    width: 240, height: 240, fit: 'contain'
  });
  const root = new window.DOMParser().parseFromString(rendered, 'image/svg+xml').documentElement;
  const arc = root.querySelector('#arc');
  const number = root.querySelector('#value');
  if (!arc || !number) throw new Error('压力表的圆弧或读数节点已变更');
  steps.push([arc.getAttribute('stroke-dasharray'), arc.getAttribute('stroke'), number.textContent]);
  if (tick === initial) {
    arc.removeAttribute('id');
    arc.setAttribute('data-pressure-arc', '');
    number.removeAttribute('id');
    number.setAttribute('data-pressure-value', '');
    svg = new window.XMLSerializer().serializeToString(root)
      .replace(/\bid="([^"]+)"/g, 'id="mt-doc-pressure-$1"')
      .replace(/url\(#([^)]+)\)/g, 'url(#mt-doc-pressure-$1)');
  }
}
const dest = path.join(__dirname, '../.vitepress/theme/pressure-gauge.json');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify({ initial, svg, steps }) + '\n');

// 演示适配器首次会故意给出错误选择器。使用修正后的定义，以便文档显示实际可导入的图元。
async function renderPool() {
  const { demoDeviceReply } = fromProject('./src/components/mt-edit/ai/device-demo.ts');
  const pool = JSON.parse(await demoDeviceReply({ messages: [{ role: 'assistant', content: '' }] }));
  const dir = path.join(__dirname, '../public/current');
  fs.mkdirSync(dir, { recursive: true });
  for (const level of [60, 85]) {
    const image = renderSvgDefinition(pool.svg, pool.bindings, { level }, {
      width: 320, height: 200, fit: 'contain'
    });
    fs.writeFileSync(path.join(dir, 'ai-pool-' + level + '.svg'), image + '\n');
  }
}
renderPool().finally(() => window.close()).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
