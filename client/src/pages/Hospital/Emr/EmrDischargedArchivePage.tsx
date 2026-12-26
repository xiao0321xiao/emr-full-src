import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Printer,
  FileText,
  CheckSquare,
  Square,
  RefreshCw,
  LogOut,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import * as hisApi from '@client/src/api/his';
import { listDocRecords } from '@client/src/api/emr-docs';
import type { HisInpatient } from '@shared/api.interface';
import { buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { printDocument, escapePrintHtml } from '@client/src/pages/Hospital/Emr/utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';

type ArchiveItem = {
  key: string;
  title: string;
  time: string;
  source: string;   // 文书 / 病程 / 本机保存
  kind: 'doc' | 'note';
  html?: string;    // 编辑器保存的完整文书 HTML
  text?: string;    // 纯文本正文
  doctor?: string;
};

const NOTE_LABEL: Record<string, string> = {
  first_progress: '首次病程记录',
  daily: '日常病程记录',
  senior_rounding: '上级医师查房',
  pre_discharge: '出院记录',
  consultation: '会诊记录',
  admission: '入院记录',
  pre_shift: '交接班记录',
};

/** 本机（编辑器）保存过的出院小结等，按患者 id 存在 localStorage */
function loadLocalDocs(patientId: string): ArchiveItem[] {
  const out: ArchiveItem[] = [];
  try {
    const summary = localStorage.getItem(`emr_discharge_summary_${patientId}`);
    if (summary) {
      const data = JSON.parse(summary);
      if (data?.content) {
        out.push({
          key: `local:discharge_summary:${patientId}`,
          title: '出院小结',
          time: '',
          source: '本机保存',
          kind: 'note',
          text: data.content,
          doctor: data.signingDoctor || '',
        });
      }
    }
  } catch {
    /* 忽略 */
  }
  return out;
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
      const discharged = list.filter((p) => p.status === 'discharged' || !!p.dischargeDate);
      setPatients(discharged);
      if (!activeId && discharged.length > 0) setActiveId(discharged[0].id);
    } catch {
      toast.error('读取出院患者失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPatients(); }, []);

  /* 选中患者 → 汇总本次住院的全部病历 */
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
        (notes || []).forEach((n) => {
          collected.push({
            key: `note:${n.id}`,
            title: n.title || NOTE_LABEL[n.noteType] || '病程记录',
            time: n.noteTime || '',
            source: '病程记录',
            kind: 'note',
            text: n.content || '',
            doctor: n.doctorName || '',
          });
        });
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
            doctor: r.doctorName || '',
          });
        });
      } catch {
        /* 忽略 */
      }
      collected.push(...loadLocalDocs(pid));
      collected.sort((a, b) => String(a.time).localeCompare(String(b.time)));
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

  /* 单份 / 批量打印：一份文书一页 */
  const printItems = (list: ArchiveItem[]) => {
    if (!activePatient || list.length === 0) {
      toast.info('请先选择要打印的病历');
      return;
    }
    const pages = list.map((item) => {
      if (item.kind === 'doc' && item.html) {
        return `<section class="arc-page">${item.html}</section>`;
      }
      const signImg = item.doctor ? getSignatureByName(item.doctor, 'doctor') : '';
      return `<section class="arc-page">
  ${buildDocumentHeaderHtml({ title: item.title, titleEn: '', emblemUrl: '' })}
  <div class="arc-meta">姓名：${escapePrintHtml(activePatient.patientName)} &nbsp; 性别：${escapePrintHtml(activePatient.gender || '')} &nbsp; 年龄：${escapePrintHtml(activePatient.age || '')} &nbsp; 住院号：${escapePrintHtml(activePatient.inpatientNo)}${item.time ? ` &nbsp; 记录时间：${escapePrintHtml(item.time)}` : ''}</div>
  <pre class="arc-body">${escapePrintHtml(item.text || '')}</pre>
  <div class="arc-sign">${escapePrintHtml(item.doctor || '')}${signImg ? `<img class="arc-sign-img" src="${signImg}" alt="" />` : ''}</div>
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
  .arc-meta { text-align: right; font-size: 12px; color: #475569; margin-bottom: 12px; }
  .arc-body { white-space: pre-wrap; word-wrap: break-word; font-size: 14px; line-height: 1.8; margin: 0; }
  .arc-sign { text-align: right; margin-top: 18mm; font-size: 14px; }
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
    <div className="space-y-3">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-3 h-[calc(100vh-140px)]">
        {/* 左：出院患者 */}
        <Card className="flex flex-col min-h-0">
          <CardHeader className="py-2 px-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                <LogOut className="w-4 h-4 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-800 text-sm">出院患者</div>
                <div className="text-xs text-slate-500">共 {patients.length} 人</div>
              </div>
              <Button size="icon" variant="ghost" onClick={loadPatients} disabled={loading} title="刷新">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            <div className="relative mt-2">
              <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="姓名 / 住院号"
                className="pl-8 h-8 text-sm"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredPatients.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-10">
                暂无出院患者
              </div>
            ) : filteredPatients.map((p) => (
              <button
                key={p.id}
                onClick={() => setActiveId(p.id)}
                className={`w-full text-left px-2 py-2 rounded-md text-sm transition-colors ${activeId === p.id ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-700'}`}
              >
                <div className="font-medium truncate">{p.patientName}</div>
                <div className="text-xs text-slate-500 truncate">
                  {p.gender || '-'} · {p.age || '-'} · {p.currentDeptName || p.ward || ''}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {p.inpatientNo} · {(p.dischargeDate || '').slice(0, 10)}
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* 右：本次住院全部病历 */}
        <Card className="flex flex-col min-h-0">
          <CardHeader className="py-2 px-4 border-b border-slate-200">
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
                    ? <><CheckSquare className="w-4 h-4 mr-1" />取消全选</>
                    : <><Square className="w-4 h-4 mr-1" />全选</>}
                </Button>
                <Button size="sm" onClick={() => printItems(checkedItems)} disabled={checkedItems.length === 0}>
                  <Printer className="w-4 h-4 mr-1" />批量打印（{checkedItems.length}）
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {loadingItems ? (
              <div className="text-center text-xs text-slate-400 py-16">正在汇总本次住院病历…</div>
            ) : items.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-16">该患者暂无已保存的病历</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className={`flex items-center gap-3 px-3 py-2 hover:bg-slate-50 ${checked.has(item.key) ? '' : 'opacity-60'}`}
                  >
                    <button
                      className="flex-shrink-0 text-slate-500"
                      onClick={() => toggle(item.key)}
                      aria-label="选择"
                    >
                      {checked.has(item.key)
                        ? <CheckSquare className="w-4 h-4 text-blue-600" />
                        : <Square className="w-4 h-4" />}
                    </button>
                    <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-slate-800 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {item.time || '—'} · {item.source}{item.doctor ? ` · ${item.doctor}` : ''}
                      </div>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => printItems([item])} title="打印这一份">
                      <Printer className="w-4 h-4 mr-1" />打印
                    </Button>
                    {(item.kind === 'doc' && item.html) || item.text ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const w = window.open('', '_blank');
                          if (!w) { toast.info('浏览器拦截了新窗口'); return; }
                          w.document.write(item.kind === 'doc' && item.html ? item.html : `<pre style="font-family:SimSun;font-size:14px;line-height:1.8;padding:16px;white-space:pre-wrap">${escapePrintHtml(item.text || '')}</pre>`);
                          w.document.close();
                        }}
                        title="查看"
                      >
                        <Eye className="w-4 h-4 mr-1" />查看
                      </Button>
                    ) : null}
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
