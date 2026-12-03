import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { aiChat, type AiMessage } from '@client/src/api/ai';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import { toast } from 'sonner';

interface AiFloatingPanelProps {
  open: boolean;
  title: string;
  /** 写作/对话角色 system 提示词 */
  system: string;
  /** 病情/病历上下文，随每轮请求附带，不写入正文 */
  context?: string;
  /** 把某条 AI 回复写回目标字段 */
  onInsert?: (text: string) => void;
  onClose: () => void;
  /** 插入按钮文案；候选选择链路可传“勾选插入”类文案，区别于写字段 */
  insertLabel?: string;
  /** 空对话区提示语 */
  emptyHint?: string;
  /** 位置/尺寸持久化的 localStorage 键 */
  storageKey?: string;
  placeholder?: string;
  /** 当前目标字段名；用于把输出严格限定在该字段，禁止串章 */
  fieldLabel?: string;
  /** 空输入直接发送时，作为用户消息发给模型的指令（候选推荐链路专用强约束） */
  emptyPrompt?: string;
  /** 结构化链路：JSON 字段名 → 中文标签，用于把模型回复解析成可读分行展示（回填仍用原始文本） */
  replyLabels?: Record<string, string>;
  /** 展示层归一化：把回复中的库内简称/别名替换为中文全称等；仅影响气泡展示，回填仍用原始文本 */
  normalizeDisplay?: (raw: string) => string;
}

const DEFAULT_W = 380;
const DEFAULT_H = 460;
const MIN_W = 300;
const MIN_H = 320;

interface PanelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function readRect(storageKey: string): PanelRect {
  const fallback: PanelRect = {
    x: Math.max(16, window.innerWidth - DEFAULT_W - 24),
    y: 80,
    w: DEFAULT_W,
    h: DEFAULT_H,
  };
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PanelRect>;
    return {
      x: Number(parsed.x ?? fallback.x),
      y: Number(parsed.y ?? fallback.y),
      w: Number(parsed.w ?? fallback.w),
      h: Number(parsed.h ?? fallback.h),
    };
  } catch {
    return fallback;
  }
}

/**
 * 结构化链路（病史/体格/候选推荐）模型返回的是 JSON 对象或数组。
 * 气泡里不再裸显 JSON 代码，解析后按「中文标签：内容」分行展示；解析失败则原样返回。
 * 回填处理器拿到的仍是原始消息文本，不受此展示美化影响。
 */
function prettifyReply(raw: string, labels: Record<string, string>): string {
  if (!raw || !raw.trim()) return raw;
  const fenced = raw.trim().replace(/^```(?:json|JSON)?\s*/i, '').replace(/\s*```$/, '').trim();
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(fenced);
  } catch {
    return raw;
  }
  if (!parsed || typeof parsed !== 'object') return raw;
  const lines: string[] = [];
  const pushEntry = (key: string, value: unknown) => {
    const label = labels[key] || key;
    const val = Array.isArray(value)
      ? value.map((v) => (v == null ? '' : String(v))).filter(Boolean).join('、')
      : value == null
        ? ''
        : String(value);
    if (val) lines.push(`${label}：${val}`);
  };
  if (Array.isArray(parsed)) {
    parsed.forEach((item) => {
      if (item && typeof item === 'object') {
        Object.entries(item as Record<string, unknown>).forEach(([k, v]) => pushEntry(k, v));
      } else if (item != null && String(item)) {
        lines.push(String(item));
      }
    });
  } else {
    Object.entries(parsed as Record<string, unknown>).forEach(([k, v]) => pushEntry(k, v));
  }
  return lines.length ? lines.join('\n') : raw;
}

/**
 * 非模态悬浮 AI 对话面板：标题栏可拖拽移动，右下角手柄可缩放，不遮罩、不阻断背景操作。
 */
export default function AiFloatingPanel({
  open,
  title,
  system,
  context = '',
  onInsert,
  onClose,
  insertLabel = '写入当前字段',
  emptyHint = '可直接描述需要补写的内容与要求，AI 回复可一键写入当前字段。',
  storageKey = 'ai-floating-panel',
  placeholder = '补充写作要求，Ctrl/⌘ + Enter 发送',
  fieldLabel = '',
  emptyPrompt = '',
  replyLabels = {},
  normalizeDisplay,
}: AiFloatingPanelProps) {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [webSearch, setWebSearch] = useState(true);
  const [rect, setRect] = useState<PanelRect>(() => readRect(storageKey));
  const dragOffset = useRef<{ dx: number; dy: number } | null>(null);
  const resizeStart = useRef<{ sx: number; sy: number; sw: number; sh: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 持久化位置与尺寸
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(rect));
    } catch {
      /* 存储不可用时忽略 */
    }
  }, [rect, storageKey]);

  // 拖拽移动
  useEffect(() => {
    if (!open) return;
    const onMove = (e: MouseEvent) => {
      if (dragOffset.current) {
        const nx = e.clientX - dragOffset.current.dx;
        const ny = e.clientY - dragOffset.current.dy;
        setRect((r) => ({
          ...r,
          x: Math.min(Math.max(0, nx), window.innerWidth - 80),
          y: Math.min(Math.max(0, ny), window.innerHeight - 60),
        }));
      } else if (resizeStart.current) {
        const dx = e.clientX - resizeStart.current.sx;
        const dy = e.clientY - resizeStart.current.sy;
        setRect((r) => ({
          ...r,
          w: Math.max(MIN_W, resizeStart.current.sw + dx),
          h: Math.max(MIN_H, resizeStart.current.sh + dy),
        }));
      }
    };
    const onUp = () => {
      dragOffset.current = null;
      resizeStart.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [open]);

  // 新消息后滚动到底部
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  if (!open) return null;

  const startDrag = (e: React.MouseEvent) => {
    dragOffset.current = { dx: e.clientX - rect.x, dy: e.clientY - rect.y };
  };
  const startResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    resizeStart.current = { sx: e.clientX, sy: e.clientY, sw: rect.w, sh: rect.h };
  };

  const shrink = () =>
    setRect((r) => ({ ...r, w: Math.max(MIN_W, r.w - 40), h: Math.max(MIN_H, r.h - 40) }));
  const enlarge = () =>
    setRect((r) => ({
      ...r,
      w: Math.min(window.innerWidth - 24, r.w + 40),
      h: Math.min(window.innerHeight - 24, r.h + 40),
    }));

  const send = async () => {
    if (loading) return;
    // 允许空输入直接触发：按当前字段/面板要求由 AI 生成初稿
    const fallback = fieldLabel
      ? `请根据当前病情与上下文，按「${fieldLabel}」的要求撰写内容。`
      : '请根据当前上下文给出建议内容。';
    const sendPrompt = input.trim() || emptyPrompt || fallback;
    const nextUser: AiMessage = { role: 'user', content: sendPrompt };
    const nextMessages: AiMessage[] = [...messages, nextUser];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    try {
      const working: AiMessage[] = [
        ...(context ? [{ role: 'system' as const, content: context }] : []),
        ...nextMessages,
      ];
      const targetedSystem = fieldLabel
        ? `${system}\n本次只输出「${fieldLabel}」字段的正文：禁止输出诊断考虑、鉴别诊断、危险性评估、处理建议以及现病史/既往史/个人史/家族史等其他字段或分节标题；患者未陈述的检查项目、用药、诊断、检查数值一律不得编造。`
        : system;
      const res = await aiChat({
        system: targetedSystem,
        messages: working,
        temperature: 0.3,
        maxTokens: 16384,
        searchQuery: webSearch ? sendPrompt : undefined,
        searchCount: 5,
      });
      const reply = cleanDocMarkdown(stripThink(res.reply || ''));
      if (!reply.trim()) {
        toast.error('AI 未返回有效内容，请稍后重试或检查本地模型');
        return;
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI 生成失败，请检查本地模型是否启动';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      data-ai-floating-panel="true"
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        zIndex: 200,
        background: '#fff',
        borderRadius: 12,
        boxShadow: '0 18px 44px rgba(15,23,42,0.28)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
      }}
    >
      <style>{`
        @keyframes ai-panel-spin { to { transform: rotate(360deg); } }
        .ai-panel-spinner {
          width: 14px; height: 14px; flex-shrink: 0;
          border: 2px solid #cbd5e1; border-top-color: #3182ce;
          border-radius: 50%; animation: ai-panel-spin 0.8s linear infinite;
          display: inline-block;
        }
      `}</style>
      {/* 标题栏（拖拽区） */}
      <div
        onMouseDown={startDrag}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          borderBottom: '1px solid #e4e7ed',
          cursor: 'move',
          background: '#f1f5f9',
          userSelect: 'none',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{title}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={shrink}
            title="缩小"
            style={iconBtn}
          >
            −
          </button>
          <button
            type="button"
            onClick={enlarge}
            title="放大"
            style={iconBtn}
          >
            ＋
          </button>
          <button
            type="button"
            onClick={onClose}
            title="关闭"
            style={iconBtn}
          >
            ✕
          </button>
        </span>
      </div>

      {/* 对话区 */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          background: '#f8fafc',
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 12, marginTop: 24 }}>
            {emptyHint}
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={`${msg.role}-${idx}`}
            style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '86%',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              style={{
                padding: '9px 11px',
                borderRadius: 10,
                fontSize: 13,
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
                color: msg.role === 'user' ? '#fff' : '#1e293b',
                background: msg.role === 'user' ? '#2563eb' : '#fff',
                border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
              }}
            >
              {msg.role === 'assistant'
                ? (normalizeDisplay
                    ? normalizeDisplay(msg.content)
                    : prettifyReply(msg.content, replyLabels))
                : msg.content}
            </div>
            {msg.role === 'assistant' && onInsert && (
              <button
                type="button"
                onClick={() => onInsert(msg.content)}
                style={{
                  alignSelf: 'flex-start',
                  fontSize: 12,
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: '1px solid #3182ce',
                  color: '#3182ce',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                {insertLabel}
              </button>
            )}
          </div>
        ))}
        {loading && (
          <div
            style={{
              alignSelf: 'flex-start',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: '#64748b',
              fontSize: 13,
              padding: '9px 11px',
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
            }}
          >
            <span className="ai-panel-spinner" />
            DeepSeek 大肥鱼正在疯狂地吃大白饭中…
          </div>
        )}
      </div>

      {/* 输入区 */}
      <div style={{ padding: '10px 14px 12px', borderTop: '1px solid #e4e7ed', background: '#fff' }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void send();
          }}
          placeholder={placeholder}
          style={{
            width: '100%',
            minHeight: 64,
            resize: 'none',
            borderRadius: 10,
            border: '1px solid #cbd5e1',
            padding: '9px 11px',
            fontSize: 13,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <button
            type="button"
            onClick={() => setWebSearch((v) => !v)}
            title="开启后生成时先联网检索公开资料作为参考"
            style={{
              fontSize: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 6,
              border: webSearch ? '1px solid #3182ce' : '1px solid #cbd5e1',
              color: webSearch ? '#3182ce' : '#94a3b8',
              background: '#fff',
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: webSearch ? '#38a169' : '#cbd5e1',
                display: 'inline-block',
              }}
            />
            联网搜索
          </button>
          <button
            type="button"
            onClick={() => void send()}
            disabled={loading}
            style={{
              fontSize: 13,
              padding: '6px 14px',
              borderRadius: 8,
              border: 'none',
              background: loading ? '#94a3b8' : '#2563eb',
              color: '#fff',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? '生成中…' : '发送'}
          </button>
        </div>
      </div>

      {/* 缩放手柄 */}
      <div
        onMouseDown={startResize}
        style={{ position: 'absolute', right: 0, bottom: 0, width: 18, height: 18, cursor: 'nwse-resize' }}
        title="拖拽缩放"
      />
    </div>,
    document.body
  );
}

const iconBtn: React.CSSProperties = {
  width: 24,
  height: 24,
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  background: '#fff',
  color: '#475569',
  cursor: 'pointer',
  fontSize: 13,
  lineHeight: 1,
};
