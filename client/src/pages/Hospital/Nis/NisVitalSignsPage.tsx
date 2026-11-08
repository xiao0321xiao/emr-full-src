import { useState, useRef } from 'react';
import { Thermometer, Plus, Search, Download, Save, Printer, Edit, X, CheckCircle, Image as ImageIcon, Eye, FileText } from 'lucide-react';
import '@client/src/components/a4-stacking.css';
import { printFromDom, exportImageFromDom, exportPdfFromDom } from '@client/src/utils/print-pipeline';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';

interface VitalRecord {
  id: number;
  patient: string;
  bed: string;
  time: string;
  temp: number;
  pulse: number;
  breath: number;
  bp: string;
  spo2: number;
  nurse: string;
}

const INITIAL_RECORDS: VitalRecord[] = [];



export default function NisVitalSignsPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [search, setSearch] = useState('');
  const [patientFilter, setPatientFilter] = useState('all');
  const [records, setRecords] = useState<VitalRecord[]>(INITIAL_RECORDS);
  const [newRecord, setNewRecord] = useState({
    patient: '',
    bed: '',
    time: '',
    temp: '',
    pulse: '',
    breath: '',
    bp: '',
    spo2: '',
  });
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<VitalRecord | null>(null);
  const [editForm, setEditForm] = useState({
    temp: '',
    pulse: '',
    breath: '',
    bp: '',
    spo2: '',
  });
  const [viewMode, setViewMode] = useState(false);
  const printContentRef = useRef<HTMLDivElement>(null);

  const patientOptions = Array.from(new Set(records.map((r) => r.patient))).map((p) => ({
    value: p,
    label: p,
  }));

  const filtered = records.filter((r) => {
    const matchKw = r.patient.includes(search) || r.bed.includes(search);
    const matchPatient = patientFilter === 'all' || r.patient === patientFilter;
    return matchKw && matchPatient;
  });

  const getTempColor = (temp: number) => {
    if (temp >= 37.3) return 'text-red-600 font-medium';
    if (temp <= 36.0) return 'text-blue-600 font-medium';
    return 'text-slate-700';
  };

  const getSpo2Color = (spo2: number) => {
    if (spo2 < 95) return 'text-red-600 font-medium';
    if (spo2 < 97) return 'text-amber-600';
    return 'text-slate-700';
  };

  const handleSave = () => {
    if (!newRecord.patient) {
      toast.error('请选择患者');
      return;
    }
    if (!newRecord.temp || !newRecord.pulse) {
      toast.error('请填写体温和脉搏');
      return;
    }
    const record: VitalRecord = {
      id: records.length + 1,
      patient: newRecord.patient,
      bed: newRecord.bed || '—',
      time: newRecord.time || new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      temp: parseFloat(newRecord.temp) || 36.5,
      pulse: parseInt(newRecord.pulse, 10) || 75,
      breath: parseInt(newRecord.breath, 10) || 18,
      bp: newRecord.bp || '120/80',
      spo2: parseInt(newRecord.spo2, 10) || 98,
      nurse: '张护士',
    };
    setRecords((prev) => [record, ...prev]);
    toast.success(`已录入 ${record.patient} 的生命体征`);
    setNewRecord({ patient: '', bed: '', time: '', temp: '', pulse: '', breath: '', bp: '', spo2: '' });
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;

    const today = new Date().toLocaleDateString('zh-CN');

    const rowsHtml = filtered.length === 0
      ? '<tr><td colspan="9" style="text-align:center;color:#94a3b8;padding:24px;">暂无体征记录</td></tr>'
      : filtered.map((r: VitalRecord) => {
          const tempColor = r.temp >= 37.3 ? '#dc2626' : r.temp <= 36.0 ? '#2563eb' : '#1e293b';
          const spo2Color = r.spo2 < 95 ? '#dc2626' : r.spo2 < 97 ? '#d97706' : '#1e293b';
          return `
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;color:#334155;font-weight:500;">${r.patient.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${r.bed.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${r.time.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;font-weight:600;color:${tempColor};">${r.temp.toFixed(1)}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${r.pulse}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${r.breath}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#334155;">${r.bp.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;font-weight:600;color:${spo2Color};">${r.spo2}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${r.nurse.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
            </tr>
          `;
        }).join('');

    const nurseNames = Array.from(new Set(filtered.map((r) => r.nurse)));
    const firstNurse = nurseNames[0] || '';
    const nurseSig = getSignatureByName(firstNurse, 'nurse');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>体温单</title>
<style>
  @page {
    size: A4 portrait;
    margin: 0 0 15mm 0;
    @bottom-center {
      content: "第 " counter(page) " 页 / 共 " counter(pages) " 页";
      font-size: 12px;
      color: #64748b;
      font-family: "SimSun", "宋体", serif;
    }
  }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #dc2626; }
  /* ===== 统一 print-* 类体系 ===== */
  .print-label-row { display: flex; align-items: baseline; gap: 4px; flex-wrap: nowrap; }
  .print-label { white-space: nowrap; color: #1a202c; flex-shrink: 0; display: inline-flex; align-items: baseline; text-align: right; }
  .print-value { flex: 1; min-width: 0; line-height: 1.5; word-break: break-word; }
  .print-value-underline { border-bottom: 1px solid #94a3b8; padding: 0 4px 2px 4px; min-height: 1.5em; display: inline-block; width: 100%; box-sizing: border-box; }
  .print-input { border: 1px solid #1a202c; background: transparent; padding: 6px 8px; font-size: 10.5pt; line-height: 1.5; border-radius: 0; box-sizing: border-box; width: 100%; vertical-align: middle; color: #1a202c; outline: none; }
  .print-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10.5pt; line-height: 1.5; color: #1a202c; }
  .print-table th, .print-table td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: middle; text-align: left; word-break: break-word; box-sizing: border-box; }
  .print-table th { font-weight: normal; background: transparent; text-align: right; white-space: nowrap; padding-right: 8px; }
  .print-table th.label-cell { width: 80px; text-align: right; }
  /* 列表型数据表格：表头居中加粗 */
  .print-table.data-table thead th { text-align: center; font-weight: 600; background: #f1f5f9; }
  .print-table.data-table td { text-align: center; }
  /* 签名区：打印体在左 + 签名图在右 */
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-line { width: 120px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { max-height: 28px; max-width: 140px; width: auto; height: auto; object-fit: contain; background: transparent; display: inline-block; }
  .print-sign-name-row { display: flex; align-items: center; justify-content: space-between; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; width: 160px; padding: 0 4px; }
  .print-sign-name { font-size: 14px; color: #1a202c; font-family: "SimSun", "宋体", serif; }
  .print-stats { display: flex; gap: 24px; margin-bottom: 16px; font-size: 13px; color: #475569; }
  .print-stats .num { font-size: 18px; font-weight: bold; color: #1e293b; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${buildPrintHeaderHtml({
    emblemUrl,
    hospitalName: hName,
    hospitalEn: hEn,
    title: '体温单',
    showDivider: true,
    dividerWidth: '2px',
    rightContentHtml: `
      <div>记录日期：${today}</div>
      <div>监测患者：${patientCount} 人</div>
    `,
  })}
  <div class="print-body">
    <div class="print-stats">
      <div>总记录数：<span class="num">${records.length}</span></div>
      <div>监测患者：<span class="num">${patientCount}</span></div>
      <div>异常体征：<span class="num" style="color:#dc2626;">${abnormalCount}</span></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">生命体征记录</div>
      <table class="print-table data-table">
        <thead>
          <tr>
            <th>患者</th>
            <th>床号</th>
            <th>测量时间</th>
            <th>体温(℃)</th>
            <th>脉搏(次/分)</th>
            <th>呼吸(次/分)</th>
            <th>血压(mmHg)</th>
            <th>SpO₂(%)</th>
            <th>护士</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>测量护士</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${firstNurse || '—'}</span>
          ${nurseSig ? `<img src="${nurseSig}" alt="签名" class="print-sign-img" />` : ''}
        </div>
      </div>
      <div class="print-sign-item">
        <div>日　　期：</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${today}</div>
      </div>
      <div class="print-sign-item">
        <div>录入及时率</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${timeliness}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!printContentRef.current) {
      toast.error('预览内容未就绪，请稍后重试');
      return;
    }
    printFromDom(printContentRef.current, '体温单');
  };

  const handleExportImage = () => {
    if (!printContentRef.current) {
      toast.error('预览内容未就绪，请稍后重试');
      return;
    }
    exportImageFromDom(printContentRef.current, '体温单').catch(() => {
      // toast already shown
    });
  };

  const handleExportPdf = () => {
    if (!printContentRef.current) {
      toast.error('预览内容未就绪，请稍后重试');
      return;
    }
    exportPdfFromDom(printContentRef.current, '体温单').catch(() => {
      // toast already shown
    });
  };

  const handleExport = () => {
    const headers = ['患者', '床号', '测量时间', '体温(℃)', '脉搏(次/分)', '呼吸(次/分)', '血压(mmHg)', '血氧饱和度 SpO₂(%)', '护士'];
    const rows = filtered.map((r) => [
      r.patient,
      r.bed,
      r.time,
      r.temp.toFixed(1),
      String(r.pulse),
      String(r.breath),
      r.bp,
      String(r.spo2),
      r.nurse,
    ]);
    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `生命体征_${new Date().toLocaleDateString('zh-CN')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('生命体征数据已导出');
  };

  const handleEdit = (r: VitalRecord) => {
    setEditingRecord(r);
    setEditForm({
      temp: r.temp.toString(),
      pulse: r.pulse.toString(),
      breath: r.breath.toString(),
      bp: r.bp,
      spo2: r.spo2.toString(),
    });
    setEditDialogOpen(true);
  };

  const confirmEdit = () => {
    if (!editingRecord) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === editingRecord.id
          ? {
              ...r,
              temp: parseFloat(editForm.temp) || r.temp,
              pulse: parseInt(editForm.pulse, 10) || r.pulse,
              breath: parseInt(editForm.breath, 10) || r.breath,
              bp: editForm.bp || r.bp,
              spo2: parseInt(editForm.spo2, 10) || r.spo2,
            }
          : r
      )
    );
    toast.success('体征记录已更新');
    setEditDialogOpen(false);
    setEditingRecord(null);
  };

  const abnormalCount = records.filter((r) => r.temp >= 37.3 || r.spo2 < 95).length;
  const patientCount = new Set(records.map((r) => r.patient)).size;
  const timeliness = records.length > 0 ? '98%' : '0%';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center">
            <Thermometer className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">生命体征录入</h1>
            <p className="text-sm text-slate-500">体温单 · 生命体征监测记录</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" /> 打印体温单
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPdf}>
            <FileText className="w-4 h-4 mr-1" /> 导出PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-1" /> 查看
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-slate-800">{records.length}</div>
            <div className="text-xs text-slate-500 mt-1">今日录入条数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{abnormalCount}</div>
            <div className="text-xs text-slate-500 mt-1">异常体征</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{patientCount}</div>
            <div className="text-xs text-slate-500 mt-1">监测患者数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-emerald-600">{timeliness}</div>
            <div className="text-xs text-slate-500 mt-1">录入及时率</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" /> 快速录入
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-8 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">患者</label>
              <PatientSelect
                value={newRecord.patient}
                onChange={(p) => setNewRecord((prev) => ({ ...prev, patient: p.name }))}
                placeholder="请选择患者"
                width="100%"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">时间</label>
              <Input type="time" className="h-9 text-sm" value={newRecord.time} onChange={(e) => setNewRecord((p) => ({ ...p, time: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">体温(℃)</label>
              <Input className="h-9 text-sm" placeholder="36.5" value={newRecord.temp} onChange={(e) => setNewRecord((p) => ({ ...p, temp: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">脉搏(次/分)</label>
              <Input className="h-9 text-sm" placeholder="78" value={newRecord.pulse} onChange={(e) => setNewRecord((p) => ({ ...p, pulse: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">呼吸(次/分)</label>
              <Input className="h-9 text-sm" placeholder="18" value={newRecord.breath} onChange={(e) => setNewRecord((p) => ({ ...p, breath: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">血压(mmHg)</label>
              <Input className="h-9 text-sm" placeholder="120/80" value={newRecord.bp} onChange={(e) => setNewRecord((p) => ({ ...p, bp: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">血氧饱和度 SpO₂(%)</label>
              <Input className="h-9 text-sm" placeholder="98" value={newRecord.spo2} onChange={(e) => setNewRecord((p) => ({ ...p, spo2: e.target.value }))} />
            </div>
            <div className="flex items-end">
              <Button className="w-full h-9" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" /> 保存
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            体征记录
            <Badge variant="secondary" className="text-xs ml-1">共 {filtered.length} 条</Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative w-48">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者/床号"
                className="pl-8 text-sm h-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>患者</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>测量时间</TableHead>
                <TableHead className="min-w-[72px] whitespace-nowrap">体温(℃)</TableHead>
                <TableHead className="min-w-[88px] whitespace-nowrap">脉搏(次/分)</TableHead>
                <TableHead className="min-w-[88px] whitespace-nowrap">呼吸(次/分)</TableHead>
                <TableHead className="min-w-[96px] whitespace-nowrap">血压(mmHg)</TableHead>
                <TableHead className="min-w-[130px] whitespace-nowrap">血氧饱和度 SpO₂(%)</TableHead>
                <TableHead className="min-w-[64px] whitespace-nowrap">护士</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-slate-400 text-sm">
                    <Thermometer className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    暂无体征记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.bed}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.time}</TableCell>
                    <TableCell className={`text-sm ${getTempColor(r.temp)}`}>{r.temp.toFixed(1)}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.pulse}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.breath}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.bp}</TableCell>
                    <TableCell className={`text-sm ${getSpo2Color(r.spo2)}`}>{r.spo2}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.nurse}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-blue-600 hover:text-blue-700"
                        onClick={() => handleEdit(r)}
                      >
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        编辑
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 编辑弹窗 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>编辑体征记录</DialogTitle>
          </DialogHeader>
          {editingRecord && (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                <div className="font-medium text-slate-800">{editingRecord.patient} · {editingRecord.bed}</div>
                <div className="text-xs text-slate-500">测量时间：{editingRecord.time}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-slate-400">体温(℃)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.temp} onChange={(e) => setEditForm((p) => ({ ...p, temp: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-xs text-slate-400">脉搏(次/分)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.pulse} onChange={(e) => setEditForm((p) => ({ ...p, pulse: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-xs text-slate-400">呼吸(次/分)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.breath} onChange={(e) => setEditForm((p) => ({ ...p, breath: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-xs text-slate-400">血压(mmHg)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.bp} onChange={(e) => setEditForm((p) => ({ ...p, bp: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-400">血氧饱和度 SpO₂(%)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.spo2} onChange={(e) => setEditForm((p) => ({ ...p, spo2: e.target.value }))} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button onClick={confirmEdit}>
              <CheckCircle className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* 离屏 A4 纸张：打印/导出的统一 DOM 来源，始终挂载保证 ref 可用 */}
      <div
        style={{
          position: 'fixed',
          left: '-9999px',
          top: '0',
          zIndex: -1,
          pointerEvents: 'none',
        }}
      >
        <div
          ref={printContentRef}
          className="a4-paper a4-landscape"
          data-print-content
          dangerouslySetInnerHTML={{ __html: buildPrintHtml() }}
        />
      </div>

      {/* 查看模式全屏覆盖 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-[1200px] h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览 · 体温单（横版）</span>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-1" /> 打印
                </Button>
                <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={handleExportImage}>
                  <ImageIcon className="w-4 h-4 mr-1" /> 图片
                </Button>
                <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={handleExportPdf}>
                  <FileText className="w-4 h-4 mr-1" /> PDF
                </Button>
                <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={() => setViewMode(false)}>
                  <X className="w-4 h-4 mr-1" /> 关闭
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden rounded-lg shadow-2xl">
              <div className="a4-canvas" style={{ height: '100%' }}>
                <div
                  className="a4-paper a4-landscape"
                  data-print-content
                  dangerouslySetInnerHTML={{ __html: buildPrintHtml() }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
