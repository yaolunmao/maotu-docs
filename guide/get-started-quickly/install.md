# 安装与集成

第一次接入可以先做一个小验证：打开编辑器，拖一个仪表到画布，点击预览，再返回设计。你会在同一个 Vue 页面用到两个组件，`MtEdit` 负责设计，`MtPreview` 负责展示画面和响应数据。

![演示应用的编辑器，图库、工艺画布和属性检查器并排显示](/current/edit.png)

*图中是已加载泵站模板的演示应用。下面的最小集成从空白画布开始，系统组件、图表和装饰可直接拖入。*

## 安装并打开画布

本页按 `1.0.0-beta.1` 编写。可以先运行 `npm view maotu dist-tags` 查看公开版本。该版本发布后，执行下面的命令安装与示例一致的版本。

```sh
pnpm add maotu@1.0.0-beta.1
```

```vue
<script setup lang="ts">
import { shallowRef } from 'vue';
import { MtEdit, MtPreview, type IExportJson } from 'maotu';
import 'maotu/dist/style.css';

const scene = shallowRef<IExportJson>();
</script>

<template>
  <div style="height: 85vh">
    <MtEdit v-show="!scene" @on-preview-click="scene = $event" />
    <MtPreview v-if="scene" :export-json="scene" />
  </div>
  <button v-if="scene" @click="scene = undefined">返回设计</button>
</template>
```

首次打开可从系统组件、图表和大屏装饰开始。拖入一个仪表，调整属性，在顶部点击预览。要长期保存画面，可在 `@on-save-click` 回调中将 JSON 写入业务系统，再以 `setImportJson` 加载。[组件 API](/guide/attr-event/mt-edit)

已有项目使用 0.x 时，可以对照[旧版基础集成演示](/demo/get-started-quickly/install)。

行业设备和整屏模板由演示应用注册。查看 [15 套行业示例](/guide/current/industry) 或继续[制作自己的图元](/guide/current/library#声明式自定义-svg)。
