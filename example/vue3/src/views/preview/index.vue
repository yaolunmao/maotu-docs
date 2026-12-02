<template>
  <main class="preview-page">
    <mt-preview ref="MtPreviewRef" v-bind="executionOptions" @on-event-call-back="onEventCallBack" />
  </main>
</template>
<script setup lang="ts">
import { MtPreview } from 'maotu';
import { readEditorPreviewOptions } from '@/views/editor-preview';

import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
const executionOptions = readEditorPreviewOptions();
const MtPreviewRef = ref<InstanceType<typeof MtPreview>>();
const onEventCallBack = (type: string, item_id: string) => {
  console.log(type, item_id);

  if (type == 'test-dialog') {
    ElMessage.success(`获取到了id:${item_id}`);
  }
};
onMounted(() => {
  const stored = sessionStorage.getItem('exportJson');
  if (stored) MtPreviewRef.value?.setImportJson(JSON.parse(stored));
});
</script>

<style scoped>
.preview-page {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
