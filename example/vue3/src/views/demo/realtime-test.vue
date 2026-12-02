<template>
  <demo-frame category="实时通信" title="本地实时测试">
    <main class="desk">
      <div class="workbench">
        <header class="heading">
          <div>
            <h2>清水输送泵站</h2>
            <p>选择数据通道，切换工况，观察设备状态与读数。</p>
          </div>
          <span class="scenario" :class="{ alarm: current && current !== scenarios.normal }">{{
            current || '等待采样'
          }}</span>
        </header>
        <div class="columns">
          <section class="panel process">
            <div class="bar">
              <h3>供水流程</h3>
              <span>{{ names[mode] }}驱动</span>
            </div>
            <div class="canvas">
              <mt-preview
                ref="preview"
                fit="contain"
                :export-json="scene"
                @data-source-data="onData"
                @data-source-status="onStatus"
              />
              <div v-if="!received || offline" class="waiting">
                等待点位数据，请先运行 <code>pnpm mock</code>
              </div>
            </div>
            <div class="scenarios">
              <h3>切换工况</h3>
              <div class="buttons">
                <button
                  v-for="(label, key) in scenarios"
                  :key="key"
                  :disabled="changing"
                  :aria-pressed="current === label"
                  @click="changeScenario(key)"
                >
                  {{ label }}
                </button>
              </div>
              <p v-if="controlError" role="alert">{{ controlError }}</p>
            </div>
          </section>
          <aside class="panel channels">
            <div class="bar">
              <h3>数据通道</h3>
              <span>最近收数时间</span>
            </div>
            <label class="select-label"
              >启用通道
              <select v-model="mode" @change="switchSource">
                <option v-for="(label, key) in names" :key="key" :value="key">{{ label }}</option>
              </select>
            </label>
            <div v-for="source in sources" :key="source.id" class="channel">
              <div class="line">
                <strong>{{ names[source.id] }}</strong>
                <span
                  class="status"
                  :class="{ live: enabled(source.id) && states[source.id] === 'connected' }"
                >
                  {{
                    enabled(source.id) ? statusNames[states[source.id] || 'connecting'] : '未启用'
                  }}
                </span>
              </div>
              <code>{{ source.url }}</code>
              <time>{{ times[source.id] || '尚未收到' }}</time>
            </div>
          </aside>
        </div>
        <section class="panel readings">
          <div class="bar">
            <h3>点位读数</h3>
            <span>按设备标识映射</span>
          </div>
          <dl>
            <div v-for="(label, id) in pointLabels" :key="id">
              <dt>{{ label }}</dt>
              <dd>{{ readings[id] ?? '—' }}</dd>
              <code>{{ id }}</code>
            </div>
          </dl>
        </section>
      </div>
    </main>
  </demo-frame>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { MtPreview, type DataSourceData, type DataSourceStatus } from 'maotu';
import scenarios from '../../../scripts/mock-server/scenarios.json';
import { httpUrl, scene, sources } from './realtime-scene';
import DemoFrame from './components/demo-frame.vue';

const names = { all: '全部通道', ws: 'WebSocket', http: 'HTTP 轮询', mqtt: 'MQTT' };
const statusNames = {
  connecting: '连接中',
  connected: '已连接',
  disconnected: '已断开',
  error: '连接出错'
};
const pointLabels = {
  'tank.level': '液位（%）',
  'pump-1.status': '泵状态',
  'pump-1.freq': '频率（Hz）',
  'valve.open': '阀门开启',
  'outlet.flow': '流量（m³/h）',
  'outlet.pressure': '压力（MPa）'
};
const preview = ref<InstanceType<typeof MtPreview>>();
const mode = ref<keyof typeof names>('all');
const enabled = (id: string) => mode.value === 'all' || mode.value === id;
const times = reactive<Record<string, string>>({});
const states = reactive<Record<string, DataSourceStatus['status']>>({});
const readings = ref<Record<string, unknown>>({});
const received = ref(false);
const offline = computed(() =>
  sources
    .filter((s) => enabled(s.id))
    .every((s) => ['error', 'disconnected'].includes(states[s.id]))
);
const current = computed(() => readings.value['station.scenario']);
const changing = ref(false);
const controlError = ref('');
function onData({ sourceId, points }: DataSourceData) {
  if (!enabled(sourceId) || !Object.keys(points).length) return;
  received.value = true;
  times[sourceId] = new Date().toTimeString().slice(0, 8);
  Object.assign(readings.value, points);
}
function onStatus({ sourceId, status }: DataSourceStatus) {
  states[sourceId] = status;
}
function switchSource() {
  readings.value = {};
  received.value = false;
  preview.value?.setImportJson({ ...scene, dataSources: sources.filter((s) => enabled(s.id)) });
}
async function changeScenario(name: keyof typeof scenarios) {
  changing.value = true;
  controlError.value = '';
  try {
    const response = await fetch(new URL('/api/scenario/' + name, httpUrl), { method: 'POST' });
    if (!response.ok) throw new Error();
  } catch {
    controlError.value = '切换失败，请确认 pnpm mock 已启动 HTTP 服务。';
  } finally {
    changing.value = false;
  }
}
</script>
<style scoped>
.desk {
  width: 100%;
  overflow: auto;
  background: #091521;
  color: #e3eff4;
}
.workbench {
  max-width: 1500px;
  margin: auto;
  padding: clamp(16px, 3vw, 48px);
}
.heading,
.bar,
.line,
.buttons,
.select-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.heading {
  margin-bottom: 24px;
}
h2,
h3,
p,
dl,
dd {
  margin: 0;
}
h2 {
  font-size: clamp(23px, 2.5vw, 36px);
  font-weight: 650;
  letter-spacing: 0.02em;
}
h3 {
  font-size: 16px;
}
.heading p,
.bar span,
.select-label,
dt,
time {
  color: #a4bac8;
  font-size: 13px;
}
.heading p {
  margin-top: 7px;
}
.scenario {
  padding: 8px 16px;
  border: 1px solid #37756a;
  border-radius: 20px;
  background: #153732;
  color: #9aefd3;
}
.scenario.alarm {
  color: #ffd59c;
  background: #3c2d20;
  border-color: #876038;
}
.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(270px, 26%);
  gap: 16px;
}
.panel {
  background: #0c1d2b;
  border: 1px solid #29404f;
  border-radius: 10px;
  overflow: hidden;
}
.process {
  display: flex;
  flex-direction: column;
}
.bar {
  padding: 16px 20px;
  border-bottom: 1px solid #29404f;
}
.canvas {
  position: relative;
  aspect-ratio: 908/340;
  width: 100%;
  min-height: 165px;
  margin: auto;
}
.waiting {
  position: absolute;
  inset: 0;
  background: #091521ed;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  font-size: 14px;
}
.scenarios {
  padding: 16px 20px;
  border-top: 1px solid #29404f;
}
.scenarios h3 {
  margin-bottom: 12px;
}
.scenarios p {
  color: #ffd59c;
  font-size: 13px;
  margin-top: 8px;
}
.buttons {
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 8px;
}
button,
select {
  font: inherit;
  font-size: 14px;
  color: #d6e6ed;
  border: 1px solid #385363;
  background: #142b39;
  border-radius: 5px;
  padding: 6px 12px;
  cursor: pointer;
}
button:hover,
button[aria-pressed='true'] {
  color: #a9f4da;
  border-color: #508d7f;
  background: #1b3d39;
}
.select-label,
.channel {
  padding: 14px 18px;
  border-bottom: 1px solid #233b4a;
}
.channel:last-child {
  border: 0;
}
.channel strong {
  font-size: 15px;
}
.status {
  color: #a1b2bc;
  font-size: 12px;
}
.status:before {
  content: '';
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
  display: inline-block;
  margin-right: 6px;
}
.status.live {
  color: #7ee5be;
}
code,
time,
dd {
  font-family: Consolas, 'Microsoft YaHei', monospace;
}
.channel code,
.readings code {
  color: #8dabbd;
  font-size: 12px;
  overflow-wrap: anywhere;
}
.channel code,
time {
  display: block;
  margin-top: 7px;
}
.readings {
  margin-top: 16px;
}
dl {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  padding: 20px 0;
}
dl div {
  padding: 0 20px;
  border-right: 1px solid #29404f;
}
dl div:last-child {
  border: 0;
}
dd {
  font-size: 22px;
  margin: 6px 0;
  color: #a8ead7;
}
@media (max-width: 860px) {
  .columns {
    grid-template-columns: 1fr;
  }
  dl {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px 0;
  }
}
@media (max-width: 520px) {
  dl {
    grid-template-columns: repeat(2, 1fr);
  }
  .workbench {
    padding: 12px;
  }
}
</style>
