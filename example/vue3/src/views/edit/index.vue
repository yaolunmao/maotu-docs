<script setup lang="ts">
import { MtEdit, type CodeExecutionOptions, type IExportJson } from 'maotu';
import { saveEditorPreview } from '@/views/editor-preview';
import { useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { scadaScene } from '@/components/test/scada-demo/scene';

const router = useRouter();
const editor = ref<InstanceType<typeof MtEdit>>();

const editorHost = ref<HTMLElement>();

onMounted(() => {
  const canvasCfg = { ...scadaScene.canvasCfg };
  const viewport = editorHost.value?.querySelector('main');
  if (viewport && viewport.clientWidth > 0 && viewport.clientHeight > 0) {
    const { clientWidth, clientHeight } = viewport;
    const scale = Math.min(clientWidth / canvasCfg.width, clientHeight / canvasCfg.height) * 0.96;
    canvasCfg.scale = scale;
    canvasCfg.drag_offset = {
      x: Math.round((clientWidth - canvasCfg.width * scale) / 2),
      y: Math.round((clientHeight - canvasCfg.height * scale) / 2)
    };
  }
  editor.value?.setImportJson({ ...scadaScene, canvasCfg });
});

const onPreviewClick = (exportJson: IExportJson, _thumbnail?: string, options?: CodeExecutionOptions) => {
  saveEditorPreview(exportJson, options);
  const routeUrl = router.resolve({
    name: 'preview'
  });
  window.open(routeUrl.href, '_blank');
};
const onSaveClick = (e: IExportJson) => {
  console.log(e, '这是要保存的数据');
};
const onReturnClick = () => {
  router.go(-1);
};

const onItemResizeDone = (e: any) => {
  console.log('onItemResizeDone', e);
};
</script>

<template>
  <div ref="editorHost" class="w-1/1 h-100vh">
    <mt-edit ref="editor" :use-thumbnail="true" @on-preview-click="onPreviewClick" @on-return-click="onReturnClick"
      @on-save-click="onSaveClick" @on-item-resize-done="onItemResizeDone"></mt-edit>
  </div>
</template>

<style scoped></style>
