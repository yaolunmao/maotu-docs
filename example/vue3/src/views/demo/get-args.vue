<template>
  <demo-frame
    category="双向绑定"
    title="获取自定义组件原生事件参数 ($args)"
    subtitle="双向绑定输入控件触发 input 事件时，通过 $args[0] 捕获最新输入值并实时联动目标设定仪表"
  >
    <template #actions>
      <button
        type="button"
        class="mode-btn"
        :class="{ active: mode === 'preview' }"
        @click="mode = 'preview'"
      >
        运行态实时输入体验
      </button>
      <button
        type="button"
        class="mode-btn"
        :class="{ active: mode === 'edit' }"
        @click="switchToEdit"
      >
        在编辑器查看 $args 配置
      </button>
    </template>

    <div v-if="mode === 'preview'" class="args-layout">
      <div class="stage-pane">
        <mt-preview
          ref="previewRef"
          :export-json="scene"
          fit="contain"
          @on-event-call-back="onArgCallback"
        />
      </div>

      <aside class="monitor-pane">
        <section class="pane-card">
          <h3>实时捕获的 <code>$args[0]</code> 参数流</h3>
          <p class="hint">在左侧画布输入框内修改设定频率（0~50），下方实时显示捕获到的事件参数：</p>
          <div class="arg-list">
            <div v-for="(item, idx) in argHistory" :key="idx" class="arg-row">
              <span class="arg-time">{{ item.time }}</span>
              <code>$args[0] = {{ JSON.stringify(item.val) }}</code>
            </div>
          </div>
        </section>

        <section class="pane-card">
          <h3>自定义事件脚本配置</h3>
          <pre class="code-box">
// 监听 my-input 组件的 input 事件：
console.log('输入框的值是', $args[0]);
$mtEventCallBack('setpoint-input', $args[0]);</pre
          >
        </section>
      </aside>
    </div>

    <div v-else class="edit-pane">
      <mt-edit ref="editRef" @on-return-click="mode = 'preview'" />
    </div>
  </demo-frame>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { MtEdit, MtPreview, type IExportJson } from 'maotu';
import { waterDevices } from '@/components/test/devices/water';
import DemoFrame from './components/demo-frame.vue';

const mode = ref<'preview' | 'edit'>('preview');
const previewRef = ref<InstanceType<typeof MtPreview>>();
const editRef = ref<InstanceType<typeof MtEdit>>();
const argHistory = ref<{ time: string; val: unknown }[]>([
  { time: new Date().toTimeString().slice(0, 8), val: '42.5' }
]);

const COMMON = { val: '', delay: 'delay-0s', speed: 'slow', repeat: 'infinite' };

const scene: IExportJson = {
  canvasCfg: {
    width: 980,
    height: 560,
    scale: 1,
    color: '#04101f',
    img: '',
    guide: true,
    adsorp: true,
    adsorp_diff: 5,
    transform_origin: { x: 0, y: 0 },
    drag_offset: { x: 0, y: 0 }
  },
  gridCfg: { enabled: true, align: true, size: 20 },
  components: waterDevices.filter((d) => d.id === 'device-pump'),
  json: [
    {
      id: 'panel-args',
      title: '设定值下发面板',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 24, top: 24, width: 932, height: 512, angle: 0 },
      props: { title: '变频器频率设定终端 · 双向绑定与 $args 参数捕获', accent: '#00e5ff' },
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
      id: 'label-tip',
      title: '说明文字',
      tag: 'text-vue',
      type: 'vue',
      binfo: { left: 72, top: 112, width: 360, height: 34, angle: 0 },
      props: {
        text: '输入目标频率设定值 (0 ~ 50 Hz)：',
        fontFamily: 'Microsoft YaHei',
        fontSize: 16,
        fill: '#bce2f7',
        textAlign: 'left'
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
      id: 'input-freq',
      title: '频率输入框',
      tag: 'my-input',
      type: 'vue',
      binfo: { left: 72, top: 156, width: 280, height: 40, angle: 0 },
      props: { modelValue: '42.5' },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [
        {
          id: 'ev-input-arg',
          type: 'input',
          action: 'customCode',
          change_attr: [],
          custom_code:
            "console.log('输入框的值是', $args[0]); $mtEventCallBack('setpoint-input', $args[0])",
          event_flow_ids: [],
          trigger_rule: { trigger_id: '', trigger_attr: '', operator: '=', value: '' }
        }
      ] as any,
      ports: []
    },
    {
      id: 'kpi-setpoint',
      title: '当前设定值指标卡',
      tag: 'mt-kpi-card',
      type: 'vue',
      binfo: { left: 72, top: 236, width: 280, height: 104, angle: 0 },
      props: { title: '已下发频率设定值', value: 42.5, decimals: 1, unit: 'Hz', accent: '#00e5ff' },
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
      id: 'pump-setpoint',
      title: '受控变频泵',
      tag: 'device-pump',
      type: 'custom-svg',
      binfo: { left: 146, top: 382, width: 126, height: 84, angle: 0 },
      label: { text: '1# 恒压变频泵', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { status: 'run', freq: 42.5 },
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
      id: 'gauge-setpoint',
      title: '频率表盘',
      tag: 'mt-gauge-chart',
      type: 'vue',
      binfo: { left: 520, top: 130, width: 320, height: 290, angle: 0 },
      props: {
        title: '目标频率反馈表盘',
        value: 42.5,
        min: 0,
        max: 50,
        decimals: 1,
        unit: 'Hz',
        warnThreshold: 45,
        dangerThreshold: 49,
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
      ports: []
    }
  ]
};

function onArgCallback(type: string, argVal: unknown) {
  if (type !== 'setpoint-input') return;
  argHistory.value.unshift({
    time: new Date().toTimeString().slice(0, 8),
    val: argVal
  });
  argHistory.value.splice(8);
  const num = Number(argVal);
  if (Number.isFinite(num)) {
    const clamped = Math.max(0, Math.min(50, num));
    previewRef.value?.setItemAttrByID('kpi-setpoint', 'props.value.val', clamped);
    previewRef.value?.setItemAttrByID('gauge-setpoint', 'props.value.val', clamped);
    previewRef.value?.setItemAttrByID('pump-setpoint', 'props.freq.val', clamped);
    previewRef.value?.setItemAttrByID(
      'pump-setpoint',
      'props.status.val',
      clamped > 0 ? 'run' : 'stop'
    );
  }
}

async function switchToEdit() {
  mode.value = 'edit';
  await nextTick();
  editRef.value?.setImportJson(JSON.parse(JSON.stringify(scene)));
}
</script>

<style scoped>
.args-layout {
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

.edit-pane {
  width: 100%;
  height: 100%;
  background: #050b14;
}

.monitor-pane {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  box-sizing: border-box;
  background: #061425;
  border-left: 1px solid rgba(56, 146, 206, 0.26);
  overflow-y: auto;
}

.pane-card {
  padding: 14px;
  border-radius: 6px;
  border: 1px solid rgba(56, 146, 206, 0.26);
  background: rgba(9, 28, 48, 0.86);
}

.pane-card h3 {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: #d0edff;
}

.pane-card h3 code {
  color: #4ee6ff;
}

.hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: #88aec8;
}

.arg-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.arg-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  background: rgba(5, 18, 32, 0.85);
  border: 1px solid rgba(48, 122, 172, 0.22);
  font-size: 12px;
}

.arg-time {
  color: #7eaac8;
  font-family: 'Bahnschrift', Consolas, monospace;
}

.arg-row code {
  color: #4df3b5;
  font-family: Consolas, monospace;
}

.code-box {
  margin: 0;
  padding: 10px;
  border-radius: 4px;
  background: rgba(4, 14, 26, 0.9);
  color: #9ed4f5;
  font-family: Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.55;
  overflow-x: auto;
}

.mode-btn {
  padding: 6px 13px;
  border-radius: 5px;
  border: 1px solid rgba(68, 158, 218, 0.36);
  background: rgba(10, 34, 58, 0.78);
  color: #b4dbf5;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.mode-btn.active {
  color: #ffffff;
  border-color: #00e5ff;
  background: linear-gradient(135deg, rgba(0, 180, 235, 0.42), rgba(0, 110, 210, 0.48));
}
</style>
