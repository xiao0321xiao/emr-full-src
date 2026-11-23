import { useState, useEffect } from 'react';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { toast } from 'sonner';
import {
  Award,
  Search,
  Filter,
  Star,
  Printer,
  Eye,
  Image as ImageIcon,
  X,
  Edit3,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface FinalQualityRecord {
  id: string;
  patientName: string;
  mrn: string;
  department: string;
  doctor: string;
  dischargeDate: string;
  score: number;
  grade: '甲级' | '乙级' | '丙级';
  defects: number;
  reviewer: string;
  status: '已评' | '待评';
}

const QC_STORAGE_KEY = 'emr_quality_records';
const FINAL_STORAGE_KEY = 'emr_final_quality_records';

interface QualityRecordLike {
  id: string;
  recordNo?: string;
  patientName?: string;
  department?: string;
  doctor?: string;
  time?: string;
  score?: number;
  issues?: string;
  suggestions?: string;
  qcLevel?: string;
  qcDoctor?: string;
  qcTime?: string;
  status?: string;
}

function gradeFrom(score: number, qcLevel?: string): FinalQualityRecord['grade'] {
  if (qcLevel === '甲级' || qcLevel === '乙级' || qcLevel === '丙级') return qcLevel;
  if (score >= 90) return '甲级';
  if (score >= 80) return '乙级';
  return '丙级';
}

function readJsonArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function loadFinalRecords(): FinalQualityRecord[] {
  const saved = readJsonArray<FinalQualityRecord>(FINAL_STORAGE_KEY);
  const savedMap = new Map(saved.map((r) => [r.id, r]));
  const qcRecords = readJsonArray<QualityRecordLike>(QC_STORAGE_KEY);
  const merged = new Map<string, FinalQualityRecord>();
  for (const q of qcRecords) {
    const score = Number(q.score) || 0;
    const hasResult = Boolean(q.qcLevel) || score > 0;
    if (!hasResult && q.status !== '已完成') continue;
    merged.set(q.id, {
      id: q.id,
      patientName: q.patientName || '未知患者',
      mrn: q.recordNo || q.id,
      department: q.department || '电子病历',
      doctor: q.doctor || '',
      dischargeDate: q.qcTime || q.time || '',
      score,
      grade: gradeFrom(score, q.qcLevel),
      defects: (q.issues || '').split(/[；;、\n]/).filter((s) => s.trim()).length,
      reviewer: q.qcDoctor || '',
      status: hasResult ? '已评' : '待评',
    });
  }
  for (const [id, rec] of savedMap) merged.set(id, rec);
  return Array.from(merged.values()).sort((a, b) => (b.dischargeDate || '').localeCompare(a.dischargeDate || ''));
}

function saveFinalRecords(records: FinalQualityRecord[]): void {
  try {
    localStorage.setItem(FINAL_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // 本地存储容量不足时保留页面内存态
  }
}

function syncMainQualityRecord(id: string, score: number, grade: string, reviewer: string): void {
  try {
    const qcRecords = readJsonArray<QualityRecordLike>(QC_STORAGE_KEY);
    const next = qcRecords.map((q) =>
      q.id === id
        ? {
            ...q,
            score,
            qcLevel: grade,
            status: '已完成',
            qcDoctor: reviewer,
            qcTime: new Date().toISOString().split('T')[0],
          }
        : q
    );
    localStorage.setItem(QC_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 主质控表不可写时不影响终末评分保存
  }
}

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function QualityFinalPage() {
  const { currentUser } = useHisAuth();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<FinalQualityRecord[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '已评' | '待评'>('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [showScore, setShowScore] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<FinalQualityRecord | null>(null);
  const [score, setScore] = useState('');
  const [comment, setComment] = useState('');
  const [viewMode, setViewMode] = useState(false);

  useEffect(() => {
    setRecords(loadFinalRecords());
  }, []);

  const filtered = records.filter((r) => {
    if (search && !r.patientName.includes(search) && !r.mrn.includes(search)) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (deptFilter !== 'all' && r.department !== deptFilter) return false;
    return true;
  });

  const avgScore = records.filter((r) => r.status === '已评').length > 0
    ? (records.filter((r) => r.status === '已评').reduce((s, r) => s + r.score, 0) / records.filter((r) => r.status === '已评').length).toFixed(1)
    : '0';

  const gradeColor = {
    '甲级': 'bg-emerald-100 text-emerald-700 border-0',
    '乙级': 'bg-amber-100 text-amber-700 border-0',
    '丙级': 'bg-red-100 text-red-700 border-0',
  };

  const handleReview = (record: FinalQualityRecord) => {
    setCurrentRecord(record);
    setScore('');
    setComment('');
    setShowScore(true);
  };

  const submitScore = () => {
    if (!score || isNaN(Number(score))) {
      toast.error('请输入评分');
      return;
    }
    const numScore = Number(score);
    let grade: FinalQualityRecord['grade'] = '甲级';
    if (numScore < 80) grade = '丙级';
    else if (numScore < 90) grade = '乙级';
    const reviewer = String(currentUser?.realName || currentUser?.username || '').trim() || '当前用户';

    setRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === currentRecord?.id
          ? { ...r, score: numScore, grade, defects: Math.max(0, Math.floor((100 - numScore) / 3)), reviewer, status: '已评' as const }
          : r
      );
      saveFinalRecords(updated);
      return updated;
    });
    if (currentRecord?.id) syncMainQualityRecord(currentRecord.id, numScore, grade, reviewer);
    setShowScore(false);
    toast.success(`评分完成：${numScore}分 · ${grade}病历`);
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
    const reviewedCount = records.filter((r) => r.status === '已评').length;
    const gradeACount = records.filter((r) => r.grade === '甲级' && r.status === '已评').length;
    const gradeBCount = records.filter((r) => r.grade === '乙级' && r.status === '已评').length;
    const gradeCCount = records.filter((r) => r.grade === '丙级' && r.status === '已评').length;

    const rowsHtml = filtered.length === 0
      ? '<tr><td colspan="9" class="print-empty-cell">暂无终末质控数据</td></tr>'
      : filtered.map((record) => {
          const scoreColor = record.score >= 90 ? '#059669' : record.score >= 80 ? '#d97706' : '#dc2626';
          const gradeBg = record.grade === '甲级' ? '#d1fae5' : record.grade === '乙级' ? '#fef3c7' : '#fecaca';
          const gradeColor = record.grade === '甲级' ? '#065f46' : record.grade === '乙级' ? '#92400e' : '#991b1b';
          return `
        <tr>
          <td>${esc(record.patientName)}</td>
          <td>${esc(record.mrn)}</td>
          <td>${esc(record.department)}</td>
          <td>${esc(record.doctor)}</td>
          <td>${esc(record.dischargeDate)}</td>
          <td style="text-align:center;font-weight:bold;${record.status === '已评' ? `color:${scoreColor};` : 'color:#cbd5e1;'}">
            ${record.status === '已评' ? record.score : '-'}
          </td>
          <td style="text-align:center;">
            ${record.status === '已评'
              ? `<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:${gradeBg};color:${gradeColor};font-size:12px;">${record.grade}</span>`
              : '<span style="color:#cbd5e1;">待评</span>'}
          </td>
          <td style="text-align:center;">
            ${record.status === '已评' ? `${record.defects} 项` : '-'}
          </td>
          <td>${esc(record.reviewer || '-')}</td>
        </tr>
      `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>终末质控检查</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.18em; margin-top: 2px; font-family: Georgia, serif; }
  .print-right-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 16px 0; letter-spacing: 0.15em; }
  .print-stats { display: flex; gap: 16px; justify-content: center; margin-bottom: 16px; flex-wrap: wrap; }
  .print-stat-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; padding: 8px 16px; text-align: center; min-width: 90px; }
  .print-stat-label { font-size: 12px; color: #64748b; margin-bottom: 2px; }
  .print-stat-value { font-size: 20px; font-weight: bold; color: #1e293b; }
  .print-stat-a .print-stat-value { color: #059669; }
  .print-stat-b .print-stat-value { color: #d97706; }
  .print-stat-c .print-stat-value { color: #dc2626; }
  .print-stat-avg .print-stat-value { color: #7c3aed; }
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
      <div>终末质控报告</div>
      <div>统计日期：${today}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">终末质控检查</h1>
  <div class="print-stats">
    <div class="print-stat-item print-stat-a">
      <div class="print-stat-label">甲级病历</div>
      <div class="print-stat-value">${gradeACount}</div>
    </div>
    <div class="print-stat-item print-stat-b">
      <div class="print-stat-label">乙级病历</div>
      <div class="print-stat-value">${gradeBCount}</div>
    </div>
    <div class="print-stat-item print-stat-c">
      <div class="print-stat-label">丙级病历</div>
      <div class="print-stat-value">${gradeCCount}</div>
    </div>
    <div class="print-stat-item print-stat-avg">
      <div class="print-stat-label">平均分</div>
      <div class="print-stat-value">${avgScore}</div>
    </div>
    <div class="print-stat-item">
      <div class="print-stat-label">已评/总数</div>
      <div class="print-stat-value">${reviewedCount}/${records.length}</div>
    </div>
  </div>
  <table class="print-table">
    <thead>
      <tr>
        <th>患者</th>
        <th>住院号</th>
        <th>科室</th>
        <th>主治医师</th>
        <th>出院日期</th>
        <th style="width:60px;">评分</th>
        <th style="width:50px;">等级</th>
        <th style="width:60px;">缺陷数</th>
        <th>质控员</th>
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
    printDocument(buildPrintHtml(), '终末病历质控');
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
            fileName: '终末质控',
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">终末质控</h2>
            <p className="text-sm text-slate-500">
              共 {records.length} 份 · 已评 {records.filter(r => r.status === '已评').length} 份 · 平均分 {avgScore}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印质控报告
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

      {/* 统计 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['甲级', '乙级', '丙级'].map((g) => {
          const count = records.filter((r) => r.grade === g && r.status === '已评').length;
          return (
            <Card key={g} className={g === '甲级' ? 'bg-gradient-to-br from-emerald-50 to-white' : g === '乙级' ? 'bg-gradient-to-br from-amber-50 to-white' : 'bg-gradient-to-br from-red-50 to-white'}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-slate-500">{g}病历</div>
                    <div className="text-2xl font-bold text-slate-800">{count}</div>
                  </div>
                  <Star className={`w-8 h-8 ${g === '甲级' ? 'text-emerald-400' : g === '乙级' ? 'text-amber-400' : 'text-red-400'}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
        <Card className="bg-gradient-to-br from-purple-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">平均分</div>
                <div className="text-2xl font-bold text-purple-600">{avgScore}</div>
              </div>
              <Award className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              placeholder="搜索患者姓名/住院号..."
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="已评">已评</SelectItem>
                <SelectItem value="待评">待评</SelectItem>
              </SelectContent>
            </Select>
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部科室</SelectItem>
                <SelectItem value="心内科">心内科</SelectItem>
                <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                <SelectItem value="神经内科">神经内科</SelectItem>
                <SelectItem value="消化内科">消化内科</SelectItem>
                <SelectItem value="普外科">普外科</SelectItem>
                <SelectItem value="妇产科">妇产科</SelectItem>
                <SelectItem value="ICU">重症医学科 ICU</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="text-left py-2.5 px-4 font-medium">患者</th>
                <th className="text-left py-2.5 px-4 font-medium">住院号</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">科室</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">主治医师</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">出院日期</th>
                <th className="text-center py-2.5 px-4 font-medium w-20">评分</th>
                <th className="text-left py-2.5 px-4 font-medium w-16">等级</th>
                <th className="text-center py-2.5 px-4 font-medium w-20">缺陷数</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">质控员</th>
                <th className="text-center py-2.5 px-4 font-medium w-32">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => (
                <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-medium text-slate-800">{record.patientName}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.mrn}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.department}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.doctor}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.dischargeDate}</td>
                  <td className="py-2.5 px-4 text-center">
                    {record.status === '已评' ? (
                      <span className={`font-bold text-lg ${
                        record.score >= 90 ? 'text-emerald-600' :
                        record.score >= 80 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {record.score}
                      </span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    {record.status === '已评' ? (
                      <Badge variant="outline" className={gradeColor[record.grade]}>
                        {record.grade}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">待评</Badge>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {record.status === '已评' ? (
                      <span className={record.defects > 5 ? 'text-red-600 font-medium' : 'text-slate-600'}>
                        {record.defects} 项
                      </span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{record.reviewer || '-'}</td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center justify-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600">
                        <Eye className="w-3.5 h-3.5 mr-0.5" />查看
                      </Button>
                      {record.status === '待评' && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleReview(record)}
                          className="h-7 px-2 text-xs"
                        >
                          <Star className="w-3.5 h-3.5 mr-0.5" />评分
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">暂无符合条件的记录</div>
          )}
        </CardContent>
      </Card>

      {/* 评分 Dialog */}
      <Dialog open={showScore} onOpenChange={setShowScore}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-500" />
              终末质控评分
            </DialogTitle>
          </DialogHeader>
          {currentRecord && (
            <div className="py-3 space-y-3">
              <div className="bg-slate-50 rounded-lg p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">患者</span>
                  <span className="font-medium">{currentRecord.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">科室</span>
                  <span className="font-medium">{currentRecord.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">主治医师</span>
                  <span className="font-medium">{currentRecord.doctor}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">评分（满分100分）</label>
                <Input
                  type="number"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  placeholder="请输入评分"
                  className="text-lg font-bold text-center"
                />
                <p className="text-xs text-slate-400 mt-1">
                  ≥90分=甲级 · 80-89分=乙级 · ＜80分=丙级
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">质控意见</label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="min-h-[80px] text-sm"
                  placeholder="请输入质控意见..."
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScore(false)}>取消</Button>
            <Button variant="default" onClick={submitScore}>
              提交评分
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看模式：全屏 A4 iframe */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shadow-sm">
            <div className="text-sm text-slate-600">A4 文档预览</div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="default"
                onClick={() => setViewMode(false)}
                style={{ backgroundColor: '#2b6cb0' }}
              >
                <Edit3 className="w-4 h-4 mr-1" />
                重新编辑
              </Button>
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
          </div>
          <div className="flex-1 overflow-auto flex justify-center py-6">
            <div style={{ width: '794px', minHeight: '1123px', border: '1px solid #2563eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', borderRadius: '2px', background: '#fff' }}>
              <iframe
                title="终末质控预览"
                srcDoc={buildPrintHtml()}
                style={{
                  width: '100%',
                  height: '1123px',
                  border: 'none',
                  background: '#fff',
                  display: 'block',
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
