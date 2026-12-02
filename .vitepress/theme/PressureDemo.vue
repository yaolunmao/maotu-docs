<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import gauge from './pressure-gauge.json';

const presets = [32, 55, 78];
const tick = ref(gauge.initial);
const face = ref<HTMLElement>();
const frame = computed(() => gauge.steps[tick.value]);
const colorNames: Record<string, string> = {
  '#00e5ff': '青色 · 正常', '#ffab00': '橙色 · 预警', '#ff1744': '红色 · 高压'
};

// SVG 只在初始渲染时插入一次，此后只更新两处节点上的三个绑定值。
onMounted(() => {
  const arc = face.value!.querySelector('[data-pressure-arc]')!;
  const number = face.value!.querySelector('[data-pressure-value]')!;
  watch(frame, ([length, color, reading]) => {
    arc.setAttribute('stroke-dasharray', length);
    arc.setAttribute('stroke', color);
    number.textContent = reading;
  }, { immediate: true });
});
</script>

<template>
  <figure class="pressure-demo">
    <div ref="face" class="pressure-face" role="img"
      :aria-label="'压力表显示 ' + frame[2] + ' MPa，' + colorNames[frame[1]]"
      v-html="gauge.svg" />
    <figcaption class="pressure-controls">
      <p class="pressure-title">试着改变压力值</p>
      <label class="pressure-slider">
        压力 <strong>{{ (tick / 100).toFixed(2) }} MPa</strong>
        <input v-model.number="tick" type="range" min="0" max="100" step="1"
          :aria-valuetext="(tick / 100).toFixed(2) + ' MPa'" />
      </label>
      <div class="pressure-steps" role="group" aria-label="快速选择压力值">
        <button v-for="step in presets" :key="step" type="button"
          :aria-pressed="tick === step" @click="tick = step">{{ (step / 100).toFixed(2) }} MPa</button>
      </div>
      <p class="pressure-result">圆弧走过量程的 {{ tick }}% · {{ colorNames[frame[1]] }}</p>
    </figcaption>
  </figure>
</template>

<style scoped>
.pressure-demo {
  display: flex; align-items: stretch; margin: 20px 0 28px; overflow: hidden;
  border: 1px solid var(--vp-c-divider); border-radius: 12px;
}
.pressure-face {
  display: grid; place-items: center; flex: 0 1 38%; min-width: 130px;
  background: radial-gradient(ellipse at center, #13394d, #081723 85%); padding: 20px;
}
.pressure-face :deep(svg) { width: min(100%, 168px); height: auto; aspect-ratio: 1; margin: 0; }
.pressure-controls { flex: 1; padding: 20px; align-self: center; }
.pressure-controls p { margin: 0 0 9px; }
.pressure-controls .pressure-title { font-size: 1.12rem; font-weight: 650; color: var(--vp-c-text-1); }
.pressure-controls .pressure-result { font-size: .9rem; margin: 12px 0 0; }
.pressure-slider { display: block; font-size: .9rem; }
.pressure-slider strong { float: right; font-variant-numeric: tabular-nums; }
.pressure-slider input { display: block; width: 100%; height: 28px; accent-color: var(--vp-c-brand-1); }
.pressure-steps { display: flex; flex-wrap: wrap; gap: 6px; }
.pressure-steps button {
  font-size: .88rem; padding: 5px 9px; border-radius: 6px;
  border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-soft); color: var(--vp-c-text-1);
}
.pressure-steps button[aria-pressed="true"] { color: var(--vp-c-brand-1); border-color: currentColor; font-weight: 650; }
.pressure-steps button:focus-visible, .pressure-slider input:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 580px) {
  .pressure-demo { display: block; }
  .pressure-face { min-width: 0; padding: 14px; }
  .pressure-face :deep(svg) { width: 124px; }
  .pressure-controls { padding: 15px 16px; }
}
</style>
