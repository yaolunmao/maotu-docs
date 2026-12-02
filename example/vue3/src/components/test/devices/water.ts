import type { IDoneJsonPort, ILeftAsideConfigItemPublic, ISvgBinding } from 'maotu';

// 泵站组态示例用到的声明式svg图元（深色科技风）
// 约定：
// - viewBox紧贴图形；管道进出口尽量放在框的左右边中点，这样默认锚点(lc/rc)即可连线
// - 发光效果用svg filter实现，滤镜范围需留在viewBox内，否则会被裁切

const GLOW = (id: string, std = 2.5) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

const PIPE_GRADIENT = `<linearGradient id="pipe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b4459"/><stop offset="0.45" stop-color="#8fb4cf"/><stop offset="1" stop-color="#1c2f40"/>
    </linearGradient>`;

/* ------------------------------ 离心泵 ------------------------------ */
// 进出口管中心 y=40，位于高度80的一半
const pump_svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80">
  <defs>
    ${PIPE_GRADIENT}
    <radialGradient id="body" cx="0.38" cy="0.32" r="0.8">
      <stop offset="0" stop-color="#3f6b8f"/><stop offset="0.65" stop-color="#132739"/><stop offset="1" stop-color="#08131f"/>
    </radialGradient>
    <linearGradient id="motor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9cc3dd"/><stop offset="0.5" stop-color="#4a6c86"/><stop offset="1" stop-color="#1f3346"/>
    </linearGradient>
    ${GLOW('glow', 2.2)}
  </defs>
  <style>
    .spin { animation: mt-spin 1s linear infinite; transform-origin: 60px 40px; }
    @keyframes mt-spin { to { transform: rotate(360deg); } }
    .blink { animation: mt-blink 0.8s steps(1) infinite; }
    @keyframes mt-blink { 50% { opacity: 0.15; } }
    @media (prefers-reduced-motion: reduce) { .spin, .blink, .wave { animation: none; } }
  </style>
  <rect x="0" y="34" width="40" height="12" fill="url(#pipe)"/>
  <rect x="80" y="34" width="40" height="12" fill="url(#pipe)"/>
  <rect x="33" y="31" width="4" height="18" rx="1" fill="#5d7e98"/>
  <rect x="83" y="31" width="4" height="18" rx="1" fill="#5d7e98"/>
  <path d="M47 58 L73 58 L78 71 L42 71 Z" fill="#1b2e40"/>
  <rect x="24" y="71" width="72" height="9" rx="2" fill="#13263a" stroke="#2c4a66" stroke-width="1"/>
  <rect x="42" y="0" width="36" height="14" rx="3" fill="url(#motor)"/>
  <g stroke="#2a445b" stroke-width="1.2"><line x1="48" y1="3" x2="48" y2="11"/><line x1="54" y1="3" x2="54" y2="11"/><line x1="60" y1="3" x2="60" y2="11"/><line x1="66" y1="3" x2="66" y2="11"/><line x1="72" y1="3" x2="72" y2="11"/></g>
  <rect x="56" y="14" width="8" height="4" fill="#2a445b"/>
  <circle cx="60" cy="40" r="21" fill="url(#body)"/>
  <circle id="ring" cx="60" cy="40" r="22.5" fill="none" stroke="#00e676" stroke-width="2.5" filter="url(#glow)"/>
  <g id="impeller" fill="#7fe3ff" opacity="0.9">
    <path d="M60 40 Q 51 31 55 23 Q 65 27 60 40 Z"/>
    <path d="M60 40 Q 51 31 55 23 Q 65 27 60 40 Z" transform="rotate(90 60 40)"/>
    <path d="M60 40 Q 51 31 55 23 Q 65 27 60 40 Z" transform="rotate(180 60 40)"/>
    <path d="M60 40 Q 51 31 55 23 Q 65 27 60 40 Z" transform="rotate(270 60 40)"/>
  </g>
  <circle cx="60" cy="40" r="4" fill="#e0f7ff"/>
</svg>`;

/* ------------------------------ 清水池 ------------------------------ */
// 外壳 rect 10~110 x 10~210，描边3 => 外边缘 8.5~111.5；viewBox 取 8~112 x 8~212
// 内腔 x 14~106，y 14~206（高192）；液位 L% 时液面 y = 206 - L*1.92
const tank_svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 8 104 204">
  <defs>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0d2a45" stop-opacity="0.9"/><stop offset="0.5" stop-color="#0a1d31" stop-opacity="0.7"/><stop offset="1" stop-color="#0d2a45" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#22d3ff" stop-opacity="0.95"/><stop offset="1" stop-color="#0050b3" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="inner"><rect x="14" y="14" width="92" height="192" rx="10"/></clipPath>
    ${GLOW('glow', 2)}
  </defs>
  <style>
    .wave { animation: mt-wave 2.4s linear infinite; }
    @keyframes mt-wave { to { transform: translateX(-46px); } }
    .blink { animation: mt-blink 0.8s steps(1) infinite; }
    @keyframes mt-blink { 50% { opacity: 0.15; } }
    @media (prefers-reduced-motion: reduce) { .spin, .blink, .wave { animation: none; } }
  </style>
  <rect x="10" y="10" width="100" height="200" rx="14" fill="url(#glass)" stroke="#2fa8d8" stroke-width="3"/>
  <g clip-path="url(#inner)">
    <rect id="liquid" x="14" y="110" width="92" height="96" fill="url(#water)"/>
    <g id="wave-pos" transform="translate(0 110)">
      <path class="wave" fill="#5fe3ff" fill-opacity="0.75" d="M14 0 q11.5 -6 23 0 t23 0 t23 0 t23 0 t23 0 t23 0 t23 0 t23 0 V9 H14 Z"/>
    </g>
  </g>
  <rect x="24" y="18" width="12" height="184" rx="6" fill="url(#shine)"/>
  <g stroke="#7fd8ff" stroke-opacity="0.6" stroke-width="1.5">
    <line x1="94" y1="52" x2="104" y2="52"/><line x1="98" y1="81" x2="104" y2="81"/>
    <line x1="94" y1="110" x2="104" y2="110"/><line x1="98" y1="139" x2="104" y2="139"/>
    <line x1="94" y1="168" x2="104" y2="168"/>
  </g>
  <text id="label" x="60" y="118" text-anchor="middle" font-size="22" font-family="Arial" font-weight="bold" fill="#e6fbff" filter="url(#glow)">50%</text>
  <circle id="alarm" cx="24" cy="26" r="5" fill="#00e676" filter="url(#glow)"/>
</svg>`;

/* ------------------------------ 阀门 ------------------------------ */
// 两侧管口中心为 y=60，阀体下沿 y=78，下方预留两单位发光空间。
const valve_svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 120 60">
  <defs>
    ${PIPE_GRADIENT}
    <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.45"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.35"/>
    </linearGradient>
    ${GLOW('glow', 1.8)}
  </defs>
  <rect x="0" y="54" width="22" height="12" fill="url(#pipe)"/>
  <rect x="98" y="54" width="22" height="12" fill="url(#pipe)"/>
  <g id="body" fill="#00e676" filter="url(#glow)">
    <polygon points="22,42 60,60 22,78"/>
    <polygon points="98,42 60,60 98,78"/>
  </g>
  <g fill="url(#hl)">
    <polygon points="22,42 60,60 22,78"/>
    <polygon points="98,42 60,60 98,78"/>
  </g>
  <line x1="60" y1="60" x2="60" y2="27" stroke="#9cc3dd" stroke-width="3"/>
  <rect id="handle" x="44" y="21" width="32" height="7" rx="3" fill="#9cc3dd"/>
</svg>`;

/* ------------------------------ 圆环压力表 ------------------------------ */
// 量程0~1.0MPa，圆弧270°，周长 2πr = 226.19，270°弧长 169.65
const gauge_svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <radialGradient id="dial" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#0f2c48"/><stop offset="1" stop-color="#061424"/>
    </radialGradient>
    ${GLOW('glow', 2)}
  </defs>
  <circle cx="50" cy="50" r="48" fill="url(#dial)" stroke="#1f5d86" stroke-width="2"/>
  <circle cx="50" cy="50" r="36" fill="none" stroke="#17324b" stroke-width="7" stroke-linecap="round" stroke-dasharray="169.65 1000" transform="rotate(135 50 50)"/>
  <circle id="arc" cx="50" cy="50" r="36" fill="none" stroke="#00e5ff" stroke-width="7" stroke-linecap="round" stroke-dasharray="80 1000" transform="rotate(135 50 50)" filter="url(#glow)"/>
  <text id="value" x="50" y="54" text-anchor="middle" font-size="17" font-family="Arial" font-weight="bold" fill="#e6fbff" filter="url(#glow)">0.00</text>
  <text x="50" y="68" text-anchor="middle" font-size="8" font-family="Arial" fill="#6fa8c8">MPa</text>
  <text x="27" y="86" text-anchor="middle" font-size="7" font-family="Arial" fill="#4f7d99">0</text>
  <text x="73" y="86" text-anchor="middle" font-size="7" font-family="Arial" fill="#4f7d99">1.0</text>
</svg>`;

/* ------------------------------ 电磁流量计 ------------------------------ */
// 管道中心 y=35，位于高度70的一半
const flowmeter_svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 70">
  <defs>
    ${PIPE_GRADIENT}
    <linearGradient id="tube" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5b7f9b"/><stop offset="0.45" stop-color="#c3dced"/><stop offset="1" stop-color="#2c4458"/>
    </linearGradient>
    ${GLOW('glow', 1.5)}
  </defs>
  <rect x="0" y="29" width="140" height="12" fill="url(#pipe)"/>
  <rect x="24" y="19" width="8" height="32" rx="1" fill="#5d7e98"/>
  <rect x="108" y="19" width="8" height="32" rx="1" fill="#5d7e98"/>
  <rect x="32" y="22" width="76" height="26" rx="2" fill="url(#tube)"/>
  <rect x="66" y="15" width="8" height="7" fill="#3c5a73"/>
  <rect x="36" y="0" width="68" height="17" rx="3" fill="#0b1b2b" stroke="#2fa8d8" stroke-width="1.2"/>
  <text id="value" x="70" y="12" text-anchor="middle" font-size="10" font-family="Consolas, monospace" font-weight="bold" fill="#3dffb0" filter="url(#glow)">0 m³/h</text>
  <rect x="62" y="48" width="16" height="14" fill="#2c4458"/>
  <rect x="50" y="62" width="40" height="8" rx="2" fill="#13263a" stroke="#2c4a66" stroke-width="1"/>
</svg>`;

/* ------------------------------ 管道节点 ------------------------------ */
/* ------------------------------ 管道分水四通阀块 ------------------------------ */
// 四边正中均设平齐法兰端面，三通/四通汇流时与管道端头严丝合缝无黑缝
const junction_svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <defs>
    ${PIPE_GRADIENT}
    <linearGradient id="hub" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6f97b5"/><stop offset="0.5" stop-color="#2c4962"/><stop offset="1" stop-color="#142738"/>
    </linearGradient>
  </defs>
  <rect x="0" y="6" width="24" height="12" rx="1.5" fill="url(#pipe)"/>
  <rect x="6" y="0" width="12" height="24" rx="1.5" fill="url(#hub)"/>
  <rect x="3" y="3" width="18" height="18" rx="3" fill="url(#hub)" stroke="#8ab5d4" stroke-width="1.2"/>
  <circle cx="12" cy="12" r="4.2" fill="#0d263b" stroke="#3be2ff" stroke-width="1.4"/>
  <circle id="dot" cx="12" cy="12" r="1.8" fill="#7ff0ff"/>
</svg>`;

/* ------------------------------ 风机 ------------------------------ */
const fan_svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <radialGradient id="housing"><stop stop-color="#254760"/><stop offset=".8" stop-color="#091c2c"/><stop offset="1" stop-color="#416681"/></radialGradient>
    ${GLOW('glow', 1.6)}
  </defs>
  <style>
    .spin { animation: mt-fan 1s linear infinite; transform-origin: 50px 50px; }
    @keyframes mt-fan { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
  </style>
  <circle cx="50" cy="50" r="49" fill="url(#housing)" stroke="#6891ae" stroke-width="2"/>
  <circle id="ring" cx="50" cy="50" r="43" fill="none" stroke="#00e5ff" stroke-width="2" filter="url(#glow)"/>
  <circle cx="50" cy="50" r="38" fill="none" stroke="#45708c" stroke-dasharray="2 6"/>
  <g id="blades" fill="#82e7ff" stroke="#42759a" stroke-width="1.2">
    ${[0, 72, 144, 216, 288].map((angle) => `<path d="M47 47 Q31 30 38 19 Q46 10 58 16 Q65 21 56 29 Q50 35 53 46 Z" transform="rotate(${angle} 50 50)"/>`).join('')}
  </g>
  <circle cx="50" cy="50" r="8" fill="#183b55" stroke="#80daf7" stroke-width="2"/>
  <circle cx="50" cy="50" r="3" fill="#d7f9ff"/>
</svg>`;

const pump: ILeftAsideConfigItemPublic = {
  id: 'device-pump',
  title: '离心泵',
  type: 'custom-svg',
  thumbnail: '',
  width: 105,
  height: 70,
  svg: pump_svg,
  props: {
    status: {
      title: '状态',
      type: 'select',
      random: true,
      val: 'stop',
      options: [
        { label: '运行', value: 'run' },
        { label: '停止', value: 'stop' },
        { label: '故障', value: 'fault' }
      ]
    },
    // 频率改变叶轮自转周期，逐帧替换图片会反复重启 SVG 自带的旋转动画。
    freq: {
      title: '频率(Hz)',
      type: 'number',
      val: 45,
      min: 0,
      max: 50,
      step: 0.1,
      transition: false
    }
  },
  bindings: [
    {
      selector: '#ring',
      attr: 'stroke',
      prop: 'status',
      map: [
        { operator: '=', value: 'run', result: '#00e676' },
        { operator: '=', value: 'stop', result: '#4f6b82' },
        { operator: '=', value: 'fault', result: '#ff1744' }
      ]
    },
    {
      selector: '#ring',
      attr: '$class',
      prop: 'status',
      map: [{ operator: '=', value: 'fault', result: 'blink' }]
    },
    {
      selector: '#impeller',
      attr: 'fill',
      prop: 'status',
      map: [
        { operator: '=', value: 'run', result: '#7fe3ff' },
        { operator: '=', value: 'stop', result: '#5b7489' },
        { operator: '=', value: 'fault', result: '#ff8a80' }
      ]
    },
    {
      selector: '#impeller',
      attr: '$class',
      prop: 'status',
      map: [{ operator: '=', value: 'run', result: 'spin' }]
    },
    {
      selector: '#impeller',
      attr: 'style.animation-duration',
      prop: 'freq',
      expr: '30 / clamp(v, 5, 50)',
      template: '{v}s'
    }
  ]
};

// 新设备共用机壳、法兰及指示灯，设备自身的视窗、运动部件和水路在各自定义中绘制。
const equipmentSvg = (width: number, height: number, drawing: string, defs = '', motion = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="Arial, sans-serif">
    <defs>${PIPE_GRADIENT}${GLOW('glow', 1.4)}
      <linearGradient id="shell" x2="1" y2=".18">
        <stop stop-color="#182e43"/><stop offset=".18" stop-color="#426581"/><stop offset=".39" stop-color="#7493a9"/>
        <stop offset=".58" stop-color="#34516b"/><stop offset="1" stop-color="#11273a"/>
      </linearGradient>${defs}
    </defs>
    <style>
      .alarm { animation: warning .85s steps(2, end) infinite; }
      @keyframes warning { 50% { opacity: .35; } }
      ${motion}
      @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
    </style>${drawing}
  </svg>`;

// 以管口中心为局部原点，镜像后同一法兰可用于右端。接口与边框齐平。
const flange = (x: number, y: number, right = false) =>
  `<g transform="translate(${x} ${y}) scale(${right ? -1 : 1} 1)">
    <rect x="0" y="-5" width="25" height="10" fill="url(#pipe)"/>
    <rect x="5" y="-9" width="5" height="18" rx="1" fill="url(#shell)" stroke="#83a7bd" stroke-width=".8"/>
    <path d="M6 -6h3 M6 6h3" stroke="#b7ccda"/>
  </g>`;

const port = (type: string, x: number, y: number): IDoneJsonPort => ({
  type,
  position: 'leftTop',
  offset: { x: { value: x, unit: '%' }, y: { value: y, unit: '%' } }
});

const lamp = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="4.5" fill="#081925" stroke="#638399"/>
   <circle id="lamp" cx="${x}" cy="${y}" r="2.5" fill="#00e676" filter="url(#glow)"/>`;

const when = (
  selector: string,
  attr: string,
  prop: string,
  value: string | boolean | number,
  result: string
): ISvgBinding => ({ selector, attr, prop, map: [{ operator: '=', value, result }] });

const alarmBindings = (prop: string) => [
  when('#lamp', 'fill', prop, true, '#ff1744'),
  when('#lamp', '$class', prop, true, 'alarm')
];

// 液面和波纹共用一个位移，在固定内腔中裁切。空罐时连同波峰一并隐藏。
const levelBindings = (bottom: number, depth: number): ISvgBinding[] => [
  {
    selector: '#liquid',
    attr: 'transform',
    prop: 'level',
    expr: `${bottom} - clamp(v, 0, 100) * ${depth} / 100`,
    template: 'translate(0 {v})'
  },
  when('#liquid', 'display', 'level', 0, 'none')
];

const dosingTank: ILeftAsideConfigItemPublic = {
  id: 'device-dosing-tank',
  title: '加药搅拌罐',
  type: 'custom-svg',
  thumbnail: '',
  width: 110,
  height: 150,
  ports: [port('in', 0, 80), port('out', 100, 80)],
  svg: equipmentSvg(
    110,
    150,
    `
    ${flange(0, 120)}${flange(110, 120, true)}
    <path d="M21 134h10l-2 15H18z M80 134h9l3 15H82z" fill="url(#shell)"/>
    <rect x="13" y="32" width="84" height="108" rx="17" fill="url(#shell)" stroke="#789ab2"/>
    <rect x="17" y="43" width="76" height="88" rx="10" fill="#0b2335" stroke="#699bb0"/>
    <g clip-path="url(#window)">
      <g id="liquid" fill="#00d4aa">
        <path d="M16 0q10 -4 20 0t20 0t20 0t20 0v94H16z" opacity=".56"/>
        <path d="M16 0q10 -4 20 0t20 0t20 0t20 0v2q-10 4 -20 0t-20 0t-20 0t-20 0z"/>
      </g>
      <path d="M24 45v85" stroke="#c6efff" opacity=".19" stroke-width="4"/>
      <path d="M55 42v79" stroke="#c6e4eb" stroke-width="3"/>
      <g id="blades" fill="#a4e5ed" stroke="#264d64">
        <path d="M31 74l24 5 20-8 3 5-23 9-24-6z M31 108l24 5 20-8 3 5-23 9-24-6z"/>
      </g>
      <path d="M81 56h10m-6 9h6m-10 9h10m-6 9h6m-10 9h10m-6 9h6m-10 9h10" stroke="#d0f6ff"/>
    </g>
    <path d="M15 41q2-13 33-15h14q30 2 33 15z" fill="url(#pipe)" stroke="#7294ac"/>
    <path d="M21 30v-9h12v7 M19 21h16v-4H19z" fill="url(#shell)" stroke="#829fb3"/>
    <rect x="41" y="1" width="28" height="23" rx="5" fill="url(#shell)" stroke="#83a5ba"/>
    <path d="M47 5v14m5-14v14m5-14v14m5-14v14" stroke="#243e54" stroke-width="2"/>
    <rect x="46" y="24" width="18" height="6" fill="url(#pipe)"/>${lamp(83, 35)}
  `,
    '<clipPath id="window"><rect x="17" y="43" width="76" height="88" rx="10"/></clipPath>',
    '.mix { transform-origin: 55px 0; animation: mix .9s ease-in-out infinite alternate; } @keyframes mix { to { transform: scaleX(-1); } }'
  ),
  props: {
    level: { title: '液位(%)', type: 'number', val: 72, min: 0, max: 100 },
    mixing: { title: '搅拌运行', type: 'switch', val: true, random: true },
    liquidColor: { title: '药液颜色', type: 'color', val: '#00d4aa', random: false },
    alarm: { title: '低液位报警', type: 'switch', val: false, random: true }
  },
  bindings: [
    ...levelBindings(131, 88),
    { selector: '#liquid', attr: 'fill', prop: 'liquidColor' },
    when('#blades', '$class', 'mixing', true, 'mix'),
    ...alarmBindings('alarm')
  ]
};

const meteringPump: ILeftAsideConfigItemPublic = {
  id: 'device-metering-pump',
  title: '隔膜计量泵',
  type: 'custom-svg',
  thumbnail: '',
  width: 100,
  height: 84,
  svg: equipmentSvg(
    100,
    84,
    `
    ${flange(0, 42)}${flange(100, 42, true)}
    <path d="M13 35l4-4h5l4 4v14l-4 4h-5l-4-4z M74 35l4-4h5l4 4v14l-4 4h-5l-4-4z" fill="url(#shell)" stroke="#8aaabd"/>
    <path d="M24 43h52v19l-10 9H33l-9-9z" fill="url(#shell)" stroke="#7197b2"/>
    <rect x="33" y="1" width="28" height="31" rx="5" fill="url(#shell)" stroke="#8aa7bc"/>
    <path d="M38 6v18m5-18v18m5-18v18m5-18v18m5-18v18" stroke="#28465e" stroke-width="2"/>
    <rect x="30" y="26" width="34" height="6" rx="2" fill="url(#pipe)"/>
    <circle cx="47" cy="46" r="19" fill="#184769" stroke="#7babc6" stroke-width="2"/>
    <circle id="ring" cx="47" cy="46" r="13" fill="#142f46" stroke="#00e676" stroke-width="2" filter="url(#glow)"/>
    <path d="M37 46h5l3-5 4 10 3-5h5" stroke="#c2f9ff" fill="none" stroke-width="1.5"/>
    <circle cx="71" cy="27" r="8" fill="url(#pipe)" stroke="#a7c5d7"/><path d="M71 27l3-5" stroke="#122839" stroke-width="2"/>
    <rect x="18" y="66" width="64" height="17" rx="3" fill="#091e2c" stroke="#4f7995"/>
    <text id="flow" x="50" y="78" text-anchor="middle" font-size="11" fill="#9bf9df"/>
  `,
    '',
    '.pulse { animation: pulse 1.2s ease-in-out infinite alternate; } @keyframes pulse { to { stroke-width: 4; opacity: .65; } }'
  ),
  props: {
    status: {
      title: '状态',
      type: 'select',
      val: 'run',
      random: true,
      options: [
        { label: '运行', value: 'run' },
        { label: '停止', value: 'stop' },
        { label: '故障', value: 'fault' }
      ]
    },
    flowRate: { title: '投加流量(L/h)', type: 'number', val: 28.5, min: 0, max: 100, step: 0.5 }
  },
  bindings: [
    when('#ring', '$class', 'status', 'run', 'pulse'),
    when('#ring', 'stroke', 'status', 'stop', '#597488'),
    when('#ring', 'stroke', 'status', 'fault', '#ff1744'),
    when('#ring', '$class', 'status', 'fault', 'alarm'),
    { selector: '#flow', attr: '$text', prop: 'flowRate', template: '{v} L/h' }
  ]
};

const sandFilter: ILeftAsideConfigItemPublic = {
  id: 'device-sand-filter',
  title: '石英砂滤罐',
  type: 'custom-svg',
  thumbnail: '',
  width: 120,
  height: 176,
  ports: [port('in', 0, 25), port('out', 100, 75), port('backwash', 50, 100)],
  svg: equipmentSvg(
    120,
    176,
    `
    ${flange(0, 44)}${flange(120, 132, true)}
    <g transform="translate(60 176) rotate(-90)">${flange(0, 0)}</g>
    <path d="M26 141h10l-4 29H20z M84 141h10l6 29H88z" fill="url(#shell)" stroke="#7293a9"/>
    <path d="M16 43Q16 11 60 8Q104 11 104 43v82q0 31-44 33-44-2-44-33z" fill="url(#shell)" stroke="#95aabd" stroke-width="1.5"/>
    <rect x="49" y="1" width="22" height="8" rx="2" fill="url(#pipe)"/>
    <path d="M17 38Q60 26 103 38 M17 133q43 12 86 0" fill="none" stroke="#9db6c9"/>
    <rect x="27" y="45" width="66" height="82" rx="10" fill="#0c263a" stroke="#a0bed0" stroke-width="2"/>
    <g clip-path="url(#window)">
      <rect x="27" y="48" width="66" height="79" fill="#164b61"/>
      <path d="M26 76q15-4 33 0t35 0v21H26z" fill="url(#coal)"/>
      <path d="M26 93q14 3 32 0t36 0v22H26z" fill="url(#sand)"/>
      <rect x="27" y="111" width="67" height="17" fill="url(#gravel)"/>
      <rect x="53" y="50" width="14" height="72" rx="5" fill="#081a26" opacity=".76"/>
      <g id="arrows" stroke="#00e5ff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">
        <path d="M60 54v13m-4-5 4 5 4-5 M60 79v13m-4-5 4 5 4-5 M60 104v13m-4-5 4 5 4-5"/>
      </g>
    </g>
    <circle cx="83" cy="23" r="13" fill="#102737" stroke="#aac3d5" stroke-width="2"/>
    <path d="M74 24a9 9 0 0 1 18 0" stroke="#7292a8" stroke-width="2" fill="none"/>
    <path id="needle" d="M83 23l-8 0" stroke="#ffc53d" stroke-width="2"/><circle cx="83" cy="23" r="2" fill="#d7e9f2"/>
    <text id="dp" x="60" y="149" text-anchor="middle" font-size="10" fill="#dcf6ff"/>
  `,
    `<clipPath id="window"><rect x="28" y="46" width="64" height="80" rx="9"/></clipPath>
    <pattern id="coal" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="6" fill="#263647"/><path d="m1 1 3 1-1 2-3-1z m5 3 2 1-1 1-2-1z" fill="#637587"/></pattern>
    <pattern id="sand" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="#a48554"/><circle cx="2" cy="2" r="1.2" fill="#e2c48b"/><circle cx="5" cy="4" r=".7" fill="#64563f"/></pattern>
    <pattern id="gravel" width="11" height="7" patternUnits="userSpaceOnUse"><rect width="11" height="7" fill="#526c7c"/><path d="m0 3 3-2 3 2-2 3H1z m7-2 3-1 1 3-3 1z" fill="#95acba"/></pattern>`
  ),
  props: {
    mode: {
      title: '工作模式',
      type: 'select',
      val: 'filter',
      random: true,
      options: [
        { label: '过滤运行', value: 'filter' },
        { label: '反冲洗', value: 'backwash' },
        { label: '备用', value: 'standby' }
      ]
    },
    dp: { title: '滤层压差(kPa)', type: 'number', val: 35, min: 0, max: 120 }
  },
  bindings: [
    when('#arrows', 'transform', 'mode', 'backwash', 'rotate(180 60 85.5)'),
    when('#arrows', 'stroke', 'mode', 'backwash', '#ffc53d'),
    when('#arrows', 'display', 'mode', 'standby', 'none'),
    {
      selector: '#needle',
      attr: 'transform',
      prop: 'dp',
      expr: 'clamp(v, 0, 120) * 1.5',
      template: 'rotate({v} 83 23)'
    },
    { selector: '#dp', attr: '$text', prop: 'dp', template: '{v} kPa' }
  ]
};

const aerationBasin: ILeftAsideConfigItemPublic = {
  id: 'device-aeration-basin',
  title: '曝气生物池',
  type: 'custom-svg',
  thumbnail: '',
  width: 180,
  height: 120,
  svg: equipmentSvg(
    180,
    120,
    `
    ${flange(0, 60)}${flange(180, 60, true)}
    <path d="M10 14 25 2h143l-12 12z" fill="#203d52" stroke="#7c9eb4"/>
    <path d="m156 14 12-12v89l-12 14z" fill="url(#shell)" stroke="#718fa6"/>
    <path d="M11 14h145v91H11z" fill="#10293c" stroke="#7c9eb4" stroke-width="2"/>
    <g clip-path="url(#window)">
      <g clip-path="url(#waterline)">
        <rect x="16" y="19" width="135" height="78" fill="url(#water)"/>
        <g id="bubbles" fill="#96faff" stroke="#bffaff" stroke-width=".7">
          ${[37, 69, 101, 133]
            .map(
              (
                x,
                i
              ) => `<g transform="translate(${x} 0)"><g class="rise" style="animation-delay:-${i * 0.45}s">
            <circle cx="-4" cy="89" r="2.5"/><circle cx="2" cy="78" r="1.5"/><circle cx="-2" cy="68" r="2"/>
            <circle cx="4" cy="59" r="1.4"/><circle cx="-4" cy="49" r="2.5"/><circle cx="1" cy="38" r="1.5"/>
          </g></g>`
            )
            .join('')}
        </g>
      </g>
    </g>
    <path d="M25 94h117" stroke="#7c9baa" stroke-width="4"/>
    ${[37, 69, 101, 133].map((x) => `<path d="M${x - 8} 93q0-8 8-8t8 8z" fill="#315871" stroke="#89bdcf"/><path d="M${x - 4} 90h8" stroke="#81eaf1" stroke-dasharray="1 2"/>`).join('')}
    <path d="M11 15h145m-145 86h145" stroke="#8eb3c7" stroke-width="3"/>
    <rect x="42" y="99" width="85" height="20" rx="3" fill="#0b1f2e" stroke="#6c95ad"/>
    <text id="oxygen" x="84" y="113" text-anchor="middle" font-size="11" font-weight="bold" fill="#8cf8ef"/>
  `,
    `<clipPath id="window"><rect x="16" y="19" width="135" height="78"/></clipPath>
    <clipPath id="waterline"><path id="liquid" d="M14 0q9-4 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0v85H14z"/></clipPath>
    <linearGradient id="water" x2=".2" y2="1"><stop stop-color="#3fb4c3"/><stop offset=".65" stop-color="#176e85"/><stop offset="1" stop-color="#143d54"/></linearGradient>`,
    '.rise { animation: rise 1.8s linear infinite; } @keyframes rise { from { transform: translateY(5px); } to { transform: translateY(-9px); } }'
  ),
  props: {
    level: { title: '液位(%)', type: 'number', val: 78, min: 0, max: 100 },
    aerating: { title: '曝气运行', type: 'switch', val: true, random: true },
    doValue: { title: '溶解氧(mg/L)', type: 'number', val: 2.6, min: 0, max: 10, step: 0.1 }
  },
  bindings: [
    ...levelBindings(97, 78),
    when('#bubbles', 'display', 'aerating', false, 'none'),
    {
      selector: '#oxygen',
      attr: '$text',
      prop: 'doValue',
      expr: 'round(v * 10) / 10',
      template: 'DO {v} mg/L'
    }
  ]
};

const uvSterilizer: ILeftAsideConfigItemPublic = {
  id: 'device-uv-sterilizer',
  title: '紫外线消毒器',
  type: 'custom-svg',
  thumbnail: '',
  width: 150,
  height: 76,
  svg: equipmentSvg(
    150,
    76,
    `
    ${flange(0, 38)}${flange(150, 38, true)}
    <path d="M34 54h9l-3 17h8v4H26v-4h6z M109 54h9l2 17h5v4h-22v-4h8z" fill="url(#shell)" stroke="#7994a7"/>
    <rect x="15" y="19" width="120" height="39" rx="16" fill="url(#pipe)" stroke="#99b7ca"/>
    <path d="M27 21q-9 17 0 35 M123 21q9 17 0 35" stroke="#adc7d5" fill="none" stroke-width="2"/>
    <rect x="31" y="24" width="88" height="28" rx="10" fill="#0a1b31" stroke="#c4dcdf"/>
    <path d="M37 31h76m-76 7h76m-76 7h76" stroke="#536380" stroke-width="3" stroke-linecap="round"/>
    <g id="power"><g id="lamps" filter="url(#glow)" stroke-linecap="round">
      <path d="M37 31h76m-76 14h76" stroke="#7c4dff" stroke-width="3"/><path d="M37 38h76" stroke="#00e5ff" stroke-width="2"/>
    </g></g>
    <rect x="47" y="1" width="62" height="18" rx="4" fill="url(#shell)" stroke="#809caf"/>
    <rect x="51" y="4" width="42" height="12" rx="2" fill="#081b2b"/>
    <text id="intensity" x="72" y="13" text-anchor="middle" font-size="8" fill="#bcf6ff"/>${lamp(101, 10)}
  `
  ),
  props: {
    running: { title: '运行', type: 'switch', val: true, random: true },
    uvIntensity: { title: '紫外强度(W/m²)', type: 'number', val: 65, min: 0, max: 120 },
    fault: { title: '灯管故障', type: 'switch', val: false, random: true }
  },
  bindings: [
    when('#power', 'display', 'running', false, 'none'),
    when('#lamps', 'display', 'fault', true, 'none'),
    when('#lamp', 'fill', 'running', false, '#597488'),
    ...alarmBindings('fault'),
    { selector: '#lamps', attr: 'opacity', prop: 'uvIntensity', expr: 'clamp(v, 0, 120) / 120' },
    { selector: '#intensity', attr: '$text', prop: 'uvIntensity', template: '{v} W/m²' }
  ]
};

const barScreen: ILeftAsideConfigItemPublic = {
  id: 'device-bar-screen',
  title: '机械格栅除污机',
  type: 'custom-svg',
  thumbnail: '',
  width: 100,
  height: 136,
  ports: [port('in', 0, 75), port('out', 100, 75)],
  svg: equipmentSvg(
    100,
    136,
    `
    ${flange(0, 102)}${flange(100, 102, true)}
    <path d="M11 86h76v38l-8 11H13z" fill="url(#shell)" stroke="#829eaf"/>
    <path d="M15 94h66l-2 24H16z" fill="#174b61" stroke="#53819b"/>
    <path d="M11 118 49 13l32 3-38 108z" fill="url(#shell)" stroke="#9bb5c6" stroke-width="1.5"/>
    <path d="m16 116 35-96 24 2-35 97z" fill="#102737"/>
    <g stroke="#8aa5b7" stroke-width="1.6">
      ${[0, 5, 10, 15, 20].map((n) => `<path d="M${19 + n} 115l34-93"/>`).join('')}
    </g>
    <g id="rake" fill="none" stroke="#66e8e4" stroke-width="2" stroke-dasharray="4 8">
      <path d="M14 117l36-99 M42 121l36-100"/>
    </g>
    <path d="m23 91 26 4m-16-32 26 4m-16-32 26 4" stroke="#aac3d0" stroke-width="3"/>
    <rect x="56" y="2" width="35" height="19" rx="5" fill="url(#shell)" stroke="#7992a8"/>
    <path d="M73 5v12m4-12v12m4-12v12" stroke="#234159" stroke-width="2"/>
    <circle cx="56" cy="16" r="11" fill="url(#pipe)" stroke="#a7bac8"/>
    <circle cx="56" cy="16" r="7" fill="#173249" stroke="#a5c5d7" stroke-width="2" stroke-dasharray="3 2"/>
    <circle cx="56" cy="16" r="2" fill="#9cbdcb"/>${lamp(87, 8)}
  `,
    '',
    '.travel { animation: travel .7s linear infinite; } @keyframes travel { to { stroke-dashoffset: -12; } }'
  ),
  props: {
    running: { title: '运行', type: 'switch', val: true, random: true },
    blocked: { title: '压差堵塞报警', type: 'switch', val: false, random: true }
  },
  bindings: [
    when('#rake', '$class', 'running', true, 'travel'),
    when('#rake', 'stroke', 'running', false, '#7893a6'),
    when('#lamp', 'fill', 'running', false, '#597488'),
    ...alarmBindings('blocked')
  ]
};

const checkValve: ILeftAsideConfigItemPublic = {
  id: 'device-check-valve',
  title: '止回阀（单向阀）',
  type: 'custom-svg',
  thumbnail: '',
  width: 96,
  height: 60,
  svg: equipmentSvg(
    96,
    60,
    `
    ${flange(0, 30)}${flange(96, 30, true)}
    <path d="M16 23h6q3-16 17-18h18q13 3 17 18h6v14h-7q-6 20-25 21-21-1-26-21h-6z" fill="url(#shell)" stroke="#8eafc3"/>
    <rect x="32" y="1" width="32" height="7" rx="2" fill="url(#pipe)" stroke="#98adbc"/>
    <path d="M21 25h7q5-12 17-12h7q13 1 18 12h5v10h-6q-6 15-21 15-16 0-20-15h-7z" fill="#102c40" stroke="#698fa6"/>
    <path d="M38 40l4 2" stroke="#c1d3da" stroke-width="3"/>
    <g id="disc" transform="rotate(-54 43 18)" fill="#00e676">
      <path d="M41 17h4v6l-2 19h-5l3-19z" stroke="#a7c8cf" stroke-width=".8"/>
    </g>
    <circle cx="43" cy="18" r="3" fill="url(#pipe)" stroke="#a3c9d6"/>
    <path id="arrow" d="M48 31h12v-4l7 6-7 6v-4H48z" fill="#00e676" filter="url(#glow)"/>
  `
  ),
  props: { flowing: { title: '导通', type: 'switch', val: true, random: true } },
  bindings: [
    when('#disc', 'transform', 'flowing', false, 'rotate(0 43 18)'),
    when('#disc', 'fill', 'flowing', false, '#678397'),
    when('#arrow', 'display', 'flowing', false, 'none')
  ]
};

const regulatingValve: ILeftAsideConfigItemPublic = {
  id: 'device-regulating-valve',
  title: '电动调节阀',
  type: 'custom-svg',
  thumbnail: '',
  width: 100,
  height: 84,
  ports: [port('in', 0, 75), port('out', 100, 75)],
  svg: equipmentSvg(
    100,
    84,
    `
    ${flange(0, 63)}${flange(100, 63, true)}
    <rect x="21" y="1" width="58" height="25" rx="5" fill="url(#shell)" stroke="#96b5c7"/>
    <rect x="26" y="5" width="35" height="15" rx="2" fill="#081d2b" stroke="#4a788f"/>
    <text id="percent" x="43" y="16" text-anchor="middle" fill="#a1ffe7" font-size="11" font-weight="bold"/>
    ${lamp(70, 12)}
    <path d="M29 26h5l7 20h18l7-20h5l-8 25H37z" fill="url(#shell)" stroke="#7797ad"/>
    <path d="M50 26v28" stroke="#acc7d6" stroke-width="4"/><rect x="39" y="46" width="22" height="5" rx="2" fill="url(#pipe)"/>
    <path d="M14 53h17l10-4h18l10 4h17v20H70l-9 7q-11 6-22 0l-9-7H14z" fill="url(#shell)" stroke="#8eabbe"/>
    <path id="channel" d="M18 58h16l10 3h12l10-3h16v10H65l-10 6H45l-11-6H18z" fill="url(#flow)"/>
    <path id="plug" d="M47 50h6v8l5 5-8 7-8-7 5-5z" fill="url(#pipe)" stroke="#c2dbe2" stroke-width=".8"/>
  `,
    `<linearGradient id="flow" x2="0" y2="1"><stop stop-color="#a2ffe3"/><stop offset=".38" stop-color="#00e676"/><stop offset="1" stop-color="#157b79"/></linearGradient>`
  ),
  props: {
    opening: { title: '开度(%)', type: 'number', val: 65, min: 0, max: 100, step: 1 },
    fault: { title: '故障告警', type: 'switch', val: false, random: true }
  },
  bindings: [
    {
      selector: '#percent',
      attr: '$text',
      prop: 'opening',
      expr: 'round(clamp(v, 0, 100))',
      template: '{v}%'
    },
    when('#channel', 'fill', 'opening', 0, '#607989'),
    {
      selector: '#plug',
      attr: 'transform',
      prop: 'opening',
      expr: '-clamp(v, 0, 100) * 0.09',
      template: 'translate(0 {v})'
    },
    ...alarmBindings('fault')
  ]
};

// 声明式绑定每次只读取一个属性。每档精度从同一个舍入整数拆出各位，
// 用相邻 tspan 保留末尾的零，再由 decimals 选择显示哪一行。
const precisions = [0, 1, 2, 3];
const readingBindings = (precision: number): ISvgBinding[] => {
  const scale = 10 ** precision;
  const rounded = `round(clamp(v, 0, 10) * ${scale})`;
  return [
    when(`#reading-${precision}`, 'display', 'decimals', precision, 'inline'),
    {
      selector: `#whole-${precision}`,
      attr: '$text',
      prop: 'value',
      expr: `floor(${rounded} / ${scale})`
    },
    ...Array.from({ length: precision }, (_, i) => ({
      selector: `#digit-${precision}-${i}`,
      attr: '$text',
      prop: 'value',
      expr: `floor(${rounded} / ${10 ** (precision - i - 1)}) % 10`
    }))
  ];
};

const waterAnalyzer: ILeftAsideConfigItemPublic = {
  id: 'device-water-analyzer',
  title: '在线水质监测仪',
  type: 'custom-svg',
  thumbnail: '',
  width: 88,
  height: 104,
  svg: equipmentSvg(
    88,
    104,
    `
    <rect x="1" y="11" width="86" height="49" rx="5" fill="url(#pipe)"/>
    <path d="M4 18h4m72 0h4M4 54h4m72 0h4" stroke="#183349" stroke-width="2"/>
    <path d="M37 74h14v6h5v13l-6 5v6H38v-6l-6-5V80h5z" fill="url(#shell)" stroke="#799bad" stroke-width=".8"/>
    <rect x="36" y="81" width="16" height="10" rx="3" fill="#173e4d" stroke="#95b8c8"/>
    <path d="M38 87q3-2 6 0t6 0" fill="none" stroke="#44dbc9"/><path d="M36 99h16" stroke="#a1bdcd" stroke-width="3"/>
    <rect x="8" y="1" width="72" height="75" rx="6" fill="url(#shell)" stroke="#849fb3"/>
    <rect x="13" y="6" width="62" height="48" rx="3" fill="#091f2c" stroke="#84a3b4"/>
    <svg x="16" y="7" width="56" height="46" viewBox="0 0 56 46" overflow="hidden">
      <text id="metric" x="2" y="11" fill="#87ccda" font-size="9"/>
      ${precisions
        .map((precision) => {
          const digits = Array.from(
            { length: precision },
            (_, i) => `<tspan id="digit-${precision}-${i}"/>`
          ).join('');
          const fraction = precision > 0 ? `<tspan>.</tspan>${digits}` : '';
          return `<text id="reading-${precision}" x="28" y="30" text-anchor="middle" display="none"
          fill="#95ffe1" font-family="Consolas, monospace" font-size="16" font-weight="bold"><tspan id="whole-${precision}"/>${fraction}</text>`;
        })
        .join('')}
      <text id="unit" x="54" y="42" text-anchor="end" font-size="8" fill="#a6cbd9"/>
    </svg>
    <path d="M18 63h17m-17 4h11" stroke="#b3c8d5" stroke-width="2"/>
    ${lamp(66, 64)}
  `
  ),
  props: {
    metric: { title: '指标名称', type: 'input', val: '余氯', random: false },
    value: { title: '读数', type: 'number', val: 0.48, min: 0, max: 10, step: 0.01 },
    decimals: {
      title: '小数位',
      type: 'number',
      val: 2,
      min: 0,
      max: 3,
      step: 1,
      random: false,
      transition: false
    },
    unit: { title: '单位', type: 'input', val: 'mg/L', random: false },
    alarm: { title: '超标报警', type: 'switch', val: false, random: true }
  },
  bindings: [
    { selector: '#metric', attr: '$text', prop: 'metric' },
    { selector: '#unit', attr: '$text', prop: 'unit' },
    ...precisions.flatMap(readingBindings),
    ...alarmBindings('alarm')
  ]
};

export const waterDevices: ILeftAsideConfigItemPublic[] = [
  pump,
  {
    id: 'device-fan',
    title: '风机',
    type: 'custom-svg',
    thumbnail: '',
    width: 80,
    height: 80,
    svg: fan_svg,
    props: {
      running: { title: '运行', type: 'switch', val: true, random: true },
      speed: { title: '转速(1-10)', type: 'number', val: 3, min: 1, max: 10 },
      bladeColor: { title: '叶片颜色', type: 'color', val: '#82e7ff' }
    },
    bindings: [
      {
        selector: '#blades',
        attr: '$class',
        prop: 'running',
        map: [{ operator: '=', value: true, result: 'spin' }]
      },
      {
        selector: '#blades',
        attr: 'style.animation-duration',
        prop: 'speed',
        expr: '3 / clamp(v, 1, 10)',
        template: '{v}s'
      },
      { selector: '#blades', attr: 'fill', prop: 'bladeColor' },
      {
        selector: '#ring',
        attr: 'stroke',
        prop: 'running',
        map: [
          { operator: '=', value: true, result: '#00e5ff' },
          { operator: '=', value: false, result: '#557189' }
        ]
      }
    ]
  },
  {
    id: 'device-tank',
    title: '清水池',
    type: 'custom-svg',
    thumbnail: '',
    width: 150,
    height: 294,
    svg: tank_svg,
    props: {
      level: { title: '液位(%)', type: 'number', val: 60, min: 0, max: 100, step: 0.1 },
      alarm: { title: '报警闪烁', type: 'switch', val: false, random: true }
    },
    bindings: [
      { selector: '#liquid', attr: 'height', prop: 'level', expr: 'clamp(v, 0, 100) * 1.92' },
      { selector: '#liquid', attr: 'y', prop: 'level', expr: '206 - clamp(v, 0, 100) * 1.92' },
      {
        selector: '#wave-pos',
        attr: 'transform',
        prop: 'level',
        expr: '206 - clamp(v, 0, 100) * 1.92',
        template: 'translate(0 {v})'
      },
      { selector: '#label', attr: '$text', prop: 'level', expr: 'round(v)', template: '{v}%' },
      {
        selector: '#alarm',
        attr: 'fill',
        prop: 'level',
        map: [
          { operator: '>=', value: 90, result: '#ff1744' },
          { operator: '<=', value: 20, result: '#ffab00' },
          { operator: 'range', value: [20, 90], result: '#00e676' }
        ]
      },
      {
        selector: '#alarm',
        attr: '$class',
        prop: 'alarm',
        map: [{ operator: '=', value: true, result: 'blink' }]
      }
    ]
  },
  {
    id: 'device-valve',
    title: '电动阀',
    type: 'custom-svg',
    thumbnail: '',
    width: 90,
    height: 45,
    svg: valve_svg,
    props: {
      open: { title: '开启', type: 'switch', val: true, random: true }
    },
    bindings: [
      {
        selector: '#body',
        attr: 'fill',
        prop: 'open',
        map: [
          { operator: '=', value: true, result: '#00e676' },
          { operator: '=', value: false, result: '#ff1744' }
        ]
      }
    ],
    // 锚点放在两端管口中心
    ports: [
      {
        type: 'in',
        position: 'leftTop',
        offset: { x: { value: 0, unit: '%' }, y: { value: (2 / 3) * 100, unit: '%' } }
      },
      {
        type: 'out',
        position: 'leftTop',
        offset: { x: { value: 100, unit: '%' }, y: { value: (2 / 3) * 100, unit: '%' } }
      }
    ]
  },
  {
    id: 'device-gauge',
    title: '压力表',
    type: 'custom-svg',
    thumbnail: '',
    width: 90,
    height: 90,
    svg: gauge_svg,
    props: {
      value: { title: '压力(MPa)', type: 'number', val: 0.4, min: 0, max: 1, step: 0.01 }
    },
    bindings: [
      {
        selector: '#arc',
        attr: 'stroke-dasharray',
        prop: 'value',
        expr: 'clamp(v, 0, 1) * 169.65',
        template: '{v} 1000'
      },
      {
        selector: '#arc',
        attr: 'stroke',
        prop: 'value',
        map: [
          { operator: '>=', value: 0.6, result: '#ff1744' },
          { operator: '>=', value: 0.5, result: '#ffab00' },
          { operator: '<', value: 0.5, result: '#00e5ff' }
        ]
      },
      { selector: '#value', attr: '$text', prop: 'value', expr: 'round(v * 100) / 100' }
    ]
  },
  {
    id: 'device-flowmeter',
    title: '电磁流量计',
    type: 'custom-svg',
    thumbnail: '',
    width: 140,
    height: 70,
    svg: flowmeter_svg,
    props: {
      value: { title: '瞬时流量(m³/h)', type: 'number', val: 0, min: 0, max: 3000, step: 1 }
    },
    bindings: [
      {
        selector: '#value',
        attr: '$text',
        prop: 'value',
        expr: 'round(v)',
        template: '{v} m³/h'
      }
    ]
  },
  {
    id: 'device-junction',
    title: '管道节点',
    type: 'custom-svg',
    thumbnail: '',
    width: 18,
    height: 18,
    svg: junction_svg,
    props: {}
  },
  dosingTank,
  meteringPump,
  sandFilter,
  aerationBasin,
  uvSterilizer,
  barScreen,
  checkValve,
  regulatingValve,
  waterAnalyzer
];
