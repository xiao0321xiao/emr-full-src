/** 剥离 R1 推理块：成对 <think>...</think> 整段去除；未闭合块起到末尾一并丢弃 */
export function stripThink(text: string): string {
  let s = String(text || '');
  s = s.replace(/<think>[\s\S]*?<\/think>/g, '');
  const idx = s.indexOf('<think>');
  if (idx >= 0) s = s.slice(0, idx);
  return s.trim();
}

/** 病历/医嘱正文清洗：剥离常见 Markdown 排版符号，保留换行与编号。 */
export function cleanDocMarkdown(text: string): string {
  let s = stripThink(text);
  s = s.replace(/```(?:json|JSON|html|HTML|md|MD)?/g, '');
  s = s.replace(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/gm, '');
  s = s.replace(/^\s{0,3}#{1,6}\s+/gm, '');
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/__([^_]+)__/g, '$1');
  s = s.replace(/`([^`]+)`/g, '$1');
  s = s.replace(/\*([^*\n]{1,40})\*/g, '$1');
  // 行首项目符号（- – — • · * + ▪ 等）：正文不要“-”开头，去掉符号连同其后空白，保留原有缩进
  s = s.replace(/^[ \t\u3000]*[-–—•·*+▪]+\s*/gm, '');
  s = s.replace(/^[ \t\u3000]+$/gm, '');
  s = s.replace(/\n{3,}/g, '\n\n').trim();
  return s;
}
