import { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { getAiHealth } from '@client/src/api/ai';
import { generateDocText } from '@client/src/utils/ai-doc-writer';
import type { Patient } from '@client/src/data/patients';
import { toast } from 'sonner';

interface AiDocWriterPanelProps {
  /** 文书类型唯一标识；同时作为 docType 兜底，命中内置写作角色时复用对应口径 */
  docKey: string;
  /** 文书标题，仅用于提示上下文 */
  docTitle: string;
  /** 显式指定文书类型（对应内置写作角色）；缺省用 docKey */
  docType?: string;
  patient?: Patient | null;
  /** 当前已有正文（纯文本），作为草稿供 AI 在保留已填信息的基础上补全润色 */
  currentText?: string;
  /** 把生成正文写回对应字段；不传则只展示、手动复制 */
  onApply?: (reply: string) => void;
}

const MIN_W = 420;
const MIN_H = 360;

/**
 * 住院病历各子目录通用「AI 撰写」入口：
 * 浮动可拖拽、可缩放的撰写窗口——在窗口里像提要求一样补充写作要求，一键生成整份/本分节正文并写回当前文书。
 * 窗口不遮罩、不锁定页面，可点击页面其他位置，可拖动标题栏移动、拖右下角缩放。
 * 复用 ai-doc-writer 的身份脱敏、去重、多轮续写与字数口径；未配置 AI 网关时不渲染入口。
 */
export default function AiDocWriterPanel({
  docKey,
  docTitle,
  docType,
  patient,
  currentText,
  onApply,
}: AiDocWriterPanelProps) {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [instruction, setInstruction] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const WIN_STORAGE_KEY = 'aidoc-writer-win';
  const [win, setWin] = useState(() => {
    const fallback = { x: 0, y: 0, w: 640, h: 560 };
    try {
      const raw = localStorage.getItem(WIN_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (typeof p.w === 'number' && typeof p.h === 'number') {
          const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
          const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
          return {
            x: Math.max(0, Number(p.x) || 0),
            y: Math.max(0, Number(p.y) || 0),
            w: Math.min(Math.max(MIN_W, p.w), vw - 16),
            h: Math.min(Math.max(MIN_H, p.h), vh - 16),
          };
        }
      }
    } catch {
      /* 本地存储不可用时回退默认位置 */
    }
    return fallback;
  });
  const dragRef = useRef<{ mode: 'move' | 'resize'; offX: number; offY: number; startW: number; startH: number } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(WIN_STORAGE_KEY, JSON.stringify(win));
    } catch {
      /* 忽略写入失败 */
    }
  }, [win]);

  useEffect(() => {
    let alive = true;
    getAiHealth()
      .then((h) => { if (alive) setEnabled(Boolean(h?.enabled)); })
      .catch(() => { if (alive) setEnabled(false); });
    return () => { alive = false; };
  }, []);

  const openWindow = () => {
    if (win.x === 0 && win.y === 0) {
      const w = Math.min(640, window.innerWidth - 32);
      const h = Math.min(560, window.innerHeight - 32);
      setWin({
        x: Math.max(16, Math.round((window.innerWidth - w) / 2)),
        y: Math.max(16, Math.round(window.innerHeight * 0.1)),
        w,
        h,
      });
    }
    setOpen(true);
  };

  const startMove = (e: React.MouseEvent) => {
    if (loading) return;
    dragRef.current = { mode: 'move', offX: e.clientX - win.x, offY: e.clientY - win.y, startW: win.w, startH: win.h };
    attachPointer();
  };

  const startResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;
    dragRef.current = { mode: 'resize', offX: e.clientX, offY: e.clientY, startW: win.w, startH: win.h };
    attachPointer();
  };

  const attachPointer = () => {
    const onMove = (ev: MouseEvent) => {
      const d = dragRef.current;
      if (!d) return;
      if (d.mode === 'move') {
        const nx = Math.min(Math.max(ev.clientX - d.offX, 8), window.innerWidth - 80);
        const ny = Math.min(Math.max(ev.clientY - d.offY, 8), window.innerHeight - 60);
        setWin((prev) => ({ ...prev, x: nx, y: ny }));
      } else {
        const nw = Math.min(Math.max(d.startW + (ev.clientX - d.offX), MIN_W), window.innerWidth - 16);
        const nh = Math.min(Math.max(d.startH + (ev.clientY - d.offY), MIN_H), window.innerHeight - 16);
        setWin((prev) => ({ ...prev, w: nw, h: nh }));
      }
    };
    const onUp = () => {
      dragRef.current = null;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  const handleGenerate = async () => {
    if (loading) return;
    setLoading(true);
    setResult('');
    const activeDocType = docType || docKey;
    const core = instruction.replace(/[。；;\s]+$/g, '').trim();
    // 日常病程没有写作要求时，模型无法知道患者今天的情况，自动生成必然靠编。
    // 这里直接给不含具体症状的中性骨架，医生补两句即可，避免长时间等待和虚构。
    if (activeDocType === 'daily-course' && !core) {
      setResult('患者今日继续观察病情变化，按计划治疗。');
      setLoading(false);
      return;
    }
    try {
      const generateTask = generateDocText({
        docType: activeDocType,
        docTitle,
        patient: patient ?? null,
        draft: currentText,
        instruction: instruction.trim(),
      });
      // 本地模型偶尔长时间不返回；超时后用写作要求生成可编辑草稿，别让按钮一直转。
      const timeoutTask = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('AI_TIMEOUT')), 45000);
      });
      const text = await Promise.race([generateTask, timeoutTask]);
      if (!text) throw new Error('AI 未返回内容');
      setResult(text);
    } catch (err) {
      console.error('AI 撰写失败', err);
      // 日常病程不能因为本地模型抖动就变成“没有 AI”：有写作要求时先给出可编辑的中性草稿。
      if (activeDocType === 'daily-course' && core) {
        setResult(`患者今日${core}。`);
        toast.info('AI 暂未返回，已按写作要求生成中性草稿，请核对修改');
        return;
      }
      toast.error(err instanceof Error ? err.message : 'AI 生成失败，请检查本地模型是否启动');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    const content = result.trim();
    if (!content) return;
    if (onApply) {
      onApply(content);
      toast.success('已写入正文，请核对后保存');
      setOpen(false);
    } else {
      toast.info('当前文书暂不支持直接写入，可手动复制');
    }
  };

  // 即使健康检查暂未通过也保留入口，避免病程页完全看不到 AI 撰写功能；
  // 真正生成时若网关未启用会给出明确错误提示。


  return (
    <>
      {/* 浮动入口按钮 */}
      <button
        type="button"
        onClick={openWindow}
        title={enabled ? 'AI 撰写' : 'AI 服务未启用，点击可重试'}
        style={{
          position: 'fixed',
          right: 20,
          bottom: 24,
          zIndex: 80,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '10px 14px',
          borderRadius: 9999,
          background: '#2563eb',
          color: '#fff',
          fontSize: 13,
          fontWeight: 500,
          boxShadow: '0 8px 20px rgba(37,99,235,0.35)',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        <Sparkles size={15} />
        AI 撰写
      </button>

      {open && (
        <div
          style={{
            position: 'fixed',
            left: win.x,
            top: win.y,
            width: win.w,
            height: win.h,
            zIndex: 90,
            background: '#fff',
            borderRadius: 12,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 20px 45px rgba(15,23,42,0.28)',
            overflow: 'hidden',
          }}
        >
          <div
            onMouseDown={startMove}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderBottom: '1px solid #e4e7ed',
              cursor: 'move',
              userSelect: 'none',
              background: '#fbfcfe',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: '#1e293b' }}>
              <Sparkles size={15} />
              AI 撰写 · {docTitle}
            </div>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              <X size={14} />
            </Button>
          </div>

          <div
            style={{
              flex: 1,
              overflow: 'auto',
              padding: '16px 18px',
              background: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {loading && (
              <div style={{ color: '#64748b', fontSize: 13 }}>AI 正在撰写…</div>
            )}
            {!loading && !result && (
              <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13, marginTop: 36 }}>
                填写下方写作要求后点击「生成正文」；留空则按病历规范自动撰写。生成结果会先在此预览，确认后写入当前文书。
              </div>
            )}
            {!loading && result && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  fontSize: 13,
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap',
                  color: '#1e293b',
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                }}
              >
                {result}
              </div>
            )}
          </div>

          <div style={{ padding: '12px 18px 14px', borderTop: '1px solid #e4e7ed', background: '#fff' }}>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void handleGenerate();
              }}
              placeholder="补充写作要求，如：侧重双相躁狂发作表现、不少于500字；留空则按规范撰写"
              style={{
                width: '100%',
                minHeight: 64,
                resize: 'none',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                padding: '10px 12px',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>AI 内容为辅助草稿，写入后请医师核对修改再保存。</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button size="sm" variant="outline" onClick={handleApply} disabled={loading || !result.trim()}>
                  写入正文
                </Button>
                <Button size="sm" onClick={() => void handleGenerate()} disabled={loading}>
                  {loading ? '生成中…' : result ? '重新生成' : '生成正文'}
                </Button>
              </div>
            </div>
          </div>

          {/* 右下角缩放手柄 */}
          <div
            onMouseDown={startResize}
            style={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: 20,
              height: 20,
              cursor: 'nwse-resize',
              background:
                'linear-gradient(135deg, transparent 0 50%, #cbd5e1 50% 60%, transparent 60% 100%)',
              borderBottomRightRadius: 12,
            }}
          />
        </div>
      )}
    </>
  );
}
