<template>
  <div class="scada-page">
    <mt-preview
      ref="previewRef"
      :export-json="export_json"
      fit="fill"
      debug
      :debug-scenarios="scenarios"
      @debug-pause-change="setPaused"
    />
  </div>
</template>
<script setup lang="ts">
// 组态示例：泵站供水监控
// 画面数据见 src/components/test/scada-demo/scene.ts，本页面负责模拟实时数据
import { MtPreview, type IExportJson, type PreviewDebugScenario } from 'maotu';
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  scadaScene,
  waterScenarios,
  regularPoint,
  processValues,
  sampleWater,
  pumpBadge,
  startupEvents,
  type PumpStatus,
  createTrendHistory,
  trendCharts,
  trendSeries,
  createEnergyWeek,
  energySeries,
  energyRates,
  initialWaterVolume,
  kWhPerCubicMeter
} from '@/components/test/scada-demo/scene';

defineOptions({ name: 'ScadaDemo' });

const previewRef = ref<InstanceType<typeof MtPreview>>();
// 预览组件只在挂载时读取exportJson，需在setup阶段就准备好
const export_json: IExportJson = JSON.parse(JSON.stringify(scadaScene));

/* ---------------------------- 模拟实时数据 ---------------------------- */

let point = regularPoint;
let total = initialWaterVolume;
let tick = 0;
const started = new Date();
const alarms = startupEvents(started);
const history = createTrendHistory(new Date(started.getTime() - 1000));
let week = createEnergyWeek(started);

const set = (id: string, key: string, val: unknown) =>
  previewRef.value?.setItemAttrByID(id, `props.${key}.val`, val);

const updateCharts = (at: Date, flow: number, pressure: number, suppliedVolume: number) => {
  history.shift();
  history.push({
    time: at.toTimeString().slice(0, 8),
    flow: Math.round(flow),
    pressure: Number(pressure.toFixed(3))
  });
  const times = history.map((sample) => sample.time);
  for (const chart of trendCharts) {
    set(`trend-${chart.key}`, 'categories', times);
    set(`trend-${chart.key}`, 'series', trendSeries(chart, history));
  }

  if (week[6].day !== at.toDateString() || tick === 1) {
    week = createEnergyWeek(at, week);
    set(
      'energy-week',
      'categories',
      week.map((entry) => entry.label)
    );
  }
  week[6].kWh += suppliedVolume * kWhPerCubicMeter;
  const liveWeek = week.map((entry, idx) =>
    idx === 6 ? { ...entry, kWh: entry.kWh + 18 * Math.sin(tick / 2.5) } : entry
  );
  set('energy-week', 'series', energySeries(liveWeek));
  energyRates.forEach(({ id, value }, i) => {
    set(id, 'value', Number((value + 1.4 * Math.sin(tick / 4 + i * 1.3)).toFixed(1)));
  });
};

function update() {
  tick++;
  const at = new Date();
  if (week[6].day !== at.toDateString()) total = 0;
  const { pumps, flow, pressure, level, chlorine, turbidity } = sampleWater(point);
  pumps.forEach((pump, i) => {
    if (pump.status === 'run') set(`pump-${i + 1}`, 'freq', pump.freq);
  });
  const suppliedVolume = flow / 3600;
  total += suppliedVolume;
  const baseDp = point.backwash ? 62 : 35;
  const liveDp = Math.round(baseDp + 2.4 * Math.sin(tick / 2.6));
  const liveDose =
    point.dose > 0 ? Number((point.dose + 0.9 * Math.sin(tick / 2.2)).toFixed(1)) : 0;
  const liveUv = flow > 0 && point.uv > 0 ? Math.round(point.uv + 3 * Math.cos(tick / 2.8)) : 0;
  const liveDosingLevel = Math.round(74 + 4 * Math.sin(tick / 5));
  set('sand-filter', 'dp', liveDp);
  set('filter-reading', 'value', liveDp);
  set('dosing-tank', 'level', liveDosingLevel);
  set('metering-pump', 'flowRate', liveDose);
  set('dose-reading', 'value', liveDose);
  set('uv', 'uvIntensity', liveUv);
  set('uv-reading', 'value', liveUv);
  set('tank', 'level', level);
  set('flowmeter', 'value', flow);
  set('gauge', 'value', pressure);
  set('analyzer', 'value', chlorine);
  set('kpi-flow', 'value', flow);
  set('kpi-pressure', 'value', pressure);
  set('kpi-level', 'value', level);
  set('kpi-total', 'value', total);
  set('kpi-turbidity', 'value', turbidity);
  set('kpi-chlorine', 'value', chlorine);
  updateCharts(at, flow, pressure, suppliedVolume);
}

// 仪表卡读取泵图元的实际值，暂停采样后手动改频率也能同步看到读数。
regularPoint.frequencies.forEach((_, i) => {
  const id = `pump-${i + 1}`;
  watch(
    () =>
      [
        previewRef.value?.getItemAttrByID(id, 'props.freq.val'),
        previewRef.value?.getItemAttrByID(id, 'props.status.val')
      ] as const,
    ([freq, status]: readonly [number | null | undefined, PumpStatus | null | undefined]) => {
      if (typeof freq !== 'number' || !status) return;
      set(id + '-freq', 'value', freq);
      set(id + '-current', 'value', status === 'run' ? freq * 1.6 : 0);
      set(id + '-load', 'value', Math.round((freq / 50) * 100));
      const badge = pumpBadge(status, point.lowLevel);
      set(id + '-status', 'level', badge.level);
      set(id + '-status', 'statusText', badge.statusText);
    }
  );
});

const scenarios: PreviewDebugScenario[] = waterScenarios.map((scenario) => ({
  name: scenario.name,
  description: scenario.description,
  async run() {
    point = scenario.point;
    const values = processValues(point);
    for (const [id, props] of Object.entries(values))
      for (const [key, value] of Object.entries(props)) set(id, key, value);

    // 即时写入事件和工况；只有定时采样才推进趋势、能耗和日累计量。
    alarms.unshift([new Date().toTimeString().slice(0, 8), scenario.device, scenario.event]);
    alarms.splice(20);
    const scrolling = previewRef.value?.getItemAttrByID('alarm-board', 'props.autoScroll.val');
    if (scrolling) set('alarm-board', 'autoScroll', false);
    set('alarm-board', 'rows', [...alarms]);
    if (scrolling) {
      await nextTick();
      set('alarm-board', 'autoScroll', true);
    }
  }
}));

let timer: number | undefined;
function setPaused(paused: boolean) {
  window.clearInterval(timer);
  if (!paused) timer = window.setInterval(update, 1000);
}
onMounted(() => {
  set('alarm-board', 'rows', [...alarms]);
  update();
  setPaused(false);
});
onBeforeUnmount(() => {
  window.clearInterval(timer);
});
</script>
<style scoped>
.scada-page {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #020b18;
}
/* 将调试入口留在标题栏，避免覆盖右下方能耗图。 */
.scada-page :deep(.launcher) {
  bottom: auto;
  top: 1.3vh;
  right: 1.6vw;
}
</style>
