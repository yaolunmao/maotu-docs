import type { CodeExecutionOptions, IExportJson } from 'maotu';

// 预览策略由打开页面的宿主传递，独立于用户可编辑的画面 JSON。
export function saveEditorPreview(scene: IExportJson, options: CodeExecutionOptions = {}) {
  sessionStorage.setItem('mt-preview-code-options', JSON.stringify(options));
  sessionStorage.setItem('exportJson', JSON.stringify(scene));
}
export function readEditorPreviewOptions(): CodeExecutionOptions {
  try {
    const options = JSON.parse(sessionStorage.getItem('mt-preview-code-options') ?? '{}');
    if (!options || typeof options !== 'object' || Array.isArray(options))
      return { codeExecution: 'disabled' };
    const { codeExecution, codeTimeoutMs } = options;
    if (codeExecution !== undefined && !['enabled', 'disabled', 'sandbox'].includes(codeExecution))
      return { codeExecution: 'disabled' };
    return {
      codeExecution,
      codeTimeoutMs: typeof codeTimeoutMs === 'number' ? codeTimeoutMs : undefined
    };
  } catch {
    return { codeExecution: 'disabled' };
  }
}
