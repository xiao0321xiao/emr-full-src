import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Input } from '@client/src/components/ui/input';
import { ChevronsUpDown, Check, Plus, X } from 'lucide-react';
import { cn } from '@client/src/lib/utils';

export interface ComboboxSelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface ComboboxSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxSelectOption[];
  placeholder?: string;
  /** 搜索框占位符（兼容 SearchableSelect 调用习惯，作用与 placeholder 相同） */
  searchPlaceholder?: string;
  /** 允许输入任意自定义文本（失焦/回车时提交），默认 true */
  allowCustom?: boolean;
  allowClear?: boolean;
  clearLabel?: string;
  className?: string;
  disabled?: boolean;
  size?: 'sm' | 'default';
  ariaLabel?: string;
  /** 下拉列表宽度是否跟随输入框宽度，默认 true */
  widthMatchInput?: boolean;
  /** 失焦时是否自动提交当前值，默认 true */
  commitOnBlur?: boolean;
}

export function ComboboxSelect({
  value,
  onChange,
  options,
  placeholder = '请选择',
  searchPlaceholder,
  allowCustom = true,
  allowClear = false,
  clearLabel = '清除',
  className,
  disabled = false,
  size = 'default',
  ariaLabel,
  widthMatchInput = true,
  commitOnBlur = true,
}: ComboboxSelectProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [dropdownPos, setDropdownPos] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  // 找到当前 value 对应的 option
  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value],
  );

  // 当 value 变化且下拉关闭时，同步 inputValue 为显示文本
  useEffect(() => {
    if (!open) {
      if (selectedOption) {
        setInputValue(selectedOption.label);
      } else if (value) {
        // 自定义值：直接显示值本身
        setInputValue(value);
      } else {
        setInputValue('');
      }
    }
  }, [value, selectedOption, open]);

  // 根据输入过滤选项
  const filteredOptions = useMemo(() => {
    const kw = inputValue.trim().toLowerCase();
    if (!kw) return options;
    return options.filter((o) =>
      o.label.toLowerCase().includes(kw),
    );
  }, [options, inputValue]);

  const exactMatch = useMemo(() => {
    const kw = inputValue.trim().toLowerCase();
    return options.some((o) => o.label.toLowerCase() === kw);
  }, [options, inputValue]);

  const canAddCustom =
    allowCustom && inputValue.trim() !== '' && !exactMatch;

  // 下拉项总数量（含自定义选项）
  const totalItems = useMemo(() => {
    if (filteredOptions.length === 0 && allowCustom && inputValue.trim()) {
      return 1; // 只有自定义选项
    }
    return filteredOptions.length + (canAddCustom ? 1 : 0);
  }, [filteredOptions, canAddCustom, allowCustom, inputValue]);

  // 重置活跃项索引
  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }
    setActiveIndex(filteredOptions.length > 0 ? 0 : (canAddCustom ? 0 : -1));
  }, [open, filteredOptions.length, canAddCustom]);

  // 更新下拉位置
  const updateDropdownPos = useCallback(() => {
    if (!inputRef.current) return;
    const rect = inputRef.current.getBoundingClientRect();
    const gap = 4;
    const estimatedHeight = 280;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top: number;
    if (spaceBelow < estimatedHeight && spaceAbove > spaceBelow) {
      top = rect.top + window.scrollY - gap - estimatedHeight;
    } else {
      top = rect.bottom + window.scrollY + gap;
    }

    setDropdownPos({
      top,
      left: rect.left + window.scrollX,
      width: widthMatchInput ? rect.width : Math.max(rect.width, 240),
    });
  }, [widthMatchInput]);

  // 打开/关闭时处理位置和监听
  useEffect(() => {
    if (!open) {
      setDropdownPos(null);
      return;
    }
    updateDropdownPos();
    const handleScrollOrResize = () => updateDropdownPos();
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open, updateDropdownPos]);

  // 滚动活跃项到可视区
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const el = itemRefs.current[activeIndex];
    if (el) {
      const listEl = listRef.current;
      const listRect = listEl.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (elRect.top < listRect.top) {
        listEl.scrollTop -= listRect.top - elRect.top + 4;
      } else if (elRect.bottom > listRect.bottom) {
        listEl.scrollTop += elRect.bottom - listRect.bottom + 4;
      }
    }
  }, [activeIndex]);

  // 提交当前输入值（失焦 / 回车时调用）
  const commitCurrentValue = useCallback(() => {
    const trimmed = inputValue.trim();
    // 空输入 → 清空
    if (!trimmed) {
      if (value !== '') onChange('');
      return;
    }
    // 如果输入精确匹配某个 option 的 label → 用对应的 value
    const matched = options.find(
      (o) => o.label.toLowerCase() === trimmed.toLowerCase(),
    );
    if (matched) {
      if (value !== matched.value) onChange(matched.value);
      return;
    }
    // 允许自定义 → 直接用输入文本作为值
    if (allowCustom) {
      if (value !== trimmed) onChange(trimmed);
      return;
    }
    // 不允许自定义且无匹配 → 恢复当前选中项的显示文本
    if (selectedOption) {
      setInputValue(selectedOption.label);
    } else {
      setInputValue(value);
    }
  }, [inputValue, value, options, allowCustom, selectedOption, onChange]);

  // 点击外部关闭 + 提交
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(e.target as Node) &&
        listRef.current &&
        !listRef.current.contains(e.target as Node)
      ) {
        if (commitOnBlur) commitCurrentValue();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [commitCurrentValue, commitOnBlur]);

  const handleFocus = () => {
    if (disabled) return;
    setOpen(true);
  };

  const handleSelectOption = (optionValue: string) => {
    const opt = options.find((o) => o.value === optionValue);
    if (opt) {
      setInputValue(opt.label);
    }
    onChange(optionValue);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleAddCustom = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setInputValue(trimmed);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onChange('');
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // 如果有活跃项，选择活跃项
      if (activeIndex >= 0 && filteredOptions.length > 0 && activeIndex < filteredOptions.length) {
        handleSelectOption(filteredOptions[activeIndex].value);
        return;
      }
      // 活跃项是自定义选项
      if (activeIndex === filteredOptions.length && canAddCustom) {
        handleAddCustom();
        return;
      }
      // 没有活跃项：直接提交当前输入
      commitCurrentValue();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (totalItems > 0) {
        setActiveIndex((prev) =>
          prev < totalItems - 1 ? prev + 1 : prev,
        );
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open && totalItems > 0) {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      // 取消：恢复原值显示，关闭下拉
      if (selectedOption) {
        setInputValue(selectedOption.label);
      } else if (value) {
        setInputValue(value);
      } else {
        setInputValue('');
      }
      setOpen(false);
      return;
    }
  };

  const handleBlur = () => {
    // 延迟提交，让点击下拉项有机会先处理
    setTimeout(() => {
      if (
        listRef.current &&
        document.activeElement &&
        listRef.current.contains(document.activeElement)
      ) {
        return;
      }
      if (commitOnBlur) commitCurrentValue();
      setOpen(false);
    }, 150);
  };

  const inputSizeClass = size === 'sm' ? 'h-8 text-sm' : 'h-9 text-sm';

  const showCustomOption =
    canAddCustom || (filteredOptions.length === 0 && allowCustom && inputValue.trim() !== '');

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-label={ariaLabel}
          aria-controls={ariaLabel ? `${ariaLabel}-listbox` : undefined}
          className={cn(
            'w-full',
            inputSizeClass,
            allowClear && value ? 'pr-16' : 'pr-8',
          )}
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          disabled={disabled}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {allowClear && value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-0.5 opacity-50 hover:opacity-100 hover:text-destructive transition-opacity"
              aria-label={clearLabel}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronsUpDown
            className={cn(
              'h-4 w-4 opacity-50 shrink-0',
              disabled && 'opacity-30',
            )}
          />
        </div>
      </div>

      {/* 下拉列表 Portal */}
      {open &&
        dropdownPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={listRef}
            id={ariaLabel ? `${ariaLabel}-listbox` : undefined}
            role="listbox"
            className="fixed z-[1000] bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden"
            style={{
              top: dropdownPos.top,
              left: dropdownPos.left,
              width: dropdownPos.width,
            }}
          >
            <div className="max-h-64 overflow-y-auto py-1">
              {filteredOptions.length === 0 && !showCustomOption ? (
                <div className="px-3 py-6 text-center text-sm text-slate-400">
                  无匹配项
                </div>
              ) : (
                <>
                  {filteredOptions.map((option, idx) => {
                    const isActive = idx === activeIndex;
                    const isSelected = value === option.value;
                    return (
                      <div
                        key={option.value}
                        ref={(el) => { itemRefs.current[idx] = el; }}
                        role="option"
                        aria-selected={isSelected}
                        className={cn(
                          'relative flex cursor-pointer select-none items-center rounded-sm px-3 py-1.5 text-sm outline-none',
                          isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700',
                        )}
                        onClick={() => handleSelectOption(option.value)}
                        onMouseEnter={() => setActiveIndex(idx)}
                      >
                        {option.icon ? (
                          <span
                            className={cn(
                              'mr-2 flex h-4 w-4 shrink-0 items-center justify-center',
                              isSelected ? 'opacity-100' : 'opacity-60',
                            )}
                          >
                            {option.icon}
                          </span>
                        ) : (
                          <Check
                            className={cn(
                              'mr-2 h-4 w-4',
                              isSelected ? 'opacity-100' : 'opacity-0',
                            )}
                          />
                        )}
                        <span className="flex-1 truncate">{option.label}</span>
                      </div>
                    );
                  })}
                  {showCustomOption && (
                    <div
                      ref={(el) => { itemRefs.current[filteredOptions.length] = el; }}
                      role="option"
                      className={cn(
                        'relative flex cursor-pointer select-none items-center rounded-sm px-3 py-1.5 text-sm text-blue-600 outline-none',
                        activeIndex === filteredOptions.length
                          ? 'bg-blue-50'
                          : 'hover:bg-blue-50/50',
                      )}
                      onClick={handleAddCustom}
                      onMouseEnter={() => setActiveIndex(filteredOptions.length)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      使用 "{inputValue.trim()}"
                    </div>
                  )}
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
