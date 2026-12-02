export type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | ContentPart[];
}

/** 每次生成或修正都传入完整对话。可返回完整文本，或按顺序产出文本增量。 */
interface AdapterHandler {
  // 方法签名兼容已把参数显式标注为纯文本的宿主函数。草图入口先检查 supportsImages。
  send(request: {
    messages: LlmMessage[];
    signal?: AbortSignal;
  }): Promise<string> | AsyncIterable<string>;
}
export type LlmAdapter = AdapterHandler['send'] & {
  /** 自定义适配器显式声明可接收 data URL 图片；未声明的旧适配器继续处理纯文本。 */
  supportsImages?: boolean;
  /** 离线演示使用固定的设备描述。宿主接入的模型默认支持自定义描述。 */
  demoOnly?: boolean;
};

export interface OpenAICompatibleOptions {
  /** 接口前缀，例如 /api/llm/v1，工厂自动追加 /chat/completions。 */
  baseURL: string;
  model: string;
  headers?: HeadersInit;
  fetch?: typeof fetch;
}

function apiBase(options: Pick<OpenAICompatibleOptions, 'baseURL'>) {
  const base = options.baseURL.trim().replace(/\/+$/, '');
  if (!base) throw new Error('请填写接口地址');
  return base;
}

export async function listOpenAICompatibleModels(
  options: Omit<OpenAICompatibleOptions, 'model'>,
  signal?: AbortSignal
): Promise<string[]> {
  const response = await (options.fetch ?? fetch)(apiBase(options) + '/models', {
    headers: options.headers,
    signal
  });
  if (!response.ok) {
    throw new Error(`获取模型列表失败（HTTP ${response.status}），可手动填写模型名称`);
  }
  const json = await response.json();
  if (!Array.isArray(json?.data)) throw new Error('模型列表格式无效，可手动填写模型名称');
  const ids = new Set<string>();
  for (const entry of json.data) {
    if (typeof entry?.id === 'string' && entry.id.trim()) ids.add(entry.id.trim());
  }
  return [...ids].sort();
}

export function createOpenAICompatibleAdapter(options: OpenAICompatibleOptions): LlmAdapter {
  const base = apiBase(options);
  const model = options.model.trim();
  if (!model) throw new Error('请填写模型名称');
  const adapter: LlmAdapter = async ({ messages, signal }) => {
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    const response = await (options.fetch ?? fetch)(base + '/chat/completions', {
      method: 'POST',
      headers,
      body: JSON.stringify({ model, messages, stream: false }),
      signal
    });
    if ([400, 415, 422].includes(response.status) && messages.some((m) => Array.isArray(m.content)))
      throw new Error(
        `图文请求被拒绝（HTTP ${response.status}），请确认模型支持图片输入，并检查图片大小和接口格式`
      );
    if (!response.ok) throw new Error(`模型请求失败（HTTP ${response.status}），请检查接口配置`);
    const json = await response.json();
    const content = json?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) throw new Error('接口没有返回模型回复文本');
    return content;
  };
  return Object.assign(adapter, { supportsImages: true });
}

export async function readModelReply(
  adapter: LlmAdapter,
  messages: LlmMessage[],
  signal?: AbortSignal,
  onText?: (content: string) => void
) {
  signal?.throwIfAborted();
  const reply = await adapter({ messages: [...messages], signal });
  let content = '';
  signal?.throwIfAborted();
  if (typeof reply === 'string') {
    content = reply;
    onText?.(content);
  } else
    for await (const chunk of reply) {
      signal?.throwIfAborted();
      content += chunk;
      onText?.(content);
    }
  signal?.throwIfAborted();
  return content;
}
