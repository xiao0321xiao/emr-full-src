import { useState, useMemo } from 'react';
import { Plus, X, Trash2, Star } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { cn } from '@/lib/utils';
import { DiagnosisDialog } from './DiagnosisDialog';

export interface DiagnosisDialogItem {
  id: string;
  name: string;
  icd10?: string;
  icd11?: string;
  category?: string;
  isParent?: boolean;
}

interface DiagnosisSelectFieldProps {
  value?: DiagnosisDialogItem[];
  onChange: (items: DiagnosisDialogItem[]) => void;
  placeholder?: string;
  allowCustom?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * 诊断选择表单字段组件
 * - 点击打开 DiagnosisDialog 弹窗选择诊断
 * - 已选诊断以 tag 形式展示，支持删除、设为主诊断
 * - 主诊断约定为数组第一个元素，显示"主"角标
 * - 只有 onConfirm 才提交，关闭弹窗不残留
 */
export function DiagnosisSelectField({
  value = [],
  onChange,
  placeholder = '点击选择诊断',
  allowCustom = true,
  disabled = false,
  className = '',
}: DiagnosisSelectFieldProps) {
  const [open, setOpen] = useState(false);

  const items = useMemo(() => value ?? [], [value]);
  const hasValue = items.length > 0;

  // 确认选择：合并去重，保持原有顺序，新选择追加在后面
  const handleConfirm = (selected: DiagnosisDialogItem[]) => {
    const existing = new Map(items.map((it) => [it.id, it]));
    const merged: DiagnosisDialogItem[] = [...items];
    for (const s of selected) {
      if (!existing.has(s.id)) {
        merged.push(s);
        existing.set(s.id, s);
      }
    }
    onChange(merged);
    setOpen(false);
  };

  // 删除单个诊断
  const handleRemove = (id: string) => {
    const next = items.filter((it) => it.id !== id);
    onChange(next);
  };

  // 设为主诊断（移到数组第一位）
  const handleSetPrimary = (id: string) => {
    const target = items.find((it) => it.id === id);
    if (!target) return;
    const rest = items.filter((it) => it.id !== id);
    onChange([target, ...rest]);
  };

  // 清空所有
  const handleClear = () => {
    onChange([]);
  };

  // 格式化诊断显示文本
  const formatItemLabel = (item: DiagnosisDialogItem): string => {
    const codes: string[] = [];
    if (item.icd10) codes.push(item.icd10);
    if (item.icd11) codes.push(item.icd11);
    if (codes.length > 0) {
      return `${item.name}（${codes.join('/')}）`;
    }
    return item.name;
  };

  return (
    <div className={cn('w-full', className)}>
      {hasValue ? (
        /* 已选状态 */
        <div className="space-y-2">
          {/* tag 列表 */}
          <div className="flex flex-wrap gap-2 items-center">
            {items.map((item, index) => {
              const isPrimary = index === 0;
              return (
                <div
                  key={item.id}
                  className={cn(
                    'group relative inline-flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-md text-xs font-medium transition-colors',
                    isPrimary
                      ? 'bg-blue-600 text-white border border-blue-600'
                      : 'bg-white text-slate-700 border border-slate-300 hover:border-slate-400',
                  )}
                >
                  {/* 主诊断角标 */}
                  {isPrimary && (
                    <span
                      className={cn(
                        'flex-shrink-0 w-4 h-4 flex items-center justify-center rounded text-[10px] font-bold',
                        'bg-white text-blue-600',
                      )}
                    >
                      主
                    </span>
                  )}

                  {/* 诊断名称 */}
                  <span className="max-w-[240px] truncate">
                    {formatItemLabel(item)}
                  </span>

                  {/* 设为主按钮（非主诊断 hover 时显示） */}
                  {!isPrimary && !disabled && (
                    <button
                      type="button"
                      aria-label={`设${item.name}为主诊断`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSetPrimary(item.id);
                      }}
                      className={cn(
                        'flex-shrink-0 w-4 h-4 flex items-center justify-center rounded',
                        'opacity-0 group-hover:opacity-100 transition-opacity',
                        'text-amber-500 hover:text-amber-600 hover:bg-amber-50',
                      )}
                    >
                      <Star className="w-3 h-3" fill="currentColor" />
                    </button>
                  )}

                  {/* 删除按钮 */}
                  {!disabled && (
                    <button
                      type="button"
                      aria-label={`删除${item.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(item.id);
                      }}
                      className={cn(
                        'flex-shrink-0 w-4 h-4 flex items-center justify-center rounded transition-colors',
                        isPrimary
                          ? 'text-blue-100 hover:text-white hover:bg-blue-500'
                          : 'text-slate-400 hover:text-red-500 hover:bg-red-50',
                      )}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}

            {/* 添加诊断按钮 */}
            {!disabled && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOpen(true)}
                className="h-7 text-xs border-dashed"
              >
                <Plus className="w-3.5 h-3.5" />
                添加诊断
              </Button>
            )}
          </div>

          {/* 底部操作栏：清空按钮 */}
          {!disabled && (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="h-6 text-xs text-slate-500 hover:text-red-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
                清空
              </Button>
            </div>
          )}
        </div>
      ) : (
        /* 空态 */
        <button
          type="button"
          onClick={() => !disabled && setOpen(true)}
          disabled={disabled}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md',
            'border border-dashed border-slate-300 text-slate-500',
            'bg-slate-50/50 hover:bg-slate-50 hover:border-blue-400 hover:text-blue-600',
            'transition-colors text-sm',
            disabled && 'opacity-50 cursor-not-allowed',
          )}
        >
          <Plus className="w-4 h-4" />
          {placeholder}
        </button>
      )}

      {/* 诊断选择弹窗 —— 只有 open 时才渲染，关闭时不残留临时状态 */}
      {open && (
        <DiagnosisDialog
          open={open}
          onOpenChange={setOpen}
          multiple
          value={items}
          onConfirm={handleConfirm}
          allowCustom={allowCustom}
        />
      )}
    </div>
  );
}

export default DiagnosisSelectField;
