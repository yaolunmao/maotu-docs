<template>
  <demo-frame
    category="实时通信"
    title="画面数据源驱动（模拟采样 / MQTT）"
    subtitle="MtPreview 导入画面后自动启动数据源并按点位绑定实时更新图元"
  >
    <template #actions>
      <button type="button" class="ctrl-btn" @click="switchSource">
        {{ useMqtt ? '返回模拟采样' : '连接本机 MQTT' }}
      </button>
      <span class="conn-pill" :class="running && connected ? 'ok' : 'paused'">
        <i class="dot" />
        {{ running ? statusText : '已暂停采集' }}
      </span>
      <button type="button" class="ctrl-btn" @click="toggleSource">
        {{ running ? '暂停数据源 (stopDataSources)' : '启动数据源 (startDataSources)' }}
      </button>
    </template>

    <div class="ds-layout">
      <div class="canvas-pane">
        <mt-preview
          ref="previewRef"
          :export-json="scene"
          fit="contain"
          @data-source-data="onData"
          @data-source-status="onStatus"
        />
      </div>

      <aside class="inspector-pane">
        <div class="pane-block">
          <div class="pane-head">实时点位报文 <code>@data-source-data</code></div>
          <div class="packet-list">
            <div v-for="(log, idx) in logs" :key="idx" class="packet-row">
              <span class="pkt-time">{{ log.time }}</span>
              <code class="pkt-json">{{ log.payload }}</code>
            </div>
          </div>
        </div>
        <div class="pane-block code-block">
          <div class="pane-head">画面内嵌 <code>dataSources</code> 配置片段</div>
          <pre class="code-pre">{{ configSnippet }}</pre>
        </div>
      </aside>
    </div>
  </demo-frame>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { MtPreview, type IExportJson, type MqttSource, type DataSourceStatus } from 'maotu';
import { waterDevices } from '@/components/test/devices/water';
import DemoFrame from './components/demo-frame.vue';

const previewRef = ref<InstanceType<typeof MtPreview>>();
const running = ref(true);
const connected = ref(false);
const useMqtt = ref(false);
const statusText = ref('1s 自动采样');
const logs = ref<{ time: string; payload: string }[]>([
  {
    time: new Date().toTimeString().slice(0, 8),
    payload: '{"level":68,"pressure":0.44,"flow":1860}'
  }
]);

const mqttExample: MqttSource = {
  id: 'station-mqtt',
  type: 'mqtt',
  url: import.meta.env.VITE_MOCK_MQTT_URL || 'ws://127.0.0.1:8083/mqtt',
  subscriptions: [
    { topic: 'plant/tank/level', qos: 1 },
    { topic: 'plant/outlet/flow', qos: 1 },
    { topic: 'plant/outlet/pressure', qos: 1 }
  ],
  mapping: { type: 'topic', topicTemplate: 'plant/{device}/{point}', pointTemplate: '{point}' },
  reconnect: false
};
const configSnippet = computed(() =>
  JSON.stringify(useMqtt.value ? mqttExample : scene.dataSources?.[0], null, 2)
);

const COMMON = { val: '', delay: 'delay-0s', speed: 'slow', repeat: 'infinite' };
const bind = (id: string, pel_id: string, bind_id: string, bind_attr: string) => ({
  id,
  pel_id,
  bind_id,
  bind_name: bind_id,
  bind_attr,
  bind_mapping: [],
  triggers: []
});

const scene: IExportJson = {
  canvasCfg: {
    width: 1040,
    height: 620,
    scale: 1,
    color: '#04101f',
    img: '',
    guide: false,
    adsorp: false,
    adsorp_diff: 5,
    transform_origin: { x: 0, y: 0 },
    drag_offset: { x: 0, y: 0 }
  },
  gridCfg: { enabled: true, align: true, size: 20 },
  components: waterDevices.filter((d) =>
    ['device-tank', 'device-pump', 'device-flowmeter'].includes(d.id)
  ),
  dataSources: [
    {
      id: 'station-mock',
      type: 'mock',
      intervalMs: 1000,
      points: [
        { id: 'level', generator: 'walk', min: 52, max: 86, step: 4 },
        { id: 'pressure', generator: 'sine', min: 0.36, max: 0.56, periodMs: 12000 },
        { id: 'flow', generator: 'sequence', values: [1820, 1960, 2140, 2050, 1890] }
      ]
    }
  ],
  json: [
    {
      id: 'panel-main',
      title: '面板',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 28, top: 24, width: 984, height: 572, angle: 0 },
      props: { title: '原水提升站 · 数据源自动点位绑定监控', accent: '#00e5ff' },
      resize: true,
      rotate: false,
      lock: true,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: []
    },
    {
      id: 'badge-ds',
      title: '状态牌',
      tag: 'mt-status-badge',
      type: 'vue',
      binfo: { left: 800, top: 30, width: 190, height: 30, angle: 0 },
      props: {
        label: '数据源',
        statusText: 'Mock 在线',
        level: 'run',
        customColor: '#00e5ff',
        pulse: true
      },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: []
    },
    {
      id: 'kpi-level',
      title: '指标卡',
      tag: 'mt-kpi-card',
      type: 'vue',
      binfo: { left: 60, top: 90, width: 260, height: 100, angle: 0 },
      props: {
        title: '清水池实时液位 (point: level)',
        value: 68,
        decimals: 0,
        unit: '%',
        accent: '#00e5ff'
      },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: [],
      binds: [bind('b-kpi-level', 'kpi-level', 'level', 'props.value.val')]
    },
    {
      id: 'kpi-flow',
      title: '指标卡',
      tag: 'mt-kpi-card',
      type: 'vue',
      binfo: { left: 344, top: 90, width: 280, height: 100, angle: 0 },
      props: {
        title: '送水瞬时流量 (point: flow)',
        value: 1860,
        decimals: 0,
        unit: 'm³/h',
        accent: '#3dffb0'
      },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: [],
      binds: [bind('b-kpi-flow', 'kpi-flow', 'flow', 'props.value.val')]
    },
    {
      id: 'gauge-pressure',
      title: '仪表盘',
      tag: 'mt-gauge-chart',
      type: 'vue',
      binfo: { left: 700, top: 86, width: 268, height: 242, angle: 0 },
      props: {
        title: '管网压力 (point: pressure)',
        value: 0.44,
        min: 0,
        max: 0.8,
        decimals: 2,
        unit: 'MPa',
        warnThreshold: 0.5,
        dangerThreshold: 0.65,
        accentColor: '#00e5ff',
        warnColor: '#ffc53d',
        dangerColor: '#ff4d4f'
      },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: [],
      binds: [bind('b-gauge', 'gauge-pressure', 'pressure', 'props.value.val')]
    },
    {
      id: 'tank-1',
      title: '清水池',
      tag: 'device-tank',
      type: 'custom-svg',
      binfo: { left: 88, top: 242, width: 132, height: 256, angle: 0 },
      label: { text: '1# 清水池 · LT-01', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { level: 68, alarm: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: [],
      binds: [bind('b-tank', 'tank-1', 'level', 'props.level.val')]
    },
    {
      id: 'pump-1',
      title: '离心泵',
      tag: 'device-pump',
      type: 'custom-svg',
      binfo: { left: 312, top: 334, width: 120, height: 80, angle: 0 },
      label: { text: '1# 送水泵 · P-01', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { status: 'run', freq: 46 },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: []
    },
    {
      id: 'meter-1',
      title: '电磁流量计',
      tag: 'device-flowmeter',
      type: 'custom-svg',
      binfo: { left: 516, top: 339, width: 140, height: 70, angle: 0 },
      label: { text: '出水流量计 · FT-01', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { value: 1860 },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: [],
      binds: [bind('b-meter', 'meter-1', 'flow', 'props.value.val')]
    },
    {
      id: 'pipe-a',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 220, top: 374, width: 92, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 92, y: 0 }
        ],
        bind_anchors: { start: { id: 'tank-1', type: 'rc' }, end: { id: 'pump-1', type: 'lc' } }
      },
      resize: false,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: []
    },
    {
      id: 'pipe-b',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 432, top: 374, width: 84, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 84, y: 0 }
        ],
        bind_anchors: { start: { id: 'pump-1', type: 'rc' }, end: { id: 'meter-1', type: 'lc' } }
      },
      resize: false,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: []
    },
    {
      id: 'pipe-c',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 656, top: 374, width: 312, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 312, y: 0 }
        ],
        bind_anchors: { start: { id: 'meter-1', type: 'rc' }, end: null }
      },
      resize: false,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: []
    },
    {
      id: 'bar-level',
      title: '进度条',
      tag: 'mt-progress-bar',
      type: 'vue',
      binfo: { left: 700, top: 370, width: 268, height: 68, angle: 0 },
      props: {
        title: '储水容量占比',
        value: 68,
        startColor: '#147eff',
        endColor: '#00e5ff'
      },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: [],
      binds: [bind('b-bar', 'bar-level', 'level', 'props.value.val')]
    }
  ]
};

function onData(evt: { sourceId: string; points: Record<string, unknown> }) {
  logs.value.unshift({
    time: new Date().toTimeString().slice(0, 8),
    payload: JSON.stringify(evt.points)
  });
  logs.value.splice(8);
}

function onStatus(evt: DataSourceStatus) {
  connected.value = evt.status === 'connected';
  const label = useMqtt.value ? 'MQTT' : 'Mock';
  previewRef.value?.setItemAttrByID('badge-ds', 'props.statusText.val', label + (connected.value ? ' 在线' : ' 离线'));
  if (!useMqtt.value) statusText.value = connected.value ? '模拟采样 · 每秒一次' : '等待采样';
  else
    statusText.value = {
      connecting: '正在连接本机 Broker…',
      connected: 'MQTT 已订阅',
      disconnected: '已断开，请确认本地模拟服务已启动',
      error: evt.message || '请先运行 pnpm mock'
    }[evt.status];
}
function switchSource() {
  useMqtt.value = !useMqtt.value;
  logs.value = [];
  running.value = true;
  previewRef.value?.setImportJson(useMqtt.value ? { ...scene, dataSources: [mqttExample] } : scene);
}

function toggleSource() {
  if (running.value) {
    previewRef.value?.stopDataSources();
    running.value = false;
  } else {
    previewRef.value?.startDataSources();
    running.value = true;
  }
}
</script>

<style scoped>
.ds-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  width: 100%;
  height: 100%;
}

.canvas-pane {
  min-width: 0;
  min-height: 0;
  padding: 16px;
  box-sizing: border-box;
  display: flex;
  background: radial-gradient(circle at 50% 45%, #082038, #030b16 75%);
}

.inspector-pane {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  box-sizing: border-box;
  background: #061425;
  border-left: 1px solid rgba(56, 146, 206, 0.26);
  overflow-y: auto;
}

.pane-block {
  border-radius: 6px;
  border: 1px solid rgba(56, 146, 206, 0.26);
  background: rgba(9, 28, 48, 0.86);
  overflow: hidden;
}

.pane-head {
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 600;
  color: #cfecff;
  background: rgba(14, 46, 76, 0.72);
  border-bottom: 1px solid rgba(56, 146, 206, 0.24);
}

.pane-head code {
  color: #4ee6ff;
  font-family: Consolas, monospace;
  font-size: 12px;
}

.packet-list {
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 190px;
}

.packet-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 4px;
  background: rgba(6, 20, 35, 0.78);
  border: 1px solid rgba(48, 120, 170, 0.2);
  font-size: 12px;
}

.pkt-time {
  flex: none;
  color: #7fb2d4;
  font-family: 'Bahnschrift', Consolas, monospace;
}

.pkt-json {
  color: #4df3b5;
  font-family: Consolas, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.code-pre {
  margin: 0;
  padding: 12px;
  font-family: Consolas, monospace;
  font-size: 12px;
  line-height: 1.52;
  color: #a8d4f0;
  overflow-x: auto;
}

.conn-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
}

.conn-pill .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 6px currentColor;
}

.conn-pill.ok {
  color: #4df3b5;
  background: rgba(36, 204, 142, 0.14);
  border: 1px solid rgba(77, 243, 181, 0.36);
}

.conn-pill.paused {
  color: #ffd166;
  background: rgba(255, 197, 61, 0.14);
  border: 1px solid rgba(255, 209, 102, 0.38);
}

.ctrl-btn {
  padding: 6px 14px;
  border-radius: 5px;
  border: 1px solid rgba(0, 229, 255, 0.45);
  background: linear-gradient(135deg, rgba(0, 162, 220, 0.32), rgba(0, 102, 180, 0.4));
  color: #eaf9ff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.ctrl-btn:hover {
  border-color: #00e5ff;
  background: linear-gradient(135deg, rgba(0, 185, 245, 0.48), rgba(0, 120, 210, 0.55));
}
@media (max-width: 820px) {
  .ds-layout {
    display: flex;
    flex-direction: column;
    overflow: auto;
  }
  .canvas-pane {
    flex: none;
    height: max(240px, 60vw);
    padding: 6px;
  }
  .inspector-pane {
    flex: none;
    border-left: 0;
    border-top: 1px solid #193d58;
  }
}
</style>
