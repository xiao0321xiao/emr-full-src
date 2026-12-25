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

/** 奖状底图（与纸张同尺寸的空白模板） */
const AWARD_BG_PATH = 'award/award-bg.jpg';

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

/** 逐字铺开：首字贴左、末字贴右，英文与中文同宽 */
function spreadChars(text: string): string {
  const chars = Array.from(String(text ?? '').replace(/\s+/g, ''));
  return chars.map((c) => `<span>${esc(c)}</span>`).join('');
}

const AWARD_CSS = `
.aw-sheet{position:relative;width:297mm;height:210mm;overflow:hidden;font-family:"KaiTi","STKaiti","SimSun",serif;color:#5A1A00;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#FFD21F;}
.aw-bg{position:absolute;left:0;top:0;width:297mm;height:210mm;display:block;}
.aw-layer{position:absolute;left:18%;right:32%;top:32%;bottom:19%;display:flex;flex-direction:column;}
.aw-recip{display:flex;align-items:flex-end;padding-left:3mm;}
.aw-name{display:inline-block;min-width:50mm;padding:0 2mm .8mm;border-bottom:.4mm solid #7A3000;text-align:center;font-size:6mm;font-weight:700;color:#3A0C00;}
.aw-suffix{margin-left:2mm;font-size:5.6mm;}
.aw-para{margin-top:3.2mm;font-size:5.2mm;line-height:1.75;text-align:justify;text-indent:2em;}
.aw-honor{margin:2.4mm 0 1.6mm;text-align:center;font-family:"SimHei","黑体",sans-serif;font-weight:700;color:#E10012;line-height:1.08;letter-spacing:.16em;}
.aw-foot{display:block;margin-top:auto;padding-right:1mm;}
.aw-cheer{margin:2.4mm 0 0 7mm;font-size:5.2mm;line-height:1.6;}
.aw-sign{width:116mm;margin-left:auto;padding:1.2mm 0 0;}
.aw-org-line{display:flex;align-items:center;gap:2.4mm;}
.aw-org-text{width:84mm;flex:0 0 auto;display:flex;justify-content:space-between;}
.aw-org-cn{font-family:"SimHei","黑体",sans-serif;font-size:5.9mm;font-weight:700;color:#4A1000;}
.aw-org-en{font-family:"Times New Roman",Georgia,serif;font-size:2.1mm;color:#6B3410;text-transform:uppercase;letter-spacing:.02em;}
.aw-enline{margin-top:2.4mm;}
.aw-enline .aw-org-text{width:84mm;}
.aw-rule{flex:1 1 auto;min-width:6mm;display:flex;flex-direction:column;gap:.5mm;}
.aw-rule b{display:block;height:.9mm;border-radius:.45mm;background:linear-gradient(90deg,rgba(196,140,44,.12),#C48C2C);}
.aw-rule b:nth-child(2){height:.52mm;}
.aw-rule b:nth-child(3){height:.26mm;}
.aw-rule-r{transform:scaleX(-1);}
.aw-date{margin-top:3mm;text-align:center;font-family:"KaiTi","STKaiti",serif;font-size:5mm;color:#4A1000;letter-spacing:.08em;}
`;

function buildCertificateHtml(state: AwardState, bgUrl: string): string {
  const name = state.recipient.trim();
  const bodyText = (state.body || '').replace(/\{term\}/g, state.term || '');
  const honorLen = Array.from(state.honor || '').length;
  const honorSize = honorLen <= 4 ? 17 : honorLen <= 6 ? 13.5 : honorLen <= 8 ? 11 : 9.2;
  const orgCn = state.orgCn.trim() || DEFAULT_HOSPITAL_NAME;
  const orgEn = state.orgEn.trim() || DEFAULT_HOSPITAL_EN;

  const rule = (n: number) => '<span class="aw-rule">' + '<b></b>'.repeat(n) + '</span>';
  const ruleR = (n: number) => '<span class="aw-rule aw-rule-r">' + '<b></b>'.repeat(n) + '</span>';

  const parts: string[] = [];
  parts.push('<div class="aw-sheet">');
  parts.push('<img class="aw-bg" src="' + esc(bgUrl) + '" alt="" />');
  parts.push('<div class="aw-layer">');

  parts.push('<div class="aw-recip">');
  parts.push('<span class="aw-name">' + (name ? esc(name) : '&nbsp;') + '</span>');
  parts.push('<span class="aw-suffix">' + esc(state.honorific || '同志') + '：</span>');
  parts.push('</div>');

  parts.push('<div class="aw-para">' + esc(bodyText) + '</div>');
  parts.push(
    '<div class="aw-honor" style="font-size:' + honorSize + 'mm">' + esc(state.honor || '') + '</div>',
  );

  parts.push('<div class="aw-cheer">' + esc(state.cheer || '') + '</div>');

  parts.push('<div class="aw-foot">');
  parts.push('<div class="aw-sign">');
  parts.push(
    '<div class="aw-org-line">' + rule(3) +
      '<span class="aw-org-text aw-org-cn">' + spreadChars(orgCn) + '</span>' +
      ruleR(3) + '</div>',
  );
  parts.push(
    '<div class="aw-org-line aw-enline">' + rule(2) +
      '<span class="aw-org-text aw-org-en">' + spreadChars(orgEn) + '</span>' +
      ruleR(2) + '</div>',
  );
  parts.push('<div class="aw-date">' + esc(state.dateText || '') + '</div>');
  parts.push('</div>');
  parts.push('</div>');

  parts.push('</div>');
  parts.push('</div>');
  return parts.join('');
}

const FIELDS: { key: keyof AwardState; label: string; placeholder?: string }[] = [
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

  const bgUrl = useMemo(() => {
    try {
      return new URL(`${import.meta.env.BASE_URL}${AWARD_BG_PATH}`, window.location.href).href;
    } catch {
      return `/${AWARD_BG_PATH}`;
    }
  }, []);

  const html = useMemo(() => buildCertificateHtml(state, bgUrl), [state, bgUrl]);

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
            原版奖状底图 + 可编辑文字；落款为中文院名／日期／英文院名（等长，两侧渐细线），暂不盖章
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
              底图即原版奖状模板；落款版式为中文院名 → 日期 → 英文院名，每行两侧带由粗到细的金色装饰线，不盖章。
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
