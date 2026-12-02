# 声明式 SVG：用一个压力值驱动表盘

一只压力表只需要一个输入，例如 `0.55 MPa`。设计图元时画好表壳、圆弧和文字，再声明「这个数值控制哪条弧线、什么颜色、哪段文字」。同一份图元就能从零压一直显示到满量程。

<PressureDemo />

这个表盘使用水处理设备库中的真实定义。试着从 `0.49` 调到 `0.50 MPa`：弧长会增加，弧色由青变橙，中央读数同步更新。达到 `0.60 MPa` 时变红。

## 在编辑器里找到并修改压力表

1. 打开主项目的演示编辑器 `/edit`，在左侧图库搜索「压力表」。悬停在「水处理设备」的压力表卡片上，可看到「可绑点 SVG」。
2. 将卡片拖到画布，选中刚放下的表。在右侧配置中找到「压力(MPa)」，先填 `0.32`，再填 `0.55`。
3. 对照表盘的弧长、颜色与读数。再放一只表，单独修改它的值，两台设备就能显示各自的工况。

![当前编辑器搜到压力表，悬浮预览显示「可绑点 SVG」](/library/library-gauge-card.png)

![当前编辑器中选中压力表，右侧压力为 0.55 MPa，表盘显示橙色圆弧](/library/declarative-gauge.png)

*截图来自主项目演示应用。把编辑器嵌入自己的 Vue 项目时，可以按下一步将相同的设备加入自己的图库。*

## 把这只表加入自己的图库

[下载完整的压力表 JSON 定义](/library/pressure-gauge.json){download="pressure-gauge.json"}，保存为 `src/devices/pressure-gauge.json`。在 Vite 项目的应用入口、挂载编辑器前执行下面的代码。将多台设备注册到同一分类时，一次传入整组定义。

```ts
import { leftAsideStore, validateSvgDefinition, type ILeftAsideConfigItemPublic } from 'maotu';
import definitionText from './devices/pressure-gauge.json?raw';

const gauge: ILeftAsideConfigItemPublic = JSON.parse(definitionText);
const errors = validateSvgDefinition(gauge).filter(issue => issue.level === 'error');
if (errors.length) throw new Error(errors.map(issue => issue.message).join('\n'));

leftAsideStore.registerConfig('泵房仪表', [gauge]);
```

注册后，打开左侧「泵房仪表」，即可拖入压力表。下载文件中的 `svg` 是图形原文，`props.value` 定义右侧的数值输入，`bindings` 则把该属性连接到图内目标。`type` 填 `custom-svg`；`thumbnail` 留空时，图库会按默认压力生成缩略图。

## 同一个数值怎样改变三处外观？

| SVG 内部目标 | 写入的位置 | 读者能看到什么 |
| --- | --- | --- |
| 圆弧 `#arc` | `stroke-dasharray` | 数值被限制在 0–1 后换算成弧长。压力越大，亮起的弧段越长。 |
| 同一圆弧 `#arc` | `stroke` | 按顺序判断阈值。先判断 ≥0.60，再判断 ≥0.50，低于 0.50 用青色。 |
| 文字 `#value` | `$text` | 压力四舍五入到两位小数，直接写到表盘中央。 |

例如，下面这一条就负责更新读数。要制作液位池，可以把目标换成自己的液位文本，并用 `template: '{v}%'` 加上单位。

```js
{ selector: '#value', attr: '$text', prop: 'value', expr: 'round(v * 100) / 100' }
```

## 从手动调值切换到设备点位

在编辑器的「绑定」中，把出水压力点位 `outlet.pressure` 绑定到该表的 `props.value.val`。保存画面，用 `MtPreview` 加载。宿主已有采集服务时，可调用 `preview.setDevicePointByID('outlet.pressure', 0.55)`；画面已配置数据源时，读数会随采集结果更新。[实时数据接入](/guide/current/data)

画面会内嵌实际用到的声明式图元定义。接收端缺少这只表时可以从画面恢复；已有同 ID 定义时使用已注册的版本。只有轮廓和统一配色的素材可看[普通 SVG](/guide/base/import-svg)，已有 Vue 控件可看[注册 Vue 组件](/guide/base/import-vue)。
