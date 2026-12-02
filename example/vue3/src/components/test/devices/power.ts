import type {
  IDoneJsonPort,
  ILeftAsideConfigItemPublic,
  ILeftAsideConfigItemPublicProps,
  ISvgBinding
} from 'maotu';

const live = '#39f5d1';
const idle = '#7b91a4';
const amber = '#ffc53d';
const coral = '#ff655f';
const metal = 'url(#metal)';
const shell = 'url(#shell)';
const glass = '#091c28';
const edge = '#6990a5';

type Prop = ILeftAsideConfigItemPublicProps[string];
const flag = (title: string, val = true): Prop => ({ title, type: 'switch', val, random: true });
const number = (title: string, val: number, min: number, max: number, step = 1): Prop => ({
  title,
  type: 'number',
  val,
  min,
  max,
  step
});
const input = (title: string, val: string): Prop => ({ title, type: 'input', val, random: false });
const select = (title: string, val: string, options: { label: string; value: string }[]): Prop => ({
  title,
  type: 'select',
  val,
  options,
  random: true
});

const mapped = (
  prop: string,
  selector: string,
  attr: string,
  values: [string | boolean, string][]
): ISvgBinding => ({
  prop,
  selector,
  attr,
  map: values.map(([value, result]) => ({ operator: '=', value, result }))
});
const binary = (prop: string, selector: string, attr: string, on: string, off: string) =>
  mapped(prop, selector, attr, [
    [true, on],
    [false, off]
  ]);
const energizedColor = (prop: string, on = live) => binary(prop, 'svg', 'color', on, idle);
const reading = (prop: string, template = '{v}'): ISvgBinding => ({
  prop,
  selector: `#${prop}`,
  attr: '$text',
  template
});
const alarmFrame = (prop: string) => binary(prop, '.alarm', 'visibility', 'visible', 'hidden');

// 每张 SVG 独立作为图片渲染。主回路与机构继承根节点的状态色，铭牌保持高对比度。
const device = (
  id: string,
  title: string,
  [x, y, width, height]: [x: number, y: number, width: number, height: number],
  body: string,
  props: ILeftAsideConfigItemPublicProps,
  bindings: ISvgBinding[],
  ports?: IDoneJsonPort[]
): ILeftAsideConfigItemPublic => ({
  id: `power-${id}`,
  title,
  type: 'custom-svg',
  thumbnail: '',
  width,
  height,
  props,
  bindings,
  ports,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" color="${live}" font-family="Arial, 'Microsoft YaHei', sans-serif">
    <defs>
      <linearGradient id="metal"><stop stop-color="#476278"/><stop offset=".25" stop-color="#c4d6d9"/><stop offset=".48" stop-color="#819fae"/><stop offset=".76" stop-color="#466477"/><stop offset="1" stop-color="#293e50"/></linearGradient>
      <linearGradient id="shell" x2="0.85" y2="1"><stop stop-color="#456476"/><stop offset=".32" stop-color="#2a4457"/><stop offset=".8" stop-color="#172d3c"/><stop offset="1" stop-color="#385165"/></linearGradient>
    </defs>
    <style>
      .lit { filter: drop-shadow(0 0 1.4px currentColor); }
      .alarm, .blink { animation: pulse 1s ease-in-out infinite alternate; }
      @keyframes pulse { to { opacity: .35; } }
      .spin { transform-origin: 52px 44px; animation: rotate-poles 4s linear infinite; }
      @keyframes rotate-poles { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .alarm,.blink,.spin { animation: none; } }
    </style>
    ${body}
  </svg>`
});

const box = (x: number, y: number, w: number, h: number, fill: string, stroke = 'none', r = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const label = (x: number, y: number, text: string, size = 8, fill = '#b5cbd6', id = '') =>
  `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${fill}">${text}</text>`;
const readout = (id: string, x: number, y: number, size = 11) =>
  label(x, y, '', size, '#d8fff6', id);
const rail = (x: number, y1: number, y2: number) =>
  `<g><line x1="${x}" x2="${x}" y1="${y1}" y2="${y2}" stroke="#627f91" stroke-width="5"/><line x1="${x}" x2="${x}" y1="${y1}" y2="${y2}" stroke="currentColor" stroke-width="2"/></g>`;
// 单片伞裙的上斜面和下阴影随宽度缩放。各瓷柱按自身间距排列。
const skirt = (x: number, y: number, radius: number) =>
  `<path transform="translate(${x} ${y}) scale(${radius} 1)" d="M-1 0 -.46 -2 H.46 L1 0 .83 2 H-.83Z" fill="${metal}" stroke="#344c5c" stroke-width=".65" vector-effect="non-scaling-stroke"/>`;
const alarmOutline = (x: number, y: number, w: number, h: number) =>
  `<rect class="alarm" visibility="hidden" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="${coral}" stroke-width="3"/>`;

const port = (type: string, x: number, y: number): IDoneJsonPort => ({
  type,
  position: 'leftTop',
  offset: { x: { value: x, unit: '%' }, y: { value: y, unit: '%' } }
});

const mainTransformer = device(
  'main-transformer',
  '油浸式主变压器',
  [0, 0, 126, 146],
  `
  ${rail(63, 0, 43)}${rail(63, 116, 146)}
  ${[9, 15, 21, 27, 33, 122, 128, 134, 140].map((y) => skirt(63, y, 9)).join('')}
  <path d="M20 42 V32 H34 V43 M88 40 V28 H102 V41" fill="none" stroke="#7894a5" stroke-width="4"/>
  ${box(5, 20, 40, 13, metal, edge, 6)}${box(10, 20, 3, 13, '#465d70')}${box(37, 20, 3, 13, '#465d70')}
  <circle cx="100" cy="24" r="6" fill="${glass}" stroke="${edge}"/><path d="m100 25 3 -4" stroke="#f4c76b" stroke-width="1.5"/>
  ${box(4, 49, 118, 59, shell, edge, 4)}
  ${[7, 13, 19, 25, 98, 104, 110, 116].map((x) => box(x, 46, 4, 65, metal, '#394f60')).join('')}
  ${box(29, 38, 68, 81, shell, edge, 5)}${box(27, 40, 72, 4, metal)}
  <g class="lit" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="63" cy="59" r="10"/><circle cx="63" cy="70" r="10"/></g>
  ${readout('tap', 63, 89, 8)}${box(18, 93, 90, 24, glass, edge, 3)}
  <path d="M62 96v18" stroke="#405769"/>
  ${label(40, 101, '负载', 7)}${label(84, 101, '油温', 7)}
  ${readout('load', 40, 113)}${readout('oilTemp', 84, 113)}
  ${alarmOutline(27, 37, 72, 84)}`,
  {
    energized: flag('带电投运'),
    load: number('负载率 (%)', 68, 0, 130),
    oilTemp: number('顶层油温 (°C)', 54.2, 10, 110, 0.1),
    tap: number('分接档位', 9, 1, 17),
    alarm: flag('重瓦斯 / 过温报警', false)
  },
  [
    energizedColor('energized'),
    reading('load', '{v}%'),
    reading('oilTemp', '{v}°C'),
    reading('tap', '档位 {v}'),
    {
      prop: 'load',
      selector: '#load',
      attr: 'fill',
      map: [{ operator: '>', value: 90, result: '#ff9858' }]
    },
    alarmFrame('alarm')
  ]
);

const breaker = device(
  'breaker',
  '高压断路器',
  [8, 0, 48, 92],
  `
  ${rail(28, 0, 23)}${rail(28, 68, 92)}
  ${box(12, 16, 32, 60, shell, edge, 7)}
  ${[12, 18, 74, 80].map((y) => skirt(28, y, 15)).join('')}
  ${box(18, 23, 20, 45, glass, edge, 6)}
  <path d="M28 24V38" stroke="currentColor" stroke-width="5"/>
  <path d="M23 34v4h10v-4" fill="none" stroke="currentColor" stroke-width="2"/>
  <defs><clipPath id="chamber"><rect x="18" y="23" width="20" height="45" rx="6"/></clipPath></defs>
  <g clip-path="url(#chamber)"><path id="contact" class="lit" d="M28 38v25" stroke="currentColor" stroke-width="4"/></g>
  <path d="M28 57v11" stroke="currentColor" stroke-width="6"/>
  ${box(39, 37, 16, 17, glass, edge, 2)}${label(47, 49, '合', 11, 'currentColor', 'position')}
  ${alarmOutline(10, 15, 36, 62)}`,
  { closed: flag('合闸状态'), tripped: flag('保护跳闸告警', false) },
  [
    energizedColor('closed'),
    binary('closed', '#contact', 'transform', 'translate(0 0)', 'translate(0 16)'),
    binary('closed', '#position', '$text', '合', '分'),
    alarmFrame('tripped')
  ],
  [port('upper', (20 / 48) * 100, 0), port('lower', (20 / 48) * 100, 100)]
);

// 右边界取 x=47，覆盖分闸时刀片的完整行程。
const disconnector = device(
  'disconnector',
  '隔离开关（刀闸）',
  [10, 0, 37, 84],
  `
  ${rail(26, 0, 26)}${rail(26, 58, 84)}
  ${[8, 13, 18, 66, 71, 76].map((y) => skirt(26, y, 12)).join('')}
  <path d="M21 21v6h10v-6" fill="none" stroke="currentColor" stroke-width="3"/>
  <g id="blade"><path class="lit" d="M23 59 24 26h4l1 33Z" fill="currentColor" stroke="#445f71"/><path d="M25 30v24" stroke="#e4f1ed"/></g>
  <circle cx="26" cy="59" r="5" fill="${metal}" stroke="#354f62"/><circle cx="26" cy="59" r="2" fill="currentColor"/>`,
  { closed: flag('合闸状态') },
  [
    energizedColor('closed'),
    binary('closed', '#blade', 'transform', 'rotate(0 26 59)', 'rotate(32 26 59)')
  ],
  [port('upper', (16 / 37) * 100, 0), port('lower', (16 / 37) * 100, 100)]
);

const earthSwitch = device(
  'earth-switch',
  '接地刀闸',
  [11, 0, 38, 75],
  `
  ${rail(28, 0, 22)}${[7, 12].map((y) => skirt(28, y, 10)).join('')}
  <path d="M23 18v5h10v-5" stroke="currentColor" stroke-width="3" fill="none"/>
  <g id="blade"><path d="M28 51V22" class="lit" stroke="currentColor" stroke-width="5"/><path d="M27 47V25" stroke="#e1e8e8"/></g>
  <g stroke="currentColor" stroke-width="3"><path d="M28 52v11 M13 63h30 M18 68h20 M23 73h10"/></g>
  <circle cx="28" cy="51" r="4" fill="${metal}" stroke="currentColor"/>`,
  { closed: flag('接地合闸', false) },
  [
    energizedColor('closed', amber),
    binary('closed', '#blade', 'transform', 'rotate(0 28 51)', 'rotate(36 28 51)')
  ],
  [port('upper', (17 / 38) * 100, 0)]
);

const taps = [15, 32.5, 50, 67.5, 85];
const busbar = device(
  'busbar',
  '高压分段母线排',
  [0, 0, 420, 30],
  `
  ${[12, 408].map((x) => `${rail(x, 3, 27)}${[5, 9, 22, 26].map((y) => skirt(x, y, 8)).join('')}`).join('')}
  ${taps.map((p) => rail((p * 420) / 100, 0, 30)).join('')}
  ${box(0, 9, 420, 12, shell)}<path d="M0 11h420 M0 19h420" class="lit" stroke="currentColor" stroke-width="1.8"/>
  <path d="M0 15h420" stroke="#8f7564" stroke-width="3"/>
  ${box(142, 6, 136, 18, glass, edge, 4)}${readout('labelText', 185, 19, 10)}${readout('voltage', 251, 19, 10)}`,
  {
    energized: flag('带电状态'),
    labelText: input('母线名称', '10kV I段母线'),
    voltage: number('母线电压 (kV)', 10.35, 0, 230, 0.05)
  },
  [energizedColor('energized'), reading('labelText'), reading('voltage', '{v} kV')],
  [
    ...taps.map((x, i) => port(`t${i + 1}`, x, 0)),
    ...taps.map((x, i) => port(`b${i + 1}`, x, 100)),
    port('lc', 0, 50),
    port('rc', 100, 50)
  ]
);

const switchgear = device(
  'switchgear',
  '铠装移开式高压开关柜',
  [8, 0, 80, 140],
  `
  ${rail(48, 0, 12)}${rail(48, 127, 140)}
  <path d="M10 11 17 6h64l6 5v119l-6 4H10Z" fill="${shell}" stroke="${edge}"/>
  ${box(13, 13, 68, 116, shell, edge, 2)}${box(18, 17, 51, 31, glass, edge, 2)}
  ${label(43, 27, '继保测控', 7)}${readout('current', 43, 41, 12)}
  <path d="M16 52h62 M16 100h62 M72 19h6m-6 4h6m-6 4h6" stroke="#7992a0"/>
  ${box(19, 56, 44, 37, glass, edge, 3)}
  <path d="M24 73h34" stroke="#73899a" stroke-dasharray="2 2"/>
  <g id="truck"><path d="M25 62h14v8H25Z" fill="${metal}"/><path d="M36 62v-3h4" fill="none" stroke="#aed8e3"/><circle cx="28" cy="72" r="2" fill="#b4cddd"/><circle cx="36" cy="72" r="2" fill="#b4cddd"/></g>
  ${readout('truckLabel', 41, 87, 10)}
  <circle id="closeLamp" cx="72" cy="64" r="3.7"/><circle id="openLamp" cx="72" cy="80" r="3.7"/>
  ${label(72, 73, '合', 6)}${label(72, 90, '分', 6)}
  ${label(47, 112, '电缆核相', 8)}
  <g fill="currentColor">${[34, 47, 60].map((x) => `<circle cx="${x}" cy="120" r="2.5"/>`).join('')}</g>
  ${alarmOutline(11, 12, 71, 118)}`,
  {
    closed: flag('断路器合闸'),
    truckPos: select('手车位置', 'work', [
      { label: '工作位置', value: 'work' },
      { label: '试验位置', value: 'test' }
    ]),
    current: number('回路电流 (A)', 286, 0, 1250),
    alarm: flag('保护告警', false)
  },
  [
    energizedColor('closed'),
    binary('closed', '#closeLamp', 'fill', live, '#344955'),
    binary('closed', '#openLamp', 'fill', '#344955', amber),
    mapped('truckPos', '#truck', 'transform', [
      ['work', 'translate(13 0)'],
      ['test', 'translate(0 0)']
    ]),
    mapped('truckPos', '#truckLabel', '$text', [
      ['work', '工作位'],
      ['test', '试验位']
    ]),
    reading('current', '{v} A'),
    alarmFrame('alarm')
  ]
);

const generator = device(
  'generator',
  '同步 / 应急发电机',
  [10, 0, 84, 104],
  `
  ${rail(52, 0, 12)}${box(46, 4, 12, 5, metal)}
  <circle cx="52" cy="44" r="34" fill="${shell}" stroke="${edge}" stroke-width="2"/>
  <g fill="${metal}">${Array.from({ length: 16 }, (_, i) => `<path d="m49 10 1 -4h4l1 4Z" transform="rotate(${i * 22.5} 52 44)"/>`).join('')}</g>
  <circle cx="52" cy="44" r="27" fill="${glass}" stroke="#7397a9"/>
  <g id="rotor" fill="currentColor">${[0, 90, 180, 270].map((a) => `<path d="M41 27q11 -8 22 0l-3 4q-8 -5 -16 0Z" transform="rotate(${a} 52 44)"/>`).join('')}</g>
  <path class="lit" d="M33 44q9 -20 19 0t19 0" stroke="currentColor" fill="none" stroke-width="2.8"/>
  <path d="M31 70 23 80h58l-9 -10" fill="${shell}" stroke="${edge}"/>
  ${box(11, 78, 82, 25, glass, edge, 4)}${readout('power', 52, 90, 12)}${readout('voltage', 52, 100, 8)}`,
  {
    running: flag('发电运行'),
    power: number('输出功率 (kW)', 1600, 0, 5000),
    voltage: number('端电压 (kV)', 10.5, 0, 20, 0.1)
  },
  [
    energizedColor('running'),
    binary('running', '#rotor', '$class', 'spin', ''),
    reading('power', '{v} kW'),
    reading('voltage', '{v} kV')
  ]
);

const capacitorBank = device(
  'capacitor-bank',
  '并联无功补偿电容器组',
  [4, 0, 80, 95],
  `
  ${rail(44, 0, 10)}
  <path class="lit" d="M44 9c-18 0 -18 5 0 5s18 5 0 5 -18 5 0 5v5 M14 29h60" fill="none" stroke="currentColor" stroke-width="2.4"/>
  <path d="M9 35v39h70V35 M9 67h70" fill="none" stroke="${edge}" stroke-width="3"/>
  ${[20, 44, 68]
    .map(
      (x) => `<g transform="translate(${x} 0)">
    ${box(-8, 36, 16, 27, shell, edge, 3)}
    <path d="M0 29v16m-7 0H7m-14 5H7m-7 0v15" stroke="currentColor" stroke-width="2" fill="none"/>
  </g>`
    )
    .join('')}
  <path d="m22 71 22 -7 22 7Z" fill="none" stroke="#a5c0ca"/>
  ${box(5, 77, 78, 17, glass, edge, 3)}${readout('kvar', 44, 89, 11)}`,
  { engaged: flag('投入运行'), kvar: number('补偿容量 (kvar)', 1200, 0, 6000) },
  [energizedColor('engaged'), reading('kvar', '{v} kvar')]
);

const reactor = device(
  'reactor',
  '限流 / 平波电抗器',
  [9, 0, 50, 96],
  `
  ${rail(34, 0, 22)}${rail(34, 66, 96)}
  ${[11, 15, 74, 78].map((y) => skirt(34, y, 10)).join('')}
  ${box(16, 19, 36, 50, shell, edge, 7)}
  ${[23, 30, 37, 44, 51, 58, 65]
    .map(
      (y) => `<g transform="translate(0 ${y})">
    <path d="M11 2c0 -10 46 -12 46 -4s-46 14 -46 4Z" fill="#21394c" stroke="#55798c"/>
    <path class="lit" d="M11 2c1 7 45 1 46 -5" fill="none" stroke="currentColor" stroke-width="2.4"/>
  </g>`
    )
    .join('')}
  ${box(12, 78, 44, 13, glass, edge, 3)}${readout('temp', 34, 88, 9)}`,
  { energized: flag('带电状态'), temp: number('绕组温度 (°C)', 52, 20, 130) },
  [energizedColor('energized', '#41daff'), reading('temp', '{v}°C')]
);

const ctPt = device(
  'ct-pt',
  '电流 / 电压互感器',
  [5, 0, 53, 76],
  `
  ${rail(30, 0, 76)}${[8, 66].map((y) => skirt(30, y, 8)).join('')}
  <circle cx="30" cy="31" r="16" stroke="${metal}" stroke-width="9" fill="none"/>
  <circle cx="30" cy="31" r="11.5" stroke="currentColor" fill="none"/>
  <g stroke="#d9a579" stroke-width="2.5">${[15, 30, 45, 60, 75, 90, 105, 120, 135].map((a) => `<path d="M30 11v8" transform="rotate(${a} 30 31)"/>`).join('')}</g>
  ${box(45, 37, 12, 14, shell, edge, 2)}<circle class="lit" cx="51" cy="44" r="2.4" fill="currentColor"/>
  ${box(6, 53, 48, 12, glass, edge, 2)}${readout('ratio', 30, 62, 9)}`,
  { energized: flag('带电测量'), ratio: input('变比铭牌', '600/5A') },
  [energizedColor('energized'), reading('ratio')],
  [port('upper', (25 / 53) * 100, 0), port('lower', (25 / 53) * 100, 100)]
);

const arrester = device(
  'arrester',
  '氧化锌避雷器',
  [3, 0, 50, 89],
  `
  ${rail(28, 0, 55)}${box(23, 5, 10, 49, metal, edge, 3)}
  ${[12, 18, 24, 30, 36, 42, 48].map((y, i) => skirt(28, y, i % 2 === 0 ? 15 : 11)).join('')}
  ${box(18, 52, 20, 5, shell, edge)}${box(4, 57, 48, 20, glass, edge, 4)}
  <circle id="lamp" cx="10" cy="67" r="2.5" fill="currentColor"/>${readout('leakMa', 32, 70, 9)}
  <path d="M28 77v4m-10 0h20m-16 4h12m-9 3h6" fill="none" stroke="#a1bac7" stroke-width="1.7"/>`,
  { normal: flag('绝缘正常'), leakMa: number('全电流 (mA)', 0.42, 0, 5, 0.01) },
  [
    binary('normal', 'svg', 'color', live, coral),
    binary('normal', '#lamp', '$class', '', 'blink'),
    reading('leakMa', '{v} mA')
  ]
);

const smartMeter = device(
  'smart-meter',
  '多功能三相智能电表',
  [0, 0, 124, 100],
  `
  <path d="M10 2h104l8 8v79l-8 9H10l-8 -9V11Z" fill="${shell}" stroke="${edge}" stroke-width="2"/>
  ${box(10, 10, 104, 65, glass, '#7b9aab', 3)}
  <path d="M16 32h92 M16 53h92" stroke="#304754"/>
  ${label(25, 27, 'Ua', 11)}${readout('ua', 77, 27, 15)}
  ${label(25, 48, 'Ia', 11)}${readout('ia', 77, 48, 15)}
  ${label(25, 69, 'PF', 11)}${readout('pf', 77, 69, 15)}
  <circle class="lit" cx="19" cy="85" r="2.8" fill="currentColor"/>
  ${[51, 70, 89].map((x) => box(x, 81, 13, 7, metal, '#597283', 2)).join('')}`,
  {
    ua: number('相电压 (V)', 221.4, 0, 400, 0.1),
    ia: number('相电流 (A)', 184.5, 0, 1000, 0.1),
    pf: number('功率因数', 0.96, 0, 1, 0.01)
  },
  [reading('ua', '{v} V'), reading('ia', '{v} A'), reading('pf')]
);

const modes = [
  { value: 'inverter', label: '逆变正常', color: '#00e676' },
  { value: 'battery', label: '电池供电', color: '#ffc53d' },
  { value: 'bypass', label: '旁路运行', color: '#ff9800' },
  { value: 'fault', label: '故障', color: '#ff1744' }
];
const ups = device(
  'ups',
  'UPS 不间断电源系统',
  [6, 0, 88, 126],
  `
  ${rail(50, 0, 12)}${rail(50, 114, 126)}
  <path d="M8 10 15 5h71l7 6v103l-7 6H13l-5 -5Z" fill="${shell}" stroke="${edge}"/>
  ${box(13, 12, 73, 101, shell, edge, 2)}${box(18, 18, 63, 23, glass, edge, 2)}
  <g stroke="currentColor" fill="none" stroke-width="1.3">
    <path d="M23 24h12v11H23Z M25 28h8m-8 3h3m2 0h3 M44 24h12v11H44Z M46 30q2 -5 4 -1t4 -1"/>
    <path d="M66 25h11v8H66Zm4 -2h4 M69 29h5m-2.5 -2v4 M36 29h6l-2 -2m2 2 -2 2 M57 29h6l-2 -2m2 2 -2 2"/>
  </g>
  ${label(50, 54, '', 10, 'currentColor', 'mode')}
  ${box(21, 61, 56, 13, glass, edge, 2)}${box(78, 64, 3, 7, metal)}
  <rect id="charge" x="24" y="64" height="7" fill="currentColor"/>
  <path d="M34 64v7m10 -7v7m10 -7v7m10 -7v7" stroke="${glass}" stroke-width="2"/>
  ${readout('battery', 50, 86, 9)}${box(18, 92, 64, 17, glass, edge, 2)}${readout('load', 50, 104, 10)}`,
  {
    mode: select(
      '工作模式',
      'inverter',
      modes.map(({ value, label }) => ({ value, label }))
    ),
    battery: number('电池电量 (%)', 98, 0, 100),
    load: number('负载率 (%)', 45, 0, 100)
  },
  [
    mapped(
      'mode',
      'svg',
      'color',
      modes.map((m) => [m.value, m.color])
    ),
    mapped(
      'mode',
      '#mode',
      '$text',
      modes.map((m) => [m.value, m.label])
    ),
    mapped('mode', '#mode', '$class', [['fault', 'blink']]),
    reading('battery', '电量 {v}%'),
    reading('load', '负载 {v}%'),
    { prop: 'battery', selector: '#charge', attr: 'width', expr: 'clamp(v, 0, 100) * 0.5' }
  ]
);

const feederLoad = device(
  'feeder-load',
  '馈线负荷终端',
  [0, 0, 76, 84],
  `
  ${rail(38, 0, 23)}${rail(38, 52, 84)}${skirt(38, 11, 9)}
  <g stroke="currentColor" stroke-linejoin="round"><path d="M28 19h20v15h14L38 59 14 34h14Z" fill="${shell}"/>
  <path class="lit" d="M38 19h9v16h12L38 56Z" fill="currentColor" fill-opacity=".75"/>
  <path d="M17 35h21v20Z" fill="currentColor" fill-opacity=".3"/></g>
  ${box(3, 62, 70, 16, glass, edge, 3)}${readout('power', 38, 74, 11)}`,
  { energized: flag('受电正常'), power: number('负荷功率 (kW)', 1240, 0, 10000) },
  [energizedColor('energized'), reading('power', '{v} kW')]
);

export const powerDevices: ILeftAsideConfigItemPublic[] = [
  mainTransformer,
  breaker,
  disconnector,
  earthSwitch,
  busbar,
  switchgear,
  generator,
  capacitorBank,
  reactor,
  ctPt,
  arrester,
  smartMeter,
  ups,
  feederLoad
];
