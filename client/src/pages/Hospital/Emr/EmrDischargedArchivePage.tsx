import { useEffect, useMemo, useState } from 'react';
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
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import * as hisApi from '@client/src/api/his';
import { listDocRecords } from '@client/src/api/emr-docs';
import type { HisInpatient } from '@shared/api.interface';
import { buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { printDocument, escapePrintHtml } from '@client/src/pages/Hospital/Emr/utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';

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
  count?: number;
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
  const sorted = [...notes].sort((a, b) => String(a.noteTime || '').localeCompare(String(b.noteTime || '')));
  const body = sorted
    .map((n) => {
      const label = n.title || NOTE_LABEL[n.noteType] || '病程记录';
      const head = `${String(n.noteTime || '').slice(0, 16)}　${label}`;
      return `${head}\n${String(n.content || '').trim()}`;
    })
    .join('\n\n');
  const doctors = Array.from(new Set(sorted.map((n) => n.doctorName).filter(Boolean)));
  return {
    key: 'course:merged',
    title: '病程记录（合并成册）',
    time: String(sorted[0]?.noteTime || '').slice(0, 16),
    source: `首次病程·日常病程·查房记录 共 ${sorted.length} 条`,
    kind: 'text',
    text: body,
    doctors,
    count: sorted.length,
  };
}

export default function EmrDischargedArchivePage() {
  const [patients, setPatients] = useState<HisInpatient[]>([]);
  const [keyword, setKeyword] = useState('');
  const [activeId, setActiveId] = useState<string>('');
  const [items, setItems] = useState<ArchiveItem[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [loadingItems, setLoadingItems] = useState(false);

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
      try {
        const res = await listDocRecords({ patientId: pid });
        const docs = Array.isArray(res) ? res : (res?.items || []);
        docs.forEach((r) => {
          collected.push({
            key: `doc:${r.id}`,
            title: r.docName || '未命名文书',
            time: (r.updatedAt || r.createdAt || '').slice(0, 16).replace('T', ' '),
            source: '编辑器保存',
            kind: 'doc',
            html: r.richHtml || '',
            doctors: r.doctorName ? [r.doctorName] : [],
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
  }, [activeId, patients]);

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

  /* 单份 / 勾选批量打印：一份文书一页 */
  const printItems = (list: ArchiveItem[]) => {
    if (!activePatient || list.length === 0) {
      toast.info('请先选择要打印的病历');
      return;
    }
    const pages = list.map((item) => {
      if (item.kind === 'doc' && item.html) {
        return `<section class="arc-page">${item.html}</section>`;
      }
      const names = item.doctors || [];
      const signs = names
        .map((n) => {
          const img = getSignatureByName(n, 'doctor');
          return `<span class="arc-sign-item">${escapePrintHtml(n)}${img ? `<img class="arc-sign-img" src="${img}" alt="" />` : ''}</span>`;
        })
        .join('');
      return `<section class="arc-page">
  ${buildDocumentHeaderHtml({ title: item.title, titleEn: '', emblemUrl: '' })}
  <div class="arc-meta">姓名：${escapePrintHtml(activePatient.patientName)} &nbsp; 性别：${escapePrintHtml(activePatient.gender || '')} &nbsp; 年龄：${escapePrintHtml(activePatient.age || '')} &nbsp; 住院号：${escapePrintHtml(activePatient.inpatientNo)} &nbsp; 病区：${escapePrintHtml(activePatient.currentDeptName || activePatient.ward || '')}</div>
  <pre class="arc-body">${escapePrintHtml(item.text || '')}</pre>
  ${signs ? `<div class="arc-sign">${signs}</div>` : ''}
</section>`;
    }).join('\n');

    const html = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>出院病历</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun","宋体","SimHei",Georgia,serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${DOCUMENT_HEADER_CSS}
  .arc-page { page-break-after: always; break-after: page; }
  .arc-page:last-child { page-break-after: auto; break-after: auto; }
  .arc-meta { text-align: right; font-size: 12px; color: #475569; margin-bottom: 10px; }
  .arc-body { white-space: pre-wrap; word-wrap: break-word; font-size: 14px; line-height: 1.8; margin: 0; font-family: inherit; }
  .arc-sign { text-align: right; margin-top: 14mm; font-size: 14px; }
  .arc-sign-item { display: inline-block; margin-left: 24px; }
  .arc-sign-img { height: 44px; margin-left: 6px; vertical-align: middle; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
${pages}
</body></html>`;
    printDocument(html, `${activePatient.patientName || ''} 出院病历`);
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
            出院患者本次住院的全部已保存病历汇总 · 病程记录自动合并成册 · 可勾选批量打印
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
                <button
                  onClick={() => setActiveId(p.id)}
                  className="min-w-0 flex-1 text-left"
                >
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
                {items.map((item) => (
                  <div
                    key={item.key}
                    className={`flex items-center gap-3 px-3 py-2 hover:bg-slate-50 ${checked.has(item.key) ? '' : 'opacity-60'}`}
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
                    <Button size="sm" variant="ghost" onClick={() => printItems([item])} title="打印这一份">
                      <Printer className="mr-1 h-4 w-4" />打印
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const w = window.open('', '_blank');
                        if (!w) { toast.info('浏览器拦截了新窗口'); return; }
                        w.document.write(item.kind === 'doc' && item.html
                          ? item.html
                          : `<pre style="font-family:SimSun;font-size:14px;line-height:1.8;padding:16px;white-space:pre-wrap">${escapePrintHtml(item.text || '')}</pre>`);
                        w.document.close();
                      }}
                      title="查看"
                    >
                      <Eye className="mr-1 h-4 w-4" />查看
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
