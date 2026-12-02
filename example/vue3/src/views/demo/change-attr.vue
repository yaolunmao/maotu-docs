<template>
  <demo-frame
    category="无代码交互"
    title="内置条件事件 · 零代码更改关联图元属性 (changeAttr)"
    subtitle="无需编写任何外部 JS，完全依靠图元自身的事件条件判断 (trigger_rule) 联动阀门、风机、管道与状态指示牌"
  >
    <template #actions>
      <button
        type="button"
        class="mode-btn"
        :class="{ active: mode === 'preview' }"
        @click="mode = 'preview'"
      >
        运行态直接点击体验
      </button>
      <button
        type="button"
        class="mode-btn"
        :class="{ active: mode === 'edit' }"
        @click="switchToEdit"
      >
        在编辑器查看事件规则
      </button>
    </template>

    <div v-if="mode === 'preview'" class="preview-stage">
      <mt-preview :export-json="scene" fit="contain" />
    </div>
    <div v-else class="edit-stage">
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
const editRef = ref<InstanceType<typeof MtEdit>>();
const COMMON = { val: '', delay: 'delay-0s', speed: 'slow', repeat: 'infinite' };
const valveDef = waterDevices.find((d) => d.id === 'device-valve')!;

const scene: IExportJson = {
  canvasCfg: {
    width: 1120,
    height: 620,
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
  components: waterDevices.filter((d) =>
    ['device-valve', 'device-fan', 'device-tank'].includes(d.id)
  ),
  json: [
    // 左卡：阀门与管道流态零代码互锁
    {
      id: 'panel-valve',
      title: '阀门联动面板',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 28, top: 28, width: 516, height: 564, angle: 0 },
      props: { title: '场景一 · 阀门开关零代码联动管道流态', accent: '#00e5ff' },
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
      id: 'badge-valve',
      title: '管路状态牌',
      tag: 'mt-status-badge',
      type: 'vue',
      binfo: { left: 320, top: 34, width: 200, height: 28, angle: 0 },
      props: {
        label: '管路',
        statusText: '导通送水中',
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
      id: 'tank-src',
      title: '原水箱',
      tag: 'device-tank',
      type: 'custom-svg',
      binfo: { left: 76, top: 150, width: 100, height: 196, angle: 0 },
      props: { level: 74, alarm: false },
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
      id: 'valve-target',
      title: '受控电动阀',
      tag: 'device-valve',
      type: 'custom-svg',
      binfo: { left: 268, top: 250 - 104 / 3, width: 104, height: 52, angle: 0 },
      label: { text: '受控电动阀 · XV-01', position: 'bottom', color: '#9bc8e6', font_size: 14 },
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
      id: 'pipe-before',
      title: '阀前管',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 176, top: 248, width: 92, height: 2, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 92, y: 2 }
        ],
        bind_anchors: {
          start: { id: 'tank-src', type: 'rc' },
          end: { id: 'valve-target', type: 'in' }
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
      id: 'pipe-after',
      title: '阀后管',
      tag: 'sys-line',
      type: 'sys-line',
      binfo: { left: 372, top: 250, width: 136, height: 0, angle: 0 },
      props: {
        type: 'orthogonal',
        line_style: 'pipe',
        pipe_width: 10,
        pipe_color: '#41617c',
        fluid_color: '#28c8ee',
        flow_state: 'flow',
        point_position: [
          { x: 0, y: 0 },
          { x: 136, y: 0 }
        ],
        bind_anchors: { start: { id: 'valve-target', type: 'out' }, end: null }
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
      id: 'btn-toggle-valve',
      title: '切换阀门按钮',
      tag: 'sys-button-vue',
      type: 'vue',
      binfo: { left: 166, top: 438, width: 240, height: 48, angle: 0 },
      props: { text: '点击关断电动阀与水流', type: 'primary', round: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [
        {
          id: 'rule-close',
          type: 'click',
          action: 'changeAttr',
          change_attr: [
            {
              id: 'c1',
              target_id: 'valve-target',
              target_attr: 'props.open.val',
              target_value: false
            },
            {
              id: 'c2',
              target_id: 'pipe-after',
              target_attr: 'props.flow_state.val',
              target_value: 'empty'
            },
            {
              id: 'c3',
              target_id: 'badge-valve',
              target_attr: 'props.level.val',
              target_value: 'fault'
            },
            {
              id: 'c4',
              target_id: 'badge-valve',
              target_attr: 'props.statusText.val',
              target_value: '阀门已关断'
            },
            {
              id: 'c5',
              target_id: 'btn-toggle-valve',
              target_attr: 'props.text.val',
              target_value: '点击开启电动阀恢复送水'
            }
          ],
          custom_code: '',
          event_flow_ids: [],
          trigger_rule: {
            trigger_id: 'valve-target',
            trigger_attr: 'props.open.val',
            operator: '=',
            value: true
          }
        },
        {
          id: 'rule-open',
          type: 'click',
          action: 'changeAttr',
          change_attr: [
            {
              id: 'o1',
              target_id: 'valve-target',
              target_attr: 'props.open.val',
              target_value: true
            },
            {
              id: 'o2',
              target_id: 'pipe-after',
              target_attr: 'props.flow_state.val',
              target_value: 'flow'
            },
            {
              id: 'o3',
              target_id: 'badge-valve',
              target_attr: 'props.level.val',
              target_value: 'run'
            },
            {
              id: 'o4',
              target_id: 'badge-valve',
              target_attr: 'props.statusText.val',
              target_value: '导通送水中'
            },
            {
              id: 'o5',
              target_id: 'btn-toggle-valve',
              target_attr: 'props.text.val',
              target_value: '点击关断电动阀与水流'
            }
          ],
          custom_code: '',
          event_flow_ids: [],
          trigger_rule: {
            trigger_id: 'valve-target',
            trigger_attr: 'props.open.val',
            operator: '=',
            value: false
          }
        }
      ] as any,
      ports: []
    },

    // 右卡：鼓风机启停与转速档位切换
    {
      id: 'panel-fan',
      title: '风机控制面板',
      tag: 'mt-tech-panel',
      type: 'vue',
      binfo: { left: 572, top: 28, width: 520, height: 564, angle: 0 },
      props: { title: '场景二 · 鼓风机启停与强风档位零代码切换', accent: '#3dffb0' },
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
      id: 'badge-fan',
      title: '风机状态',
      tag: 'mt-status-badge',
      type: 'vue',
      binfo: { left: 868, top: 34, width: 200, height: 28, angle: 0 },
      props: {
        label: '鼓风机',
        statusText: '常规运行',
        level: 'run',
        customColor: '#3dffb0',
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
      id: 'fan-target',
      title: '曝气鼓风机',
      tag: 'device-fan',
      type: 'custom-svg',
      binfo: { left: 762, top: 158, width: 140, height: 140, angle: 0 },
      label: { text: '罗茨鼓风机 · BF-101', position: 'bottom', color: '#9bc8e6', font_size: 14 },
      props: { running: true, speed: 3, bladeColor: '#82e7ff' },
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
      id: 'btn-fan-power',
      title: '风机启停',
      tag: 'sys-button-vue',
      type: 'vue',
      binfo: { left: 626, top: 438, width: 190, height: 48, angle: 0 },
      props: { text: '停止鼓风机', type: 'warning', round: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [
        {
          id: 'fan-stop',
          type: 'click',
          action: 'changeAttr',
          change_attr: [
            {
              id: 'fs1',
              target_id: 'fan-target',
              target_attr: 'props.running.val',
              target_value: false
            },
            {
              id: 'fs2',
              target_id: 'badge-fan',
              target_attr: 'props.level.val',
              target_value: 'standby'
            },
            {
              id: 'fs3',
              target_id: 'badge-fan',
              target_attr: 'props.statusText.val',
              target_value: '已停机待命'
            },
            {
              id: 'fs4',
              target_id: 'btn-fan-power',
              target_attr: 'props.text.val',
              target_value: '启动鼓风机'
            }
          ],
          custom_code: '',
          event_flow_ids: [],
          trigger_rule: {
            trigger_id: 'fan-target',
            trigger_attr: 'props.running.val',
            operator: '=',
            value: true
          }
        },
        {
          id: 'fan-start',
          type: 'click',
          action: 'changeAttr',
          change_attr: [
            {
              id: 'fa1',
              target_id: 'fan-target',
              target_attr: 'props.running.val',
              target_value: true
            },
            {
              id: 'fa2',
              target_id: 'badge-fan',
              target_attr: 'props.level.val',
              target_value: 'run'
            },
            {
              id: 'fa3',
              target_id: 'badge-fan',
              target_attr: 'props.statusText.val',
              target_value: '常规运行'
            },
            {
              id: 'fa4',
              target_id: 'btn-fan-power',
              target_attr: 'props.text.val',
              target_value: '停止鼓风机'
            }
          ],
          custom_code: '',
          event_flow_ids: [],
          trigger_rule: {
            trigger_id: 'fan-target',
            trigger_attr: 'props.running.val',
            operator: '=',
            value: false
          }
        }
      ] as any,
      ports: []
    },
    {
      id: 'btn-fan-boost',
      title: '高速强风档',
      tag: 'sys-button-vue',
      type: 'vue',
      binfo: { left: 846, top: 438, width: 196, height: 48, angle: 0 },
      props: { text: '切换 9 档高速强风', type: 'success', round: false },
      resize: true,
      rotate: false,
      lock: false,
      active: false,
      hide: false,
      common_animations: { ...COMMON },
      events: [
        {
          id: 'fan-fast',
          type: 'click',
          action: 'changeAttr',
          change_attr: [
            {
              id: 'ff1',
              target_id: 'fan-target',
              target_attr: 'props.running.val',
              target_value: true
            },
            { id: 'ff2', target_id: 'fan-target', target_attr: 'props.speed.val', target_value: 9 },
            {
              id: 'ff3',
              target_id: 'fan-target',
              target_attr: 'props.bladeColor.val',
              target_value: '#3dffb0'
            },
            {
              id: 'ff4',
              target_id: 'badge-fan',
              target_attr: 'props.statusText.val',
              target_value: '9 档强风运行'
            },
            {
              id: 'ff5',
              target_id: 'btn-fan-boost',
              target_attr: 'props.text.val',
              target_value: '恢复 3 档常规风速'
            }
          ],
          custom_code: '',
          event_flow_ids: [],
          trigger_rule: {
            trigger_id: 'fan-target',
            trigger_attr: 'props.speed.val',
            operator: '!=',
            value: 9
          }
        },
        {
          id: 'fan-norm',
          type: 'click',
          action: 'changeAttr',
          change_attr: [
            { id: 'fn1', target_id: 'fan-target', target_attr: 'props.speed.val', target_value: 3 },
            {
              id: 'fn2',
              target_id: 'fan-target',
              target_attr: 'props.bladeColor.val',
              target_value: '#82e7ff'
            },
            {
              id: 'fn3',
              target_id: 'badge-fan',
              target_attr: 'props.statusText.val',
              target_value: '常规运行'
            },
            {
              id: 'fn4',
              target_id: 'btn-fan-boost',
              target_attr: 'props.text.val',
              target_value: '切换 9 档高速强风'
            }
          ],
          custom_code: '',
          event_flow_ids: [],
          trigger_rule: {
            trigger_id: 'fan-target',
            trigger_attr: 'props.speed.val',
            operator: '=',
            value: 9
          }
        }
      ] as any,
      ports: []
    }
  ]
};

async function switchToEdit() {
  mode.value = 'edit';
  await nextTick();
  editRef.value?.setImportJson(JSON.parse(JSON.stringify(scene)));
}
</script>

<style scoped>
.preview-stage {
  width: 100%;
  height: 100%;
  padding: 18px;
  box-sizing: border-box;
  display: flex;
  background: radial-gradient(circle at 50% 45%, #082038, #030b16 75%);
}

.edit-stage {
  width: 100%;
  height: 100%;
  background: #050b14;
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
