<template>
  <demo-frame
    category="运行时 API"
    title="外部代码动态修改图元属性 (setItemAttrByID)"
    subtitle="宿主业务组件无需重绘整张画布，直接按图元 ID 与属性路径实时下发状态、读数与管道流态"
  >
    <div class="api-layout">
      <div class="stage-pane">
        <mt-preview ref="previewRef" :export-json="scene" fit="contain" />
      </div>

      <aside class="control-pane">
        <section class="ctrl-card">
          <h3>1# 变频泵状态控制</h3>
          <div class="seg-row">
            <button
              v-for="opt in statusOpts"
              :key="opt.val"
              type="button"
              class="seg-btn"
              :class="{ active: pumpStatus === opt.val }"
              @click="applyStatus(opt.val)"
            >
              {{ opt.label }}
            </button>
          </div>
        </section>

        <section class="ctrl-card">
          <div class="slider-head">
            <h3>运行频率设定</h3>
            <strong>{{ freq }} Hz</strong>
          </div>
          <input
            v-model.number="freq"
            type="range"
            min="0"
            max="50"
            step="1"
            class="cyber-range"
            @input="applyFreq"
          />
        </section>

        <section class="ctrl-card">
          <h3>电动进水阀联锁</h3>
          <div class="seg-row">
            <button
              type="button"
              class="seg-btn"
              :class="{ active: valveOpen }"
              @click="applyValve(true)"
            >
              开启阀门 (Open)
            </button>
            <button
              type="button"
              class="seg-btn"
              :class="{ active: !valveOpen }"
              @click="applyValve(false)"
            >
              关断阀门 (Close)
            </button>
          </div>
        </section>

        <section class="ctrl-card log-card">
          <h3>最近执行的 API 调用</h3>
          <div class="call-list">
            <code v-for="(line, i) in callLogs" :key="i">{{ line }}</code>
          </div>
        </section>
      </aside>
    </div>
  </demo-frame>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { MtPreview, type IExportJson } from 'maotu';
import { waterDevices } from '@/components/test/devices/water';
import DemoFrame from './components/demo-frame.vue';

const previewRef = ref<InstanceType<typeof MtPreview>>();
const pumpStatus = ref<'run' | 'stop' | 'fault'>('run');
const freq = ref(44);
const valveOpen = ref(true);
const callLogs = ref<string[]>([
  "previewRef.setItemAttrByID('pump-1', 'props.status.val', 'run')",
  "previewRef.setItemAttrByID('pump-1', 'props.freq.val', 44)"
]);

const statusOpts = [
  { label: '运行 (run)', val: 'run' as const },
  { label: '备用 (stop)', val: 'stop' as const },
  { label: '故障 (fault)', val: 'fault' as const }
];

const pushLog = (cmd: string) => {
  callLogs.value.unshift(cmd);
  callLogs.value.splice(7);
};

const setAttr = (id: string, path: string, val: unknown) => {
  previewRef.value?.setItemAttrByID(id, path, val);
  pushLog(`setItemAttrByID('${id}', '${path}', ${JSON.stringify(val)})`);
};

function syncFlow() {
  const flowing = pumpStatus.value === 'run' && valveOpen.value && freq.value > 0;
  const flowVal = flowing ? Math.round(freq.value * 42) : 0;
  setAttr(
    'pipe-in',
    'props.flow_state.val',
    valveOpen.value ? (flowing ? 'flow' : 'still') : 'empty'
  );
  setAttr('pipe-out', 'props.flow_state.val', flowing ? 'flow' : 'empty');
  setAttr('kpi-flow', 'props.value.val', flowVal);
  setAttr('meter-1', 'props.value.val', flowVal);
  setAttr('kpi-freq', 'props.value.val', pumpStatus.value === 'run' ? freq.value : 0);
}

function applyStatus(status: 'run' | 'stop' | 'fault') {
  pumpStatus.value = status;
  setAttr('pump-1', 'props.status.val', status);
  setAttr(
    'badge-1',
    'props.level.val',
    status === 'run' ? 'run' : status === 'fault' ? 'fault' : 'standby'
  );
  setAttr(
    'badge-1',
    'props.statusText.val',
    status === 'run' ? '变频运行' : status === 'fault' ? '过载跳闸' : '停机备用'
  );
  syncFlow();
}

function applyFreq() {
  setAttr('pump-1', 'props.freq.val', freq.value);
  syncFlow();
}

function applyValve(open: boolean) {
  valveOpen.value = open;
  setAttr('valve-1', 'props.open.val', open);
  syncFlow();
}

const COMMON = { val: '', delay: 'delay-0s', speed: 'slow', repeat: 'infinite' };
const valveDef = waterDevices.find((d) => d.id === 'device-valve')!;

const scene: IExportJson = {
  canvasCfg: {
    width: 1000,
    height: 580,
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
    ['device-valve', 'device-pump', 'device-flowmeter'].includes(d.id)
  ),
  json: [
    {
      id: 'panel-1',
      title: '面板',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 24, top: 24, width: 952, height: 532, angle: 0 },
      props: { title: '加压支路单机联控单元 · 外部 API 实时驱动', accent: '#00e5ff' },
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
      id: 'badge-1',
      title: '状态牌',
      tag: 'mt-status-badge',
      type: 'vue',
      binfo: { left: 760, top: 30, width: 196, height: 30, angle: 0 },
      props: {
        label: '1# 支路',
        statusText: '变频运行',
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
      id: 'kpi-freq',
      title: '频率卡',
      tag: 'mt-kpi-card',
      type: 'vue',
      binfo: { left: 76, top: 96, width: 250, height: 96, angle: 0 },
      props: { title: '当前输出频率', value: 44, decimals: 0, unit: 'Hz', accent: '#00e5ff' },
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
      id: 'kpi-flow',
      title: '流量卡',
      tag: 'mt-kpi-card',
      type: 'vue',
      binfo: { left: 356, top: 96, width: 260, height: 96, angle: 0 },
      props: { title: '支路送水流量', value: 1848, decimals: 0, unit: 'm³/h', accent: '#3dffb0' },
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
      id: 'valve-1',
      title: '进水电动阀',
      tag: 'device-valve',
      type: 'custom-svg',
      binfo: { left: 190, top: 358 - 100 / 3, width: 100, height: 50, angle: 0 },
      label: { text: '进水阀 · XV-101', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { open: true },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: (valveDef.ports as any) ?? []
    },
    {
      id: 'pump-1',
      title: '离心泵',
      tag: 'device-pump',
      type: 'custom-svg',
      binfo: { left: 420, top: 318, width: 120, height: 80, angle: 0 },
      label: { text: '1# 加压泵 · P-101', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { status: 'run', freq: 44 },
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
      title: '流量计',
      tag: 'device-flowmeter',
      type: 'custom-svg',
      binfo: { left: 670, top: 323, width: 140, height: 70, angle: 0 },
      label: { text: '电磁流量计 · FT-101', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { value: 1848 },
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
      id: 'pipe-src',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 76, top: 358, width: 114, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 114, y: 0 }
        ],
        bind_anchors: { start: null, end: { id: 'valve-1', type: 'in' } }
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
      id: 'pipe-in',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 290, top: 358, width: 130, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 130, y: 0 }
        ],
        bind_anchors: { start: { id: 'valve-1', type: 'out' }, end: { id: 'pump-1', type: 'lc' } }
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
      id: 'pipe-out',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 540, top: 358, width: 130, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 130, y: 0 }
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
      id: 'pipe-tail',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 810, top: 358, width: 118, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 118, y: 0 }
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
    }
  ]
};
</script>

<style scoped>
.api-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  width: 100%;
  height: 100%;
}

.stage-pane {
  min-width: 0;
  min-height: 0;
  padding: 18px;
  box-sizing: border-box;
  display: flex;
  background: radial-gradient(circle at 50% 45%, #082038, #030b16 75%);
}

.control-pane {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  box-sizing: border-box;
  background: #061425;
  border-left: 1px solid rgba(56, 146, 206, 0.26);
  overflow-y: auto;
}

.ctrl-card {
  padding: 14px;
  border-radius: 6px;
  border: 1px solid rgba(56, 146, 206, 0.26);
  background: rgba(9, 28, 48, 0.86);
}

.ctrl-card h3 {
  margin: 0 0 10px;
  font-size: 13.5px;
  color: #cfecff;
}

.seg-row {
  display: flex;
  gap: 8px;
}

.seg-btn {
  flex: 1;
  padding: 7px 8px;
  border-radius: 5px;
  border: 1px solid rgba(68, 154, 212, 0.34);
  background: rgba(8, 24, 42, 0.85);
  color: #9fc4de;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.seg-btn.active {
  color: #ffffff;
  border-color: #00e5ff;
  background: linear-gradient(135deg, rgba(0, 180, 235, 0.42), rgba(0, 110, 210, 0.48));
  box-shadow: 0 0 12px rgba(0, 229, 255, 0.25);
}

.slider-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 8px;
}

.slider-head h3 {
  margin: 0;
}

.slider-head strong {
  font-family: 'Bahnschrift', sans-serif;
  font-size: 18px;
  color: #4ee6ff;
}

.cyber-range {
  width: 100%;
  accent-color: #00e5ff;
  cursor: pointer;
}

.log-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 180px;
}

.call-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.call-list code {
  display: block;
  padding: 6px 8px;
  border-radius: 4px;
  background: rgba(5, 16, 28, 0.85);
  border: 1px solid rgba(46, 114, 162, 0.22);
  font-family: Consolas, monospace;
  font-size: 11.5px;
  color: #5ee7b8;
  word-break: break-all;
}
</style>
