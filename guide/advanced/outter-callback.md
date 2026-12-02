# 点击设备，打开业务系统的详情

组态画面负责告诉宿主“点了哪台设备”。设备详情、工单和权限检查可以继续使用业务系统已有的页面。

## 由图元发出回调

选中图元，新增单击事件，行为选「自定义代码」。把下面一行放入代码栏。

~~~js
$mtEventCallBack('open-device', $item_info.id)
~~~

![图元的单击事件可配置为向宿主传回参数](/advanced/event-callback1.png)

## 在预览宿主接收

~~~vue
<script setup lang="ts">
import { ref } from 'vue';
import { MtPreview, type IExportJson } from 'maotu';
defineProps<{ scene: IExportJson }>();
const selectedId = ref('');

function onCallback(type: string, id: unknown) {
  if (type === 'open-device' && typeof id === 'string') selectedId.value = id;
}
</script>

<template>
  <div style="height: 70vh">
    <MtPreview :export-json="scene" code-execution="sandbox" @on-event-call-back="onCallback" />
  </div>
  <aside v-if="selectedId">已选设备 {{ selectedId }}</aside>
</template>
~~~

第一个参数是事件名，后续参数由图元调用时传入。本例传的是 ID，也可以在宿主据此查设备台账。沙箱支持这个回调；禁用自定义代码时，这段脚本会跳过。

若想直接在画面里进行故障演练、消警复位或手控接管，可以给设备配置内置「设备操控面板」，宿主监听 `@device-control` 接收操作事件。[设备操控与调试](/guide/current/runtime)
