# 把管道接到真实的设备管口

默认情况下，MaoTu 在图元的上、下、左、右边中点提供四个锚点。遇到偏心安装的管口，应按实际位置声明 `ports`。设置了自定义列表后，设备会使用这组端口；所有需要连接的位置都应列入。

## 在宽度 80% 处留出进、出口

假设设备宽 200 px，进水口在上边距左 160 px 处，出水口位于它的正下方。两个端口都用 80% 的横向偏移，设备拉宽后仍能正对管口。

~~~ts
import type { IDoneJsonPort } from 'maotu';

const ports: IDoneJsonPort[] = [
  {
    type: 'inlet', position: 'leftTop',
    offset: { x: { value: 80, unit: '%' }, y: { value: 0, unit: '%' } }
  },
  {
    type: 'outlet', position: 'leftBottom',
    offset: { x: { value: 80, unit: '%' }, y: { value: 0, unit: '%' } }
  }
];
~~~

把 `ports` 加在设备定义上，与 `props` 同级。端口的 `type` 在同一设备内唯一，系统端口名 `tc`、`bc`、`lc`、`rc` 已预留。`position` 支持 `leftTop`、`leftBottom` 和 `rightTop`；距离也可用 `px` 表示。

![锚点坐标示意图：设备宽 200 px，进水口与出水口均距左侧 160 px](/library/ports-80.svg)

## 从当前图库找一台真实设备

![当前编辑器中的石英砂滤罐可见左上进水口、右下出水口和底部反洗口的连接圆点](/library/custom-ports.png)

*这是「水处理设备」的石英砂滤罐：进水口位于左边约四分之一高度，出水口在右边约四分之三高度，底部中央是反洗口。与上面的坐标示意一样，每个圆点都由对应设备的端口定义定位。*

## 用拖动验证连接

将新定义的设备拖入画布，把自由连线的端点吸附到上方进水口，再把设备向右移动。端点应跟着设备移动。将图元宽度改为 300 px，上端口应位于距左 240 px 处。端口偏离图形时，应同时核对 SVG 的 `viewBox` 是否包含多余留白。[连线与管道](/guide/current/runtime#连线与管道)
