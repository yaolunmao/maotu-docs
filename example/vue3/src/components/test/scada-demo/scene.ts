import type { IExportJson } from 'maotu';
import savedScene from './pump-station.json?raw';

export type PumpStatus = 'run' | 'stop' | 'fault';
type Pump = { status: PumpStatus; freq: number };
type OperatingPoint = {
  frequencies: [number, number, number];
  tripped?: boolean;
  backwash?: boolean;
  lowLevel?: boolean;
  pressure: number;
  dose: number;
  uv: number;
  level: number;
  chlorine: number;
};

export const regularPoint: OperatingPoint = {
  frequencies: [45, 42, 0],
  pressure: 0.45,
  dose: 28.5,
  uv: 65,
  level: 68,
  chlorine: 0.45
};

// 每个预设描述完整工况，允许从任意场景直接切换或重复执行。
export const waterScenarios = [
  {
    name: '高峰双泵满载',
    description: '两台主泵升至 50 Hz，提高投加量和消毒强度',
    device: '泵组',
    event: '满载运行',
    point: { ...regularPoint, frequencies: [50, 50, 0], pressure: 0.49, dose: 34, uv: 80 }
  },
  {
    name: '2# 泵过载跳闸',
    description: '隔离故障支路，由 1# 泵继续供水',
    device: '2# 泵',
    event: '过载跳闸',
    point: {
      ...regularPoint,
      frequencies: [45, 0, 0],
      tripped: true,
      pressure: 0.3,
      dose: 15,
      uv: 48
    }
  },
  {
    name: '2# 泵故障切换 3# 备用泵',
    description: '2# 支路隔离，3# 备用泵接替供水',
    device: '2# → 3# 泵',
    event: '跳闸切备',
    point: { ...regularPoint, frequencies: [45, 0, 44], tripped: true }
  },
  {
    name: '滤罐反冲洗与加药增强',
    description: '隔离滤后出水，开启反洗排水，清水池维持供水并加强投加',
    device: '石英砂滤罐',
    event: '反冲洗启动',
    point: { ...regularPoint, backwash: true, dose: 48, level: 60, chlorine: 0.52 }
  },
  {
    name: '清水池低液位保护',
    description: '保留过滤补水，闭锁三台供水泵，停止出厂消毒',
    device: '清水池',
    event: '低液位预警',
    point: {
      ...regularPoint,
      frequencies: [0, 0, 0],
      pressure: 0,
      lowLevel: true,
      level: 15,
      dose: 16,
      uv: 0
    }
  },
  {
    name: '出厂压力超限',
    description: '模拟出厂母管压力越限，联动现场测点与压力表盘',
    device: '出厂母管',
    event: '压力越限',
    point: { ...regularPoint, pressure: 0.85 }
  },
  {
    name: '恢复常规供水',
    description: '恢复过滤、常规加药和双主泵供水，保留事件记录',
    device: '系统',
    event: '恢复正常',
    point: regularPoint
  }
] satisfies {
  name: string;
  description: string;
  device: string;
  event: string;
  point: OperatingPoint;
}[];

const pumpReadings = (point: OperatingPoint): Pump[] =>
  point.frequencies.map((freq, i) => ({
    freq,
    status: i === 1 && point.tripped ? 'fault' : freq > 0 ? 'run' : 'stop'
  }));
const pumpFlow = (pumps: Pump[]) => pumps.reduce((sum, pump) => sum + pump.freq * 26, 0);
export const pumpBadge = (status: PumpStatus, lowLevel = false) => {
  if (status === 'stop' && lowLevel) return { level: 'warn', statusText: '保护停机' };
  return {
    level: status === 'stop' ? 'standby' : status,
    statusText: { run: '运行', stop: '备用', fault: '故障' }[status]
  };
};

// 模拟一次采样。停机保持零流量、零压力，满载泵保持额定频率。
export function sampleWater(point: OperatingPoint, random = Math.random) {
  const jitter = (value: number, range: number) => value + (random() - 0.5) * range;
  const pumps = pumpReadings(point);
  for (const pump of pumps) {
    if (pump.status === 'run' && pump.freq < 50)
      pump.freq = Number(jitter(pump.freq, 0.8).toFixed(1));
  }
  const flow = pumpFlow(pumps);
  return {
    pumps,
    flow,
    pressure: flow > 0 ? jitter(point.pressure, 0.012) : 0,
    level: jitter(point.level, 0.6),
    chlorine: Number(jitter(point.chlorine, 0.02).toFixed(2)),
    turbidity: jitter(0.12, 0.02)
  };
}

function systemBadge(point: OperatingPoint) {
  if (point.tripped) return { level: 'fault', statusText: '泵组故障' };
  if (point.lowLevel) return { level: 'warn', statusText: '低液位保护' };
  if (point.backwash) return { level: 'warn', statusText: '滤罐反洗' };
  if (point.pressure >= 0.6) return { level: 'warn', statusText: '压力越限' };
  return { level: 'run', statusText: '运行正常' };
}

type DeviceValues = Record<string, Record<string, string | number | boolean>>;

// 静态组态模板与预览场景共用一份设备、管段和仪表状态。
export function processValues(point: OperatingPoint): DeviceValues {
  const pumps = pumpReadings(point);
  const flow = pumpFlow(pumps);
  const delivery = flow > 0 ? 'flow' : 'still';
  const dosingFlow = point.dose > 0 ? 'flow' : 'still';
  const filterPressure = point.backwash ? 62 : 35;
  const values: DeviceValues = {
    'system-state': systemBadge(point),
    'sand-filter': { mode: point.backwash ? 'backwash' : 'filter', dp: filterPressure },
    'filter-reading': { value: filterPressure, tag: point.backwash ? '反冲洗' : '过滤' },
    'dosing-tank': { mixing: point.dose > 0 },
    'metering-pump': { status: point.dose > 0 ? 'run' : 'stop', flowRate: point.dose },
    'dose-reading': { value: point.dose },
    'uv-reading': { value: point.uv },
    uv: { running: flow > 0, uvIntensity: point.uv },
    tank: { level: point.level, alarm: !!point.lowLevel },
    flowmeter: { value: flow },
    gauge: { value: point.pressure },
    analyzer: { value: point.chlorine },
    'kpi-flow': { value: flow },
    'kpi-pressure': { value: point.pressure },
    'kpi-level': { value: point.level },
    'kpi-chlorine': { value: point.chlorine },
    'pipe-filter': { flow_state: point.backwash ? 'still' : 'flow' },
    'pipe-wash': { flow_state: point.backwash ? 'flow' : 'empty' },
    'pipe-tank': { flow_state: delivery },
    'pipe-dose': { flow_state: dosingFlow },
    'pipe-inject': { flow_state: dosingFlow }
  };
  for (const id of ['out-main', 'uv-meter', 'network'])
    values[`pipe-${id}`] = { flow_state: delivery };
  for (const [i, p] of pumps.entries()) {
    const n = i + 1;
    const running = p.status === 'run';
    values[`pump-${n}`] = { ...p };
    values[`pump-${n}-freq`] = { value: p.freq };
    values[`pump-${n}-current`] = { value: p.freq * 1.6 };
    values[`pump-${n}-load`] = { value: p.freq * 2 };
    values[`pump-${n}-status`] = pumpBadge(p.status, point.lowLevel);
    values[`valve-in-${n}`] = { open: running };
    values[`valve-out-${n}`] = { flowing: running };
    for (const segment of ['a', 'b', 'c', 'd'])
      values[`pipe-${n}-${segment}`] = { flow_state: running ? 'flow' : 'empty' };
  }
  return values;
}

export function startupEvents(at: Date): string[][] {
  return [
    ['系统', '自动运行'],
    ['二级泵房', '双泵运行'],
    ['出厂计量', '水质正常'],
    ['紫外消毒器', '灯组点亮'],
    ['计量泵', '开始投加'],
    ['石英砂滤罐', '开始过滤'],
    ['滤池压差计', '压差波动预警复归'],
    ['3# 备用泵', '联锁热备自检正常'],
    ['在线余氯仪', '零点标定正常'],
    ['加药搅拌罐', '药液液位正常'],
    ['出厂母管', '恒压闭环运行'],
    ['站控 PLC', '遥测轮询正常']
  ].map(([device, event], i) => [
    new Date(at.getTime() - i * 1000).toTimeString().slice(0, 8),
    device,
    event
  ]);
}

export const initialWaterVolume = 18650;

export const trendCharts = [
  { key: 'flow', name: '出水流量', unit: 'm³/h', color: '#00E5FF', min: 0, max: 3000 },
  { key: 'pressure', name: '出厂压力', unit: 'MPa', color: '#2F8CFF', min: 0, max: 1 }
] as const;
type TrendSample = { time: string; flow: number; pressure: number };
export const createTrendHistory = (end: Date): TrendSample[] =>
  Array.from({ length: 30 }, (_, i) => ({
    time: new Date(end.getTime() - (29 - i) * 1000).toTimeString().slice(0, 8),
    flow: Math.round(2262 + 70 * Math.sin(i / 3) + 25 * Math.cos(i / 2)),
    pressure: Number((0.45 + 0.008 * Math.sin(i / 4)).toFixed(3))
  }));
export const trendSeries = (chart: (typeof trendCharts)[number], samples: TrendSample[]) => [
  { name: chart.name, data: samples.map((sample) => sample[chart.key]) }
];

export const energyRates = [
  { id: 'rate-water', title: '供水达标率', value: 97.8, color: '#00E5FF' },
  { id: 'rate-equipment', title: '设备完好率', value: 96.2, color: '#3DFFB0' },
  { id: 'rate-energy', title: '能耗达标率', value: 94.5, color: '#FFC53D' }
];

type EnergyDay = { day: string; label: string; kWh: number };
export const kWhPerCubicMeter = 0.22;
// 按本地日历生成近七日，跨日时保留已有读数，并从零累计新一天。
export function createEnergyWeek(today: Date, previous: EnergyDay[] = []): EnergyDay[] {
  const dailyKWh = [6580, 7130, 6820, 7460, 6970, 7250, 6690];
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 6 + i);
    const day = date.toDateString();
    const label = [date.getMonth() + 1, date.getDate()]
      .map((n) => String(n).padStart(2, '0'))
      .join('-');
    const initial = previous.length ? 0 : initialWaterVolume * kWhPerCubicMeter;
    return (
      previous.find((entry) => entry.day === day) ?? {
        day,
        label,
        kWh: i === 6 ? initial : dailyKWh[date.getDay()]
      }
    );
  });
}
export const energySeries = (week: EnergyDay[]) => [
  { name: '用电量', data: week.map((entry) => Math.round(entry.kWh)) }
];

// 编辑器导出的画面含设备锚点、管道和操控事件。根据打开时间初始化图表的时间轴。
export const scadaScene: IExportJson = JSON.parse(savedScene);
const started = new Date();
const history = createTrendHistory(started);
const week = createEnergyWeek(started);
for (const item of scadaScene.json) {
  if (item.id === 'alarm-board') item.props.rows = startupEvents(started);
  if (item.id === 'energy-week') {
    item.props.categories = week.map((entry) => entry.label);
    item.props.series = energySeries(week);
  }
  const chart = trendCharts.find(({ key }) => item.id === `trend-${key}`);
  if (chart) {
    item.props.categories = history.map((sample) => sample.time);
    item.props.series = trendSeries(chart, history);
  }
}
