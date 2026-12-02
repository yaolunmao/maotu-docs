const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

function inline(escaped: string): string {
  // 一次匹配并输出固定标签，后续规则不会再次解析已经生成的属性或代码内容。
  return escaped.replace(
    /`([^`\n]+)`|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^()\s]+)\)/g,
    (_, code: string, bold: string, label: string, url: string) => {
      if (code !== undefined) return '<code>' + code + '</code>';
      if (bold !== undefined) return '<strong>' + bold + '</strong>';
      if (!/^https?:\/\/[^/]/i.test(url)) return label;
      return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    }
  );
}

/** 先转义整段输入，再从封闭的 Markdown 子集生成 HTML。代码块内不处理行内标记。 */
export function renderChatMarkdown(markdown: string): string {
  const escaped = markdown.replace(/[&<>"']/g, (c) => entities[c]);
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let list = '';
  let fence = '';
  let code: string[] = [];
  function finishText() {
    if (paragraph.length) blocks.push('<p>' + inline(paragraph.join('\n')) + '</p>');
    paragraph = [];
    if (list) blocks.push('</' + list + '>');
    list = '';
  }
  for (const line of escaped.replace(/\r\n?/g, '\n').split('\n')) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) {
        blocks.push('<pre><code>' + code.join('\n') + '</code></pre>');
        fence = '';
        code = [];
      } else code.push(line);
      continue;
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    const bullet = /^\s*(?:([-*+])|\d+[.)])\s+(.+)$/.exec(line);
    if (marker) {
      finishText();
      fence = marker;
    } else if (heading) {
      finishText();
      const tag = 'h' + heading[1].length;
      blocks.push('<' + tag + '>' + inline(heading[2]) + '</' + tag + '>');
    } else if (bullet) {
      const tag = bullet[1] ? 'ul' : 'ol';
      if (list !== tag) {
        finishText();
        list = tag;
        blocks.push('<' + tag + '>');
      }
      blocks.push('<li>' + inline(bullet[2]) + '</li>');
    } else if (line.trim()) {
      if (list) finishText();
      paragraph.push(line);
    } else finishText();
  }
  finishText();
  if (fence) blocks.push('<pre><code>' + code.join('\n') + '</code></pre>');
  return blocks.join('');
}
