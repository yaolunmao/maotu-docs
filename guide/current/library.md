# 图元、图表与装饰

## 一个压力值，怎样同时改变弧长、颜色和读数？

试着把下面的压力从 **0.49 MPa** 调到 **0.51 MPa**。看弧线延伸、描边从青色转为橙色，再看中央读数。三处变化都读取同一个压力值；压力达到 0.60 MPa 时，描边进入红色区间。

<PressureDemo />

这类连续读数适合声明式 SVG，一份表盘定义可以反复使用，每台表绑定自己的点位。只有“开”和“关”两种外观的开关也可以各用一张图片，在状态之间切换。下面先看一条绑定怎样写，再查哪些图元已经内置、哪些来自演示设备库。

在自己的 Vue 项目里复用这个表盘，可直接[下载压力表定义并注册到图库](/guide/base/import-custom-svg)。

## 声明式自定义 SVG

声明式 SVG 适合泵、风机、阀门等设备类图元。可在「开发测试用 → 声明式svg示例（储水罐）」查看液位、颜色和报警绑定，对应源码为 `src/components/test/declarative-svg-demo.ts`。

将 SVG 字符串、可编辑属性和绑定规则注册为 `custom-svg` 图元，无需编写或编译 Vue 组件。下面的液位条用同一属性控制长度、读数和报警色。

```ts
import { leftAsideStore, type ILeftAsideConfigItemPublic } from 'maotu';

const levelBar: ILeftAsideConfigItemPublic = {
  id: 'level-bar',
  title: '液位条',
  type: 'custom-svg',
  thumbnail: '', // 按默认属性生成缩略图
  width: 200,
  height: 40,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20">
    <rect width="100" height="20" fill="#23394a"/>
    <rect id="bar" height="20" fill="#16776f"/>
    <text id="reading" x="50" y="15" text-anchor="middle" font-size="14" fill="white"/>
  </svg>`,
  props: { level: { title: '液位（%）', type: 'number', val: 60 } },
  bindings: [
    { selector: '#bar', attr: 'width', prop: 'level', expr: 'clamp(v, 0, 100)' },
    { selector: '#reading', attr: '$text', prop: 'level', template: '{v}%' },
    {
      selector: '#bar',
      attr: 'fill',
      prop: 'level',
      map: [{ operator: '>=', value: 90, result: '#bc3939' }]
    }
  ]
};
leftAsideStore.registerConfig('仪表', [levelBar]);
```

规则按 `bindings` 数组顺序执行。每条规则读取 `props` 中 `prop` 指定的值，依次经过可选的 `map`、`expr`、`template`，最后写入 CSS 选择器 `selector` 匹配的所有 SVG 元素。

- `map` 复用事件条件的比较运算符。按顺序取首条命中的 `result`，非空规则列表无匹配时跳过这次写入。上例中液位低于 90 时保留原填色。`=`、`!=` 比较字符串，`includes`、`excludes` 判断子串，`>`、`>=`、`<`、`<=` 比较数值，`range` 的 `value: [min, max]` 包含两端。
- `expr` 将当前值转为数值变量 `v`，支持数字、括号、`+ - * / %` 及 `min`、`max`、`abs`、`round`、`floor`、`ceil`、`clamp(v, min, max)`。表达式按此语法解析，结果非有限数时跳过写入。`template` 用当前值替换每个 `{v}`，例如 `rotate({v} 50 50)`。
- `attr` 可写普通 SVG 属性（如 `fill`、`width`）。`$text` 设置文本内容，`$class` 追加类名（可触发 SVG 内定义的动画），`style.xxx` 更新单项内联样式，如 `style.animation-duration`。

属性变化的过渡补间**默认关闭**：声明式 SVG 每帧都要重新生成并解码整张图片，大画面下 CPU 开销明显，界面类元素建议改用 Vue 组件并以 CSS 过渡实现。需要时在图元定义上设置 `transition: {}` 开启（默认 400 毫秒 `easeOutCubic`）。数值、有限数字字符串及 `#rgb`、`#rrggbb`、`rgb()`、`rgba()` 颜色支持补间。字符串读数按目标的小数位数显示，例如目标 `'0.50'` 的中间帧保留两位小数。布尔值、选择项和普通文本立即切换。首次显示、重新导入及系统开启「减少动态效果」时直接显示目标值。

设置 `transition: { duration: 600, easing: 'linear' }` 可同时开启并修改时长（毫秒）和缓动，支持 `'linear'` 与 `'easeOutCubic'`。设置 `transition: false` 可关闭整个图元的补间，也可仅对单个属性设置，例如 `props: { code: { title: '设备编号', type: 'input', val: '001', transition: false } }`。补间期间收到新值时会从当前显示值接续。设备事件、属性读取和导出均使用实际值，图元位置和尺寸即时更新。

导出时，画面用到的声明式图元定义按标识去重，内嵌在 JSON 顶层的 `components` 数组中。导入时会注册缺少的定义，因此这类图元可随画面一起分发。包入口也导出以下浏览器工具。

```ts
import { validateSvgDefinition, renderSvgDefinition, sanitizeSvg } from 'maotu';

const issues = validateSvgDefinition(levelBar); // { level, path, message }[]，空数组表示通过
const svg = renderSvgDefinition(levelBar.svg!, levelBar.bindings, { level: 95 }); // 最终 SVG 字符串
const clean = sanitizeSvg(levelBar.svg!); // 清除脚本、事件属性、外部 href 等，返回 SVG 字符串
```

**作图约定**　图元默认拉伸铺满边框，连线锚点按框计算。`viewBox` 应贴合图形外缘，计入描边。管口偏离边中点时用 `ports` 指定锚点，例如左侧管口位于高度的 62.5% 时，设为 `{ type: 'in', position: 'leftTop', offset: { x: { value: 0, unit: '%' }, y: { value: 62.5, unit: '%' } } }`。含文字的图元应按 `viewBox` 宽高比使用，以免文字拉伸。示例见储水罐（`src/components/test/declarative-svg-demo.ts`）、水处理设备（`src/components/test/devices/water.ts`）、风力发电设备（`src/components/test/devices/wind.ts`）和电力设备（`src/components/test/devices/power.ts`）。

## 编辑器组件分类

| 分类 | 组件 | 来源 |
| --- | --- | --- |
| 系统组件 | 自由连线、竖线、文字、卡片、当前时间、键值对、按钮 | 库内置 |
| 图表 | 趋势、分布、能流、仪表、排名与表格（18 项，主要属性见「图表与文字」） | 库内置 |
| 大屏装饰 | 标题栏、面板边框、分割线、雷达、底座、数据读数、天气时钟、交互页签与背景纹理等 29 项 | 库内置 |
| 水处理设备 | 离心泵、风机、清水池、电动阀、压力表、电磁流量计、管道节点、加药搅拌罐、隔膜计量泵、石英砂滤罐、曝气生物池、紫外线消毒器、机械格栅除污机、止回阀、电动调节阀、在线水质监测仪（16 项） | 演示应用 |
| 风力发电 | 陆上风力发电机、海上风力发电机、测风塔、风机机舱剖面总成、风机箱式变电站、全功率变流器柜、SVG 动态无功补偿装置、场站液冷储能舱、35kV 集电母线排、集电环网分支箱、变桨距轮毂示意图、场站微气象传感器（12 项） | 演示应用 |
| 电力设备 | 油浸式主变压器、高压断路器、隔离开关、接地刀闸、高压分段母线排、铠装移开式高压开关柜、同步/应急发电机、并联无功补偿电容器组、限流/平波电抗器、电流/电压互感器、氧化锌避雷器、多功能三相智能电表、UPS 不间断电源系统、馈线负荷终端（14 项） | 演示应用 |
| 光伏发电 / 数据中心 / 智能制造 / 楼宇暖通 / 石油化工 | 光伏阵列与逆变箱变（16 项）、机柜配电与精密空调（17 项）、产线机械臂与 AGV（17 项）、冷机冷却塔与新风箱（18 项）、反应精馏与火炬罐区（17 项） | 演示应用 |
| 轨道交通 / 燃气输配 / 智慧粮库 / 港口物流 / 智慧矿山 / 医药制剂 / 冶金炼钢 | 车站环控与屏蔽门扶梯（18 项）、门站收球伴热与双撬调压加臭（16 项）、浅圆仓与 PSA 制氮气调（16 项）、岸桥 IGV 场桥与高压岸电（17 项）、对旋主扇综采斜带与救生舱（18 项）、生物反应器超滤与 A 级隔离灌装冻干（16 项）、电弧炉精炼连铸与热连轧卷取（16 项） | 演示应用 |
| 开发测试用 | 储水罐声明式 SVG 示例及其他测试图元 | 演示应用 |

安装 npm 包后，编辑器与预览都可以直接使用内置组件。「本地文件」「系统组件」「图表」「大屏装饰」是保留分类；调用 `leftAsideStore.clear()` 后仍然存在。

### 属性按条件显示

注册图元时，可在属性定义中设置 `visible_when: { prop: 'mode', in: ['auto', 'remote'] }`。编辑器属性面板和预览调试抽屉仅在同一图元的 `mode` 取列表中的任一值时显示该属性。匹配时保留值的类型，数字 `1` 和字符串 `'1'` 有区别。旧画面缺少依赖值时，使用注册定义里该属性的默认 `val`。

省略 `visible_when` 时沿用原有的显示规则。隐藏期间保留属性值，调试随机会跳过该属性；切回对应模式后可继续编辑原值。批量设置只显示所选图元共同可见的属性。

### 图表

| 组件标识 | 默认尺寸 | 数据与属性 |
| --- | --- | --- |
| 趋势曲线 `mt-trend-chart` | 420×235 | `categories`、`series`；`smooth`、`showArea` 控制平滑曲线和面积填充 |
| 柱状图 `mt-bar-chart` | 420×235 | `categories`、`series`；`horizontal`、`showLabel` 控制方向和数值标签 |
| 环形进度 `mt-progress-ring` | 170×170 | `title`（设备负载）、`value`（76%）；配色见下文「图表与文字」 |
| 刻度仪表盘 `mt-gauge-chart` | 220×200 | `title`（主变负载）、`value`（68）、`unit`（%）、`min`（0）、`max`（100）、`decimals`（1，范围 0–4）；`warnThreshold`（75）、`dangerThreshold`（90）按实际读数判断，达到阈值即换色；`accentColor`、`warnColor`、`dangerColor` 默认分别为 `#00e5ff`、`#ffc53d`、`#ff4d4f` |

仪表盘量程映射到 240°。超量程时指针停在端点，中心保留实际读数。量程无效时使用 0–100。

### 大屏装饰

开发演示页 `/deco-gallery` 可预览全部 29 个图元，按用途筛选，也可直接切换页签和背景纹理。

| 组件标识 | 可编辑属性及默认值 |
| --- | --- |
| 科技标题栏 `mt-tech-header` | 主标题 `title`（智慧监控平台）、副标题 `subtitle`（默认空）、强调色 `accent`（青色）、底边扫光 `scan`（默认开启） |
| 科技面板 `mt-tech-panel` | `title`（面板标题）、`accent`（青色）。标题设为空字符串时隐藏标题栏；标题栏高 34 px |
| 指标卡 `mt-kpi-card` | `title`（出水流量）、数值 `value`（2262）、小数位 `decimals`（默认 0，可设 0–6）、`unit`（m³/h）、`accent`（青色） |
| 进度条 `mt-progress-bar` | `title`（负载率）、`value`（默认 60，显示范围 0–100）、渐变色 `startColor`（`#147eff`）和 `endColor`（`#00e5ff`） |
| 状态指示牌 `mt-status-badge` | `label`（1# 主变，可留空）、`statusText`（并网运行）、`level`（默认 `run`，可选 `standby/warn/fault/custom`）、`customColor`（`#00e5ff`）。`pulse` 默认开启，运行和故障状态带呼吸光晕 |
| 数字翻牌器 `mt-digital-flop` | `title`（累计发电量，留空隐藏）、`value`（128650）、`decimals`（0，范围 0–4）、`minDigits`（6，范围 0–21，0 表示不补零）、`thousandSeparator`（开启）、`prefix`（空）、`unit`（kWh）、`accent`（青色） |
| 实时数据表 `mt-data-table` | `columns` 默认为时间、设备、事件三列，`rows` 为二维字符串或数字数组，预置 5 行。可视行数 `rowCount`（6，范围 2–20）、显示序号 `showIndex`（关闭）、`autoScroll`（开启）、间隔 `intervalSec`（3 秒，范围 1–30）、`autoStatusColor`（开启）、`accent`（青色） |
| 科技分隔条 `mt-tech-divider` | `title`（实时遥测，留空显示对称折线）、`align`（默认 `left`，可选 `center`）、`accent`（青色） |
| 横向统计条 `mt-stat-strip` | `title`（有功功率）、`value`（4850）、`decimals`（0，范围 0–6）、`unit`（kW）、`tag`（副标签，默认空）、`accent`（青色） |
| 四角装饰框 `mt-corner-ornament` | `accent`（青色）、`cornerSize`（28 px，范围 12–80）、`lineWidth`（2 px，范围 1–6）、`glow`（开启）。可在编辑器选中缩放，预览中鼠标穿透到下层图元 |
| 星轨标题栏 `mt-orbit-header`、斜切标题栏 `mt-slash-header`、标识时钟通栏 `mt-console-header` | 主标题 `title`、副标题 `subtitle`、扫光 `scan`（开启）。通栏还支持 `logoText`（中控），并显示本地系统时间 |
| 切角 `mt-cut-frame`、双线发光 `mt-glow-frame`、全息扫描 `mt-scan-frame`、渐变圆角 `mt-gradient-frame` | 面板标题 `title`、标题栏开关 `showTitle`（开启）。全息款支持扫描开关 `animated`，圆角款支持渐变终色 `endColor`（`#818cf8`） |
| 流光线 `mt-glint-line`、点阵线 `mt-dot-line`、箭头线 `mt-arrow-line` | `animated` 控制流光、点阵明暗或箭头位移 |
| 雷达扫描 `mt-scan-radar` | `animated` 控制扫描。目标列表 `targets` 形如 `[{ x: 34, y: 32 }]`，坐标以盘面左上角为原点（0–100），圆心为 (50, 50)，仅绘制圆内目标 |
| 数据流光带 `mt-flow-band` | `direction` 为 `right`（默认）或 `left`，`period`（2 秒，范围 1–12）越小流速越快，`animated` 可暂停流动 |
| 环形光圈底座 `mt-ring-base` | `animated` 控制扩散波纹，可放在设备下方 |
| 滚动公告 `mt-notice-ticker` | `messages` 为有序字符串数组，`period` 为平均每条滚动时间（8 秒，范围 2–60）。`animated` 关闭时可横向浏览，悬停时暂停 |
| 时间天气 `mt-weather-clock` | 日期、时间和星期取本机时钟。静态天气 `weather` 可选 `sun/cloud/rain/snow`（默认晴），温度 `temperature` 默认 23 ℃ |
| 页签按钮组 `mt-tab-group` | `tabs` 为名称数组（最多 12 项），`modelValue` 为从 0 开始的选中序号。点击会写回选中项并触发图元的 `click` 事件，可配置事件流程或属性联动 |
| 状态指示灯组 `mt-lamp-group` | `names` 为灯位名称数组（最多 4 个），`state1` 至 `state4` 各自可选 `run/stop/fault/offline`，对应颜色由 `runColor/stopColor/faultColor/offlineColor` 设置。`animated` 控制故障灯闪烁 |
| 引线数值徽章 `mt-value-tag` | 名称 `title`、读数 `value`（0.46）、单位 `unit`（MPa）、指示线 `leader`（开启） |
| 科技背景纹理 `mt-tech-texture` | `pattern` 可选 `grid/hex/dots`（默认网格），`opacity` 为不透明度（0.35，范围 0–1），`spacing` 为间距（22 px，范围 8–64） |

新增图元的主色统一通过 `accent` 设置，默认 `#00e5ff`。上述动效默认开启，遵从系统的「减少动态效果」。运行时可用 `preview.setItemAttrByID('radar', 'props.targets.val', [{ x: 62, y: 42 }])` 更新雷达目标，或通过 `props.state1.val` 更新首个灯位。

实时表格在数据超过一屏时逐行轮播，悬停暂停。开启状态着色后，故障、跳闸、告警显示红色，预警、越限显示黄色，正常、合闸、运行、启动显示绿色。系统开启「减少动态效果」会停用轮播、呼吸光和数值补间。通过 `preview.setItemAttrByID('events', 'props.rows.val', rows)` 可整批更新表格。

例如，`preview.setItemAttrByID('kpi-pressure', 'props.value.val', 0.456)` 会更新指标卡的读数；将 `decimals` 设为 2 即显示 **0.46**。读数从当前显示值接续计数，进度和环形描边使用 CSS 过渡。图表首次直接显示数据，实时更新使用同一实例。系统开启「减少动态效果」后直接显示新值，并停用扫光。

## 图表与文字

打开本地示例 `/chart-gallery` 可查看全部 18 项，点击「随机数据」可观察实时更新。以下组件均可从「图表」拖入画布。数据数组和配色数组通过 JSON 属性编辑，运行时可整组替换，例如 `preview.setItemAttrByID('energy', 'props.data.val', [{ name: '制水', value: 48 }, { name: '输水', value: 32 }])`。

| 组件 | 主要属性与数据格式 |
| --- | --- |
| 饼图 / 环形图 `mt-pie-chart` | `data: [{name,value}]`，`mode` 可选 `pie/ring/rose`，默认环形。中心显示合计及 `title`。 |
| 雷达图 `mt-radar-chart` | `indicators: [{name,max}]`，至少 3 项。每个 `series: [{name,data}]` 的读数按指标顺序排列。 |
| 柱线双轴图 `mt-dual-axis-chart` | `categories` 为横轴分类，`series: [{name,type,data}]` 中 `bar` 使用左轴、`line` 使用右轴。单位分别为 `leftUnit/rightUnit`。 |
| 堆叠图 `mt-stacked-chart` | `categories`、`series: [{name,data}]`，`mode` 取 `bar`（默认）或 `area`。 |
| 散点 / 气泡图 `mt-scatter-chart` | `series: [{name,data:[[x,y,直径], …]}]`，直径为可选像素值（3–60）。`bubble` 关闭时等大显示，`xName/yName` 为轴名。 |
| 矩阵热力图 `mt-heatmap-chart` | `xLabels/yLabels` 为列、行标签，`matrix` 按行填数值，`null` 表示缺测。`lowColor/highColor` 指定色阶两端。 |
| 能流桑基图 `mt-sankey-chart` | `nodes: [{name}]`、`links: [{source,target,value}]`。节点名唯一，正流量从来源流向去向，闭环数据留空。 |
| 漏斗图 `mt-funnel-chart` | `data: [{name,value}]` 按数值降序展示各阶段，`labelColor` 设置阶段标签色。 |
| 水球液位 `mt-liquid-chart` | `value` 为百分比（0–100），`title` 为池名，`wave` 控制波浪动画。 |
| 横向排行榜 `mt-ranking-chart` | `data: [{name,value}]` 自动降序排名；`unit` 默认为 kWh。更新时条长、位次及读数平滑变化。 |
| 迷你趋势 `mt-sparkline` | `data` 为数值数组，`null` 表示断点，`showArea` 控制面积填充。 |
| 告警列表 `mt-alarm-list` | `rows: [{level,time,device,content,status}]`。按紧急、重要、一般、提示显示 `levelColors` 对应的颜色；未确认/触发/停线色点闪烁。`autoScroll`、`rowCount`（默认 4）、`intervalSec`（默认 4 秒）控制无缝循环逐行上滚，鼠标悬停暂停。 |
| 设备状态表 `mt-device-table` | `rows: [{name,status,flow,…}]` 默认显示设备名和状态胶囊。`statusColors` 可配置运行、停止、故障、离线色；`columns: [{key:'flow',title:'流量'}]` 指定附加参数列；同样支持 `autoScroll`、`rowCount`、`intervalSec` 循环滚动。 |
| 参数表 `mt-parameter-table` | `rows: [{name,value}]`，`pairsPerRow` 为每行键值对数（1–4，默认 2）。 |

新增组件均提供 `textColor` 和 `backgroundColor`（默认透明）。多系列图可设置 `palette`，水球、排行、迷你趋势和表格使用 `accent`。所有基于 ECharts 的图表（趋势、柱状、饼环、雷达、柱线双轴、堆叠、散点、热力、桑基、漏斗）均支持开启 `autoTooltip`（默认 `false`）与 `tooltipInterval`（默认 3 秒），自动循环高亮数据项并轮播悬浮提示框，鼠标移入时自动让位于手动悬停查看。系统开启「减少动态效果」时关闭图表补间、轮播提示框、波动、闪烁和自动滚动，表格仍可手动滚动。

趋势曲线（`mt-trend-chart`）和柱状图（`mt-bar-chart`）共用分类数组 `categories` 和系列数组 `series`。每个系列填写 `name`、`data`，可用 `color`、`endColor` 配置渐变。以下代码更新已有图表的分类和读数。

```ts
preview.setItemAttrByID('flow-chart', 'props.categories.val', ['08:00', '09:00', '10:00']);
preview.setItemAttrByID('flow-chart', 'props.series.val', [{ name: '进水', data: [32, 38, 35] }]);
```

- 两种图表均可设置轴名 `axisName`、单位 `unit`、配色 `palette`。轴界限 `axisMin`、`axisMax` 默认 `null`，自动计算。`showLegend` 和 `showTooltip` 默认开启。趋势图的 `smooth` 和 `showArea` 默认开启。柱状图的 `horizontal` 默认关闭，`showLabel` 默认开启。
- 环形进度（`mt-progress-ring`）读取数值 `value`，按 0–100% 显示，默认 76。`title` 默认“设备负载”。可通过 `progressColor`、`trackColor`、`valueColor`、`titleColor`、`backgroundColor` 设置颜色。
- 文字（`text-vue`）支持 `textAlign`（`left/center/right`）、`verticalAlign`（`top/center/bottom`）和 `fontWeight`（字符串 `'400'/'500'/'600'/'700'`），均默认空字符串。`letterSpacing` 和 `lineHeight` 单位为 px，默认 `null`。`backgroundColor` 默认空字符串。将 `glowBlur` 从默认的 0 调为正数可开启发光，半径单位为 px，`glowColor` 默认 `#37d8ff`。
