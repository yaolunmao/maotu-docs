<template>
  <demo-frame
    category="数据持久化"
    title="编辑器加载已保存画面 JSON (setImportJson)"
    subtitle="模拟从后端接口读取不同工段存档并注入 MtEdit 进行二次编辑"
  >
    <template #actions>
      <button
        v-for="(preset, idx) in presets"
        :key="preset.name"
        type="button"
        class="preset-btn"
        :class="{ active: activeIdx === idx }"
        @click="loadPreset(idx)"
      >
        加载：{{ preset.name }}
      </button>
    </template>

    <div class="edit-wrap">
      <mt-edit
        ref="mtEditRef"
        @on-return-click="onReturnClick"
        @on-preview-click="onPreviewClick"
      />
    </div>
  </demo-frame>
</template>

<script setup lang="ts">
import type { CodeExecutionOptions } from 'maotu';
import { saveEditorPreview } from '@/views/editor-preview';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { MtEdit, type IExportJson } from 'maotu';
import { waterDevices } from '@/components/test/devices/water';
import { powerDevices } from '@/components/test/devices/power';
import DemoFrame from './components/demo-frame.vue';

const router = useRouter();
const mtEditRef = ref<InstanceType<typeof MtEdit>>();
const activeIdx = ref(0);
const COMMON = { val: '', delay: 'delay-0s', speed: 'slow', repeat: 'infinite' };

const waterPreset: IExportJson = {
  canvasCfg: {
    width: 1200,
    height: 720,
    scale: 0.9,
    color: '#04101f',
    img: '',
    guide: true,
    adsorp: true,
    adsorp_diff: 5,
    transform_origin: { x: 0, y: 0 },
    drag_offset: { x: 30, y: 20 }
  },
  gridCfg: { enabled: true, align: true, size: 20 },
  components: waterDevices.filter((d) =>
    ['device-dosing-tank', 'device-metering-pump', 'device-uv-sterilizer'].includes(d.id)
  ),
  json: [
    {
      id: 'panel-a',
      title: '科技面板',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 60, top: 48, width: 1040, height: 580, angle: 0 },
      props: { title: '已存档画面 A · 加药与紫外消毒工段', accent: '#00e5ff' },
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
      id: 'dosing-a',
      title: '加药搅拌罐',
      tag: 'device-dosing-tank',
      type: 'custom-svg',
      binfo: { left: 150, top: 220, width: 110, height: 150, angle: 0 },
      label: { text: '加药箱 · DT-01', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { level: 76, mixing: true, liquidColor: '#00d4aa', alarm: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: (waterDevices.find((d) => d.id === 'device-dosing-tank')?.ports as any) ?? []
    },
    {
      id: 'meter-pump-a',
      title: '隔膜计量泵',
      tag: 'device-metering-pump',
      type: 'custom-svg',
      binfo: { left: 420, top: 298, width: 110, height: 92, angle: 0 },
      label: { text: '计量泵 · MP-01', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { status: 'run', flowRate: 32.5 },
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
      id: 'uv-a',
      title: '紫外线消毒器',
      tag: 'device-uv-sterilizer',
      type: 'custom-svg',
      binfo: { left: 700, top: 304, width: 160, height: 80, angle: 0 },
      label: { text: '紫外消毒 · UV-01', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { running: true, uvIntensity: 72, fault: false },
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
      id: 'pipe-1',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 260, top: 340, width: 160, height: 4, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 9,
        pipe_color: '#41617c',
        fluid_color: '#00d4aa',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 160, y: 4 }
        ],
        bind_anchors: {
          start: { id: 'dosing-a', type: 'out' },
          end: { id: 'meter-pump-a', type: 'lc' }
        }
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
      id: 'pipe-2',
      title: '管道',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 530, top: 344, width: 170, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 9,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 170, y: 0 }
        ],
        bind_anchors: { start: { id: 'meter-pump-a', type: 'rc' }, end: { id: 'uv-a', type: 'lc' } }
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
      id: 'kpi-uv',
      title: '指标卡',
      tag: 'mt-kpi-card',
      type: 'vue',
      binfo: { left: 780, top: 108, width: 250, height: 96, angle: 0 },
      props: { title: '当前紫外光强', value: 72, decimals: 0, unit: 'W/m²', accent: '#00e5ff' },
      resize: true,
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

const powerPreset: IExportJson = {
  canvasCfg: {
    width: 1200,
    height: 720,
    scale: 0.9,
    color: '#04101f',
    img: '',
    guide: true,
    adsorp: true,
    adsorp_diff: 5,
    transform_origin: { x: 0, y: 0 },
    drag_offset: { x: 30, y: 20 }
  },
  gridCfg: { enabled: true, align: true, size: 20 },
  components: powerDevices.filter((d) =>
    ['power-busbar', 'power-breaker', 'power-main-transformer', 'power-feeder-load'].includes(d.id)
  ),
  json: [
    {
      id: 'panel-b',
      title: '科技面板',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 60, top: 48, width: 1040, height: 580, angle: 0 },
      props: { title: '已存档画面 B · 35kV/10kV 主变标准间隔', accent: '#3dffb0' },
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
      id: 'bus-b',
      title: '母线排',
      tag: 'power-busbar',
      type: 'custom-svg',
      binfo: { left: 320, top: 130, width: 480, height: 30, angle: 0 },
      props: { energized: true, labelText: '35kV I段母线', voltage: 35.2 },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: (powerDevices.find((d) => d.id === 'power-busbar')?.ports as any) ?? []
    },
    {
      id: 'brk-b',
      title: '断路器',
      tag: 'power-breaker',
      type: 'custom-svg',
      binfo: { left: 540, top: 210, width: 48, height: 92, angle: 0 },
      props: { closed: true, tripped: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [],
      ports: powerDevices.find((d) => d.id === 'power-breaker')!.ports!
    },
    {
      id: 'xfmr-b',
      title: '主变压器',
      tag: 'power-main-transformer',
      type: 'custom-svg',
      binfo: { left: 497, top: 348, width: 126, height: 146, angle: 0 },
      label: { text: '1# 主变 · 20MVA', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { energized: true, load: 64, oilTemp: 52.4, tap: 9, alarm: false },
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
      id: 'line-b1',
      title: '母线引下',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 560, top: 160, width: 0, height: 50, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 6,
        pipe_color: '#2c5870',
        fluid_color: '#3dffb0',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 0, y: 50 }
        ],
        bind_anchors: { start: { id: 'bus-b', type: 'b3' }, end: { id: 'brk-b', type: 'upper' } }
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
      id: 'line-b2',
      title: '主变进线',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 560, top: 302, width: 0, height: 46, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 6,
        pipe_color: '#2c5870',
        fluid_color: '#3dffb0',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 0, y: 46 }
        ],
        bind_anchors: { start: { id: 'brk-b', type: 'lower' }, end: { id: 'xfmr-b', type: 'tc' } }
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

const presets = [
  { name: '水务加药消毒工段 JSON', data: waterPreset },
  { name: '35kV 主变配电间隔 JSON', data: powerPreset }
];

function loadPreset(idx: number) {
  activeIdx.value = idx;
  const ok = mtEditRef.value?.setImportJson(JSON.parse(JSON.stringify(presets[idx].data)));
  if (ok) ElMessage.success(`已载入存档：${presets[idx].name}`);
}

const onReturnClick = () => router.push({ name: 'demo' });
const onPreviewClick = (
  exportJson: IExportJson,
  _thumbnail?: string,
  options?: CodeExecutionOptions
) => {
  saveEditorPreview(exportJson, options);
  window.open(router.resolve({ name: 'preview' }).href, '_blank');
};

onMounted(() => {
  loadPreset(0);
});
</script>

<style scoped>
.edit-wrap {
  width: 100%;
  height: 100%;
  background: #050b14;
}

.preset-btn {
  padding: 6px 13px;
  border-radius: 5px;
  border: 1px solid rgba(68, 158, 218, 0.36);
  background: rgba(10, 34, 58, 0.78);
  color: #b4dbf5;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.preset-btn.active {
  color: #ffffff;
  border-color: #00e5ff;
  background: linear-gradient(135deg, rgba(0, 180, 235, 0.42), rgba(0, 110, 210, 0.48));
}
</style>
