<template>
  <div class="demo-shell">
    <header class="shell-header">
      <div class="shell-left">
        <button type="button" class="back-btn" @click="router.push({ name: 'demo' })">
          <span aria-hidden="true">←</span>
          <span>演示中心</span>
        </button>
        <span v-if="category" class="shell-cat">{{ category }}</span>
        <h1 class="shell-title">{{ title }}</h1>
        <span v-if="subtitle" class="shell-sub">{{ subtitle }}</span>
      </div>
      <div class="shell-actions">
        <slot name="actions" />
      </div>
    </header>
    <div class="shell-body">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

defineProps<{
  title: string;
  category?: string;
  subtitle?: string;
}>();

const router = useRouter();
</script>

<style scoped>
.demo-shell {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #040d1a;
  color: #e2f2ff;
  font-family: 'Microsoft YaHei', 'PingFang SC', system-ui, sans-serif;
}

.shell-header {
  flex: none;
  min-height: 54px;
  padding: 8px 18px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: linear-gradient(90deg, #081d33, #061526 60%, #081b30);
  border-bottom: 1px solid rgba(56, 152, 216, 0.3);
  box-shadow: 0 4px 18px rgba(0, 8, 20, 0.45);
  z-index: 10;
}

.shell-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 5px;
  border: 1px solid rgba(72, 168, 228, 0.36);
  background: rgba(12, 40, 66, 0.72);
  color: #bce4fa;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background-color 0.2s,
    color 0.2s;
}

.back-btn:hover {
  border-color: #00e5ff;
  background: rgba(16, 58, 92, 0.9);
  color: #ffffff;
}

.shell-cat {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #4ee6ff;
  background: rgba(0, 215, 255, 0.12);
  border: 1px solid rgba(0, 229, 255, 0.3);
}

.shell-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #f0faff;
  white-space: nowrap;
}

.shell-sub {
  font-size: 12.5px;
  color: #84abc6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shell-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.shell-body {
  flex: 1;
  min-height: 0;
  display: flex;
  position: relative;
}
</style>
