import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  Save,
  Plus,
  Trash2,
  Sparkles,
  Info,
  Stamp,
  ChevronDown,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';
import { openPrintWindow } from '@client/src/utils/print-window';
import { loadOaData, saveOaData, genId, formatDateTime } from './utils/storage';
import {
  appointmentNoticeDoc,
  buildOfficialDocDocument,
  buildOfficialDocWordDocument,
  emptyOfficialDoc,
  jointIssuersDoc,
  letterJointDoc,
  sampleOfficialDoc,
  type OaOfficialDoc,
} from './utils/officialDocTemplate';

const STORAGE_KEY = 'official-docs';

/** 发文机关预设（选中即自动盖对应单位公章） */
const ORG_PRESETS = [
  '奶龙国奶蛙市人民政府',
  '奶龙国奶蛙市卫生健康委员会',
  '奶龙国奶蛙市教育局',
  '奶龙国奶蛙市公安局',
  '奶龙国奶蛙市财政局',
  '奶龙国奶蛙市人力资源和社会保障局',
  '奶龙国奶蛙市医疗保障局',
  '奶龙国奶蛙市市场监督管理局',
  '奶龙国奶蛙市民政局',
  '奶龙国奶蛙市农业农村局',
  '奶龙国奶蛙市住房和城乡建设局',
  '奶龙国奶蛙市人民法院',
  '奶龙国奶蛙市人民检察院',
  '奶龙国奶蛙市第一人民医院',
];

/** A4 宽度对应的 CSS 像素（210mm @96dpi） */
const PAGE_PX = (210 * 96) / 25.4;

function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function OfficialDocPage() {
  const [list, setList] = useState<OaOfficialDoc[]>([]);
  const [draft, setDraft] = useState<OaOfficialDoc>(() => ({
    ...emptyOfficialDoc(),
    docNo: `奶一医〔${new Date().getFullYear()}〕1号`,
  }));
  const [scale, setScale] = useState(0.72);
  const [orgPickerOpen, setOrgPickerOpen] = useState(false);
  const orgPickerRef = useRef<HTMLDivElement>(null);
  const [contentH, setContentH] = useState(1123);
  const previewBoxRef = useRef<HTMLDivElement>(null);
  const previewColRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const saved = loadOaData<OaOfficialDoc[]>(STORAGE_KEY, []);
    setList(saved);
    // 打开页面默认载入最近编辑的一份公文，无记录时用空白稿
    if (saved.length > 0) setDraft({ ...saved[0] });
  }, []);

  /* 预览列宽度变化时重算缩放；预览列自身滚动，页面整体不再随表单一起滚 */
  useEffect(() => {
    const el = previewColRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const calc = () => {
      const w = el.clientWidth;
      if (!w) return;
      setScale(Math.min(1.35, Math.max(0.3, (w - 82) / PAGE_PX)));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* 预览内容变高（多页）时按 iframe 实际高度撑开，预览列可整体上下滚动 */
  const measurePreview = () => {
    const el = iframeRef.current;
    const doc = el?.contentDocument;
    if (!doc) return;
    const h = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0);
    if (h > 0) setContentH(h);
  };

  const persist = (next: OaOfficialDoc[]) => {
    setList(next);
    saveOaData(STORAGE_KEY, next);
  };

  const setField = <K extends keyof OaOfficialDoc>(key: K, value: OaOfficialDoc[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  /* 联合发文机关：下拉表格多选（按点选顺序进入 coIssuers） */
  const toggleCoIssuer = (org: string) => {
    setDraft((prev) => {
      const cur = prev.coIssuers || [];
      const next = cur.includes(org) ? cur.filter((x) => x !== org) : [...cur, org];
      return { ...prev, coIssuers: next };
    });
  };

  useEffect(() => {
    if (!orgPickerOpen) return;
    const onDocDown = (e: MouseEvent) => {
      if (orgPickerRef.current && !orgPickerRef.current.contains(e.target as Node)) {
        setOrgPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [orgPickerOpen]);

  const htmlDoc = useMemo(() => buildOfficialDocDocument(draft), [draft]);

  const handleNew = (sample: boolean) => {
    const base = sample
      ? { ...sampleOfficialDoc(), issueDate: todayIso(), printDate: todayIso() }
      : { ...emptyOfficialDoc(), docNo: `奶一医〔${new Date().getFullYear()}〕1号` };
    setDraft(base);
  };

  /** 一键套用「聘用公告」预设（龙嘉倩任病区护士长、李梦兰任副护士长，共十名护士） */
  const handleAppointmentPreset = () => {
    setDraft({ ...appointmentNoticeDoc(), issueDate: todayIso(), printDate: todayIso() });
    toast.success('已套用「聘用龙嘉倩等十名同志」通知，可直接改日期后打印');
  };

  /** 信函格式 + 两机关联合行文示例 */
  const handleLetterPreset = () => {
    setDraft({ ...letterJointDoc(), issueDate: todayIso(), printDate: todayIso() });
    toast.success('已套用「信函格式 + 联合行文」示例（GB/T 9704 §10.1）');
  };

  /** 联合行文（医院 + 卫生健康委），两枚印章各自下压署名 */
  const handleJointPreset = () => {
    setDraft({ ...jointIssuersDoc(), issueDate: todayIso(), printDate: todayIso() });
    toast.success('已套用「联合行文」示例（医院章＋卫健委章分别压各自署名）');
  };

  const handleSave = () => {    if (!draft.title.trim()) {
      toast.error('请先填写公文标题');
      return;
    }
    const now = formatDateTime(new Date());
    if (draft.id) {
      persist(list.map((it) => (it.id === draft.id ? { ...draft, updatedAt: now } : it)));
      toast.success('公文已更新');
    } else {
      const item: OaOfficialDoc = { ...draft, id: genId('doc'), createdAt: now, updatedAt: now };
      setDraft(item);
      persist([item, ...list]);
      toast.success('公文已保存');
    }
  };

  const handlePrint = (doc: OaOfficialDoc = draft) => {
    openPrintWindow(buildOfficialDocDocument(doc), doc.title || '公文', {
      pageSize: 'A4',
      pageMargin: '0',
    });
  };

  const handleExportWord = (doc: OaOfficialDoc = draft) => {
    const html = buildOfficialDocWordDocument(doc);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title || '公文'}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast.success('已导出 Word 文档');
  };

  const handleDelete = (id: string) => {
    persist(list.filter((it) => it.id !== id));
    if (draft.id === id) handleNew(false);
    toast.success('已删除');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Stamp className="w-5 h-5 text-rose-600" /> 医院公文生成器
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            依据《党政机关公文处理工作条例》（中办发〔2012〕14号）与 GB/T 9704—2012《党政机关公文格式》排版：A4、
            天头 37mm、订口 28mm、版心 156mm×225mm、每面 22 行×每行 28 字、正文 3 号仿宋
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={() => handleNew(true)}>
            <Sparkles className="w-4 h-4 mr-1" /> 套用示例
          </Button>
          <Button variant="outline" onClick={handleAppointmentPreset}>
            <FileText className="w-4 h-4 mr-1" /> 聘用护士公告
          </Button>
          <Button variant="outline" onClick={handleLetterPreset} title="GB/T 9704 §10.1 信函格式 + 两机关联合行文">
            <FileText className="w-4 h-4 mr-1" /> 信函格式（联合）
          </Button>
          <Button variant="outline" onClick={handleJointPreset} title="医院 + 市卫生健康委员会联合行文，两枚印章各自下压自己的署名">
            <FileText className="w-4 h-4 mr-1" /> 联合行文（双章）
          </Button>
          <Button variant="outline" onClick={() => handleNew(false)}>
            <Plus className="w-4 h-4 mr-1" /> 新建空白
          </Button>
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" /> 保存
          </Button>
          <Button variant="outline" onClick={() => handleExportWord()}>
            <Download className="w-4 h-4 mr-1" /> 导出 Word
          </Button>
          <Button
            variant={draft.withSeal ? 'default' : 'outline'}
            className={draft.withSeal ? 'bg-rose-600 hover:bg-rose-700' : ''}
            onClick={() => setField('withSeal', !draft.withSeal)}
            title="显示/隐藏发文机关公章（印章端正居中下压署名和成文日期）"
          >
            <Stamp className="w-4 h-4 mr-1" /> {draft.withSeal ? '隐藏公章' : '显示公章'}
          </Button>
          <Button
            variant={draft.withHospitalSeal !== false ? 'default' : 'outline'}
            className={draft.withHospitalSeal !== false ? 'bg-rose-600 hover:bg-rose-700' : ''}
            onClick={() => setField('withHospitalSeal', draft.withHospitalSeal === false)}
            title="单独显示/隐藏本院（第一人民医院）公章，不影响其他机关公章"
          >
            <Stamp className="w-4 h-4 mr-1" /> {draft.withHospitalSeal !== false ? '隐藏医院公章' : '显示医院公章'}
          </Button>
          <Button className="bg-rose-600 hover:bg-rose-700" onClick={() => handlePrint()}>
            <Printer className="w-4 h-4 mr-1" /> 打印 / 导出 PDF
          </Button>
        </div>
      </div>

      <style>{`
        .oa-hide-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .oa-hide-scroll::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }
      `}</style>

      <div className="flex items-start gap-4">
        <div style={{ flex: '1 1 0', width: '50%', minWidth: 0 }}>
          <div
            className="oa-hide-scroll space-y-4 pr-1"
            style={{ maxHeight: 'calc(100vh - 170px)', overflowY: 'auto', overflowX: 'hidden' }}
          >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">版头（红线以上）</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-xs text-slate-500">份号（6 位）</Label>
                  <Input
                    value={draft.copyNo}
                    maxLength={6}
                    placeholder="000001"
                    onChange={(e) => setField('copyNo', e.target.value.replace(/\D/g, ''))}
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-500">密级和期限</Label>
                  <Input
                    value={draft.secrecy}
                    placeholder="秘密★1年"
                    onChange={(e) => setField('secrecy', e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-500">紧急程度</Label>
                  <Input
                    value={draft.urgency}
                    placeholder="特急 / 加急"
                    onChange={(e) => setField('urgency', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs text-slate-500">发文机关标志（红色小标宋）</Label>
                <Input
                  value={draft.issuerMark}
                  onChange={(e) => setField('issuerMark', e.target.value)}
                  placeholder="奶龙国奶蛙市第一人民医院文件"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-3.5 h-3.5 accent-red-600"
                  checked={draft.headerEn !== false}
                  onChange={(e) => setField('headerEn', e.target.checked)}
                />
                机关标志下加英文院名（NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL）
              </label>
              <div>
                <Label className="text-xs text-slate-500">版头形式</Label>
                <div className="flex gap-2">
                  <Button
                    variant={draft.letterhead === 'letter' ? 'outline' : 'default'}
                    className={draft.letterhead === 'letter' ? '' : 'bg-rose-600 hover:bg-rose-700'}
                    onClick={() => setField('letterhead', 'doc')}
                    title="文件式版头：发文机关标志＋发文字号＋红色分隔线，带页码与版记"
                  >
                    文件式
                  </Button>
                  <Button
                    variant={draft.letterhead === 'letter' ? 'default' : 'outline'}
                    className={draft.letterhead === 'letter' ? 'bg-rose-600 hover:bg-rose-700' : ''}
                    onClick={() => setField('letterhead', 'letter')}
                    title="信函式版头（GB/T 9704 §10.1）：标志距上页边 30mm、红色双线 170mm、首页不显示页码、版记不标印发机关"
                  >
                    信函式
                  </Button>
                </div>
                {draft.letterhead === 'letter' && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    信函格式：去掉「文件」二字，标志上边缘距上页边 30mm，标志下 4mm 双线（上粗下细）、距下页边 20mm 双线（上细下粗），
                    线长 170mm 居中；发文字号居版心右边缘；首页不显示页码；版记不加分隔线与印发机关。
                  </p>
                )}
              </div>
              <div className="relative" ref={orgPickerRef}>
                <Label className="text-xs text-slate-500">联合发文机关（下拉表格多选；首个机关见下方「发文机关署名」）</Label>
                <button
                  type="button"
                  onClick={() => setOrgPickerOpen((v) => !v)}
                  className="mt-1 flex min-h-[38px] w-full flex-wrap items-center gap-1 rounded-md border border-input bg-white px-2 py-1.5 text-left text-sm shadow-sm transition-colors hover:border-slate-300"
                >
                  {(draft.coIssuers || []).length === 0 ? (
                    <span className="text-slate-400">请选择联合发文机关（可多选）</span>
                  ) : (
                    (draft.coIssuers || []).map((o) => (
                      <span
                        key={o}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[12px] text-slate-700"
                      >
                        {o.replace(/^奶龙国奶蛙市/, '')}
                        <X
                          className="h-3 w-3 cursor-pointer text-slate-400 hover:text-rose-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCoIssuer(o);
                          }}
                        />
                      </span>
                    ))
                  )}
                  <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-slate-400" />
                </button>
                {orgPickerOpen && (
                  <div className="absolute z-40 mt-1 w-full overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl">
                    <table className="w-full text-[12.5px]">
                      <thead className="bg-slate-50 text-slate-500">
                        <tr>
                          <th className="w-12 px-2 py-1.5 text-left font-medium">选择</th>
                          <th className="px-2 py-1.5 text-left font-medium">发文机关</th>
                          <th className="w-16 px-2 py-1.5 text-left font-medium">公章</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ORG_PRESETS.map((o) => {
                          const checked = (draft.coIssuers || []).includes(o);
                          return (
                            <tr
                              key={o}
                              className={checked ? 'bg-rose-50/70' : 'hover:bg-slate-50'}
                              onClick={() => toggleCoIssuer(o)}
                            >
                              <td className="px-2 py-1.5">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleCoIssuer(o)}
                                  className="h-4 w-4 cursor-pointer accent-rose-600"
                                />
                              </td>
                              <td className="cursor-pointer px-2 py-1.5 text-slate-700">{o}</td>
                              <td className="px-2 py-1.5 text-[11px] text-emerald-600">已配</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-2 py-1.5">
                      <span className="text-[11px] text-slate-500">已选 {(draft.coIssuers || []).length} 个（按点选顺序排列）</span>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-[12px]"
                          onClick={() => setField('coIssuers', [])}
                        >
                          清空
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 px-2 text-[12px] bg-rose-600 hover:bg-rose-700"
                          onClick={() => setOrgPickerOpen(false)}
                        >
                          确定
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
                <p className="text-[11px] text-slate-400 mt-1">
                  联合行文：各机关署名按行均匀排列（每行最多 3 个），印章一一对应下压各自署名，最后一个印章下压署名和成文日期。
                </p>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Label className="text-xs text-slate-500">发文字号</Label>
                  <Input
                    value={draft.docNo}
                    onChange={(e) => setField('docNo', e.target.value)}
                    placeholder={`奶一医〔${new Date().getFullYear()}〕1号`}
                  />
                </div>
                <Button
                  variant={draft.upward ? 'default' : 'outline'}
                  className={`shrink-0 ${draft.upward ? 'bg-rose-600 hover:bg-rose-700' : ''}`}
                  onClick={() => setField('upward', !draft.upward)}
                  title="上行文（请示、报告）标注签发人，发文字号居左空一字"
                >
                  {draft.upward ? '上行文' : '下行文'}
                </Button>
              </div>
              {draft.upward && (
                <div>
                  <Label className="text-xs text-slate-500">签发人（上行文必填，3 号楷体）</Label>
                  <Input value={draft.signer} onChange={(e) => setField('signer', e.target.value)} />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">主体</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-slate-500">标题（2 号小标宋，居中）</Label>
                <Input
                  value={draft.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="关于印发《……》的通知"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-500">主送机关（顶格，末尾自动补全角冒号）</Label>
                <Input
                  value={draft.mainTo}
                  onChange={(e) => setField('mainTo', e.target.value)}
                  placeholder="各科室、各病区："
                />
              </div>
              <div>
                <Label className="text-xs text-slate-500">
                  正文（每行一段；「一、」黑体一级标题，「（一）」楷体二级标题，「1.」仿宋三级）
                </Label>
                <Textarea
                  rows={12}
                  value={draft.body}
                  onChange={(e) => setField('body', e.target.value)}
                  placeholder={'开头段落……\n一、一级标题\n（一）二级标题\n1. 三级条目'}
                />
              </div>
              <div>
                <Label className="text-xs text-slate-500">附件说明（每行一个，自动加“附件：”“1.”）</Label>
                <Textarea
                  rows={2}
                  value={draft.attachments}
                  onChange={(e) => setField('attachments', e.target.value)}
                  placeholder={'1. 岗位设置一览表'}
                />
              </div>
              <div>
                <Label className="text-xs text-slate-500">附件正文（可空；首行为附件标题，另面编排在版记之前）</Label>
                <Textarea
                  rows={3}
                  value={draft.attachmentBody}
                  onChange={(e) => setField('attachmentBody', e.target.value)}
                  placeholder={'岗位设置一览表\n（附件正文……）'}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs text-slate-500">发文机关署名（选中即自动盖该机关章）</Label>
                  <select
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-800 outline-none focus:border-rose-400"
                    value={draft.signOrg}
                    onChange={(e) => setField('signOrg', e.target.value)}
                  >
                    {!ORG_PRESETS.includes(draft.signOrg) && draft.signOrg ? (
                      <option value={draft.signOrg}>{draft.signOrg}（原稿）</option>
                    ) : null}
                    {ORG_PRESETS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="text-xs text-slate-500">成文日期</Label>
                  <Input type="date" value={draft.issueDate} onChange={(e) => setField('issueDate', e.target.value)} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-2">
                  <input
                    id="gw-seal"
                    type="checkbox"
                    className="w-4 h-4 accent-rose-600"
                    checked={draft.withSeal}
                    onChange={(e) => setField('withSeal', e.target.checked)}
                  />
                  <label htmlFor="gw-seal" className="text-xs text-slate-600">
                    加盖机关公章（印章端正居中下压署名和成文日期）
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="gw-hospital-seal"
                    type="checkbox"
                    className="w-4 h-4 accent-rose-600"
                    checked={draft.withHospitalSeal !== false}
                    onChange={(e) => setField('withHospitalSeal', e.target.checked)}
                  />
                  <label htmlFor="gw-hospital-seal" className="text-xs text-slate-600">
                    加盖医院公章（本院章单独控制）
                  </label>
                </div>
              </div>
              <div>
                <Label className="text-xs text-slate-500">附注（居左空二字加圆括号）</Label>
                <Input
                  value={draft.note}
                  onChange={(e) => setField('note', e.target.value)}
                  placeholder="联系人及联系电话"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">版记（末页版心下边缘）</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-slate-500">抄送机关（逗号分隔，自动补句号）</Label>
                <Input value={draft.cc} onChange={(e) => setField('cc', e.target.value)} placeholder="院党委办公室，医务科" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs text-slate-500">印发机关</Label>
                  <Input value={draft.printOrg} onChange={(e) => setField('printOrg', e.target.value)} />
                </div>
                <div>
                  <Label className="text-xs text-slate-500">印发日期</Label>
                  <Input type="date" value={draft.printDate} onChange={(e) => setField('printDate', e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">已保存公文（{list.length}）</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {list.length === 0 && <p className="text-xs text-slate-400">暂无保存记录，编辑好点右上角「保存」</p>}
              {list.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5"
                >
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    className="text-left flex-1 min-w-0"
                    onClick={() => setDraft({ ...it })}
                    title="载入编辑"
                  >
                    <div className="text-xs text-slate-700 truncate">{it.title || '（未命名）'}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {it.docNo || '无文号'} · {it.issueDate || ''}
                    </div>
                  </button>
                  <Button size="sm" variant="ghost" onClick={() => handlePrint(it)} title="打印">
                    <Printer className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => handleDelete(it.id)} title="删除">
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
          </div>
        </div>

        <div ref={previewColRef} style={{ flex: '1 1 0', width: '50%', minWidth: 0, display: 'flex', justifyContent: 'center' }}>
        <Card style={{ width: 'fit-content', maxWidth: '100%' }}>
          <CardHeader className="pb-2 flex-row items-center justify-between gap-2">
            <CardTitle className="text-sm font-medium text-slate-600">版式预览（A4 实际尺寸，1:1 排版）</CardTitle>
            <Badge variant="secondary" className="text-xs shrink-0">
              天头 37mm · 订口 28mm · 版心 156×225mm
            </Badge>
          </CardHeader>
          <CardContent>
            <div
              ref={previewBoxRef}
              className="oa-hide-scroll bg-slate-200 rounded-md p-2"
              style={{ maxHeight: 'calc(100vh - 210px)', overflowY: 'auto', overflowX: 'hidden' }}
            >
              <div
                style={{
                  position: 'relative',
                  width: `${(PAGE_PX * scale).toFixed(1)}px`,
                  height: `${(contentH * scale).toFixed(1)}px`,
                  margin: '0 auto',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '210mm',
                    height: `${contentH}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <iframe
                    ref={iframeRef}
                    title="公文预览"
                    srcDoc={htmlDoc}
                    onLoad={measurePreview}
                    style={{ width: '210mm', height: `${contentH}px`, border: 'none', background: '#fff', display: 'block' }}
                  />
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-2 flex items-start gap-1">
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              预览按标准色黑、正文 3 号仿宋；表单与预览各自独立滚动，预览可上下翻看全部页面，点「打印 / 导出 PDF」按实际页数输出。
            </p>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}
