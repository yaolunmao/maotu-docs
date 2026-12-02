# 选对注册类型和属性

同一台泵的形状可以在项目里定义一次。拖入两台泵后，它们有各自的实例 ID，能分别保存位置、属性值、事件和点位绑定。

## 哪种方式适合手头的素材？

| 要做的事 | 图库类型 | 交给编辑器的内容 |
| --- | --- | --- |
| 一个压力值同时驱动表盘弧长、颜色和读数 | [声明式 SVG](/guide/base/import-custom-svg)，`custom-svg` | SVG 原文、属性声明和内部元素绑定 |
| 给工艺图加一组可统一配色的符号 | [普通 SVG](/guide/base/import-svg)，`svg` | SVG 原文和需开放的属性 |
| 开、关各有一张设备照片 | [图片](/guide/base/import-img)，`img` | 默认图片，可预置状态清单 |
| 把自己的按钮、图表或业务卡片放到画面里 | [Vue 组件](/guide/base/import-vue)，`vue` | 宿主注册的组件名、图库定义及组件的 props |
| 让用户以一套完整泵站布局开始设计 | `model` | `model_json` 保存整幅画面，应用后替换当前画面 |
| 把一套常用设备布局插入现有画面 | `reg-combin` | `combin_json` 保存组合；拖入后插入并拆分为可继续编辑的图元 |

`leftAsideStore.registerConfig('泵房设备', definitions)` 接受一个分类和一组定义。同名自定义分类再次注册会替换其所有条目。为每种定义取全图库唯一的 `id`；`title` 决定卡片上给设计人员看的名称。「本地文件」「系统组件」「图表」「大屏装饰」和「内嵌组件」属于保留名称。

![图库分类与本地图片管理窗口，左侧选择分类，右侧可查看分类中的设备](/library/library-categories.png)

*在图库管理中查看分类及设备。每个设备的编辑控件由注册定义中的属性决定。*

## 让设计人员看到合适的控件

例如，设备可以在自动和手动之间切换，只有在手动时才需要编辑频率。把下列属性传给上表中的 Vue 或声明式 SVG 图元定义。

~~~ts
import type { ILeftAsideConfigItemPublic } from 'maotu';

const props: ILeftAsideConfigItemPublic['props'] = {
  mode: {
    title: '运行模式', type: 'select', val: 'auto',
    options: [
      { label: '自动', value: 'auto' },
      { label: '手动', value: 'manual' }
    ]
  },
  frequency: {
    title: '设定频率（Hz）', type: 'number', val: 35,
    min: 0, max: 50, step: 0.5,
    visible_when: { prop: 'mode', in: ['manual'] }
  }
};
~~~

将「运行模式」改为“手动”，应出现频率输入框；改回“自动”后该字段隐藏，频率值仍保留。图元的 `width`、`height` 控制初次放置尺寸；`thumbnail` 是图库中显示的图，声明式 SVG 可留空由默认属性生成。

设备需要接管道或在预览时响应用户操作，可继续为定义配置[锚点](/guide/base/import-details-ports)和[默认事件](/guide/base/import-details-events)。
