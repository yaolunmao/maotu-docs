# mt-edit

`MtEdit` 用于设计画面，导出的 `IExportJson` 可交给 `MtPreview` 加载。

## 常用属性

| 属性 | 用途 | 默认值 |
| --- | --- | --- |
| `historyLimit` | 撤销历史上限 | `100` |
| `useFullScreen` / `useThemeToggle` | 显示全屏与界面主题切换 | `true` |
| `useThumbnail` | 源码演示中显示缩略图操作，npm 模式隐藏此按钮 | `false` |
| `useAiAssistant` | 显示 AI 助手入口 | `true` |
| `llmAdapter` / `llmKnowledge` | 提供模型适配器及自定义知识文档 | 按需传入 |
| `llmSkill` / `llmSceneSkill` / `llmMaxRepairs` | 图元规范、画面规范及最大修正次数 | 修正默认 2 次 |
| `codeExecution` / `codeTimeoutMs` | 自定义代码执行模式及沙箱超时 | `enabled` / `1000` 毫秒 |

设置模型入口可使用 `#llmSettings` 或监听 `@llm-configure`。[AI 接入示例](/guide/current/ai)

## 预览、保存与重新编辑

| 操作 | 宿主怎样接 |
| --- | --- |
| 点击预览 | 监听 `@on-preview-click`，用首个参数给 `MtPreview` 加载画面。若宿主设置了脚本执行策略，可从第三个参数取得策略并传给预览。 |
| 保存画面 | 普通编辑模式下，`@on-save-click` 的首个参数是画面 JSON，宿主可将其保存到业务系统。组合编辑模式下会收到组合图元。 |
| 再次编辑 | 读取已保存的 JSON 后，在组件实例上调用 `setImportJson(scene)`。 |
| 返回业务页面 | 监听 `@on-return-click`，由宿主负责导航。 |

下面的代码假设宿主已经取得一份画面。保存后可以把同一份数据传给预览，也可以在客户需要改造设备布局时重新加载。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MtEdit, type IExportJson } from 'maotu';

const editor = ref<InstanceType<typeof MtEdit>>();
const emit = defineEmits<{ save: [scene: IExportJson] }>();
function load(scene: IExportJson) {
  return editor.value?.setImportJson(scene);
}
defineExpose({ load });
</script>

<template>
  <MtEdit ref="editor" @on-save-click="emit('save', $event)" />
</template>
```

[完整的编辑与预览示例](/guide/get-started-quickly/install)
