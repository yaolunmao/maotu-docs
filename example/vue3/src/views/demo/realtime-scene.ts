import type { DataSource, IExportDoneJson, IExportJson } from 'maotu';
import { waterDevices } from '@/components/test/devices/water';

export const httpUrl = import.meta.env.VITE_MOCK_HTTP_URL || 'http://127.0.0.1:8091/api/points';
export const sources = [
  {
    id: 'ws',
    type: 'websocket',
    url: import.meta.env.VITE_MOCK_WS_URL || 'ws://127.0.0.1:8090/realtime',
    mapping: { type: 'object', path: 'points' }
  },
  {
    id: 'http',
    type: 'http',
    url: httpUrl,
    intervalMs: 1000,
    mapping: { type: 'object', path: 'points' }
  },
  {
    id: 'mqtt',
    type: 'mqtt',
    url: import.meta.env.VITE_MOCK_MQTT_URL || 'ws://127.0.0.1:8083/mqtt',
    subscriptions: [{ topic: 'plant/+/+' }],
    mapping: {
      type: 'topic',
      topicTemplate: 'plant/{device}/{point}',
      pointTemplate: '{device}.{point}'
    }
  }
] satisfies (DataSource & { id: 'ws' | 'http' | 'mqtt' })[];

function item(
  id: string,
  tag: string,
  type: IExportDoneJson['type'],
  title: string,
  [left, top, width, height]: [number, number, number, number],
  props: Record<string, unknown>,
  bindings: Record<string, string> = {}
): IExportDoneJson {
  return {
    id,
    tag,
    title,
    type,
    binfo: { left, top, width, height, angle: 0 },
    props,
    resize: true,
    rotate: false,
    lock: true,
    active: false,
    hide: false,
    events: [],
    ports: [],
    common_animations: { val: '', delay: 'delay-0s', speed: 'slow', repeat: 'infinite' },
    label:
      type === 'custom-svg'
        ? { text: title, position: 'bottom', font_size: 15, color: '#bdd3df', offset: 9 }
        : undefined,
    binds: Object.entries(bindings).map(([attr, point]) => ({
      id: id + '-' + attr,
      pel_id: id,
      bind_id: point,
      bind_name: point,
      bind_attr: 'props.' + attr + '.val',
      bind_mapping: [],
      triggers: []
    }))
  };
}

const metrics = [
  ['pump-1.freq', '水泵频率', 'Hz', 1],
  ['pump-1.current', '电机电流', 'A', 1],
  ['outlet.flow', '出水流量', 'm³/h', 0],
  ['outlet.pressure', '管网压力', 'MPa', 2]
] as const;
const devices = [
  item(
    'tank',
    'device-tank',
    'custom-svg',
    '清水池 · LT-01',
    [53, 137, 78, 152],
    { level: 0, alarm: false },
    { level: 'tank.level', alarm: 'tank.alarm' }
  ),
  item(
    'pump',
    'device-pump',
    'custom-svg',
    '变频泵 · P-01',
    [262, 181, 146, 98],
    { status: 'stop', freq: 0 },
    { status: 'pump-1.status', freq: 'pump-1.freq' }
  ),
  item(
    'valve',
    'device-valve',
    'custom-svg',
    '出口阀 · XV-01',
    [513, 186, 132, 66],
    { open: false },
    { open: 'valve.open' }
  ),
  item(
    'meter',
    'device-flowmeter',
    'custom-svg',
    '流量计 · FT-01',
    [732, 196, 136, 68],
    { value: 0 },
    { value: 'outlet.flow' }
  )
];
function pipe(id: string, left: number, width: number) {
  return item(id, 'sys-line', 'sys-line', '出水管', [left, 230, width, 0], {
    type: 'orthogonal',
    line_style: 'pipe',
    pipe_width: 9,
    pipe_color: '#466b7b',
    flow_state: 'still',
    point_position: [
      { x: 0, y: 0 },
      { x: width, y: 0 }
    ]
  });
}
export const scene: IExportJson = {
  canvasCfg: {
    width: 908,
    height: 340,
    scale: 1,
    color: '#0c1d2b',
    img: '',
    guide: false,
    adsorp: false,
    adsorp_diff: 5,
    transform_origin: { x: 0, y: 0 },
    drag_offset: { x: 0, y: 0 }
  },
  gridCfg: { enabled: false, align: false, size: 20 },
  components: waterDevices.filter((def) => devices.some((d) => d.tag === def.id)),
  json: [
    ...metrics.map(([id, title, unit, decimals], i) =>
      item(
        id,
        'mt-kpi-card',
        'vue',
        title,
        [18 + 222 * i, 18, 206, 85],
        { title, value: 0, unit, decimals, accent: '#61ddc0' },
        { value: id }
      )
    ),
    pipe('inlet', 128, 134),
    pipe('discharge', 408, 105),
    pipe('outlet', 645, 87),
    ...devices
  ],
  dataSources: sources
};
