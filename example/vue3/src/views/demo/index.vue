<script setup lang="ts">
import { RouterLink } from 'vue-router'

const cover = (name: string) => `${import.meta.env.BASE_URL}demo-covers/${name}.webp`
const demos = [
  { route: 'datasource', title: '画面数据源', detail: '配置数据源，把采集值绑定到设备。' },
  { route: 'fit-preview', title: '预览自适应', detail: '切换画布适配模式，动态修改设备位号。' },
  {
    route: 'set-node-attr',
    title: '外部修改图形属性',
    detail: '从 Vue 页面控制图元的状态与读数。'
  },
  { route: 'edit-load', title: '加载已保存数据', detail: '加载画面 JSON，在编辑器中继续修改。' },
  {
    route: 'event-callback',
    title: '回调外部项目函数',
    detail: '点击设备，在宿主页面接收并处理事件。'
  },
  {
    route: 'change-attr',
    title: '事件驱动属性更改',
    detail: '配置画布交互，让一个图元控制另一个。'
  },
  { route: 'get-args', title: '获取事件参数', detail: '从控件事件中读取参数并传回页面。' },
  {
    route: 'realtime-test',
    title: '本地实时测试',
    detail: '用本地泵站服务联调 HTTP、WebSocket 和 MQTT。'
  }
]
</script>

<template>
  <div class="portal">
    <header class="topbar">
      <div class="topbar-inner wrap">
        <RouterLink class="brand" :to="{ name: 'home' }" aria-label="MaoTu 示例首页"
          >Mao<span>Tu</span></RouterLink
        >
        <nav aria-label="项目资源">
          <a href="http://mt.yaolm.top" target="_blank" rel="noreferrer"
            >在线文档 <span aria-hidden="true">↗</span></a
          >
          <a
            href="https://github.com/yaolunmao/maotu-docs/tree/main/example/vue3"
            target="_blank"
            rel="noreferrer"
            >示例源码 <span aria-hidden="true">↗</span></a
          >
        </nav>
      </div>
    </header>

    <main class="wrap">
      <section class="hero" aria-labelledby="hero-title">
        <div class="intro">
          <h1 id="hero-title">把组态编辑器<br /><span>接入 Vue 3</span></h1>
          <p>
            用 MaoTu 拖拽图元、绘制设备画面。在自己的 Vue
            页面里加载画面、绑定点位，让设备状态随数据变化。
          </p>
          <div class="actions">
            <RouterLink class="primary" :to="{ name: 'edit' }"
              >打开组态编辑器 <span aria-hidden="true">→</span></RouterLink
            >
            <a class="secondary" href="#examples">浏览集成示例 <span aria-hidden="true">↓</span></a>
          </div>
        </div>

        <RouterLink class="workspace" :to="{ name: 'scada' }" aria-label="打开泵站供水监控大屏">
          <div class="window-bar">
            <div class="window-dots" aria-hidden="true"><i></i><i></i><i></i></div>
            <span>泵站供水监控</span>
          </div>
          <img
            :src="cover('scada')"
            alt="泵站实时画面中的三级水泵、供水管道、压力仪表和流量趋势"
            width="960"
            height="540"
          />
          <div class="window-caption">
            <span>7 种运行工况</span><strong>打开组态大屏 <span aria-hidden="true">→</span></strong>
          </div>
        </RouterLink>
      </section>

      <section id="examples" class="examples" aria-labelledby="examples-title">
        <h2 id="examples-title">插件能力示例</h2>
        <div class="demo-grid">
          <RouterLink
            v-for="demo in demos"
            :key="demo.route"
            class="demo-card"
            :to="{ name: demo.route }"
          >
            <img :src="cover(demo.route)" alt="" width="480" height="270" loading="lazy" />
            <div class="card-body">
              <h3>{{ demo.title }} <span aria-hidden="true">→</span></h3>
              <p>{{ demo.detail }}</p>
            </div>
          </RouterLink>
        </div>
        <nav class="legacy-links" aria-label="其他联动示例">
          <span>更多联动示例</span>
          <RouterLink :to="{ name: 'bind-device-edit' }">绑定设备点位 →</RouterLink>
          <RouterLink :to="{ name: 'a-effect-b-edit' }">属性变化联动 →</RouterLink>
        </nav>
      </section>
    </main>
  </div>
</template>

<style scoped>
.portal {
  --ink: #ecf5fa;
  --muted: #a3b7c9;
  --cyan: #69e3ec;
  min-height: 100vh;
  color: var(--ink);
  font-family: 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', sans-serif;
  background-color: #081421;
  background-image: radial-gradient(ellipse 80% 52% at 74% 12%, #10394885, transparent 84%),
    linear-gradient(#4f91ae0c 1px, transparent 1px),
    linear-gradient(90deg, #4f91ae0c 1px, transparent 1px);
  background-size:
    auto,
    42px 42px,
    42px 42px;
}
.portal *,
.portal *::before,
.portal *::after {
  box-sizing: border-box;
}
.portal h1,
.portal h2,
.portal h3,
.portal p {
  margin: 0;
}
.portal a {
  color: inherit;
  text-decoration: none;
}
.portal a:focus-visible {
  outline: 2px solid var(--cyan);
  outline-offset: 4px;
}
.wrap {
  width: min(1280px, calc(100% - clamp(40px, 9vw, 144px)));
  margin-inline: auto;
}
.topbar {
  border-bottom: 1px solid #203341;
  background: #081421c9;
}
.topbar-inner,
.topbar nav,
.actions,
.window-bar,
.window-caption {
  display: flex;
  align-items: center;
}
.topbar-inner {
  height: 62px;
  justify-content: space-between;
}
.brand {
  font:
    750 27px/1 system-ui,
    sans-serif;
  letter-spacing: -0.07em;
}
.brand span {
  color: var(--cyan);
}
.topbar nav {
  gap: clamp(18px, 3vw, 36px);
  font-size: 14px;
}
.topbar nav a {
  padding-block: 10px;
  color: #c3d1dd;
}
.topbar nav a span {
  margin-left: 3px;
  color: #81a4b7;
}
.topbar nav a:hover,
.secondary:hover {
  color: var(--cyan);
}
.hero {
  display: grid;
  grid-template-columns: 0.88fr 1.22fr;
  align-items: center;
  gap: clamp(32px, 5vw, 84px);
  padding-block: clamp(46px, 5vw, 82px);
}
.intro h1 {
  font-size: clamp(42px, 4.6vw, 72px);
  font-weight: 740;
  line-height: 1.15;
  letter-spacing: -0.045em;
}
.intro h1 span {
  color: var(--cyan);
}
.intro p {
  max-width: 30em;
  margin-top: 22px;
  font-size: 16px;
  line-height: 1.9;
  color: var(--muted);
}
.actions {
  flex-wrap: wrap;
  gap: 12px 22px;
  margin-top: 28px;
  font-size: 14px;
  font-weight: 600;
}
.actions a {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
}
.actions .primary {
  padding: 0 17px;
  border: 1px solid #81eaf0;
  border-radius: 6px;
  color: #07232b;
  background: #73e2e9;
}
.primary:hover {
  background: #a0f3f6;
}
.secondary {
  color: #c5d5e0;
}
.workspace {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #326172;
  border-radius: 9px;
  background: #081320;
  box-shadow: 0 16px 44px #0005;
}
.window-bar,
.window-caption {
  padding: 8px 14px;
  font-size: 12px;
}
.window-bar {
  gap: 12px;
  color: #bbced9;
  background: #112634;
  border-bottom: 1px solid #263d4d;
}
.window-dots {
  display: flex;
  gap: 4px;
}
.window-dots i {
  height: 6px;
  width: 6px;
  border-radius: 50%;
  background: #e7918c;
}
.window-dots i:nth-child(2) {
  background: #e8bd76;
}
.window-dots i:nth-child(3) {
  background: #76c4ae;
}
.workspace img {
  display: block;
  width: 100%;
  height: auto;
}
.window-caption {
  justify-content: space-between;
  color: var(--muted);
  border-top: 1px solid #213542;
}
.window-caption strong {
  font-weight: 600;
  color: var(--cyan);
}
.examples {
  scroll-margin-top: 20px;
  padding: 26px 0 54px;
  border-top: 1px solid #2b404e;
}
.examples h2 {
  font-size: clamp(23px, 2vw, 31px);
  letter-spacing: -0.04em;
}
.demo-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-top: 22px;
}
.demo-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #2b4354;
  border-radius: 8px;
  background: #0e2030;
}
.demo-card:hover,
.workspace:hover {
  border-color: #65becb;
}
.demo-card img {
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-bottom: 1px solid #273b4c;
  background: #081523;
}
.card-body {
  padding: 15px 16px 18px;
}
.card-body h3 {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  align-items: center;
  font-size: 17px;
  line-height: 1.55;
}
.card-body h3 span {
  color: #78aabe;
  font-weight: 400;
}
.card-body p {
  margin-top: 5px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.65;
}
.legacy-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  align-items: center;
  margin-top: 24px;
  font-size: 13px;
}
.legacy-links > span {
  color: var(--muted);
}
.legacy-links a {
  color: var(--cyan);
}
@media (max-width: 990px) {
  .demo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hero {
    gap: 26px;
  }
}
@media (max-width: 720px) {
  .hero {
    grid-template-columns: 1fr;
    padding-block: 35px;
    gap: 25px;
  }
  .intro h1 {
    font-size: clamp(38px, 8vw, 52px);
  }
  .intro p {
    margin-top: 14px;
    max-width: 34em;
    font-size: 15px;
  }
  .actions {
    margin-top: 17px;
  }
  .demo-grid {
    gap: 12px;
  }
  .examples {
    padding-top: 22px;
  }
}
@media (max-width: 480px) {
  .demo-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .demo-card {
    display: grid;
    grid-template-columns: 112px 1fr;
    align-items: center;
  }
  .demo-card img {
    height: 100%;
    min-height: 82px;
    border: 0;
    border-right: 1px solid #273b4c;
  }
  .card-body {
    padding: 10px 12px;
  }
  .card-body h3 {
    font-size: 15px;
  }
  .card-body p {
    font-size: 12px;
    margin-top: 3px;
  }
}
</style>
