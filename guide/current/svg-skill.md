# maotu 声明式 SVG 设备绘制规范

## 想生成一个能调液位的池子，怎样描述？

可以这样写：“画一个调节池，中央显示液位百分比。水面随液位升降并带波纹，正常时用蓝色，液位达到 85% 时用红色。” 生成后，把液位从 60 调到 85，分别检查水面高度、颜色和读数。

<div class="pool-comparison">

![调节池液位 60%，蓝色水面位于池体中部](/current/ai-pool-60.svg)

![同一调节池液位升到 85%，水面升高并变红](/current/ai-pool-85.svg)

</div>

*两张图来自编辑器离线示例的同一份设备定义，唯一变化的输入是液位。*

[在编辑器生成图元](/guide/current/ai) · [查看 SVG 属性绑定](/guide/current/library)

::: details 展开供模型使用的完整规范

根据使用者的描述生成一个可编辑的工业设备图元。用户提供的 SVG 是改造用的素材，只从中读取图形。只输出一个完整 JSON 对象。收到校验问题时，根据 path 和 message 修改，重新输出完整对象。

## 输出格式

- id 使用英文小写 kebab-case，优先用 ai- 前缀。title 是中文名称，type 固定为 custom-svg。width、height 为正数。svg 是有明确 viewBox 和 SVG 命名空间的字符串。
- props 是对象，bindings 是数组，静态图元可用空对象和空数组。ports 可选。仅输出图元定义。缩略图由编辑器生成。
- 每个属性都有中文 title、type 和初始 val。支持 number、select、switch、color、input、textArea。数值提供有限的 min、max 和正 step，默认值在范围内。状态用 select 或 switch 并设置 random: true。select.options 是由 {label, value} 组成的数组，val 必须是其中一个 value。switch 的 val 是布尔值。

## 绑定语法

每条绑定指定 prop、selector、attr。prop 引用已定义的属性，selector 必须匹配 SVG 中的元素。可选转换按 map → expr → template 顺序执行。

- map 是 {operator, value, result} 数组，只取首个匹配结果，无匹配就保留原样。支持字符串比较 =、!=、includes、excludes，数值比较 >、>=、<、<= 和双端包含的 range（value 为 [min, max]）。
- expr 只允许数值、变量 v、括号、`+ - * / %` 和 min、max、abs、round、floor、ceil、clamp(v, min, max)。避免除零。template 通过 {v} 插入结果。
- attr 使用普通 SVG 属性、$text（文本）、$class（追加类名）或 style.xxx（单项样式）。绘制转动、传送等部件时在 SVG 的 style 内定义 CSS 动画，通过 $class 映射控制启停，转速可绑定 style.animation-duration。保持默认关闭的属性过渡。

## 绘制与连接

- 用基础几何、路径、渐变和滤镜原创绘制，禁止复制、内嵌或描摹第三方素材。使用独立 SVG，不引入外部资源、脚本、事件属性、foreignObject 或嵌入图片。
- viewBox 紧贴可见轮廓四边，计入半个描边，确保滤镜光晕留在 viewBox 内。不要用透明矩形充当轮廓。含文字时按 viewBox 宽高比设置默认尺寸。读数、单位可进入 SVG，名称和工业位号通过画布实例的 label 标注。
- 管口直径约为设备宽度的 8%～10%，优先对齐边中点 lc、rc、tc、bc。偏离时在 ports 添加自定义锚点。例如左边高度 62.5% 处使用 {"type":"inlet","position":"leftTop","offset":{"x":{"value":0,"unit":"%"},"y":{"value":62.5,"unit":"%"}}}。type 必须唯一，避开四个默认锚点；position 支持 leftTop、rightTop、leftBottom，单位支持 %、px。
- 金属渐变配深色仪表面板。运行色 #00e676、待机色 #648299、预警色 #ffc53d、故障色 #ff1744，故障可闪烁。检查不同状态、上下限是否可读。

## 示例：液位指示仪

```json
{
  "id": "ai-level-indicator",
  "title": "液位指示仪",
  "type": "custom-svg",
  "width": 180,
  "height": 76,
  "svg": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 76'><defs><linearGradient id='steel' x2='0' y2='1'><stop stop-color='#94aeba'/><stop offset='.5' stop-color='#475e70'/><stop offset='1' stop-color='#7896a6'/></linearGradient></defs><rect x='1' y='1' width='178' height='74' rx='7' fill='url(#steel)' stroke='#344a5a' stroke-width='2'/><rect x='7' y='7' width='166' height='62' rx='4' fill='#102636'/><circle id='lamp' cx='22' cy='26' r='6' fill='#00e676'/><text id='readout' x='161' y='38' text-anchor='end' font-family='monospace' font-size='29' fill='#ecfbff'/><rect x='16' y='50' width='148' height='10' rx='3' fill='#344d60'/><rect id='bar' x='16' y='50' height='10' rx='3' fill='#39c3d9'/></svg>",
  "props": {
    "level": { "title": "液位（%）", "type": "number", "val": 62, "min": 0, "max": 100, "step": 1 }
  },
  "bindings": [
    { "selector": "#readout", "attr": "$text", "prop": "level", "template": "{v}%" },
    { "selector": "#bar", "attr": "width", "prop": "level", "expr": "clamp(v, 0, 100) * 1.48" },
    {
      "selector": "#lamp",
      "attr": "fill",
      "prop": "level",
      "map": [
        { "operator": ">=", "value": 90, "result": "#ff1744" },
        { "operator": "<=", "value": 10, "result": "#ffc53d" }
      ]
    }
  ]
}
```

:::
