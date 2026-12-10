import React, { useState } from 'react';
import { Button } from '@client/src/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { aiChat } from '@client/src/api/ai';
import { stripThink } from '@client/src/utils/ai-parse';

interface FieldSpec {
  key: string;
  label: string;
  hint?: string;
}

interface ConsentAiFillButtonProps {
  docTitle: string;
  context: string;
  fields: FieldSpec[];
  onFill: (data: Record<string, string>) => void;
}

function extractJson(text: string): Record<string, string> | null {
  const cleaned = stripThink(text).replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    if (!parsed || typeof parsed !== 'object') return null;
    const out: Record<string, string> = {};
    Object.entries(parsed as Record<string, unknown>).forEach(([key, value]) => {
      if (typeof value === 'string' && value.trim()) out[key] = value.trim();
    });
    return out;
  } catch {
    return null;
  }
}

/** 知情同意书 AI 一键填写：按字段清单生成可直接打印的中文内容 */
export function ConsentAiFillButton({ docTitle, context, fields, onFill }: ConsentAiFillButtonProps) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const fieldLines = fields
        .map((field, index) => `${index + 1}. ${field.key}（${field.label}）${field.hint ? `：${field.hint}` : ''}`)
        .join('\n');
      const result = await aiChat({
        system:
          '你是三甲医院精神科主治医师，熟悉医疗知情同意书的规范书写。只输出一个 JSON 对象，不要输出解释、序号或 Markdown 代码块。',
        message: `请为以下知情同意书生成可打印的正文内容。\n文书名称：${docTitle}\n患者与病情信息：${context || '未提供，按通用精神科住院患者处理'}\n需要生成的字段：\n${fieldLines}\n要求：\n1. 每个字段都要有内容，不得留空，不得编造具体检查数值；\n2. 语言为规范中文病历文书语言，不使用第一人称口语；\n3. 风险与并发症按临床常规完整列举，条理清晰；\n4. 输出严格为 {"字段名":"内容"} 形式的 JSON，键名必须与上面字段名完全一致。`,
        temperature: 0.3,
        maxTokens: 1600,
      });
      const data = extractJson(result.reply || '');
      if (!data) {
        toast.error('AI 返回内容无法解析，请重试');
        return;
      }
      onFill(data);
      toast.success('AI 已填写同意书内容，请核对后保存');
    } catch (error) {
      toast.error((error as Error)?.message || 'AI 填写失败');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" onClick={handleClick} disabled={busy} className="print:hidden">
      {busy ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1" />}
      {busy ? 'AI 填写中…' : 'AI 填写'}
    </Button>
  );
}

export default ConsentAiFillButton;
