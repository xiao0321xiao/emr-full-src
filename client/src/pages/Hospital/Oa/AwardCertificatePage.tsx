import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Award, Printer, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { openPrintWindow } from '@client/src/utils/print-window';
import { DEFAULT_HOSPITAL_EN, DEFAULT_HOSPITAL_NAME } from '@client/src/utils/print-header';
import { loadOaData, saveOaData } from './utils/storage';

interface AwardState {
  /** 获奖人 */
  recipient: string;
  /** 称谓：同志 / 同学 / 医师 …… */
  honorific: string;
  /** 年度/期间 */
  term: string;
  /** 事迹正文，可用 {term} 引用年度 */
  body: string;
  /** 荣誉称号（大字） */
  honor: string;
  /** 鼓励语 */
  cheer: string;
  /** 落款单位中文名 */
  orgCn: string;
  /** 落款单位英文名（与中文等长） */
  orgEn: string;
  /** 落款日期 */
  dateText: string;
}

const STORAGE_KEY = 'award_certificate';

function todayCn(): string {
  const d = new Date();
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

const DEFAULT_STATE: AwardState = {
  recipient: '',
  honorific: '同志',
  term: String(new Date().getFullYear()),
  body: '在 {term} 年度工作中，爱岗敬业、恪尽职守、勇于担当，在各项工作中表现突出，被评为',
  honor: '先进个人',
  cheer: '特发此状，以资鼓励！',
  orgCn: DEFAULT_HOSPITAL_NAME,
  orgEn: DEFAULT_HOSPITAL_EN,
  dateText: todayCn(),
};

function esc(v: string): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 逐字铺开：首字贴左、末字贴右，英文与中文自然等宽 */
function spreadChars(text: string): string {
  const chars = Array.from(String(text ?? '').replace(/\s+/g, ''));
  return chars.map((c) => `<span>${esc(c)}</span>`).join('');
}

function starPoints(cx: number, cy: number, r1: number, r2: number, n: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i += 1) {
    const a1 = (Math.PI * 2 * i) / n - Math.PI / 2;
    const a2 = (Math.PI * 2 * (i + 0.5)) / n - Math.PI / 2;
    pts.push(`${(cx + r1 * Math.cos(a1)).toFixed(2)},${(cy + r1 * Math.sin(a1)).toFixed(2)}`);
    pts.push(`${(cx + r2 * Math.cos(a2)).toFixed(2)},${(cy + r2 * Math.sin(a2)).toFixed(2)}`);
  }
  return pts.join(' ');
}

const AWARD_CSS = `
.aw-sheet{position:relative;width:297mm;height:210mm;overflow:hidden;font-family:"SimSun","宋体",serif;color:#421000;background:linear-gradient(180deg,#F9A23F 0%,#F58220 42%,#F9A23F 100%);-webkit-print-color-adjust:exact;print-color-adjust:exact;}
.aw-rail{position:absolute;top:0;bottom:0;width:26mm;background:repeating-linear-gradient(90deg,rgba(255,246,214,.9) 0 1.5mm,rgba(255,246,214,0) 1.5mm 3.3mm);}
.aw-rail-l{left:1mm;}
.aw-rail-r{right:1mm;transform:scaleX(-1);}
.aw-panel{position:absolute;left:13mm;right:13mm;top:6mm;bottom:6mm;display:flex;flex-direction:column;padding:7mm 20mm 0;overflow:hidden;background:radial-gradient(120% 95% at 50% 32%,#FFE680 0%,#FFD64A 42%,#FFC31E 72%,#F5A617 100%);box-shadow:0 0 0 .7mm #FFF3C4,0 0 0 1.5mm #E08A1E,inset 0 0 12mm rgba(190,105,0,.16);}
.aw-top{position:relative;z-index:3;display:flex;align-items:center;justify-content:center;gap:24mm;height:44mm;flex:0 0 auto;}
.aw-char{font-family:"SimHei","黑体",sans-serif;font-size:38mm;line-height:1;font-weight:700;color:transparent;-webkit-text-stroke:1.1mm #E3001B;}
.aw-medal{width:33mm;height:43mm;flex:0 0 auto;}
.aw-flourish{position:relative;z-index:3;display:block;width:100%;height:11mm;flex:0 0 auto;margin-top:-1mm;}
.aw-body{position:relative;z-index:3;flex:1 1 auto;display:flex;flex-direction:column;padding:1mm 4mm 0;}
.aw-recip{display:flex;align-items:flex-end;justify-content:center;}
.aw-name{display:inline-block;min-width:58mm;padding:0 3mm 1mm;border-bottom:.5mm solid #8A3B00;text-align:center;font-size:6.6mm;font-weight:700;color:#3A0C00;}
.aw-suffix{margin-left:2mm;font-size:6.2mm;}
.aw-para{margin-top:5mm;padding:0 5mm;font-size:5.4mm;line-height:2.05;text-align:justify;}
.aw-honor{margin:6mm 0 5mm;text-align:center;font-family:"SimHei","黑体",sans-serif;font-weight:700;color:#E3001B;line-height:1.12;letter-spacing:.06em;}
.aw-cheer{padding-left:14mm;font-size:5.4mm;line-height:2;}
.aw-sign{position:relative;z-index:3;width:92mm;margin:0 2mm 26mm auto;text-align:right;}
.aw-org-cn{display:flex;justify-content:space-between;width:92mm;font-family:"SimHei","黑体",sans-serif;font-size:6.3mm;font-weight:700;color:#2D0A00;line-height:1.22;}
.aw-org-en{display:flex;justify-content:space-between;width:92mm;margin-top:1.8mm;font-family:"Times New Roman",Georgia,serif;font-size:2.3mm;color:#2D0A00;line-height:1.35;}
.aw-date{margin-top:4mm;padding-right:1mm;font-size:5mm;color:#2D0A00;}
.aw-bottom{position:absolute;left:50%;bottom:-1mm;transform:translateX(-50%);width:172mm;height:32mm;z-index:1;opacity:.96;}
`;

function buildCertificateHtml(state: AwardState): string {
  const name = state.recipient.trim();
  const bodyText = (state.body || '').replace(/\{term\}/g, state.term || '');
  const honorLen = Array.from(state.honor || '').length;
  const honorSize = honorLen <= 4 ? 23 : honorLen <= 6 ? 18 : honorLen <= 8 ? 15 : 12.5;
  const orgCn = state.orgCn.trim() || DEFAULT_HOSPITAL_NAME;
  const orgEn = state.orgEn.trim() || DEFAULT_HOSPITAL_EN;

  const medalStar = starPoints(50, 66, 44, 33, 22);
  const innerStar = starPoints(50, 66, 17, 7, 5);

  const parts: string[] = [];
  parts.push('<div class="aw-sheet">');
  parts.push('<div class="aw-rail aw-rail-l"></div>');
  parts.push('<div class="aw-rail aw-rail-r"></div>');
  parts.push('<div class="aw-panel">');
  parts.push('<div class="aw-top">');
  parts.push('<div class="aw-char">奖</div>');
  parts.push(
    '<svg class="aw-medal" viewBox="0 0 100 132" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="awGold" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFF0BE"/><stop offset="45%" stop-color="#F3B62C"/><stop offset="100%" stop-color="#C1811A"/>' +
      '</linearGradient>' +
      '<linearGradient id="awRed" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#E63329"/><stop offset="100%" stop-color="#9E120C"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<polygon points="30,0 43,0 50,36 37,40" fill="url(#awRed)"/>' +
      '<polygon points="70,0 57,0 50,36 63,40" fill="url(#awRed)"/>' +
      '<polygon points="' + medalStar + '" fill="url(#awGold)" stroke="#B8760F" stroke-width="1"/>' +
      '<circle cx="50" cy="66" r="29" fill="url(#awRed)" stroke="#FFE9A8" stroke-width="1.6"/>' +
      '<circle cx="50" cy="66" r="24" fill="none" stroke="#FFD34D" stroke-width=".8" opacity=".8"/>' +
      '<polygon points="' + innerStar + '" fill="#FFD34D"/>' +
      '</svg>',
  );
  parts.push('<div class="aw-char">状</div>');
  parts.push('</div>');

  parts.push(
    '<svg class="aw-flourish" viewBox="0 0 400 30" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M6 20 C60 6, 120 30, 200 16 C280 2, 340 26, 394 12" fill="none" stroke="#D9A21B" stroke-width="1.6"/>' +
      '<path d="M6 24 C60 10, 120 34, 200 20 C280 6, 340 30, 394 16" fill="none" stroke="#E8C56B" stroke-width="1"/>' +
      '<circle cx="200" cy="16" r="4.5" fill="#E3001B" opacity=".85"/>' +
      '<polygon points="200,8 208,16 200,24 192,16" fill="#E3001B" opacity=".9"/>' +
      '<circle cx="120" cy="16" r="2.6" fill="#E3001B" opacity=".7"/>' +
      '<circle cx="280" cy="16" r="2.6" fill="#E3001B" opacity=".7"/>' +
      '</svg>',
  );

  parts.push('<div class="aw-body">');
  parts.push('<div class="aw-recip">');
  parts.push('<span class="aw-name">' + (name ? esc(name) : '&nbsp;') + '</span>');
  parts.push('<span class="aw-suffix">' + esc(state.honorific || '同志') + '：</span>');
  parts.push('</div>');
  parts.push('<div class="aw-para">' + esc(bodyText) + '</div>');
  parts.push(
    '<div class="aw-honor" style="font-size:' + honorSize + 'mm">' + esc(state.honor || '') + '</div>',
  );
  parts.push('<div class="aw-cheer">' + esc(state.cheer || '') + '</div>');
  parts.push('</div>');

  parts.push('<div class="aw-sign">');
  parts.push('<div class="aw-org-cn">' + spreadChars(orgCn) + '</div>');
  parts.push('<div class="aw-org-en">' + spreadChars(orgEn) + '</div>');
  parts.push('<div class="aw-date">' + esc(state.dateText || '') + '</div>');
  parts.push('</div>');

  parts.push(
    '<svg class="aw-bottom" viewBox="0 0 400 76" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="awRibbon" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#F2463A"/><stop offset="100%" stop-color="#A8110B"/></linearGradient></defs>' +
      '<path d="M40 36 C120 20, 280 20, 360 36" fill="none" stroke="#E8C56B" stroke-width="2.2" opacity=".85"/>' +
      '<path d="M40 44 C120 28, 280 28, 360 44" fill="none" stroke="#F6E3A6" stroke-width="1.2" opacity=".75"/>' +
      '<path d="M150 50 L134 72 L160 64 L168 50 Z" fill="#B4170F"/>' +
      '<path d="M250 50 L266 72 L240 64 L232 50 Z" fill="#B4170F"/>' +
      '<path d="M126 32 L112 24 L112 58 L126 50 Z" fill="#8E0E09"/>' +
      '<path d="M274 32 L288 24 L288 58 L274 50 Z" fill="#8E0E09"/>' +
      '<path d="M126 32 Q200 16 274 32 L274 50 Q200 34 126 50 Z" fill="url(#awRibbon)" stroke="#F6E3A6" stroke-width="1.2"/>' +
      '<circle cx="200" cy="40" r="9.5" fill="#D8231B" stroke="#FFE9A8" stroke-width="1.3"/>' +
      '<circle cx="200" cy="40" r="3.2" fill="#FFD34D"/>' +
      '</svg>',
  );

  parts.push('</div>');
  parts.push('</div>');
  return parts.join('');
}

const FIELDS: { key: keyof AwardState; label: string; placeholder?: string; hint?: string }[] = [
  { key: 'recipient', label: '获奖人', placeholder: '如：李仁杰' },
  { key: 'honorific', label: '称谓', placeholder: '同志 / 同学 / 医师' },
  { key: 'term', label: '年度/期间', placeholder: '如：2026' },
  { key: 'honor', label: '荣誉称号（大字）', placeholder: '如：先进个人' },
  { key: 'cheer', label: '鼓励语', placeholder: '特发此状，以资鼓励！' },
  { key: 'dateText', label: '落款日期', placeholder: '2026年12月25日' },
];

export default function AwardCertificatePage() {
  const [state, setState] = useState<AwardState>(() =>
    loadOaData<AwardState>(STORAGE_KEY, DEFAULT_STATE),
  );
  const [dirty, setDirty] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.5);

  const html = useMemo(() => buildCertificateHtml(state), [state]);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const A4_W = 1122.52; // 297mm @96dpi
    const update = () => {
      const w = el.clientWidth || A4_W;
      setScale(Math.min(1, (w - 2) / A4_W));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!dirty) return undefined;
    const t = window.setTimeout(() => {
      saveOaData(STORAGE_KEY, state);
      setDirty(false);
    }, 600);
    return () => window.clearTimeout(t);
  }, [state, dirty]);

  const patch = (key: keyof AwardState, value: string) => {
    setState((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const handleSave = () => {
    saveOaData(STORAGE_KEY, state);
    setDirty(false);
    toast.success('奖状模板已保存');
  };

  const handleReset = () => {
    setState({ ...DEFAULT_STATE, dateText: todayCn() });
    setDirty(true);
    toast.success('已恢复默认内容');
  };

  const handlePrint = () => {
    const doc =
      '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>奖状</title>' +
      '<style>*{box-sizing:border-box;margin:0;padding:0;}body{background:#fff;}' +
      AWARD_CSS +
      '</style></head><body>' +
      html +
      '</body></html>';
    openPrintWindow(doc, `奖状-${state.recipient || '未命名'}`, {
      pageSize: 'A4 landscape',
      pageMargin: '0',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Award className="text-amber-600" size={22} />
          <h1 className="text-lg font-bold text-slate-800">奖状生成器</h1>
          <span className="text-xs text-slate-500">
            左侧编辑，右侧实时预览；落款为中英文院名（等长），暂不盖章
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw size={14} className="mr-1" /> 恢复默认
          </Button>
          <Button variant="outline" size="sm" onClick={handleSave}>
            <Save size={14} className="mr-1" /> 保存模板
          </Button>
          <Button size="sm" onClick={handlePrint} className="bg-amber-600 hover:bg-amber-700">
            <Printer size={14} className="mr-1" /> 打印 / 导出PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(320px,420px)_1fr]">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">奖状内容</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {FIELDS.map((f) => (
              <div key={f.key} className="space-y-1">
                <Label className="text-xs text-slate-600">{f.label}</Label>
                <Input
                  value={state[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => patch(f.key, e.target.value)}
                />
              </div>
            ))}

            <div className="space-y-1">
              <Label className="text-xs text-slate-600">
                事迹正文（用 {'{term}'} 引用年度）
              </Label>
              <Textarea
                rows={3}
                value={state.body}
                onChange={(e) => patch('body', e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-slate-600">落款单位（中文）</Label>
              <Input value={state.orgCn} onChange={(e) => patch('orgCn', e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-600">落款单位（英文，自动与中文等长）</Label>
              <Input value={state.orgEn} onChange={(e) => patch('orgEn', e.target.value)} />
            </div>

            <p className="rounded bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-700">
              落款处只放中文院名 + 英文院名 + 日期，不盖章；英文按字数自动铺满同一宽度，与中文严格等长。
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">预览（A4 横向）</CardTitle>
          </CardHeader>
          <CardContent>
            <style>{AWARD_CSS}</style>
            <div ref={stageRef} className="w-full">
              <div
                style={{
                  width: '100%',
                  height: `${210 * (scale * 1122.52) / 297}px`,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: '297mm',
                    height: '210mm',
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                  }}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
