# 从业务页面修改画面属性

值班人员点击业务页面的“模拟超压”，预览中的压力表应立刻变红。已知画面里压力表的实例 ID 时，可以直接修改它的 `value`。例如从水处理设备拖入压力表，记下实际 ID，下面以 `outlet-gauge` 为例。

~~~vue
<script setup lang="ts">
import { ref } from 'vue';
import { MtPreview, type IExportJson } from 'maotu';

defineProps<{ scene: IExportJson }>();
const preview = ref<InstanceType<typeof MtPreview>>();

function setPressure(value: number) {
  return preview.value?.setItemAttrByID('outlet-gauge', 'props.value.val', value);
}
</script>

<template>
  <button @click="setPressure(0.49)">正常 · 0.49 MPa</button>
  <button @click="setPressure(0.6)">超压 · 0.60 MPa</button>
  <div style="height: 70vh"><MtPreview ref="preview" :export-json="scene" /></div>
</template>
~~~

水处理压力表把 `value` 绑定到圆弧的进度、颜色和中央读数。两次按键切换时使用的是同一个设备实例。

| 要改的内容 | 如何寻址 |
| --- | --- |
| 图元的压力值 | `props.value.val`。图元注册属性的当前值保存在 `val`。 |
| 图元的位置 | `binfo.left`、`binfo.top`，单位为画布像素。 |
| 组合中的子图元 | 在调用末尾加 `{ deep: true }`，并传入子图元自己的 ID。 |
| 多个图元或属性 | 用 `setItemAttrs([{ id, key, val }])` 批量写入。逐次调用 `setItemAttrByID` 可触发对应全局属性事件。 |

现场系统如果给出的是点位名而非图元 ID，可以让设计人员在编辑器建立映射，宿主只推送点位。[设备绑定](/guide/advanced/device-bind)
