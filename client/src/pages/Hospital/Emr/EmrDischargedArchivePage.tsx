import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Search,
  Printer,
  FileText,
  CheckSquare,
  Square,
  RefreshCw,
  FolderArchive,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import * as hisApi from '@client/src/api/his';
import { listDocRecords, deleteDocRecord } from '@client/src/api/emr-docs';
import type { HisInpatient } from '@shared/api.interface';
import { buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { buildRichViewHtml } from './DocFormPage';
import { printHtml } from '@client/src/utils/print-iframe';
import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';
import { getHospitalName, getHospitalEnName } from '@client/src/hooks/useHospitalName';
import { printDocument, escapePrintHtml, getPrintHeaderCss, getPrintA4Css, getPrintSignBlockCss } from '@client/src/pages/Hospital/Emr/utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';

/** 合并成册只收录这些病程类型：首次病程、日常病程、查房、会诊、术后首次病程 */
const COURSE_TYPES = ['first_progress', 'daily', 'senior_rounding', 'consultation', 'postop_first_progress', 'post_op_first'];
const NOTE_LABEL: Record<string, string> = {
  first_progress: '首次病程记录',
  daily: '日常病程记录',
  senior_rounding: '查房记录',
  pre_discharge: '出院记录',
  consultation: '会诊记录',
  admission: '入院记录',
  pre_shift: '交接班记录',
};

type ArchiveItem = {
  key: string;
  title: string;
  time: string;
  source: string;
  kind: 'doc' | 'text';
  html?: string;
  text?: string;
  doctors?: string[];
  docId?: string;
  recordId?: string;
};

/** 本机编辑器保存的出院小结（按患者 id 存 localStorage） */
function loadLocalDocs(patientId: string): ArchiveItem[] {
  const out: ArchiveItem[] = [];
  try {
    const raw = localStorage.getItem(`emr_discharge_summary_${patientId}`);
    if (raw) {
      const data = JSON.parse(raw);
      if (data?.content) {
        out.push({
          key: `local:discharge_summary:${patientId}`,
          title: '出院小结',
          time: '',
          source: '本机编辑器保存',
          kind: 'text',
          text: data.content,
          doctors: data.signingDoctor ? [data.signingDoctor] : [],
        });
      }
    }
  } catch {
    /* 忽略 */
  }
  return out;
}

/** 把首程、日常病程、查房记录合并成一份「病程记录（合并成册）」 */
function buildMergedCourse(notes: any[]): ArchiveItem | null {
  if (!notes || notes.length === 0) return null;
  const picked = notes.filter((n) => COURSE_TYPES.includes(String(n.noteType || '')) || String(n.title || '').includes('查房'));
  const sorted = [...picked].sort((a, b) => String(a.noteTime || '').localeCompare(String(b.noteTime || '')));
  const body = sorted
    .map((n) => {
      const label = n.title || NOTE_LABEL[n.noteType] || '病程记录';
      return `${String(n.noteTime || '').slice(0, 16)}　${label}\n${String(n.content || '').trim()}`;
    })
    .join('\n\n');
  const doctors = Array.from(new Set(sorted.map((n) => n.doctorName).filter(Boolean))) as string[];
  return {
    key: 'course:merged',
    title: '病程记录（合并成册）',
    time: String(sorted[0]?.noteTime || '').slice(0, 16),
    source: `首次病程·日常病程·查房记录 共 ${sorted.length} 条`,
    kind: 'text',
    text: body,
    doctors,
  };
}

export default function EmrDischargedArchivePage() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<HisInpatient[]>([]);
  const [keyword, setKeyword] = useState('');
  const [activeId, setActiveId] = useState<string>('');
  const [items, setItems] = useState<ArchiveItem[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [loadingItems, setLoadingItems] = useState(false);
  const [viewItem, setViewItem] = useState<ArchiveItem | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const res = await hisApi.listInpatients({ page: 1, pageSize: 200 });
      const list = (res?.items || []) as HisInpatient[];
      const map = new Map<string, HisInpatient>();
      list
        .filter((p) => p.status === 'discharged' || !!p.dischargeDate)
        .forEach((p) => {
          const k = String(p.id || p.inpatientNo || p.patientId);
          if (!map.has(k)) map.set(k, p);
        });
      const discharged = Array.from(map.values());
      setPatients(discharged);
      if (discharged.length > 0 && !discharged.some((p) => p.id === activeId)) {
        setActiveId(discharged[0].id);
      }
    } catch {
      toast.error('读取出院患者失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPatients(); }, []);

  /* 选中患者 → 汇总本次住院的全部病历（病程合并成一份） */
  useEffect(() => {
    let cancelled = false;
    const current = patients.find((p) => p.id === activeId);
    if (!current) { setItems([]); setChecked(new Set()); return; }
    const pid = current.patientId || current.id;
    (async () => {
      setLoadingItems(true);
      const collected: ArchiveItem[] = [];
      try {
        const notes = await hisApi.listProgressNotes(pid);
        const merged = buildMergedCourse(notes || []);
        if (merged) collected.push(merged);
      } catch {
        /* 忽略 */
      }
      /* 医嘱单：长期 / 临时分开成两份 */
      try {
        const orders = await hisApi.listOrders({ inpatientId: current.id });
        const buildOrderItem = (title: string, list: any[], key: string): ArchiveItem => {
          const rows = list
            .slice()
            .sort((x, y) => String(x.startTime || x.createdAt || '').localeCompare(String(y.startTime || y.createdAt || '')))
            .map((o) => {
              const parts = [String(o.content || '').trim()];
              if (o.dosage) parts.push(o.dosage);
              if (o.route) parts.push(o.route);
              if (o.frequency) parts.push(o.frequency);
              const time = String(o.startTime || o.createdAt || '').slice(0, 16).replace('T', ' ');
              return time + '　' + parts.join('　');
            })
            .join('\n');
          return {
            key,
            title,
            time: '',
            source: '医嘱（共 ' + list.length + ' 条）',
            kind: 'text',
            text: '时间　医嘱内容 / 剂量 / 用法 / 频次\n' + rows,
            doctors: Array.from(new Set(list.map((o) => o.doctorName).filter(Boolean))) as string[],
          };
        };
        const longTerm = orders.filter((o) => o.orderType === 'long_term');
        const temporary = orders.filter((o) => o.orderType === 'temporary');
        if (longTerm.length > 0) collected.push(buildOrderItem('长期医嘱单', longTerm, 'orders:long'));
        if (temporary.length > 0) collected.push(buildOrderItem('临时医嘱单', temporary, 'orders:temp'));
      } catch {
        /* 忽略 */
      }
      try {
        const res = await listDocRecords({ patientId: pid });
        const docs = Array.isArray(res) ? res : (res?.items || []);
        docs.forEach((r: any) => {
          collected.push({
            key: `doc:${r.id}`,
            title: r.docName || '未命名文书',
            time: (r.updatedAt || r.createdAt || '').slice(0, 16).replace('T', ' '),
            source: '编辑器保存',
            kind: 'doc',
            html: r.richHtml || '',
            doctors: r.doctorName ? [r.doctorName] : [],
            docId: String(r.docId ?? ''),
            recordId: String(r.id),
          });
        });
      } catch {
        /* 忽略 */
      }
      collected.push(...loadLocalDocs(pid));
      if (!cancelled) {
        setItems(collected);
        setChecked(new Set(collected.map((x) => x.key)));
        setLoadingItems(false);
      }
    })();
    return () => { cancelled = true; };
  }, [activeId, patients, refreshTick]);

  const filteredPatients = useMemo(() => {
    const kw = keyword.trim();
    if (!kw) return patients;
    return patients.filter((p) =>
      (p.patientName || '').includes(kw) || (p.inpatientNo || '').includes(kw),
    );
  }, [patients, keyword]);

  const activePatient = patients.find((p) => p.id === activeId);

  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const toggleAll = () => {
    if (checked.size === items.length) setChecked(new Set());
    else setChecked(new Set(items.map((i) => i.key)));
  };

  const removePatient = async (p: HisInpatient) => {
    if (!window.confirm(`确定删除出院患者「${p.patientName}（${p.inpatientNo}）」的这条住院归档吗？删除后不可恢复。`)) return;
    try {
      await hisApi.deleteInpatient(p.id);
      toast.success('已删除该患者住院归档');
      if (activeId === p.id) setActiveId('');
      await loadPatients();
    } catch {
      toast.error('删除失败，请稍后重试');
    }
  };

  const removeDoc = async (item: ArchiveItem) => {
    if (!item.recordId) return;
    if (!window.confirm(`确定删除「${item.title}」这份文书吗？删除后不可恢复。`)) return;
    try {
      await deleteDocRecord(item.recordId);
      toast.success(`已删除「${item.title}」`);
      setRefreshTick((t) => t + 1);
    } catch {
      toast.error('删除失败，请稍后重试');
    }
  };

  /* 内层 HTML：文书沿用编辑页同一套构建器（表头 + 正文），版式与编辑页查看/打印完全同源 */
  const buildInnerHtml = (item: ArchiveItem): string => {
    if (item.kind === 'doc' && item.html) {
      return buildRichViewHtml(
        item.html,
        item.title,
        '',
        (item.doctors && item.doctors[0]) || '',
        false,
        getHospitalName(),
        getHospitalEnName(),
        NAILONG_EMBLEM_DATA_URL,
      );
    }
    const p = activePatient;
    const names = item.doctors || [];
    const signs = names
      .map((n) => {
        const img = getSignatureByName(n, 'doctor');
        return `<span class="arc-sign-item">${escapePrintHtml(n)}${img ? `<img class="arc-sign-img" src="${img}" alt="" />` : ''}</span>`;
      })
      .join('');
    return `${buildDocumentHeaderHtml({ title: item.title, titleEn: '', emblemUrl: NAILONG_EMBLEM_DATA_URL })}
      <div class="rich-doc-body">
        <div class="arc-meta">
          <div>姓名：${escapePrintHtml(p?.patientName || '')}　　性别：${escapePrintHtml(p?.gender || '')}　　年龄：${escapePrintHtml(p?.age || '')}　　住院号：${escapePrintHtml(p?.inpatientNo || '')}</div>
          <div>病区：${escapePrintHtml((p as any)?.wardName || (p as any)?.ward || (p as any)?.currentDeptName || '')}　　床号：${escapePrintHtml((p as any)?.bedNo || (p as any)?.bedName || '')}　　入院日期：${escapePrintHtml(String((p as any)?.admissionDate || '').slice(0, 10))}　　出院日期：${escapePrintHtml(String((p as any)?.dischargeDate || '').slice(0, 10))}</div>
        </div>
        <pre class="arc-body">${escapePrintHtml(item.text || '')}</pre>
        ${signs ? `<div class="arc-sign">${signs}</div>` : ''}
      </div>`;
  };

  /* 把当前应用已加载的全部样式内联进来，保证文书 HTML 的类名样式与编辑页完全一致 */
  const collectAppCss = (): string => {
    const chunks: string[] = [];
    try {
      Array.from(document.styleSheets).forEach((sheet) => {
        try {
          Array.from(sheet.cssRules).forEach((rule) => chunks.push(rule.cssText));
        } catch {
          /* 跨域样式表跳过 */
        }
      });
    } catch {
      /* 忽略 */
    }
    return chunks.join('\n');
  };

  /* 与编辑页打印完全一致的页边距补丁：页边距做在容器内边距上 */
  const PRINT_EXTRA_CSS = `
    @page { size: A4 portrait; margin: 0 !important; }
    html, body { margin: 0 !important; padding: 0 !important; }
    .rich-doc-body { padding: 14mm 18mm !important; box-sizing: border-box !important; }
    .rich-doc-body img { max-width: 100%; height: auto; }
    .rich-doc-body table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .rich-doc-body th, .rich-doc-body td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: top; word-break: break-word; }
    .rich-doc-body th { background: #f1f5f9; font-weight: bold; }
    .rich-doc-body p, .rich-doc-body div { break-inside: avoid; page-break-inside: avoid; }
    .arc-meta { text-align: left; font-size: 12px; line-height: 1.9; color: #334155; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1px solid #cbd5e1; }
    .arc-body { white-space: pre-wrap; word-wrap: break-word; font-size: 14px; line-height: 1.8; margin: 0; font-family: inherit; }
    .arc-sign { text-align: right; margin-top: 14mm; font-size: 14px; }
    .arc-sign-item { display: inline-block; margin-left: 24px; }
    .arc-sign-img { height: 44px; margin-left: 6px; vertical-align: middle; }
    .arc-sep { page-break-after: always; break-after: page; height: 0; }
    ${DOCUMENT_HEADER_CSS}
  `;

  /* 编辑器自身的打印 CSS（与编辑页打印同源） */
  const EDITOR_CSS = `${getPrintHeaderCss()}\n${getPrintA4Css()}\n${getPrintSignBlockCss()}`;

  /* 查看：A4 纸张预览，与编辑页查看同源同版式 */
  const renderView = (item: ArchiveItem) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    ${collectAppCss()}
    ${PRINT_EXTRA_CSS}\n    ${EDITOR_CSS}
    html, body { background: #fff; }
    .view-page { width: 210mm; min-height: 297mm; box-sizing: border-box; background: #fff; margin: 0 auto 12mm; box-shadow: 0 2px 14px rgba(15,23,42,0.28); }
  </style></head><body><div class="view-page">${buildInnerHtml(item)}</div></body></html>`;

  /* 打印：走编辑页同一套打印通道（printHtml），页边距与版式一致 */
  const printItems = (list: ArchiveItem[]) => {
    if (list.length === 0) {
      toast.info('请先选择要打印的病历');
      return;
    }
    const pages = list
      .map((item) => `<div class="print-page">${buildInnerHtml(item)}</div>`)
      .join('<div class="arc-sep"></div>');
    printHtml(pages, {
      title: `${activePatient?.patientName || ''} 出院病历`,
      orientation: 'portrait',
      pageMargin: '0',
      removeInputBorders: false,
      extraCss: PRINT_EXTRA_CSS + EDITOR_CSS,
    });
  };

  const checkedItems = items.filter((i) => checked.has(i.key));

  return (
    <div className="w-full px-3 py-2">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3730a3] to-[#4f46e5] text-white shadow">
          <FolderArchive className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800">出院病历调阅归档</h1>
          <p className="text-xs text-slate-500">
            出院患者本次住院的全部已保存病历汇总 · 病程记录自动合并成册 · 可查看 / 修改 / 删除 / 勾选批量打印
          </p>
        </div>
      </div>

      <div className="grid h-[calc(100vh-132px)] grid-cols-1 gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* 左：出院患者 */}
        <Card className="flex h-full min-h-0 flex-col">
          <CardHeader className="border-b border-slate-200 px-3 py-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
                <FolderArchive className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-800">出院患者</div>
                <div className="text-xs text-slate-500">共 {patients.length} 人</div>
              </div>
              <Button size="icon" variant="ghost" onClick={loadPatients} disabled={loading} title="刷新">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="姓名 / 住院号"
                className="h-8 pl-8 text-sm"
              />
            </div>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
            {filteredPatients.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">暂无出院患者</div>
            ) : filteredPatients.map((p) => (
              <div
                key={p.id}
                className={`group flex items-center gap-1 rounded-md px-2 py-1.5 transition-colors ${activeId === p.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
              >
                <button onClick={() => setActiveId(p.id)} className="min-w-0 flex-1 text-left">
                  <div className={`truncate text-sm font-medium ${activeId === p.id ? 'text-indigo-700' : 'text-slate-700'}`}>
                    {p.patientName}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {p.gender || '-'} · {p.age || '-'} · {p.currentDeptName || p.ward || ''}
                  </div>
                  <div className="truncate text-[11px] text-slate-400">
                    {p.inpatientNo} · {(p.dischargeDate || '').slice(0, 10)}
                  </div>
                </button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 shrink-0 text-slate-300 hover:text-red-600"
                  title="删除该出院患者归档"
                  onClick={() => removePatient(p)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 右：本次住院全部病历 */}
        <Card className="flex h-full min-h-0 flex-col">
          <CardHeader className="border-b border-slate-200 px-4 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-slate-800">
                  {activePatient ? `${activePatient.patientName} · 本次住院病历` : '请选择出院患者'}
                  <Badge variant="secondary" className="ml-2">{items.length} 份</Badge>
                </div>
                <div className="text-xs text-slate-500">
                  {activePatient
                    ? `${activePatient.inpatientNo} · ${(activePatient.admissionDate || '').slice(0, 10)} 至 ${(activePatient.dischargeDate || '').slice(0, 10)}`
                    : '汇总编辑器保存的文书、其他子目录保存的记录与本机保存的文书'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={toggleAll} disabled={items.length === 0}>
                  {checked.size === items.length && items.length > 0
                    ? <><CheckSquare className="mr-1 h-4 w-4" />取消全选</>
                    : <><Square className="mr-1 h-4 w-4" />全选</>}
                </Button>
                <Button size="sm" onClick={() => printItems(checkedItems)} disabled={checkedItems.length === 0}>
                  <Printer className="mr-1 h-4 w-4" />批量打印（{checkedItems.length}）
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-y-auto p-0">
            {loadingItems ? (
              <div className="py-16 text-center text-xs text-slate-400">正在汇总本次住院病历…</div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400">该患者暂无已保存的病历</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {[
                  { title: '富文本编辑器保存', list: items.filter((i) => i.kind === 'doc' && i.html) },
                  { title: '子目录保存', list: items.filter((i) => !(i.kind === 'doc' && i.html)) },
                ].map((group) => group.list.length === 0 ? null : (
                  <div key={group.title}>
                    <div className="bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                      {group.title}（{group.list.length}）
                    </div>
                    {group.list.map((item) => (
                  <div
                    key={item.key}
                    className={`flex items-center gap-2 px-3 py-2 hover:bg-slate-50 ${checked.has(item.key) ? '' : 'opacity-60'}`}
                  >
                    <button className="shrink-0 text-slate-500" onClick={() => toggle(item.key)} aria-label="选择">
                      {checked.has(item.key)
                        ? <CheckSquare className="h-4 w-4 text-indigo-600" />
                        : <Square className="h-4 w-4" />}
                    </button>
                    <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm text-slate-800">{item.title}</div>
                      <div className="truncate text-[11px] text-slate-400">
                        {item.time || '—'} · {item.source}
                        {item.doctors && item.doctors.length > 0 ? ` · ${item.doctors.join('、')}` : ''}
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="ghost"
                      title="查看"
                      onClick={() => setViewItem(item)}
                    >
                      <Eye className="mr-1 h-4 w-4" />查看
                    </Button>
                    {item.recordId ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        title="修改"
                        onClick={() => navigate(`/hospital/inpatient-station/emr/orders-docs/${item.docId}/${item.recordId}`)}
                      >
                        <Pencil className="mr-1 h-4 w-4" />修改
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="ghost"
                      title="打印"
                      onClick={() => {
                        if (item.recordId) navigate(`/hospital/inpatient-station/emr/orders-docs/${item.docId}/${item.recordId}`);
                        else printItems([item]);
                      }}
                    >
                      <Printer className="mr-1 h-4 w-4" />打印
                    </Button>
                    {item.recordId ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-slate-400 hover:text-red-600"
                        title="删除"
                        onClick={() => removeDoc(item)}
                      >
                        <Trash2 className="mr-1 h-4 w-4" />删除
                      </Button>
                    ) : null}
                  </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 查看弹窗：A4 原样预览 */}
      <Dialog open={!!viewItem} onOpenChange={(o) => { if (!o) setViewItem(null); }}>
        <DialogContent className="max-w-[1000px] w-[92vw] p-0 gap-0">
          <DialogHeader className="flex-row items-center justify-between border-b border-slate-200 px-4 py-2">
            <DialogTitle className="text-sm">
              {viewItem?.title || '查看'}
              {activePatient ? <span className="ml-2 text-xs font-normal text-slate-500">{activePatient.patientName} · {activePatient.inpatientNo}</span> : null}
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[80vh] h-[80vh] overflow-auto bg-slate-200 p-4">
            {viewItem ? (
              viewItem.recordId ? (
                <iframe
                  title="文书编辑器预览"
                  src={`/hospital/inpatient-station/emr/orders-docs/${viewItem.docId}/${viewItem.recordId}?embed=1`}
                  className="mx-auto block h-full w-full border-0 bg-white shadow-lg"
                  style={{ minHeight: '1000px' }}
                />
              ) : (
                <iframe
                  title="病历预览"
                  srcDoc={renderView(viewItem)}
                  className="mx-auto block border-0 bg-white shadow-lg"
                  style={{ width: '794px', height: '1123px' }}
                  onLoad={(e) => {
                    const frame = e.currentTarget;
                    try {
                      const doc = frame.contentDocument;
                      const h = doc ? (doc.documentElement.scrollHeight || doc.body.scrollHeight) : 0;
                      if (h > 0) frame.style.height = String(Math.max(h + 32, 1123)) + 'px';
                    } catch {
                      /* 忽略 */
                    }
                  }}
                />
              )
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
