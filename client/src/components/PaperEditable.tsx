import React, { useCallback, useEffect, useRef, useState } from 'react';

interface PaperEditableProps {
  value: string;
  onChange: (val: string) => void;
  onSave?: (val: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
  asDiv?: boolean;
  debounceMs?: number;
}

/**
 * 纸面就地编辑组件
 * - 默认显示为纯文本（无边框、无背景，和打印纸面一致）
 * - 点击文字区域即进入编辑态（textarea 贴合纸面）
 * - 编辑时高度随内容自动增长，不产生滚动跳动
 * - 失焦防抖保存，保存后回到只读态
 * - 按 Escape 取消编辑（恢复原值），按 Ctrl/Cmd+Enter 保存
 */
export const PaperEditable: React.FC<PaperEditableProps> = ({
  value,
  onChange,
  onSave,
  placeholder = '点击编辑...',
  className = '',
  rows = 1,
  asDiv = false,
  debounceMs = 800,
}) => {
  const [editing, setEditing] = useState(false);
  const [trackEditValue, setTrackEditValue] = useState(value);
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const originalValueRef = useRef(value);

  // 外部 value 变化且不在编辑态时，同步本地值
  useEffect(() => {
    if (!editing) {
      setTrackEditValue(value);
    }
  }, [value, editing]);

  // 进入编辑态时聚焦并调整高度
  useEffect(() => {
    if (editing && textareaRef.current) {
      const ta = textareaRef.current;
      ta.focus();
      // 光标移到末尾
      const len = ta.value.length;
      ta.setSelectionRange(len, len);
      autoResize(ta);
    }
  }, [editing]);

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const autoResize = useCallback((ta: HTMLTextAreaElement) => {
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  }, []);

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      setTrackEditValue(val);
      onChange(val);
      autoResize(e.target);
    },
    [onChange, autoResize],
  );

  const triggerSave = useCallback(() => {
    if (!onSave) {
      setEditing(false);
      return;
    }
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    setSaving(true);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await onSave(trackEditValue);
        originalValueRef.current = trackEditValue;
      } finally {
        setSaving(false);
        setEditing(false);
      }
    }, debounceMs);
  }, [onSave, trackEditValue, debounceMs]);

  const handleBlur = useCallback(() => {
    triggerSave();
  }, [triggerSave]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Escape 取消编辑，恢复原值
      if (e.key === 'Escape') {
        e.preventDefault();
        setTrackEditValue(originalValueRef.current);
        onChange(originalValueRef.current);
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        setSaving(false);
        setEditing(false);
      }
      // Ctrl/Cmd + Enter 立即保存
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (onSave) {
          if (saveTimerRef.current) {
            clearTimeout(saveTimerRef.current);
          }
          setSaving(true);
          (async () => {
            try {
              await onSave(trackEditValue);
              originalValueRef.current = trackEditValue;
            } finally {
              setSaving(false);
              setEditing(false);
            }
          })();
        } else {
          setEditing(false);
        }
      }
    },
    [onChange, onSave, trackEditValue],
  );

  const handleStartEdit = useCallback(() => {
    originalValueRef.current = value;
    setTrackEditValue(value);
    setEditing(true);
  }, [value]);

  const displayValue = editing ? trackEditValue : value;
  const isEmpty = !displayValue || displayValue.length === 0;

  return (
    <div className={`relative flex-1 min-w-0 ${className}`}>
      {editing ? (
        <textarea
          ref={textareaRef}
          value={trackEditValue}
          onChange={handleInput}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          rows={rows}
          placeholder={placeholder}
          className="w-full m-0 p-0 border-none bg-transparent outline-none resize-none whitespace-pre-wrap"
          style={{
            fontFamily: 'inherit',
            fontSize: 'inherit',
            lineHeight: 'inherit',
            color: 'inherit',
            fontWeight: 'inherit',
          }}
        />
      ) : asDiv ? (
        <div
          className="w-full whitespace-pre-wrap cursor-text min-h-[1.5em]"
          onClick={handleStartEdit}
        >
          {isEmpty ? (
            <span className="text-slate-400">{placeholder}</span>
          ) : (
            displayValue
          )}
        </div>
      ) : (
        <pre
          className="w-full whitespace-pre-wrap cursor-text m-0 min-h-[1.5em]"
          style={{
            fontFamily: 'inherit',
            fontSize: 'inherit',
            lineHeight: 'inherit',
            color: 'inherit',
            fontWeight: 'inherit',
          }}
          onClick={handleStartEdit}
        >
          {isEmpty ? (
            <span className="text-slate-400">{placeholder}</span>
          ) : (
            displayValue
          )}
        </pre>
      )}
      {saving && (
        <span className="absolute bottom-0 right-0 text-[10px] text-slate-400 select-none">
          保存中...
        </span>
      )}
    </div>
  );
};

export default PaperEditable;
