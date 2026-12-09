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
  /** 空对话时的快捷指令；不传按当前场景自动生成 */
  quickPrompts?: Array<{ label: string; prompt: string }>;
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

/**
 * 把面板尺寸/位置收进当前视口。
 * 手机（320/360）或分屏窗口下默认 380px 宽会直接顶出屏幕右侧，
 * 关闭按钮与「换一组结果」等按钮会被裁掉，所以任何来源的 rect 都要过这道闸。
 */
function fitRect(r: PanelRect, vw: number, vh: number): PanelRect {
  const maxW = Math.max(240, vw - 16);
  const maxH = Math.max(240, vh - 16);
  const w = Math.round(Math.min(Math.max(MIN_W, r.w), maxW));
  const h = Math.round(Math.min(Math.max(MIN_H, r.h), maxH));
  return {
    w,
    h,
    x: Math.round(Math.min(Math.max(8, r.x), Math.max(8, vw - w - 8))),
    y: Math.round(Math.min(Math.max(8, r.y), Math.max(8, vh - h - 8))),
  };
}

function readRect(storageKey: string): PanelRect {
  const fallback: PanelRect = fitRect(
    {
      x: Math.max(16, window.innerWidth - DEFAULT_W - 24),
      y: 80,
      w: DEFAULT_W,
      h: DEFAULT_H,
    },
    window.innerWidth,
    window.innerHeight
  );
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PanelRect>;
    // 同一个面板可能先在 1440 宽屏用过，再换到 1024 笔记本：必须按当前视口收回来，
    // 否则记忆的 x 会让面板整体落在屏幕外。
    return fitRect(
      {
        w: Number(parsed.w ?? fallback.w),
        h: Number(parsed.h ?? fallback.h),
        x: Number(parsed.x ?? fallback.x),
        y: Number(parsed.y ?? fallback.y),
      },
      window.innerWidth,
      window.innerHeight
    );
  } catch {
    return fallback;
  }
}

/**
 * 结构化链路（病史/体格/候选推荐）模型返回的是 JSON 对象或数组。
 * 气泡里不再裸显 JSON 代码，解析后按「中文标签：内容」分行展示；解析失败则原样返回。
 * 回填处理器拿到的仍是原始消息文本，不受此展示美化影响。
 */
/**
 * 判断结构化回复里是否真的带可解析 JSON；模型如果改写成分析长文，需要再纠正一次再展示/回填。
 */
function extractJsonPayload(raw: string): string | null {
  if (!raw) return null;
  const text = raw.trim().replace(/^```(?:json|JSON)?\s*/i, '').replace(/\s*```$/, '').trim();
  try {
    const parsed = JSON.parse(text) as unknown;
    return parsed && typeof parsed === 'object' ? text : null;
  } catch {
    /* 下面尝试从说明文字中截取 JSON */
  }
  const start = text.search(/[\[{]/);
  if (start < 0) return null;
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
  if (end <= start) return null;
  const slice = text.slice(start, end + 1);
  try {
    const parsed = JSON.parse(slice) as unknown;
    return parsed && typeof parsed === 'object' ? slice : null;
  } catch {
    return null;
  }
}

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
    const objectArray = Array.isArray(value) && value.length > 0 && value.every((v) => v && typeof v === 'object');
    if (objectArray) {
      // 药品等对象数组：逐条列出「药名 · 剂量 · 频次 · 用法 · 疗程」，避免整段变成 [object Object]
      lines.push(`${label}：`);
      (value as Array<Record<string, unknown>>).forEach((obj, idx) => {
        const pick = (...keys: string[]) => {
          for (const k of keys) {
            const v = obj[k];
            if (typeof v === 'string' || typeof v === 'number') {
              const text = String(v).trim();
              if (text) return text;
            }
          }
          return '';
        };
        const name = pick('name', 'drugName', 'genericName', '药物', '药品名称');
        const dose = pick('dose', 'dosage', 'singleDose', '剂量', '单次剂量');
        const frequency = pick('frequency', 'freq', '频次');
        const usage = pick('usage', 'route', '用法', '途径');
        const daysRaw = pick('days', 'duration', 'durationDays', 'course', '疗程', '天数');
        const days = daysRaw && !/天/.test(daysRaw) ? `${daysRaw}天` : daysRaw;
        const bits = [dose, frequency, usage, days].filter(Boolean);
        lines.push(`  ${idx + 1}. ${name || '未命名项目'}${bits.length ? `　${bits.join(' · ')}` : ''}`);
      });
      return;
    }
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
  quickPrompts,
}: AiFloatingPanelProps) {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  /* 结构化输出（病史/体格/量表/药品/诊断等）也默认联网：
     检索资料只作事实参考，正文/字段仍强制走 JSON 结构与格式约束。 */
  const structuredOutput = Object.keys(replyLabels).length > 0 || /只输出.*JSON|JSON 对象/i.test(emptyPrompt) || /只输出.*JSON|只输出一个 JSON/i.test(system);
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

  // 窗口尺寸变化（旋屏、分屏、手机地址栏收起）后把面板收回视口
  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      setRect((r) => fitRect(r, window.innerWidth, window.innerHeight));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open]);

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
          w: Math.min(Math.max(MIN_W, resizeStart.current!.sw + dx), Math.max(MIN_W, window.innerWidth - 16)),
          h: Math.min(Math.max(MIN_H, resizeStart.current!.sh + dy), Math.max(MIN_H, window.innerHeight - 16)),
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

  const defaultQuickPrompts = structuredOutput
    ? [
        { label: '按当前病历生成', prompt: '' },
        { label: '换一组结果', prompt: '请根据当前病历重新生成一组结果，避免与上一次重复。' },
      ]
    : [
        { label: '按当前病历生成', prompt: '' },
        { label: '更精简', prompt: '请更精简地写，保留关键信息，控制在100字以内，不要遗漏必要的阴性描述。' },
        { label: '更专业', prompt: '请改成规范、简洁的病历书面语，不要口语化，不要分节标题。' },
      ];
  const activeQuickPrompts = quickPrompts && quickPrompts.length > 0 ? quickPrompts : defaultQuickPrompts;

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

  const send = async (overridePrompt?: string) => {
    if (loading) return;
    // 允许空输入直接触发：按当前字段/面板要求由 AI 生成初稿
    const fallback = fieldLabel
      ? `请根据当前病情与上下文，按「${fieldLabel}」的要求撰写内容。`
      : '请根据当前上下文给出建议内容。';
    const typed = overridePrompt !== undefined ? overridePrompt : input;
    const basePrompt = typed.trim() || emptyPrompt || fallback;
    // 结构化面板：医生补充要求后，仍把字段/JSON 约束贴在用户消息末尾，避免本地模型改写成分析长文
    const sendPrompt = typed.trim() && structuredOutput && emptyPrompt
      ? `${typed.trim()}\n\n${emptyPrompt}\n\n【输出格式】只输出一个 JSON 对象，不要输出解释、分析、总结、建议或隐私保护等 JSON 以外的文字。`
      : basePrompt;
    // 气泡只显示医生能看懂的一句话，不把内部 JSON 约束原样展示；请求仍带完整指令
    const displayPrompt = typed.trim() || (fieldLabel
      ? `请根据病情生成「${fieldLabel}」`
      : '请根据当前病历给出建议');
    const nextUser: AiMessage = { role: 'user', content: displayPrompt };
    setMessages((prev) => [...prev, nextUser]);
    setInput('');
    setLoading(true);
    try {
      const working: AiMessage[] = [
        ...(context ? [{ role: 'system' as const, content: context }] : []),
        ...messages,
        { role: 'user' as const, content: sendPrompt },
      ];
      const targetedSystem = fieldLabel
        ? `${system}\n本次只输出「${fieldLabel}」字段的正文：禁止输出诊断考虑、鉴别诊断、危险性评估、处理建议以及现病史/既往史/个人史/家族史等其他字段或分节标题；患者未陈述的检查项目、用药、诊断、检查数值一律不得编造。`
        : system;
      const finalSystem = structuredOutput
        ? `${targetedSystem}\n【格式最高优先级】本任务只允许输出系统要求的结构化 JSON，不得输出任何问候、解释、分步建议、评估结论、诊疗建议、Markdown 或 JSON 以外的文字；如果无法确定某项内容，就在对应 JSON 字段写“否认”或空字符串，但仍必须返回完整 JSON。${webSearch ? '\n联网检索到的资料仅可用于校准术语与客观事实，禁止把检索结论、科普说明或治疗建议写入任何 JSON 字段。' : ''}`
        : targetedSystem;
      const res = await aiChat({
        system: finalSystem,
        messages: working,
        temperature: 0.3,
        maxTokens: 16384,
        searchQuery: webSearch ? sendPrompt : undefined,
        searchCount: 5,
      });
      let reply = cleanDocMarkdown(stripThink(res.reply || ''));
      if (!reply.trim()) {
        toast.error('AI 未返回有效内容，请稍后重试或检查本地模型');
        return;
      }
      // 结构化面板如果第一轮写成分析长文，自动追问一次 JSON；仍失败则原样展示供医生判断
      if (structuredOutput && !extractJsonPayload(reply)) {
        try {
          const repaired = await aiChat({
            system: finalSystem,
            messages: [
              ...working,
              { role: 'assistant', content: reply },
              { role: 'user', content: '上一轮回复不是要求的 JSON。请严格按系统要求的字段只输出一个 JSON 对象，不要解释、分析、总结、建议或 Markdown。' },
            ],
            temperature: 0.1,
            maxTokens: 16384,
          });
          const repairedText = cleanDocMarkdown(stripThink(repaired.reply || ''));
          if (extractJsonPayload(repairedText)) reply = repairedText;
          else if (repairedText.trim()) reply = repairedText;
        } catch {
          /* 纠正失败时保留首轮内容，医生可继续追问 */
        }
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
        .ai-panel-iconbtn {
          width: 24px; height: 24px; border-radius: 6px;
          border: 1px solid rgba(255,255,255,0.24);
          background: rgba(255,255,255,0.10);
          color: #fff; cursor: pointer; font-size: 13px; line-height: 1;
          transition: background .15s ease, border-color .15s ease;
        }
        .ai-panel-iconbtn:hover { background: rgba(255,255,255,0.26); border-color: rgba(255,255,255,0.45); }
        .ai-panel-clear {
          border: none; background: transparent; color: rgba(255,255,255,0.82);
          font-size: 11px; cursor: pointer; padding: 4px 5px; border-radius: 5px;
        }
        .ai-panel-clear:hover { background: rgba(255,255,255,0.16); color: #fff; }
        .ai-panel-quick {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 6px 10px; border-radius: 999px;
          border: 1px solid #dbeafe; background: #fff; color: #2b6cb0;
          font-size: 12px; cursor: pointer; transition: all .15s ease;
        }
        .ai-panel-quick:hover { background: #e8f3ff; border-color: #7eb3e8; color: #1f4e79; }
        .ai-panel-insert {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 5px 11px; border-radius: 7px;
          border: 1px solid #86efac; background: #f0fdf4; color: #276749;
          font-size: 12px; font-weight: 600; cursor: pointer; transition: all .15s ease;
        }
        .ai-panel-insert:hover { background: #dcfce7; border-color: #4ade80; }
        .ai-panel-send:hover { filter: brightness(1.05); }
        .ai-panel-send:disabled { filter: none; }
      `}</style>
      {/* 标题栏（拖拽区） */}
      <div
        onMouseDown={startDrag}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '11px 12px 10px 14px',
          cursor: 'move',
          background: 'linear-gradient(135deg, #123a5c 0%, #1f4e79 55%, #2b6cb0 100%)',
          color: '#fff',
          userSelect: 'none',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: 'rgba(255,255,255,0.14)',
              border: '1px solid rgba(255,255,255,0.28)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.5px',
              flexShrink: 0,
            }}
          >
            AI
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: 220,
              }}
              title={title}
            >
              {title}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 10,
                color: 'rgba(255,255,255,0.78)',
                lineHeight: 1.2,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: loading ? '#f6ad55' : '#68d391',
                  boxShadow: loading ? '0 0 0 2px rgba(246,173,85,0.18)' : '0 0 0 2px rgba(104,211,145,0.18)',
                }}
              />
              {loading ? '正在生成' : 'DeepSeek · 病历写作助手'}
              {fieldLabel ? ` · ${fieldLabel}` : ''}
            </span>
          </span>
        </span>
        <span
          style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              title="清空当前对话"
              className="ai-panel-clear"
              style={headerTextBtn}
            >
              清空
            </button>
          )}
          <button type="button" onClick={shrink} title="缩小" className="ai-panel-iconbtn" style={headerIconBtn}>
            −
          </button>
          <button type="button" onClick={enlarge} title="放大" className="ai-panel-iconbtn" style={headerIconBtn}>
            ＋
          </button>
          <button type="button" onClick={onClose} title="关闭" className="ai-panel-iconbtn" style={headerIconBtn}>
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
          background: 'linear-gradient(180deg, #f8fbff 0%, #f2f7fd 100%)',
        }}
      >
        {messages.length === 0 && (
          <div
            style={{
              margin: '8px auto 0',
              maxWidth: 300,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 13,
                background: '#e8f3ff',
                border: '1px solid #bee3f8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2b6cb0',
                fontSize: 18,
                fontWeight: 700,
                marginBottom: 9,
              }}
            >
              ✦
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1f4e79', marginBottom: 4 }}>
              {fieldLabel ? `让 AI 帮你写「${fieldLabel}」` : 'AI 病历助手'}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.7 }}>{emptyHint}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '14px 0 8px' }}>
              <span style={{ height: 1, width: 24, background: '#dbeafe' }} />
              <span style={{ fontSize: 10, color: '#a0aec0', letterSpacing: '0.5px' }}>快捷指令</span>
              <span style={{ height: 1, width: 24, background: '#dbeafe' }} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
              {activeQuickPrompts.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  className="ai-panel-quick"
                  onClick={() => void send(q.prompt)}
                  disabled={loading}
                >
                  <span style={{ fontSize: 11, opacity: 0.8 }}>✦</span>
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={`${msg.role}-${idx}`}
            style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '90%',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 7,
            }}
          >
            {msg.role === 'assistant' && (
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 7,
                  background: '#e8f3ff',
                  border: '1px solid #bee3f8',
                  color: '#2b6cb0',
                  fontSize: 10,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                AI
              </span>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <div
                style={{
                  padding: '9px 11px',
                  borderRadius: msg.role === 'user' ? '10px 10px 3px 10px' : '3px 10px 10px 10px',
                  fontSize: 13,
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  color: msg.role === 'user' ? '#fff' : '#1e293b',
                  background: msg.role === 'user' ? 'linear-gradient(135deg, #2563eb 0%, #3182ce 100%)' : '#fff',
                  border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                  boxShadow: msg.role === 'user' ? '0 4px 12px rgba(37,99,235,0.18)' : '0 2px 8px rgba(15,23,42,0.04)',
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
                  className="ai-panel-insert"
                  style={{ alignSelf: 'flex-start' }}
                >
                  <span style={{ fontSize: 12 }}>✓</span>
                  {insertLabel}
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'flex-start', gap: 7 }}>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: 7,
                background: '#e8f3ff',
                border: '1px solid #bee3f8',
                color: '#2b6cb0',
                fontSize: 10,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: 2,
              }}
            >
              AI
            </span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: '#475569',
                fontSize: 12,
                padding: '9px 11px',
                background: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '3px 10px 10px 10px',
              }}
            >
              <span className="ai-panel-spinner" />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontWeight: 600 }}>AI 正在撰写…</span>
                <span style={{ fontSize: 10, color: '#94a3b8' }}>正在结合当前病历上下文</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 输入区 */}
      <div style={{ padding: '10px 14px 8px', borderTop: '1px solid #e4e7ed', background: '#fff' }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void send();
          }}
          placeholder={placeholder}
          style={{
            width: '100%',
            minHeight: 62,
            maxHeight: 150,
            resize: 'vertical',
            borderRadius: 10,
            border: `1px solid ${inputFocused ? '#3182ce' : '#cbd5e1'}`,
            boxShadow: inputFocused ? '0 0 0 3px rgba(49,130,206,0.12)' : 'none',
            padding: '9px 11px',
            fontSize: 13,
            lineHeight: 1.6,
            outline: 'none',
            boxSizing: 'border-box',
            transition: 'border-color .15s ease, box-shadow .15s ease',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, gap: 8 }}>
          {(
            <button
              type="button"
              onClick={() => setWebSearch((v) => !v)}
              title="开启后生成时先联网检索公开资料作为参考"
              style={{
                fontSize: 11,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 9px',
                borderRadius: 999,
                border: webSearch ? '1px solid #3182ce' : '1px solid #cbd5e1',
                color: webSearch ? '#2b6cb0' : '#94a3b8',
                background: webSearch ? '#f0f7ff' : '#fff',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: webSearch ? '#38a169' : '#cbd5e1',
                  display: 'inline-block',
                  boxShadow: webSearch ? '0 0 0 2px rgba(56,161,105,0.15)' : 'none',
                }}
              />
              联网搜索
            </button>
          )}
          {structuredOutput && (
            <span
              style={{
                fontSize: 10,
                color: '#64748b',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 8px',
                borderRadius: 999,
                background: '#f7fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <span style={{ color: '#38a169' }}>●</span>
              {webSearch ? '结构化填写 · 联网结果仅作参考' : '结构化填写 · 已关闭联网'}
            </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            <span style={{ fontSize: 10, color: '#a0aec0', whiteSpace: 'nowrap' }}>Ctrl/⌘ + Enter</span>
            <button
              type="button"
              onClick={() => void send()}
              disabled={loading}
              className="ai-panel-send"
              style={{
                fontSize: 13,
                fontWeight: 600,
                padding: '7px 16px',
                borderRadius: 8,
                border: 'none',
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #2563eb 0%, #3182ce 100%)',
                color: '#fff',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 10px rgba(37,99,235,0.22)',
              }}
            >
              {loading ? '生成中…' : '发送'}
            </button>
          </span>
        </div>
        <div
          style={{
            marginTop: 7,
            paddingTop: 6,
            borderTop: '1px dashed #edf2f7',
            fontSize: 10,
            color: '#a0aec0',
            textAlign: 'center',
            letterSpacing: '0.2px',
          }}
        >
          AI 生成内容仅供参考，写入病历前请医师核对
        </div>
      </div>

      {/* 缩放手柄 */}
      <div
        onMouseDown={startResize}
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          width: 20,
          height: 20,
          cursor: 'nwse-resize',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
          color: '#94a3b8',
          fontSize: 10,
          lineHeight: 1,
          padding: '0 3px 3px 0',
          userSelect: 'none',
        }}
        title="拖拽缩放"
      >
        ◢
      </div>
    </div>,
    document.body
  );
}

const headerIconBtn: React.CSSProperties = {
  width: 24,
  height: 24,
  borderRadius: 6,
  padding: 0,
  color: '#fff',
  cursor: 'pointer',
  fontSize: 13,
  lineHeight: 1,
  flexShrink: 0,
};

const headerTextBtn: React.CSSProperties = {
  fontSize: 11,
  padding: '4px 5px',
  borderRadius: 5,
  cursor: 'pointer',
  lineHeight: 1.2,
  flexShrink: 0,
};
