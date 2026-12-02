<template>
  <demo-frame
    category="视口与位号"
    title="预览自适应模式与动态位号标签"
    subtitle="对比 5 种画布适配策略，支持旋转图元标签保持正向及运行时修改标签样式"
  >
    <template #actions>
      <label class="toolbar-field">
        <span>适配方式</span>
        <select v-model="fit" class="cyber-select" data-test="fit-select">
          <option v-for="item in fit_options" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>
      </label>
      <label class="toolbar-field">
        <span>容器尺寸</span>
        <select v-model="size" class="cyber-select" data-test="size-select">
          <option v-for="item in size_options" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>
      </label>
      <button type="button" class="action-btn" data-test="rename-btn" @click="togglePumpTag">
        {{ inMaintenance ? '恢复 1# 泵正常标签' : '标记 1# 泵为检修中' }}
      </button>
    </template>

    <div class="fit-stage">
      <div class="fit-container" data-test="fit-container" :style="container_style">
        <span class="stage-ruler">容器：{{ sizeLabel }} · fit="{{ fit }}"</span>
        <mt-preview
          ref="previewRef"
          :export-json="export_json"
          :fit="fit"
          :can-drag="true"
          :can-zoom="true"
        />
      </div>
    </div>
  </demo-frame>
</template>

<script setup lang="ts">
// 本页面故意没有 provide('mt-request')，用于验证不会出现 injection "mt-request" not found 警告
import { MtPreview, type CanvasFitMode, type IExportJson } from 'maotu';
import { computed, ref } from 'vue';
import { scadaScene } from '@/components/test/scada-demo/scene';
import DemoFrame from './components/demo-frame.vue';

const previewRef = ref<InstanceType<typeof MtPreview>>();
const fit = ref<CanvasFitMode>('contain');
const inMaintenance = ref(false);

const fit_options: { label: string; value: CanvasFitMode }[] = [
  { label: 'contain 等比完整显示', value: 'contain' },
  { label: 'cover 等比铺满(裁切)', value: 'cover' },
  { label: 'fill 拉伸铺满', value: 'fill' },
  { label: 'width 按宽度适配', value: 'width' },
  { label: 'none 原始尺寸(1:1)', value: 'none' }
];
const size = ref('1080*608');
const size_options = [
  { label: '1080 × 608 (16:9 窗口)', value: '1080*608' },
  { label: '铺满可用视口', value: 'full' },
  { label: '800 × 600 (4:3 方屏)', value: '800*600' },
  { label: '1200 × 420 (超宽条屏)', value: '1200*420' },
  { label: '520 × 700 (竖屏终端)', value: '520*700' }
];
const sizeLabel = computed(
  () => size_options.find((item) => item.value === size.value)?.label ?? size.value
);
const container_style = computed(() => {
  if (size.value === 'full') {
    return { width: '100%', height: '100%' };
  }
  const [w, h] = size.value.split('*');
  return { width: `${w}px`, height: `${h}px` };
});

const export_json: IExportJson = JSON.parse(JSON.stringify(scadaScene));
const label_style = {
  color: '#9fd3ff',
  font_size: 13,
  bg_color: 'rgba(6, 36, 68, 0.82)'
};
export_json.json.forEach((f) => {
  const pump_match = /^pump-(\d)$/.exec(f.id);
  if (pump_match) {
    f.label = { show: true, text: `P-10${pump_match[1]}`, position: 'top', ...label_style };
  }
  if (f.id === 'tank') {
    f.label = { text: 'T-01 清水池', position: 'bottom', font_weight: 'bold', ...label_style };
  }
  if (f.id === 'pump-2') {
    f.binfo.angle = 90;
  }
});

const togglePumpTag = () => {
  inMaintenance.value = !inMaintenance.value;
  if (inMaintenance.value) {
    previewRef.value?.setItemAttrByID('pump-1', 'label.text', 'P-101 挂牌检修中');
    previewRef.value?.setItemAttrByID('pump-1', 'label.color', '#ffd166');
  } else {
    previewRef.value?.setItemAttrByID('pump-1', 'label.text', 'P-101');
    previewRef.value?.setItemAttrByID('pump-1', 'label.color', '#9fd3ff');
  }
};
</script>

<style scoped>
.toolbar-field {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: #9dc2dc;
}

.cyber-select {
  padding: 5px 10px;
  border-radius: 5px;
  border: 1px solid rgba(68, 162, 224, 0.38);
  background: #082036;
  color: #eaf8ff;
  font-size: 12.5px;
  outline: none;
  cursor: pointer;
}

.cyber-select:focus {
  border-color: #00e5ff;
}

.action-btn {
  padding: 6px 13px;
  border-radius: 5px;
  border: 1px solid rgba(255, 205, 86, 0.5);
  background: rgba(255, 184, 32, 0.16);
  color: #ffe08a;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.action-btn:hover {
  background: rgba(255, 184, 32, 0.28);
}

.fit-stage {
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #040d1a;
  background-image: linear-gradient(rgba(40, 140, 210, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(40, 140, 210, 0.06) 1px, transparent 1px);
  background-size: 32px 32px;
}

.fit-container {
  position: relative;
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
  border: 1px dashed rgba(0, 229, 255, 0.58);
  box-shadow: 0 16px 44px rgba(0, 8, 22, 0.72);
  background: #020b18;
  overflow: hidden;
  transition:
    width 0.28s ease,
    height 0.28s ease;
}

.stage-ruler {
  position: absolute;
  top: 8px;
  left: 10px;
  z-index: 8;
  pointer-events: none;
  padding: 3px 9px;
  border-radius: 4px;
  font-family: Consolas, monospace;
  font-size: 12px;
  color: #6ce8ff;
  background: rgba(4, 18, 34, 0.86);
  border: 1px solid rgba(0, 229, 255, 0.35);
}
</style>
