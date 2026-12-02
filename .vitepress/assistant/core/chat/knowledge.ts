export interface KnowledgeDocument {
  title: string;
  markdown: string;
}

export interface LlmKnowledge {
  mode?: 'append' | 'replace';
  documents: KnowledgeDocument[];
}

export interface Passage {
  document: string;
  heading: string;
  text: string;
}

export function knowledgeDocuments(builtin: KnowledgeDocument[], custom?: LlmKnowledge) {
  return custom?.mode === 'replace' ? custom.documents : [...builtin, ...(custom?.documents ?? [])];
}

/** 保留标题路径。超长章节继续按段落、行和字符分块，末尾也能独立命中。 */
export function splitDocument(doc: KnowledgeDocument): Passage[] {
  const result: Passage[] = [];
  const path: string[] = [];
  let lines: string[] = [];
  let fence = '';
  function flush() {
    let rest = lines.join('\n').trim();
    const heading = path.filter(Boolean).join(' › ') || '正文';
    while (rest) {
      const window = rest.slice(0, 1400);
      let end = window.length;
      if (rest.length > end) {
        const paragraph = window.lastIndexOf('\n\n');
        const line = window.lastIndexOf('\n');
        if (paragraph > 0) end = paragraph;
        else if (line > 0) end = line;
      }
      result.push({ document: doc.title, heading, text: rest.slice(0, end).trimEnd() });
      rest = rest.slice(end).trimStart();
    }
    lines = [];
  }
  for (const line of doc.markdown.replace(/\r\n?/g, '\n').split('\n')) {
    const marker = /^ {0,3}(`{3,}|~~~+)/.exec(line)?.[1];
    const heading = !fence && /^ {0,3}(#{1,6})\s+(.+)/.exec(line);
    if (heading) {
      flush();
      const level = heading[1].length;
      path.length = level - 1;
      path.push(heading[2].replace(/\s+#+\s*$/, '').trim());
    } else {
      lines.push(line);
      if (!fence && marker) fence = marker;
      else if (marker && marker.startsWith(fence) && line.trim() === marker) fence = '';
    }
  }
  flush();
  return result;
}

const noise = /怎么|如何|什么是|什么|请问|请教|能否|可以|一个|哪些|怎样|请帮我|为什么/g;
function terms(text: string) {
  const result: string[] = [];
  for (const part of text
    .toLowerCase()
    .replace(noise, ' ')
    .match(/[\u3400-\u9fff]+|[a-z0-9_]+/g) ?? []) {
    if (/^[a-z0-9_]/.test(part) || part.length === 1) result.push(part);
    else {
      for (const size of [2, 3])
        for (let i = 0; i + size <= part.length; i++) result.push(part.slice(i, i + size));
    }
  }
  return result;
}

export function indexKnowledge(documents: KnowledgeDocument[]) {
  const frequency = new Map<string, number>();
  const entries = documents.flatMap(splitDocument).map((passage) => {
    const heading = passage.heading.split(' › ').at(-1) ?? '';
    const tokens = terms(passage.text);
    const counts = new Map<string, number>();
    for (const word of tokens) counts.set(word, (counts.get(word) ?? 0) + 1);
    const title = new Set(terms(heading));
    for (const word of new Set([...counts.keys(), ...title]))
      frequency.set(word, (frequency.get(word) ?? 0) + 1);
    return { passage, counts, title, size: tokens.length };
  });
  const average = entries.reduce((sum, entry) => sum + entry.size, 0) / (entries.length || 1);
  return { entries, frequency, average };
}
export type KnowledgeIndex = ReturnType<typeof indexKnowledge>;

/** BM25 正文分数加上标题命中奖励。相同得分保留输入顺序。 */
export function retrieve(index: KnowledgeIndex, question: string, limit = 4) {
  const words = [...new Set(terms(question))];
  const { entries, frequency, average } = index;
  return entries
    .map((entry) => {
      let score = 0;
      for (const word of words) {
        const df = frequency.get(word);
        if (!df) continue;
        const idf = Math.log(1 + (entries.length - df + 0.5) / (df + 0.5));
        const count = entry.counts.get(word) ?? 0;
        const norm = 1.2 * (0.25 + (0.75 * entry.size) / (average || 1));
        score += idf * ((2.2 * count) / (count + norm) + (entry.title.has(word) ? 3 : 0));
      }
      return { passage: entry.passage, score };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((hit) => hit.passage);
}
