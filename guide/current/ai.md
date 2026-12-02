# 编辑器 AI 助手

## 一张双泵草图，能变成哪些可编辑对象？

先认出图上的清水池、两台并联泵和出口阀。进入演示编辑器的「AI 助手 → 草图生成画面」，用内置双泵示例体验生成和修正。看预览中的设备清单，逐一核对支路、泵和阀；确认后追加到画布，再移动一台泵检查连线。

![双泵供水草图，清水池经两条并联泵支路汇入出口阀](/current/pump-sketch.svg)

*这是供模型识别的输入图。生成结果使用所选图库中的设备及连线，设计人员仍可修改位置、属性和绑定。只缺一个设备时，可以直接打开「生成图元」。*

## AI 助手

在演示编辑器 `/edit` 的顶部工具栏，从「事件流」右侧打开「AI 助手」。默认显示「草图生成画面」，第二个页签「生成图元」可制作独立设备。点击「配置 AI 助手」，填写兼容接口的 Base URL 和可选的 API Key，然后点击「获取模型列表」搜索并选择模型，也可以直接输入模型名称。「测试连接」会向所选模型发送一条简短消息。「设为默认模型」后，草图、图元和项目问答都会使用该模型。也可点击「体验离线示例」验证自动修正。

演示页将默认接口、模型名称和 API Key 保存到当前浏览器的 `localStorage`，刷新后自动恢复。可在模型设置中点击「清除本地配置」删除。此方式仅供测试，生产环境请通过后端代理调用模型，并在服务端保管密钥。

**生产环境应通过自己的后端代理调用模型并保管 API Key。** 将代理提供的视觉模型名传给兼容适配器，草图和勾选分类的目录会在点击生成时发送到该代理。

```vue
<script setup lang="ts">
import { MtEdit, createOpenAICompatibleAdapter } from 'maotu';

const adapter = createOpenAICompatibleAdapter({
  baseURL: '/api/llm/v1',
  model: 'your-vision-model' // 替换为代理中已启用图像输入的模型名
});
</script>

<template>
  <MtEdit :llm-adapter="adapter" :llm-max-repairs="2" />
</template>
```

工厂向 Base URL 追加 `/chat/completions` 并发送 POST JSON，从 `choices[0].message.content` 读取完整回复。可用 `headers` 附加请求头，或用 `fetch` 注入自定义传输。其它协议可自行实现包导出的 `LlmAdapter`。每次调用都会收到完整对话和本轮的取消信号，返回完整文本或依次产出文本片段。

```ts
type ContentPart = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };
type LlmAdapter = ((req: {
  messages: { role: 'system' | 'user' | 'assistant'; content: string | ContentPart[] }[];
  signal?: AbortSignal;
}) => Promise<string> | AsyncIterable<string>) & { supportsImages?: boolean };
```

工具栏入口默认显示，包括尚未配置适配器时。传入 `:use-ai-assistant="false"` 可关闭。使用 `#llmSettings` 提供设置按钮，或监听 `@llm-configure` 响应默认配置按钮。原有纯文本请求继续使用字符串；自定义视觉适配器须设置 `adapter.supportsImages = true`，内置适配器已声明该能力。

**草图生成画面。** 选择、拖入或粘贴最多 4 张 PNG、JPG、WebP 或 SVG，单张上限 12 MB。浏览器将图片长边限制在 2048 像素，SVG 栅格化为 PNG。DWG、DXF 请导出图片或截取 PDF 图纸。可选填文字、调整目标尺寸（初始为当前画布）或使用双泵示例。离线适配器返回该示例的固定规格，首次含未知 tag，再次修正。

勾选图元分类后，只发送名称、tag、类型、宽高、锚点及每个图元前 10 个可编辑属性的描述。对于有样本结构的数组属性（例如图表系列和表格行），目录只包含数据形状。目录上限 32,000 字符，超限时可减少分类；图形源码、模板和组合不发送。模型返回 `{ canvas, items, connections }`。每个图元以逻辑像素指定 `id/tag/x/y/w/h`，可附扁平 `props` 和文字 `label`。每条连接以两端的 `{id,port}` 绑定，支持 pipe/line 和 flow/still/empty。文字与标题使用注册图元。可通过 `buildSceneFromSpec(spec, leftAsideStore.config)` 独立编译为导出 JSON，失败抛出含 `issues` 的 `SceneValidationError`。可传 `llmSceneSkill` 覆盖默认的 `sceneSkill`。[画面规范与完整示例](/guide/current/scene-skill)

生成时检查尺寸、tag、属性、ID、端口、引用、越界和重叠，需修正时沿用同一图文对话。通过后可查看缩略预览和图元清单。替换需要确认；追加会整体向右下偏移 24 像素，重映射重名 ID、同步连线并按需扩展画布。两种操作均支持工具栏撤销与重做。

**生成图元。** 未配置模型时，可用预填的固定提示词生成液位调节池演示，调整液位查看波纹、颜色和读数。配置模型后可编辑设备描述，用「换一个」轮换示例，或点「清空」自行填写，也可粘贴或上传参考 SVG。演示页的离线模式同样使用固定提示词；宿主可为自己的离线适配器设置 `demoOnly: true`。首次生成与每轮修正都会检查图元字段、绑定选择器、安全表达式，并在浏览器中测量默认状态的可见像素。四边留白或越界超过对应边长的 4% 会触发修正。修正请求带上前次回复及 `{ level, path, message }` 问题列表。`llmMaxRepairs` 默认为 2，设为 0 时只检查首次回复。生成记录保留失败原因。

通过后可在预览中调整属性，导出独立定义 JSON，或加入「AI 生成」并拖入画布。预览调值仅用于检查效果，图库保留定义的默认值。重复 ID 会自动追加数字后缀。保存画面时，已使用的定义会随 `components` 一起导出，重新导入即可使用。

默认提示词涵盖原创几何、贴边、管口与锚点、状态色与动画、属性及绑定语法，并附完整液位仪定义。库在构建时从同一份 Markdown 读取文本。可导入 `svgDeviceSkill`，追加行业要求后传入 `MtEdit` 的 `llmSkill`。宿主需要自定义设置入口时，可使用 `#llmSettings` 插槽。[作图规范](/guide/current/svg-skill)

**项目问答。** 第三个页签支持文本适配器，推荐问题可直接发送。每轮在浏览器内检索使用指南和本 README 的连线、画布适配、调试、快捷键、迁移及数据源章节，再向模型发送命中片段、问题和近期对话。回答中的编号对应下方可展开的出处标签。支持流式显示、追问、取消、复制和清空。对话只保存在当前编辑器会话中。「体验离线示例」逐段显示检索原文，可用来验证出处。[使用指南](/guide/current/handbook)

快捷提问按「项目入门」「画布与大屏」「数据与联动」「预览与复用」「AI 助手」浏览。可从「什么是声明式 SVG？」了解设备定义，再问「SVG 图元对比图片图元有什么优势？」查看压力表进度与颜色联动的例子。对话中点击「快捷提问」可继续选题，已有问答和出处会保留。[使用指南](/guide/current/handbook)

在项目问答输入框按 Enter 发送，按 Shift+Enter 换行。每条 AI 回答下方都会注明内容由 AI 生成，仅供参考。

给 `MtEdit` 传入可选的 `llmKnowledge` 即可接入宿主文档。每篇提供文档名 `title` 和 Markdown 正文 `markdown`，用标题划分操作章节。`mode` 默认为 `append`；设为 `replace` 时只检索宿主提供的文档。替换为空数组时，问答会直接提示缺少资料。

```vue
<script setup lang="ts">
import { MtEdit, type LlmAdapter, type LlmKnowledge } from 'maotu';
defineProps<{ adapter: LlmAdapter }>();
const knowledge: LlmKnowledge = {
  mode: 'append',
  documents: [{ title: '值班手册', markdown: '## 交接班记录\n在班组日志填写当班时间和交接事项。' }]
};
</script>

<template>
  <MtEdit :llm-adapter="adapter" :llm-knowledge="knowledge" />
</template>
```
