<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue';
import { withBase } from 'vitepress';
import { createOpenAICompatibleAdapter } from './core/adapter';
import { indexKnowledge, type Passage } from './core/chat/knowledge';
import { answerQuestion, prepareQuestion, questionLimit, type CompletedTurn } from './core/chat/conversation';
import { renderChatMarkdown } from './core/chat/markdown';

const pages = import.meta.glob(['/guide/**/*.md', '!/guide/current/*-skill.md'], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const docs = Object.entries(pages).map(([file, markdown]) => ({ title: file.slice(0, -3), markdown }));
const index = computed(() => indexKnowledge(docs));
const baseURL = ref(import.meta.env.VITE_DOCS_AI_BASE_URL || '');
const model = ref(import.meta.env.VITE_DOCS_AI_MODEL || '');
const apiKey = ref('');
const canGenerate = computed(() => Boolean(baseURL.value.trim() && model.value.trim()));
const question = ref('');
const notice = ref('');
const request = shallowRef<AbortController>();
type Result = CompletedTurn & { generated: boolean };
const history = ref<Result[]>([]);
const suggestions = ['SVG 图元对比图片有什么优势？', '如何配置 MQTT 订阅？', '设备故障如何消警复位？', '草图怎样生成可编辑画面？'];
function label(source: Passage) {
  return source.heading === '正文' ? source.document.split('/').pop() : source.heading;
}
function cancel() {
  request.value?.abort();
  request.value = undefined;
}
onBeforeUnmount(cancel);
async function submit(text = question.value) {
  const input = text.trim();
  if (!input || request.value) return;
  notice.value = '';
  const controller = new AbortController();
  request.value = controller;
  let timedOut = false;
  const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 45000);
  try {
    const prompt = prepareQuestion(index.value, input, history.value);
    let answer = '';
    const generated = Boolean(prompt.sources.length && canGenerate.value);
    if (generated) {
      const endpoint = new URL(baseURL.value.trim(), window.location.href);
      if (!['https:', 'http:'].includes(endpoint.protocol)) throw new Error('请输入 HTTP 或 HTTPS 接口地址');
      const adapter = createOpenAICompatibleAdapter({
        baseURL: endpoint.href, model: model.value,
        headers: apiKey.value.trim() ? { Authorization: 'Bearer ' + apiKey.value.trim() } : undefined
      });
      try {
        const result = await answerQuestion(adapter, prompt, controller.signal, () => {});
        answer = result.answer;
      } catch (e) {
        if (!controller.signal.aborted) {
          history.value.push({ question: input, answer: '', sources: prompt.sources, generated: false });
        }
        throw e;
      }
    }
    if (request.value !== controller || controller.signal.aborted) return;
    history.value.push({ question: input, sources: prompt.sources, generated, answer });
    question.value = '';
  } catch (e) {
    if (request.value === controller) notice.value = timedOut ? '模型请求超时，可重新发送。' : (e instanceof Error ? e.message : '请求失败，请重试');
  } finally {
    clearTimeout(timeout);
    if (request.value === controller) request.value = undefined;
  }
}
function onEnter(event: KeyboardEvent) {
  if (event.shiftKey || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  submit();
}
</script>

<template>
  <section class="doc-assistant" aria-label="文档问答">
    <details class="ai-settings">
      <summary>模型设置 · {{ canGenerate ? '模型问答' : '本地文档检索' }}</summary>
      <p>使用兼容 Chat Completions 的接口。发送时会将问题、近期对话和命中的文档片段传给所填接口。此处输入的密钥只在当前页面内存中使用。</p>
      <label>接口地址<input v-model="baseURL" :disabled="!!request" placeholder="/api/llm/v1" /></label>
      <label>模型名称<input v-model="model" :disabled="!!request" placeholder="填写服务提供的模型名称" /></label>
      <label>API Key（可选）<input v-model="apiKey" :disabled="!!request" type="password" autocomplete="off" /></label>
    </details>
    <div class="questions">
      <button v-for="s in suggestions" :key="s" :disabled="!!request" @click="submit(s)">{{ s }}</button>
    </div>
    <article v-for="(turn, i) in history" :key="i" class="doc-answer">
      <h3>{{ turn.question }}</h3>
      <template v-if="turn.generated">
        <div v-html="renderChatMarkdown(turn.answer)" />
        <small>本回答由 AI 生成，内容仅供参考。</small>
      </template>
      <p v-else-if="!turn.sources?.length">没有找到相关章节，可以换用图元名称或属性名再试。</p>
      <details v-for="(s, n) in turn.sources" :key="s.document + n" :open="!turn.generated && n === 0">
        <summary>[{{ n + 1 }}] {{ label(s) }}</summary>
        <div class="excerpt" v-html="renderChatMarkdown(s.text)" />
        <a :href="withBase(s.document + '.html')">打开来源文档</a>
      </details>
    </article>
    <form @submit.prevent="submit()">
      <label for="doc-question">你的问题</label>
      <textarea id="doc-question" v-model="question" :maxlength="questionLimit" rows="3"
        placeholder="例如，如何把压力值绑定到表盘？" @keydown.enter="onEnter" />
      <div class="actions">
        <small>Enter 发送，Shift + Enter 换行</small>
        <button v-if="request" type="button" @click="cancel">取消请求</button>
        <button v-else type="submit" class="send" :disabled="!question.trim()">发送</button>
        <button v-if="history.length && !request" type="button" @click="history = []; notice = ''">清空对话</button>
      </div>
    </form>
    <p role="status" aria-live="polite">{{ request ? '正在查阅文档…' : notice }}</p>
  </section>
</template>

<style scoped>
.doc-assistant { display: grid; gap: 1.25rem; }
.ai-settings, .doc-answer, form { padding: 18px 20px; border: 1px solid var(--vp-c-divider); border-radius: 12px; }
.ai-settings { background: var(--vp-c-bg-soft); }
summary { cursor: pointer; font-weight: 550; }
label { display: block; font-size: .9rem; font-weight: 600; }
input, textarea { display: block; width: 100%; margin: .3rem 0 .8rem; padding: .6rem .8rem; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); border-radius: 6px; color: var(--vp-c-text-1); }
textarea { resize: vertical; }
input:focus-visible, textarea:focus-visible, button:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.questions, .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
button { padding: 5px 12px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); }
button:hover { border-color: var(--vp-c-brand-1); }
button:disabled { opacity: .55; }
.send { background: var(--vp-c-brand-3); color: white; }
.actions small { margin-right: auto; }
small { color: var(--vp-c-text-2); }
.doc-answer h3 { margin-top: 0; }
.doc-answer details { margin-top: .65rem; }
.excerpt :deep(p) { margin: .5em 0; }
.excerpt { max-height: 20rem; overflow: auto; overflow-wrap: anywhere; font: inherit; padding: 12px; background: var(--vp-c-bg-soft); }
</style>
