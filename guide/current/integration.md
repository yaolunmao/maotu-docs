# 画面格式与脚本执行

## 设计人员交给开发人员的是什么？

在编辑器导出画面 JSON，保存后再导入，选中原先的设备改一个值。接着用 `MtPreview` 加载同一份 JSON，按设备 ID 更新属性。如此可以检验三件事：布局能够恢复、设备仍可编辑、运行数据能进入正确的图元。

![加载已保存画面的编辑器示例，水池、连接管路和右侧数据卡重新出现在画布中](/current/edit-load.png)

*这张图展示重新载入后仍可编辑的画面。使用过的声明式 SVG 定义可以随 JSON 携带，自定义 Vue 图元则由接收方项目注册。*

## 画面数据版本与迁移

编辑器导出的画面带有整数 `version`，当前为 `1`。它只随画面数据格式变化，独立于 npm 包版本。编辑器和预览在导入时自动依次执行缺少的迁移，历史模板可以直接打开。

没有 `version` 的画面按版本 `0` 读取。首次迁移保留已有配置，并补齐以下默认值。

| 画面数据 | 从版本 0 升到 1 |
| --- | --- |
| 画布 | 省略的 `canvasCfg.fit` 补为 `'none'`，沿用画面保存的缩放和平移。 |
| 自由连线和竖线 | 省略的 `line_style` 补为 `'line'`。组合内的子连线保留可供解组编辑的完整属性格式。 |
| 名称标签 | 已有 `label` 的图元按「画布适配与图元名称」一节补齐显示、位置、间距和字体等默认值。原先没有标签的图元继续隐藏标签。 |
| 声明式 SVG | 省略的 `components` 和内嵌声明式定义的 `bindings` 补为空数组。仅保存了 `tag` 的历史图元仍从宿主注册的定义恢复。 |
| 事件与采集 | 省略的全局事件 `eventList`、事件流程 `eventFlow` 和数据源 `dataSources` 补为空数组。 |

前端可从 `maotu` 导入 `migrateExportJson` 和 `CURRENT_EXPORT_JSON_VERSION`。Node.js 批处理可使用包内独立入口。

```js
// node upgrade.cjs 旧画面.json 新画面.json
const { readFileSync, writeFileSync } = require('node:fs');
const { migrateExportJson } = require('maotu/dist/src/migration.js');
const scene = migrateExportJson(JSON.parse(readFileSync(process.argv[2], 'utf8')));
writeFileSync(process.argv[3], JSON.stringify(scene, null, 2), 'utf8');
```

`migrateExportJson(scene, onWarning?)` 返回独立副本，重复执行结果相同。遇到更高版本时保留原版本号和未知字段，通过 `onWarning(message)` 报告，默认使用 `console.warn`。编辑器和预览显示警告并尝试加载可识别的内容。编辑器重新导出时写入当前版本，可能丢失新版专有字段。

## 自定义代码与安全

`MtPreview` 和 `MtEdit` 的 `codeExecution` 由宿主设置。打开上传或第三方分享的画面时，建议先用 `disabled`；需要执行受限的计算、读写和回调时使用 `sandbox`。画面 JSON 无需升级。

| 模式 | 行为 |
| --- | --- |
| `enabled`（默认） | 沿用原来的页面 JavaScript 执行方式。脚本可访问页面，死循环会阻塞预览。适用于可信画面。 |
| `disabled` | 跳过自定义代码，继续执行声明式动作。每幅画面首次命中脚本时输出警告并触发 `custom-code-blocked`。 |
| `sandbox` | 每段脚本在专用 Worker 中解释执行。超出 `codeTimeoutMs`（默认 1000 毫秒）即终止，下次执行使用新的 Worker。 |

```vue
<MtPreview :export-json="scene" code-execution="sandbox" :code-timeout-ms="1000"
  @custom-code-blocked="onBlocked" @on-event-call-back="onCallback" />
```

沙箱提供异步 `$getItemAttrByID(id, path)`、`$setItemAttrByID(id, path, value)`、`$mtEventCallBack(type, ...args)` 和 `console.log(...args)`。事件可读 `$item_info` 和 `$args` 的数据副本，流程代码可读 `args`。将直接修改图元对象的脚本改成显式写入即可，例如把 `$item_info.binfo.left += 10` 改为：

```js
const x = await $getItemAttrByID($item_info.id, 'binfo.left');
await $setItemAttrByID($item_info.id, 'binfo.left', x + 10);
```

沙箱脚本无法访问 DOM、Cookie、浏览器存储、网络和同步宿主 API。编辑器「页面 → 自定义代码」会显示画面中是否配置脚本。数据源和 HTTP 流程节点仍按画面配置运行。属性路径范围、语法、回调迁移及编辑器预览的接法见[编辑指南](/guide/current/handbook#自定义代码与安全)。
