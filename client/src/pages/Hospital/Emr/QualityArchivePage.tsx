import { getLocalDateString } from '@client/src/utils/format-cn-datetime';
import { useState, useEffect } from 'react';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { toast } from 'sonner';
import {
  Archive,
  Search,
  Filter,
  FileCheck,
  Clock,
  Printer,
  Calendar,
  BookOpen,
  Image as ImageIcon,
  Eye,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { getDocRecord, listDocRecords, updateDocRecord } from '@client/src/api/emr-docs';
import type { DocRecord } from '@shared/api.interface';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface ArchiveRecord {
  id: string;
  patientName: string;
  mrn: string;
  gender: string;
  age: number;
  department: string;
  admissionDate: string;
  dischargeDate: string;
  diagnosis: string;
  pageCount: number | null;
  emrType: string;
  status: '待归档' | '已归档' | '归档中';
  archiveDate?: string;
  archivedBy?: string;
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

function readMeta(rec: DocRecord, key: '_qc' | '_archive'): Record<string, unknown> {
  const raw = rec.formData?.[key];
  if (typeof raw !== 'string' || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as Record<string, unknown>
      : {};
  } catch {
    return {};
  }
}

function pickForm(rec: DocRecord, keys: string[]): string {
  const form = rec.formData || {};
  for (const key of keys) {
    const value = form[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (Array.isArray(value)) {
      const joined = value.filter(Boolean).join('、');
      if (joined) return joined;
    }
  }
  return '';
}

async function loadArchiveRecords(): Promise<ArchiveRecord[]> {
  const res = await listDocRecords();
  const records: ArchiveRecord[] = [];
  for (const rec of res.items || []) {
    const qc = readMeta(rec, '_qc');
    const qcStatus = typeof qc.status === 'string' ? qc.status : '';
    const qcLevel = typeof qc.qcLevel === 'string' ? qc.qcLevel : '';
    const score = typeof qc.score === 'number' ? qc.score : 0;
    if (qcStatus !== '已完成' && !qcLevel && score <= 0) continue;
    const archive = readMeta(rec, '_archive');
    const status = archive.status === '已归档' || archive.status === '归档中' || archive.status === '待归档'
      ? archive.status
      : '待归档';
    const updatedDate = String(rec.updatedAt || rec.createdAt || '').slice(0, 10);
    records.push({
      id: rec.id,
      patientName: rec.patientName || pickForm(rec, ['姓名', '患者姓名']) || '未知患者',
      mrn: pickForm(rec, ['住院号', '门诊号', '病历号']) || rec.patientId || rec.id.slice(0, 8),
      gender: pickForm(rec, ['性别']) || '未知',
      age: Number(pickForm(rec, ['年龄'])) || 0,
      department: pickForm(rec, ['科室', '病区', '就诊科室']) || '电子病历',
      admissionDate: pickForm(rec, ['入院日期', '就诊日期']) || updatedDate,
      dischargeDate: typeof archive.archiveDate === 'string' && archive.archiveDate
        ? archive.archiveDate
        : (typeof qc.qcTime === 'string' ? qc.qcTime : updatedDate),
      diagnosis: pickForm(rec, ['诊断', '初步诊断', '入院诊断', '门诊诊断']),
      pageCount: typeof archive.pageCount === 'number' ? archive.pageCount : null,
      emrType: rec.docName || '电子病历',
      status,
      archiveDate: typeof archive.archiveDate === 'string' ? archive.archiveDate : undefined,
      archivedBy: typeof archive.archivedBy === 'string' ? archive.archivedBy : undefined,
    });
  }
  return records.sort((a, b) => (b.dischargeDate || '').localeCompare(a.dischargeDate || ''));
}

async function saveDocArchive(id: string, patch: Record<string, unknown>): Promise<void> {
  const detail = await getDocRecord(id);
  const current = readMeta(detail, '_archive');
  await updateDocRecord(id, {
    formData: {
      ...detail.formData,
      _archive: JSON.stringify({ ...current, ...patch }),
    },
  });
}

export default function QualityArchivePage() {
  const { currentUser } = useHisAuth();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<ArchiveRecord[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '待归档' | '已归档' | '归档中'>('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [viewMode, setViewMode] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadArchiveRecords()
      .then((list) => { if (alive) setRecords(list); })
      .catch(() => { if (alive) setRecords([]); });
    return () => { alive = false; };
  }, []);

  const departments = Array.from(new Set(records.map((r) => r.department)));

  const filtered = records.filter((r) => {
    if (search && !r.patientName.includes(search) && !r.mrn.includes(search) && !r.diagnosis.includes(search)) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (deptFilter !== 'all' && r.department !== deptFilter) return false;
    return true;
  });

  const pendingCount = records.filter((r) => r.status === '待归档').length;
  const archivedCount = records.filter((r) => r.status === '已归档').length;
  const totalPages = filtered.reduce((sum, r) => sum + (r.pageCount ?? 0), 0);

  const handleArchive = (id: string) => {
    const archDate = getLocalDateString();
    const archivedBy = String(currentUser?.realName || currentUser?.username || '').trim();
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: '已归档' as const, archiveDate: archDate, archivedBy }
          : r
      )
    );
    void saveDocArchive(id, {
      status: '已归档',
      archiveDate: archDate,
      archivedBy,
    }).then(() => {
      toast.success('病历已归档');
    }).catch(() => {
      toast.error('归档状态已本地显示，但写入文书失败，请稍后重试');
    });
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const esc = (s: string): string =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const today = new Date().toLocaleDateString('zh-CN');

    const rowsHtml = filtered.length === 0
      ? '<tr><td colspan="11" class="print-empty-cell">暂无归档病历数据</td></tr>'
      : filtered.map((record, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${esc(record.mrn)}</td>
          <td>${esc(record.patientName)}</td>
          <td>${esc(record.gender)}</td>
          <td>${record.age}</td>
          <td>${esc(record.department)}</td>
          <td>${esc(record.admissionDate)}</td>
          <td>${esc(record.dischargeDate)}</td>
          <td>${esc(record.diagnosis)}</td>
          <td>${record.pageCount === null ? '—' : `${record.pageCount}页`}</td>
          <td>${esc(record.status)}${record.archivedBy ? ` / ${esc(record.archivedBy)}` : ''}</td>
        </tr>
      `).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>归档质控检查</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.18em; margin-top: 2px; font-family: Georgia, serif; }
  .print-right-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 16px 0; letter-spacing: 0.15em; }
  .print-summary { display: flex; gap: 24px; justify-content: center; margin-bottom: 16px; font-size: 13px; color: #475569; }
  .print-summary span strong { color: #1e293b; font-weight: bold; margin: 0 4px; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table td { color: #334155; }
  .print-empty-cell { text-align: center; color: #94a3b8; padding: 30px 0 !important; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 60px; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-value { min-width: 120px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-right-info">
      <div>病历归档清单</div>
      <div>统计日期：${today}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">归档质控检查</h1>
  <div class="print-summary">
    <span>总病历数：<strong>${records.length}</strong> 份</span>
    <span>已归档：<strong>${archivedCount}</strong> 份</span>
    <span>待归档：<strong>${pendingCount}</strong> 份</span>
    <span>筛选后：<strong>${filtered.length}</strong> 份 / <strong>${totalPages}</strong> 页</span>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:40px;">序号</th>
        <th>住院号</th>
        <th>姓名</th>
        <th style="width:40px;">性别</th>
        <th style="width:40px;">年龄</th>
        <th>科室</th>
        <th>入院日期</th>
        <th>出院日期</th>
        <th>诊断</th>
        <th style="width:50px;">页数</th>
        <th style="width:60px;">状态</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <span class="print-signature-label">质控医师签名：</span>
        <span class="print-signature-value">&nbsp;</span>
      </div>
      <div class="print-signature-row">
        <span class="print-signature-label">日期：</span>
        <span class="print-signature-value">${today}</span>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '病历归档质量评价');
  };

  const handleExportImage = () => {
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '归档质控',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const statusConfig = {
    '待归档': { className: 'bg-amber-100 text-amber-700 border-0' },
    '已归档': { className: 'bg-emerald-100 text-emerald-700 border-0' },
    '归档中': { className: 'bg-blue-100 text-blue-700 border-0' },
  };

  return (
    <div className="quality-archive-page space-y-4 pb-8">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center shrink-0">
            <Archive className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">病历归档清单</h2>
            <p className="text-sm text-slate-500">
              共 {records.length} 份 · 已归档 {archivedCount} · 待归档 {pendingCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />打印清单
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button variant="outline" onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-1" />
            查看
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 print:hidden" data-ai-section-type="card-stat">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 flex items-center gap-1">
              <FileCheck className="w-4 h-4" />总病历数
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{records.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-emerald-600 flex items-center gap-1">
              <FileCheck className="w-4 h-4" />已归档
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{archivedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-amber-600 flex items-center gap-1">
              <Clock className="w-4 h-4" />待归档
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-blue-600 flex items-center gap-1">
              <BookOpen className="w-4 h-4" />已记录页数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{totalPages}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索姓名/住院号/诊断..."
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="待归档">待归档</SelectItem>
              <SelectItem value="已归档">已归档</SelectItem>
              <SelectItem value="归档中">归档中</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="max-w-6xl mx-auto" data-print-content>
        <div className="print-header hidden items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Image
              src={nailongEmblem}
              alt="医院院徽"
              className="rounded-full object-cover"
              style={{ height: '52px', width: '52px' }}
            />
            <div>
             <div className="text-3xl font-bold text-slate-800 tracking-wide">
                  奶龙国第一人民医院
                </div>
                <div
                  className="text-xs text-slate-500 mt-0.5"
                  style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify' }}
                >
                   {HOSPITAL_EN}
                </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>病历归档清单</div>
            <div>统计日期：{new Date().toLocaleDateString('zh-CN')}</div>
          </div>
        </div>
        <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-4" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b bg-slate-50 print:bg-white print:hidden">
            <CardTitle className="text-base">
              <Archive className="w-4 h-4 inline mr-2" />
              归档病历列表（筛选后 {filtered.length} 份，共 {totalPages} 页）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 print:bg-white border-b">
                  <tr>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-14">序号</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">住院号</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">姓名</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-14">性别</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-14">年龄</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">科室</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-28">入院日期</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-28">出院日期</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600">诊断</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">页数</th>
                    <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">状态</th>
                    <th className="py-2 px-3 w-20 print:hidden"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="py-12 text-center text-slate-400">
                        暂无归档病历数据
                      </td>
                    </tr>
                  ) : (
                    filtered.map((record, idx) => (
                      <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 text-slate-500 font-mono text-xs">{record.mrn}</td>
                        <td className="py-2 px-3 font-medium">{record.patientName}</td>
                        <td className="py-2 px-3 text-slate-500">{record.gender}</td>
                        <td className="py-2 px-3 text-slate-500">{record.age}</td>
                        <td className="py-2 px-3 text-slate-500">{record.department}</td>
                        <td className="py-2 px-3 text-slate-500 text-xs">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {record.admissionDate}
                        </td>
                        <td className="py-2 px-3 text-slate-500 text-xs">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {record.dischargeDate}
                        </td>
                        <td className="py-2 px-3 text-slate-600">{record.diagnosis}</td>
                        <td className="py-2 px-3 font-medium text-slate-700">{record.pageCount === null ? '—' : `${record.pageCount}页`}</td>
                        <td className="py-2 px-3">
                          <Badge className={statusConfig[record.status].className}>
                            {record.status}
                          </Badge>
                          {record.status === '已归档' && record.archivedBy && (
                            <div className="mt-1 text-[10px] leading-tight text-slate-400">
                              {record.archivedBy}
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-3 print:hidden">
                          {record.status === '待归档' && (
                            <Button size="sm" variant="outline" onClick={() => handleArchive(record.id)}>
                              归档
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 查看模式：全屏 A4 iframe */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm">
            <div className="text-sm text-slate-600">A4 文档预览</div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setViewMode(false)}
              aria-label="关闭查看"
            >
              <X className="w-4 h-4 mr-1" />
              关闭
            </Button>
          </div>
          <div className="flex-1 overflow-auto flex justify-center py-6">
            <div style={{ width: '794px', minHeight: '1123px' }}>
              <iframe
                title="归档质控预览"
                srcDoc={buildPrintHtml()}
                style={{
                  width: '100%',
                  height: '1123px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '4px',
                  background: '#fff',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

