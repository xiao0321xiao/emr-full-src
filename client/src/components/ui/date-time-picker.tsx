import React, { useRef, useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';

export interface DateTimePickerProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'default';
  disabled?: boolean;
}

/**
 * 日期时间选择器
 * - 可选到时分
 * - 显示格式：YYYY-MM-DD HH:mm（无 T、无 Z、无毫秒）
 * - 单个输入框（不出现两个大小不一的框）
 * - 触发按钮 + 原生 datetime-local 弹出选择器
 */
export function DateTimePicker({
  value,
  onChange,
  placeholder = '选择日期时间',
  className,
  size = 'default',
  disabled = false,
}: DateTimePickerProps): React.ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const toLocal = (val: string): string => {
    if (!val) return '';
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(val.trim())) return val.trim();
    const m = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[\sT]+(\d{1,2}):(\d{1,2})/);
    if (m) {
      return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}T${String(m[4]).padStart(2, '0')}:${String(m[5]).padStart(2, '0')}`;
    }
    const dm = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (dm) {
      return `${dm[1]}-${String(dm[2]).padStart(2, '0')}-${String(dm[3]).padStart(2, '0')}T00:00`;
    }
    return '';
  };

  const handleOpen = (): void => {
    if (disabled) return;
    inputRef.current?.showPicker();
    inputRef.current?.focus();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const v = e.target.value;
    if (!v) {
      onChange('');
      return;
    }
    const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (m) {
      onChange(`${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`);
    }
  };

  const displayText = value || placeholder;
  const isEmpty = !value;

  return (
    <div className={cn('relative inline-flex items-center', className)}>
      <Button
        variant="outline"
        size={size}
        onClick={handleOpen}
        disabled={disabled}
        className={cn(
          'justify-start font-normal w-full select-text',
          isEmpty && 'text-slate-400',
        )}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      >
        <Clock className="w-4 h-4 mr-2 text-slate-500 flex-shrink-0" />
        <span className="truncate">{displayText}</span>
      </Button>
      <input
        ref={inputRef}
        type="datetime-local"
        value={toLocal(value)}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        tabIndex={-1}
        disabled={disabled}
        aria-label={placeholder}
      />
    </div>
  );
}

/**
 * 格式化日期时间字符串为 YYYY-MM-DD HH:mm
 * 去掉 T、Z、毫秒
 */
export function formatDateTimeDisplay(val: string | Date | null | undefined): string {
  if (!val) return '';
  if (val instanceof Date) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    const hh = String(val.getHours()).padStart(2, '0');
    const mm = String(val.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${hh}:${mm}`;
  }
  const s = String(val);
  // 已经是 YYYY-MM-DD HH:mm
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s)) return s;
  // ISO 字符串带 T/Z
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`;
  // 只有日期
  const d = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (d) return `${d[1]}-${d[2]}-${d[3]} 00:00`;
  return s;
}

/**
 * 获取当前日期时间字符串（YYYY-MM-DD HH:mm）
 */
export function getNowDateTime(): string {
  return formatDateTimeDisplay(new Date());
}
