<template>
  <demo-frame
    category="交互集成"
    title="图元点击回调宿主项目函数 ($mtEventCallBack)"
    subtitle="在图元自定义代码中调用 $mtEventCallBack(type, $item_info)，宿主页面通过 @on-event-call-back 接收指令或打开业务弹窗"
  >
    <template #actions>
      <button
        type="button"
        class="mode-btn"
        :class="{ active: mode === 'preview' }"
        @click="mode = 'preview'"
      >
        运行态交互体验
      </button>
      <button
        type="button"
        class="mode-btn"
        :class="{ active: mode === 'edit' }"
        @click="switchToEdit"
      >
        在编辑器查看配置
      </button>
    </template>

    <div v-if="mode === 'preview'" class="cb-layout">
      <div class="stage-pane">
        <mt-preview
          ref="previewRef"
          :export-json="scene"
          fit="contain"
          @on-event-call-back="onEventCallBack"
        />
      </div>

      <aside class="log-pane">
        <section class="pane-card">
          <h3>宿主页面收到的回调日志</h3>
          <p class="hint">点击左侧画布中的操作按钮或水泵图元即可触发回调：</p>
          <div class="cb-list">
            <div v-for="(entry, i) in logs" :key="i" class="cb-item">
              <div class="cb-top">
                <span class="cb-type">{{ entry.type }}</span>
                <span class="cb-time">{{ entry.time }}</span>
              </div>
              <div class="cb-meta">
                触发图元：{{ entry.title }} (<code>{{ entry.id }}</code
                >)
              </div>
              <div class="cb-desc">{{ entry.summary }}</div>
            </div>
          </div>
        </section>

        <section class="pane-card">
          <h3>画布事件自定义代码示例</h3>
          <pre class="code-box">
// 按钮 click 事件 -> 自定义代码：
$mtEventCallBack('toggle-pump', $item_info)

// 宿主 Vue 组件监听：
&lt;mt-preview @on-event-call-back="onCallback" /&gt;</pre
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
import { ElMessage } from 'element-plus';
import { MtEdit, MtPreview, type IExportJson } from 'maotu';
import { waterDevices } from '@/components/test/devices/water';
import DemoFrame from './components/demo-frame.vue';

const mode = ref<'preview' | 'edit'>('preview');
const previewRef = ref<InstanceType<typeof MtPreview>>();
const editRef = ref<InstanceType<typeof MtEdit>>();
const pumpRunning = ref(true);
const valveOpen = ref(true);

const logs = ref([
  {
    time: new Date().toTimeString().slice(0, 8),
    type: 'ready',
    id: 'pump-cb',
    title: '系统初始化',
    summary: '等待用户点击画布按钮触发 $mtEventCallBack...'
  }
]);

const COMMON = { val: '', delay: 'delay-0s', speed: 'slow', repeat: 'infinite' };
const valveDef = waterDevices.find((d) => d.id === 'device-valve')!;

const makeCallbackEvent = (id: string, eventType: string) => [
  {
    id,
    type: 'click' as const,
    action: 'customCode' as const,
    change_attr: [],
    custom_code: `$mtEventCallBack('${eventType}', $item_info)`,
    event_flow_ids: [],
    trigger_rule: { trigger_id: '', trigger_attr: '', operator: '=' as const, value: '' }
  }
];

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
  components: waterDevices.filter((d) => ['device-pump', 'device-valve'].includes(d.id)),
  json: [
    {
      id: 'panel-cb',
      title: '远程操作台',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 24, top: 24, width: 932, height: 512, angle: 0 },
      props: { title: '泵房远程操作台 · 点击下方按钮或设备触发外部回调', accent: '#00e5ff' },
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
      id: 'badge-cb',
      title: '状态指示',
      tag: 'mt-status-badge',
      type: 'vue',
      binfo: { left: 730, top: 30, width: 200, height: 30, angle: 0 },
      props: {
        label: '远控通道',
        statusText: '就绪可下发',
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
      id: 'valve-cb',
      title: '进水电动阀',
      tag: 'device-valve',
      type: 'custom-svg',
      binfo: { left: 230, top: 253 - 110 / 3, width: 110, height: 55, angle: 0 },
      label: { text: '点击阀门也可回调台账', position: 'top', color: '#8ec5e6', font_size: 13 },
      props: { open: true },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: makeCallbackEvent('ev-valve-inspect', 'inspect-device') as any,
      ports: (valveDef.ports as any) ?? []
    },
    {
      id: 'pump-cb',
      title: '1# 远控主泵',
      tag: 'device-pump',
      type: 'custom-svg',
      binfo: { left: 530, top: 211, width: 126, height: 84, angle: 0 },
      label: { text: '点击主泵查看实时档案', position: 'top', color: '#8ec5e6', font_size: 13 },
      props: { status: 'run', freq: 45 },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: makeCallbackEvent('ev-pump-inspect', 'inspect-device') as any,
      ports: []
    },
    {
      id: 'pipe-cb-1',
      title: '连接管',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 340, top: 253, width: 190, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 190, y: 0 }
        ],
        bind_anchors: { start: { id: 'valve-cb', type: 'out' }, end: { id: 'pump-cb', type: 'lc' } }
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
      id: 'btn-pump',
      title: '启停主泵按钮',
      tag: 'sys-button-vue',
      type: 'vue',
      binfo: { left: 140, top: 400, width: 200, height: 46, angle: 0 },
      props: { text: '远控指令：启停 1# 主泵', type: 'primary', round: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: makeCallbackEvent('ev-toggle-pump', 'toggle-pump') as any,
      ports: []
    },
    {
      id: 'btn-valve',
      title: '开关阀门按钮',
      tag: 'sys-button-vue',
      type: 'vue',
      binfo: { left: 390, top: 400, width: 200, height: 46, angle: 0 },
      props: { text: '远控指令：开关电动阀', type: 'success', round: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: makeCallbackEvent('ev-toggle-valve', 'toggle-valve') as any,
      ports: []
    },
    {
      id: 'btn-inspect',
      title: '调阅设备台账',
      tag: 'sys-button-vue',
      type: 'vue',
      binfo: { left: 640, top: 400, width: 200, height: 46, angle: 0 },
      props: { text: '业务联动：调阅巡检工单', type: 'warning', round: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: makeCallbackEvent('ev-workorder', 'open-workorder') as any,
      ports: []
    }
  ]
};

function onEventCallBack(type: string, item: any) {
  let summary = '';
  if (type === 'toggle-pump') {
    pumpRunning.value = !pumpRunning.value;
    previewRef.value?.setItemAttrByID(
      'pump-cb',
      'props.status.val',
      pumpRunning.value ? 'run' : 'stop'
    );
    previewRef.value?.setItemAttrByID(
      'pipe-cb-1',
      'props.flow_state.val',
      pumpRunning.value && valveOpen.value ? 'flow' : 'empty'
    );
    summary = `宿主执行远控：1# 主泵已切换为「${pumpRunning.value ? '运行' : '停机'}」`;
  } else if (type === 'toggle-valve') {
    valveOpen.value = !valveOpen.value;
    previewRef.value?.setItemAttrByID('valve-cb', 'props.open.val', valveOpen.value);
    previewRef.value?.setItemAttrByID(
      'pipe-cb-1',
      'props.flow_state.val',
      pumpRunning.value && valveOpen.value ? 'flow' : 'empty'
    );
    summary = `宿主执行远控：进水电动阀已「${valveOpen.value ? '开启' : '关断'}」`;
  } else {
    summary = `宿主收到设备档案请求，坐标 (${item?.binfo?.left}, ${item?.binfo?.top})`;
  }
  logs.value.unshift({
    time: new Date().toTimeString().slice(0, 8),
    type,
    id: item?.id ?? '-',
    title: item?.title ?? '图元',
    summary
  });
  logs.value.splice(6);
  ElMessage.success(`[回调 ${type}] ${summary}`);
}

async function switchToEdit() {
  mode.value = 'edit';
  await nextTick();
  editRef.value?.setImportJson(JSON.parse(JSON.stringify(scene)));
}
</script>

<style scoped>
.cb-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 370px;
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

.log-pane {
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

.hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: #88aec8;
}

.cb-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cb-item {
  padding: 8px 10px;
  border-radius: 5px;
  background: rgba(5, 18, 32, 0.85);
  border-left: 3px solid #00e5ff;
}

.cb-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cb-type {
  font-family: Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  color: #4df3b5;
}

.cb-time {
  font-family: 'Bahnschrift', Consolas, monospace;
  font-size: 11.5px;
  color: #7eaac8;
}

.cb-meta {
  margin-top: 4px;
  font-size: 12px;
  color: #b7daf0;
}

.cb-meta code {
  color: #5ee7ff;
}

.cb-desc {
  margin-top: 3px;
  font-size: 12px;
  color: #8cb2cc;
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
