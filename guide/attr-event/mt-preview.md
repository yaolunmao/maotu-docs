# MtPreview：加载画面，接收现场数据

当业务系统收到一条压力数据，运行页面要先回答两个问题：哪个点位发生了变化，画面里有哪些图元绑定了这个点位？在编辑器里保存好绑定后，预览可以直接按点位 ID 更新设备。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MtPreview, type IExportJson } from 'maotu';

defineProps<{ scene: IExportJson }>();
const preview = ref<InstanceType<typeof MtPreview>>();

function receivePressure(mpa: number) {
  preview.value?.setDevicePointByID('outlet.pressure', mpa);
}
defineExpose({ receivePressure });
</script>

<template>
  <div style="height: 70vh">
    <MtPreview ref="preview" :export-json="scene" fit="contain" />
  </div>
</template>
```

上例假设画面已把 `outlet.pressure` 绑定到压力表的 `props.value.val`。如果画面自身配置了数据源，预览组件会采集并更新绑定。宿主已有采集服务时，可以像示例这样传入点位值。[数据接入实测](/guide/current/data)

## 显示与调试

| 需要什么 | 属性 | 默认行为 |
| --- | --- | --- |
| 加载一幅画面 | `exportJson` | 传入编辑器导出的 JSON |
| 适应容器 | `fit` | 读取画面设置，支持 `none / contain / cover / fill / width` |
| 平移、缩放、悬浮提示 | `canDrag`、`canZoom`、`showPopover` | 前两项开启，悬浮提示关闭 |
| 手动改值验证 | `debug`、`debugScenarios` | 调试抽屉默认关闭，场景由宿主提供 |
| 运行时注入 MQTT 凭据 | `mqttCredentials` | 连接时按需调用宿主函数 |
| 执行画面脚本 | `codeExecution`、`codeTimeoutMs` | 默认 `enabled`，沙箱超时默认 1000 ms |

## 方法

- `setImportJson(scene)` 在已挂载的实例中切换画面。
- `setDevicePointByID(pointId, value)` 将数值送到所有绑定此点位的属性。
- `getItemAttrByID(id, path)` 和 `setItemAttrByID(id, path, value)` 按画面实例 ID 读写属性。需要查找组合内设备时可传入 `{ deep: true }`。
- `setItemAttrs(changes)` 批量修改属性。要触发全局 `setItemAttrByID` 事件，请逐项调用对应方法。
- `startDataSources()`、`stopDataSources()` 管理当前画面的内置采集。

## 把运行情况传给业务系统

`@data-source-status` 和 `@data-source-data` 分别报告连接状态和数据；`@debug-pause-change` 可让宿主暂停自己的推送。通过 `@device-control` 接收面板操作，再由业务系统决定如何下发现场命令。`@on-event-call-back` 接收画面脚本传给宿主的回调参数，`@custom-code-blocked` 报告被阻止的脚本。[设备操控与故障处置](/guide/current/runtime) · [脚本执行方式](/guide/current/integration)
