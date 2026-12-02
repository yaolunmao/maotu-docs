# 管道、设备操控与调试

## 点开一台异常设备，能看到哪些联动？

打开泵站示例，点击已配置操控面板的泵，选择「模拟故障演练」。依次看泵的状态、与它相连的管道、告警表的新记录。消警复位后，再点「恢复自动」，观察下一次遥测更新。这条路径可以用来验收画面上的设备、管道和告警是否一致。

![泵站监控画面，中部显示连接水池和泵组的供水管路，右侧列出设备状态](/current/pump-station.png)

*图中是演示初始画面。在中部泵组上触发演练后，可以在同一位置对照管道的流态。需要下发现场命令时，由业务系统订阅设备操控事件并接入控制服务。*

## 连线与管道

自由连线（`sys-line`）和竖线（`sys-line-vertical`）可独立选择走线类型和外观。以下为导出 JSON 中一条连线的 `props` 片段。

```json
{
  "type": "orthogonal",
  "line_style": "pipe",
  "pipe_width": 12,
  "pipe_color": "#34506b",
  "fluid_color": "#22d3ee",
  "flow_state": "flow",
  "flow_speed": 40,
  "flow_reverse": false
}
```

- `type` 可选 `straight`（默认直线）、`bezier`（曲线）、`orthogonal`（直角）。直角走线根据端点和绑定锚点的出入方向生成水平、垂直线段，移动相连图元会重新计算折点。
- 选中直角连线，在工具栏开启「连线编辑模式」，从任一白色端点拖出即可新增一段。原端点成为途经点，新端点可放在画布上，也可拖到设备锚点上吸附。普通模式下拖端点可直接改接。
- 拖动实心圆点可移动途经点，双击它可删除。拖动线段中间的小方块可平移该段，水平段上下移动，竖直段左右移动。移走、缩放、旋转或对齐相连设备时，途经点保留在原画布位置。
- 导出字段 `props.waypoints` 是有序的 `{ x: number, y: number }[]`，与 `point_position` 共用连线包围盒左上角为原点的局部像素坐标。前者只存用户指定的点，后者包含完整渲染折线。组合内仍使用子连线局部像素，缩放组合会同步缩放两组点。省略 `waypoints` 或删除全部途经点时沿用原有自动路由。
- 普通线（`line_style: 'line'`，也是旧画面的默认风格）可设置线色 `stroke`、线宽 `stroke-width`、两端箭头及形状（`marker-start`、`marker-end`、`marker-start-symbol`、`marker-end-symbol`），以及动画类型、持续时间、颜色、反转和播放（`ani_type`、`ani_dur`、`ani_color`、`ani_reverse`、`ani_play`）。
- 管道（`line_style: 'pipe'`）可设置管径 `pipe_width`、管壁颜色 `pipe_color`、流体颜色 `fluid_color`、流动状态 `flow_state`、流速 `flow_speed` 和流向反转 `flow_reverse`。上例管道参数均为默认值。`pipe_width` 接受正数，实际管径至少 2 px。
- `flow_state` 可选 `flow`（流动）、`still`（静止满管）、`empty`（空管）。`flow_speed` 为正数，单位 px/s。`flow_reverse` 反转流向。例如停泵后保留满管，可调用 `preview.setItemAttrByID('pipe-1', 'props.flow_state.val', 'still')`，其中 `preview` 为预览组件实例。

## 设备操控与故障处置面板

选中任意设备图元，在编辑器右侧「事件」中添加事件并将「事件行为」设为「设备操控面板」（`action: 'deviceControl'`），无需编写脚本即可在运行态点击设备打开工业操控弹窗（在 `codeExecution` 为 `enabled`、`sandbox`、`disabled` 下均直接生效）。全部 15 套行业大屏示例均通过此纯 JSON 配置接入。

```json
{
  "id": "ctrl-pump-1",
  "type": "click",
  "action": "deviceControl",
  "change_attr": [],
  "custom_code": "",
  "event_flow_ids": [],
  "trigger_rule": {},
  "device_control": {
    "title": "",
    "log_target_id": "events",
    "sync_pipes": true,
    "allow_fault_sim": true,
    "fault_attrs": [],
    "recover_attrs": []
  }
}
```

- **自动自省与操控**：面板自动读取图元的 `status`/`state`/`level` 选择项及 `alarm`/`fault`/`tripped`/`closed`/`open` 开关判定健康态，展示实时动态 SVG 缩略图与全部可见可调参数（滑块、数值、选择框、开关）。设备处于故障或预警时，画布图元右上角显示脉冲「点击处置」角标，面板顶部提供一键「故障消警并恢复投运」与「转检修待机」；正常状态下支持远程启停与可选的「模拟故障演练」。
- **管道、告警表与手控锁存**：`sync_pipes`（默认 `true`）按 `bind_anchors` 自动联动进出口管道的 `flow` / `still` / `empty` 流态；`log_target_id` 指向 `mt-alarm-list` 或 `mt-data-table`（留空自动匹配告警/事件表），操作时自动置顶记录并在消警时将同设备待处置告警更新为「已处置」，同时同步画布设备台账表的状态列。手动操控会自动进入「手控接管」锁存以防被周期遥测覆盖，点击「恢复自动」或切换调试场景即释放锁存；`<MtPreview>` 同步派发 `@device-control` 事件供外部控制系统订阅。

## 预览调试抽屉

`MtPreview` 的 `debug` 默认为 `false`。开启后，点击预览区右下角的「预览调试」。抽屉覆盖在画布上，打开和收起时保留画布的适配比例。在「图元属性」中输入标题、ID 或名称标签，可定位组合子图元及系统连线。选择图元后，可编辑属性、切换图片状态或修改名称标签。单项编辑和随机设置均通过 `setItemAttrByID` 写入，可触发画面中配置的同名全局事件。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MtPreview, type IExportJson, type PreviewDebugScenario } from 'maotu';

defineProps<{ scene: IExportJson }>();
const paused = ref(false); // 页面自己的推送或模拟器可在此值为 true 时跳过更新
const scenarios: PreviewDebugScenario[] = [
  {
    name: '清水池低液位',
    description: '液位降至 15%，打开报警灯',
    run(api) {
      api.setItemAttrs([
        { id: 'tank', key: 'props.level.val', val: 15 },
        { id: 'tank', key: 'props.alarm.val', val: true }
      ]);
    }
  }
];
</script>

<template>
  <MtPreview :export-json="scene" debug :debug-scenarios="scenarios" @debug-pause-change="paused = $event" />
</template>
```

`debugScenarios` 默认是空数组。场景的 `run(api)` 可以异步执行，接口提供 `getItemAttrByID(id, key)`、`setItemAttrByID(id, key, value)` 和 `setItemAttrs(changes)`，默认查找组合内的图元。批量写入沿用预览实例的行为，需要触发属性事件时请逐项调用 `setItemAttrByID`。

- 注册数值属性时可填写 `{ title: '频率（Hz）', type: 'number', val: 45, min: 0, max: 50, step: 0.1 }`。`min`、`max`、`step` 均为可选，编辑器和调试抽屉共用上下限及增减步长。随机值从下限起按正步长取样。
- 「随机当前图元」「随机全部图元」和「持续随机」共用同一规则。数值属性同时定义 `min` 和 `max` 时默认参与。开关、选择框、图片状态和缺少边界的数值需在注册时标记 `random: true`，例如阀门的 `open: { title: '开启', type: 'switch', val: true, random: true }`。系统连线默认仅随机 `flow_state`。
- 参与随机的数值缺少边界时，相应一侧按当前值的 10% 波动，整数至少浮动 1，零取 −1 至 1。未指定步长时按量程选取精度。未设置数值且缺少完整范围时跳过。
- 「包含颜色」默认关闭，勾选后标记了 `random: true` 的颜色可从固定色板取色。「包含未标记的属性（可能改变外观）」也默认关闭，勾选后会放开未标记的数值、开关、选择框和图片状态，同时勾选两项才会随机未标记的颜色。`random: false`、禁用属性、文本和 JSON 始终跳过。
- 「暂停实时数据」停止当前画面的内置数据源，并通过 `debug-pause-change(paused: boolean)` 通知页面。手动调试正在采集的读数时可先暂停。「持续随机」默认每 2 秒随机全部图元，开启时自动暂停，关闭时恢复之前的暂停状态。收起抽屉后设置继续生效。
