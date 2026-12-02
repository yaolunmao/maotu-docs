---
layout: home
title: MaoTu 工业组态文档
hero:
  name: MaoTu
  text: 让现场设备在画面上动起来
  tagline: 为 Vue 3 业务系统提供的工业组态组件库。把泵、阀门和仪表拖进画布，连上点位，就能看见设备怎样运行。
  image:
    src: /current/pump-station.png
    alt: MaoTu 泵站示例，供水设备、管道、压力读数与告警同屏展示
  actions:
    - theme: brand
      text: 试一试压力表
      link: "#try-pressure"
    - theme: alt
      text: 把编辑器接入 Vue
      link: /guide/get-started-quickly/install
---

<div class="product-tour">

## 一个压力值，能改变表盘上的几处？ {#try-pressure}

压力表的表壳、刻度和文字只画一次。把压力从正常区调高，看看弧长、颜色和读数怎样跟着同一个值变化。

<PressureDemo />

**一台设备只需维护一份图形定义。** 如果用静态图片逐档表现 0 到 1 MPa，精确到 0.01 MPa 就有 **101 种外观**。声明式 SVG 把压力绑定到弧线和文字，同一份图元定义就能显示这些读数。阀门只有开、关两种照片时，用两张状态图同样方便。[看图元怎么绑定属性](/guide/current/library)

## 点位变化后，值班人员能看到什么？

![泵站实时测试画面，顶部显示泵频率和出水流量，下方列出同一批设备点位](/current/realtime-test.png)

*对照底部的 `pump-1.freq` 和上方的水泵频率卡。现场人员看仪表，调试人员看点位，两处用的是同一笔数据。*

在泵站示例切换到「泵跳闸」，泵的状态变为故障，频率和出水流量归零。客户能用这个工况验收画面，集成方可以切换 HTTP、WebSocket 或 MQTT，检查自己的数据接入。[用模拟泵站走一遍](/guide/current/data)

## 做好的画面，怎样交给客户？

设计人员在 `MtEdit` 编辑设备和管道，开发人员用 `MtPreview` 在业务页面加载画面 JSON。下次泵站增设一台泵，可以沿用原有图元，给新实例绑定自己的点位。画面也能回到编辑器继续改。[从设计到交付](/guide/current/integration)

从现成项目入手，可看[15 套行业画面](/guide/current/industry)。有草图时，也可以让 [AI 生成第一版布局](/guide/current/ai)，再手动校正设备和连线。

</div>
