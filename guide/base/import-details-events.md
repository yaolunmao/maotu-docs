# 让每台设备自带点击操作

如果设计人员创建的每台泵都要有相同的操作入口，可以在图库定义加一条默认事件。设备拖到画面上，就会带着这条配置。

## 先在画面里试一次

选中一台泵，在右侧「事件」添加单击事件，行为选「设备操控面板」。打开预览，点击这台泵，检查面板里能否看到它自己的状态和可调参数。

![当前编辑器的设备事件面板](/library/device-event.png)

## 让新拖入的设备沿用这个行为

把下列 `events` 作为字段写入泵的图元定义，随定义一起传给 `registerConfig`。新建第二台泵，在预览中点它，检查操作对象是否已切换为第二台设备。

~~~ts
import type { IDoneJsonEventList } from 'maotu';

const events: IDoneJsonEventList[] = [{
  id: 'open-pump-control',
  type: 'click',
  action: 'deviceControl',
  change_attr: [],
  custom_code: '',
  event_flow_ids: [],
  trigger_rule: {}
}];
~~~

| 想实现的效果 | 编辑器中的行为 | 配置值 |
| --- | --- | --- |
| 打开设备面板、调参或消警 | 设备操控面板 | `deviceControl` |
| 切换另一图元的某个属性值 | 属性更改 | `changeAttr` |
| 按条件串联多个动作 | 调用流程 | `eventFlow` |
| 做自定义计算或发出宿主回调 | 自定义代码 | `customCode` |

在预览里监听 `@device-control`，宿主就能接到面板发出的操作事件。要驱动现场设备，由业务系统负责将操作转换成授权的控制命令。[设备面板与工况验证](/guide/current/runtime) · [画面级事件](/guide/definition/global-events)
