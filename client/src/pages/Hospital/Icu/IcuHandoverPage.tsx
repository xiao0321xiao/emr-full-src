import { useState } from 'react';
import {
  ClipboardList,
  Save,
  Image as ImageIcon,
  Printer,
  Plus,
  Calendar,
  User,
  FileText,
  Clock,
  CheckCircle,
  Trash2,
  Eye,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { NurseSelect } from '@client/src/components/selectors';
import type { NurseItem } from '@client/src/components/selectors';
import { useIcuStorage } from './hooks/useIcuStorage';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface HandoverRecord {
  id: string;
  date: string;
  shift: string;
  handoverNurse: string;
  handoverNurseId: string;
  takeoverNurse: string;
  takeoverNurseId: string;
  content: string;
  patientSummary: string;
  equipmentStatus: string;
  medicationNotes: string;
  status: 'draft' | 'confirmed';
}

const SEED_HANDOVERS: HandoverRecord[] = [];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function IcuHandoverPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useIcuStorage<HandoverRecord[]>(
    'icu_handovers',
    SEED_HANDOVERS
  );
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    shift: '白班 → 夜班',
    handoverNurse: '',
    handoverNurseId: '',
    takeoverNurse: '',
    takeoverNurseId: '',
    content: '',
    patientSummary: '',
    equipmentStatus: '',
    medicationNotes: '',
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRecords = records.filter((r) => r.date === todayStr);
  const [viewMode, setViewMode] = useState(false);
  const [viewRecord, setViewRecord] = useState<HandoverRecord | null>(null);

  const handleHandoverNurseChange = (nurse: NurseItem) => {
    setForm((f) => ({ ...f, handoverNurse: nurse.name, handoverNurseId: nurse.id }));
  };

  const handleTakeoverNurseChange = (nurse: NurseItem) => {
    setForm((f) => ({ ...f, takeoverNurse: nurse.name, takeoverNurseId: nurse.id }));
  };

  const handleSave = () => {
    if (!form.handoverNurse || !form.takeoverNurse) {
      toast.error('请选择交班护士和接班护士');
      return;
    }
    if (!form.content.trim()) {
      toast.error('请填写交班内容');
      return;
    }
    const newRecord: HandoverRecord = {
      id: `HB${Date.now().toString().slice(-10)}`,
      date: todayStr,
      shift: form.shift,
      handoverNurse: form.handoverNurse,
      handoverNurseId: form.handoverNurseId,
      takeoverNurse: form.takeoverNurse,
      takeoverNurseId: form.takeoverNurseId,
      content: form.content,
      patientSummary: form.patientSummary,
      equipmentStatus: form.equipmentStatus,
      medicationNotes: form.medicationNotes,
      status: 'confirmed',
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowForm(false);
    setForm({
      shift: '白班 → 夜班',
      handoverNurse: '',
      handoverNurseId: '',
      takeoverNurse: '',
      takeoverNurseId: '',
      content: '',
      patientSummary: '',
      equipmentStatus: '',
      medicationNotes: '',
    });
    toast.success('交接班记录已保存');
  };

  const buildPrintHtml = (record: HandoverRecord): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const handoverSig = getSignatureByName(record.handoverNurse, 'nurse');
    const takeoverSig = getSignatureByName(record.takeoverNurse, 'nurse');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>ICU 交班记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #6366f1; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; min-height: 60px; }
  .print-pre.summary { background: #eef2ff; border-color: #c7d2fe; color: #3730a3; }
  .print-pre.equipment { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
  .print-pre.medication { background: #fffbeb; border-color: #fde68a; color: #78350f; }
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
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
    <div class="print-patient-info">
      <div>ICU 交班记录</div>
      <div>记录号：${record.id}</div>
    </div>
  </div>
  <h1 class="print-title">ICU 交班记录</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">交班信息</div>
      <div class="print-info-grid">
        <div><span class="label">交班日期：</span>${record.date}</div>
        <div><span class="label">班次：</span>${record.shift.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
        <div><span class="label">状态：</span>${record.status === 'confirmed' ? '已确认' : '草稿'}</div>
        <div><span class="label">交班护士：</span>${record.handoverNurse || '—'}</div>
        <div><span class="label">接班护士：</span>${record.takeoverNurse || '—'}</div>
        <div><span class="label">记录号：</span>${record.id}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">交班内容（患者病情汇总）</div>
      <div class="print-pre summary">${(record.content || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">重点患者交接</div>
      <div class="print-pre">${(record.patientSummary || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">设备状态</div>
      <div class="print-pre equipment">${(record.equipmentStatus || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">用药注意事项</div>
      <div class="print-pre medication">${(record.medicationNotes || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>交班护士</div>
        <img src="${handoverSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${record.handoverNurse || '—'}</div>
      </div>
      <div style="text-align:center;font-size:16px;color:#94a3b8;align-self:flex-end;padding-bottom:8px;">→</div>
      <div class="print-sign-item">
        <div>接班护士</div>
        <img src="${takeoverSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${record.takeoverNurse || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>交班日期</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${record.date}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = (record: HandoverRecord) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml(record));
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = (record: HandoverRecord) => {
    const html = buildPrintHtml(record);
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
          return exportA4PagedImages(body, { fileName: 'ICU交班记录' });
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

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    toast.success('交班记录已删除');
  };

  const stats = {
    total: records.length,
    today: todayRecords.length,
    confirmed: records.filter((r) => r.status === 'confirmed').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 交班记录</h1>
            <p className="text-sm text-slate-500">护理交接班管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success('交班模板已加载')}>
            <FileText className="w-4 h-4 mr-1" /> 使用模板
          </Button>
          <Button size="sm" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新建交班
          </Button>
        </div>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">累计交班</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">今日交班</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.today}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">已确认</div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{stats.confirmed}</div>
          </CardContent>
        </Card>
      </div>

      {/* 交班表单 */}
      {showForm && (
        <Card className="overflow-hidden border-2 border-indigo-200">
          <CardHeader className="pb-3 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              新建交班记录
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">
                  <Calendar className="w-3 h-3 inline mr-1" />
                  交班日期
                </Label>
                <Input value={todayStr} readOnly className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">班次</Label>
                <select
                  className="w-full h-9 px-3 rounded-md border border-slate-300 text-sm bg-white"
                  value={form.shift}
                  onChange={(e) => setForm((f) => ({ ...f, shift: e.target.value }))}
                >
                  <option>白班 → 夜班</option>
                  <option>夜班 → 白班</option>
                  <option>白班 → 中班</option>
                  <option>中班 → 夜班</option>
                </select>
              </div>
              <div className="space-y-1.5" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">
                  <User className="w-3 h-3 inline mr-1" />
                  交班护士
                </Label>
                <NurseSelect
                  value={form.handoverNurseId}
                  onChange={handleHandoverNurseChange}
                  placeholder="请选择交班护士"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">
                  <User className="w-3 h-3 inline mr-1" />
                  接班护士
                </Label>
                <NurseSelect
                  value={form.takeoverNurseId}
                  onChange={handleTakeoverNurseChange}
                  placeholder="请选择接班护士"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">交班内容（患者病情汇总）</Label>
              <Textarea
                rows={4}
                placeholder="请输入本班患者总体情况、新入/转出/病情变化等..."
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">重点患者交接</Label>
              <Textarea
                rows={6}
                placeholder="请逐床说明重点患者的病情、治疗、护理要点..."
                value={form.patientSummary}
                onChange={(e) => setForm((f) => ({ ...f, patientSummary: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">设备状态</Label>
                <Textarea
                  rows={3}
                  placeholder="呼吸机、监护仪、CRRT机等设备运行情况..."
                  value={form.equipmentStatus}
                  onChange={(e) => setForm((f) => ({ ...f, equipmentStatus: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">用药注意事项</Label>
                <Textarea
                  rows={3}
                  placeholder="特殊药物、滴速、监测要求..."
                  value={form.medicationNotes}
                  onChange={(e) => setForm((f) => ({ ...f, medicationNotes: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>
                取消
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" /> 保存交班记录
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 交班记录列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            交班记录历史
            <Badge variant="secondary" className="ml-2 text-xs">共 {records.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录号</TableHead>
                <TableHead>日期</TableHead>
                <TableHead>班次</TableHead>
                <TableHead>交班护士</TableHead>
                <TableHead>接班护士</TableHead>
                <TableHead>内容摘要</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.shift}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.handoverNurse}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.takeoverNurse}</TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[300px]">
                    <div className="truncate">{r.content}</div>
                  </TableCell>
                  <TableCell>
                    {r.status === 'confirmed' ? (
                      <Badge className="text-xs bg-emerald-100 text-emerald-700">
                        <CheckCircle className="w-3 h-3 mr-0.5" />
                        已确认
                      </Badge>
                    ) : (
                      <Badge className="text-xs bg-amber-100 text-amber-700">
                        <Clock className="w-3 h-3 mr-0.5" />
                        草稿
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => { setViewRecord(r); setViewMode(true); }}
                      >
                        <Eye className="w-3 h-3 mr-0.5" /> 查看
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handleExportImage(r)}
                      >
                        <ImageIcon className="w-3 h-3 mr-0.5" /> 导出图片
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handlePrint(r)}
                      >
                        <Printer className="w-3 h-3 mr-0.5" /> 打印
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(r.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
      {/* 查看模式全屏覆盖 */}
      {viewMode && viewRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览</span>
              <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={() => { setViewMode(false); setViewRecord(null); }}>
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden shadow-2xl">
              <iframe
                title="A4 预览"
                srcDoc={buildPrintHtml(viewRecord)}
                className="w-full h-full border-0"
                style={{ minHeight: '70vh' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
