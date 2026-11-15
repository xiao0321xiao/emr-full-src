import React, { useMemo } from 'react';
import { Textarea } from '@client/src/components/ui/textarea';
import { cn } from '@/lib/utils';

export interface DCWriterProps {
  value: string;
  onChange: (text: string) => void;
  onBlur?: (text: string) => void;
  placeholder?: string;
  minHeight?: string;
  readOnly?: boolean;
  className?: string;
  toolbarItems?: string[];
  onImageUpload?: (file: File) => Promise<string>;
}

/**
 * HTML → 纯文本转换
 * - <br> / <br /> → 换行
 * - </p> / </div> / </h1~h6> / </li> → 换行
 * - 去其他 HTML 标签
 * - 解码 HTML 实体（&nbsp; &amp; &lt; &gt; &quot; &#39; 等）
 */
function htmlToPlainText(html: string): string {
  if (!html) return '';
  // 如果不含 HTML 标签，直接返回
  if (!/[<&]/.test(html)) return html;

  let text = html;
  // <br> / <br/> / <br /> → \n
  text = text.replace(/<br\s*\/?>/gi, '\n');
  // </p> </div> </h1>... </li> → \n
  text = text.replace(/<\/(p|div|h[1-6]|li)>/gi, '\n');
  // 去掉剩余所有标签
  text = text.replace(/<[^>]+>/g, '');
  // 解码 HTML 实体
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'text/html');
  text = doc.body.textContent ?? '';
  // 去掉首尾多余空行
  text = text.replace(/^\n+/, '').replace(/\n+$/, '');
  return text;
}

const DCWriter: React.FC<DCWriterProps> = ({
  value,
  onChange,
  onBlur,
  placeholder,
  minHeight = '200px',
  readOnly = false,
  className,
}) => {
  const plainValue = useMemo(() => htmlToPlainText(value), [value]);

  if (readOnly) {
    return (
      <div
        className={cn('whitespace-pre-wrap break-words text-base leading-relaxed', className)}
        style={{ minHeight }}
      >
        {plainValue || <span className="text-muted-foreground">{placeholder}</span>}
      </div>
    );
  }

  return (
    <Textarea
      value={plainValue}
      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
      onBlur={(e: React.FocusEvent<HTMLTextAreaElement>) => onBlur?.(e.target.value)}
      placeholder={placeholder}
      className={cn('resize-y', className)}
      style={{ minHeight }}
    />
  );
};

export default DCWriter;
