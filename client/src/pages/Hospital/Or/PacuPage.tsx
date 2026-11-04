import { useState, useEffect, useRef } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import { HeartPulse, Search, Eye, Edit, Download, Activity, Clock, AlertTriangle, CheckCircle, Printer, Image, X } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { formatPatientLine } from '@client/src/utils/patient-info';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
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
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { exportToCsv } from '@client/src/utils/csv-export';

interface PacuRecord {
  id: string;
  patient: string;
  gender: string;
  age: number;
  surgery: string;
  room: string;
  inTime: string;
  outTime: string;
  stay: string;
  score: number;
  anesthetist: string;
  status: string;
  note: string;
}

interface SurgeryRequestSource {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  level: string;
  diagnosis: { key: string; name: string; code?: string }[];
  anesthesiaType: string;
  doctor: string;
  status: string;
}

const MOCK_RECORDS: PacuRecord[] = [];

interface FormData {
  patient: string;
  gender: string;
  age: string;
  surgery: string;
  room: string;
  inTime: string;
  outTime: string;
  stay: string;
  score: string;
  anesthetist: string;
  status: string;
  note: string;
}

const emptyForm: FormData = {
  patient: '',
  gender: '男',
  age: '',
  surgery: '',
  room: 'PACU-01',
  inTime: '',
  outTime: '',
  stay: '',
  score: '9',
  anesthetist: '',
  status: 'observing',
  note: '',
};

const PACU_ROOMS = ['PACU-01', 'PACU-02', 'PACU-03', 'PACU-04', 'PACU-05', 'PACU-06'];

export default function PacuPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [records, setRecords] = useLocalStorage<PacuRecord[]>('or_pacu_records', MOCK_RECORDS);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [stamped, setStamped] = useState(false);
  const viewIframeRef = useRef<HTMLIFrameElement>(null);
  const [viewItem, setViewItem] = useState<PacuRecord | null>(null);
  const [editItem, setEditItem] = useState<PacuRecord | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [approvedRequests, setApprovedRequests] = useState<SurgeryRequestSource[]>([]);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);

  useEffect(() => {
    if (!showEditDialog) return;
    try {
      const raw = window.localStorage.getItem('or_surgery_requests');
      if (raw) {
        const all = JSON.parse(raw) as (SurgeryRequestSource & { surgery?: string; patientName?: string })[];
        const migrated: SurgeryRequestSource[] = all.map((r) => ({
          ...r,
          patient: r.patient || r.patientName || '',
          surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
        }));
        setApprovedRequests(migrated);
      } else {
        setApprovedRequests([]);
      }
    } catch {
      setApprovedRequests([]);
    }
  }, [showEditDialog]);

  const filtered = records.filter((r: PacuRecord) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      observing: { label: '观察中', className: 'bg-blue-100 text-blue-700' },
      critical: { label: '危重', className: 'bg-red-100 text-red-700' },
      discharged: { label: '已转出', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.observing;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-emerald-600 font-medium';
    if (score >= 7) return 'text-amber-600 font-medium';
    return 'text-red-600 font-medium';
  };

  const resetForm = () => setFormData(emptyForm);

  const handleView = (r: PacuRecord) => { setViewItem(r); setViewMode(true); };
  const handleEdit = (r: PacuRecord) => {
    setEditItem(r);
    setFormData({
      patient: r.patient,
      gender: r.gender,
      age: String(r.age),
      surgery: r.surgery,
      room: r.room,
      inTime: r.inTime,
      outTime: r.outTime,
      stay: r.stay,
      score: String(r.score),
      anesthetist: r.anesthetist,
      status: r.status,
      note: r.note,
    });
    setShowEditDialog(true);
  };

  const handleDischarge = (r: PacuRecord) => {
    setRecords((prev) => prev.map((item) =>
      item.id === r.id
        ? { ...item, status: 'discharged', outTime: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) }
        : item,
    ));
    toast.success(`${r.patient} 已从PACU转出`);
  };

  const validateForm = (): boolean => {
    if (!formData.patient.trim()) { toast.error('请输入患者姓名'); return false; }
    return true;
  };

  const handleSubmitEdit = () => {
    if (!validateForm() || !editItem) return;
    setRecords((prev) => prev.map((item) =>
      item.id === editItem.id
        ? {
            ...item,
            patient: formData.patient,
            gender: formData.gender,
            age: Number(formData.age) || 0,
            surgery: formData.surgery,
            room: formData.room,
            inTime: formData.inTime,
            outTime: formData.outTime,
            stay: formData.stay,
            score: Number(formData.score) || 0,
            anesthetist: formData.anesthetist,
            status: formData.status,
            note: formData.note,
          }
        : item,
    ));
    setShowEditDialog(false);
    setEditItem(null);
    resetForm();
    toast.success('PACU记录已更新');
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'id', label: '记录号' },
        { key: 'patient', label: '患者' },
        { key: 'gender', label: '性别' },
        { key: 'age', label: '年龄' },
        { key: 'surgery', label: '手术名称' },
        { key: 'room', label: '复苏床位' },
        { key: 'inTime', label: '入室时间' },
        { key: 'outTime', label: '出室时间' },
        { key: 'stay', label: '停留时间' },
        { key: 'score', label: 'Aldrete评分' },
        { key: 'anesthetist', label: '麻醉医师' },
        { key: 'status', label: '状态' },
      ],
      `PACU复苏记录_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条PACU记录`);
  };

  const { hospitalName, hospitalEnName } = useHospitalName();
  const HOSPITAL_NAME = '奶龙国第一人民医院';
  const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

  const escapeHtml = (str: string): string => {
    return str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const buildPrintHtml = (r: PacuRecord): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const stampUrl = typeof window !== 'undefined'
      ? new URL(hospitalStampImg, window.location.href).href
      : hospitalStampImg;
    const statusText = r.status === 'discharged' ? '已转出'
      : r.status === 'critical' ? '危重'
      : '观察中';
    const sigUrl = r.anesthetist
      ? getSignatureByName(r.anesthetist, 'doctor')
      : '';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>术后复苏记录单 - ${escapeHtml(r.patient)}</title>
<style>
  @page { size: A4 portrait; margin: 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 24px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.12em; margin-top: 2px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; text-align: justify; text-align-last: justify; width: 100%; display: block; padding-left: 2px; }
  .print-patient-info { text-align: right; font-size: 12px; color: #334155; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 8px 0 20px 0; letter-spacing: 0.3em; }
  .info-table { width: 100%; border-collapse: collapse; margin: 10px 0; }
  .info-table td { border: 1px solid #000; padding: 6px 10px; font-size: 13px; }
  .info-table .label-col { background: #e2e8f0; font-weight: bold; width: 18%; text-align: center; }
  .section-title { font-weight: bold; font-size: 15px; margin: 14px 0 6px; border-bottom: 1px solid #999; padding-bottom: 4px; }
  .content-box { border: 1px solid #ddd; padding: 10px 12px; min-height: 60px; white-space: pre-wrap; background: #fafafa; line-height: 1.8; font-size: 13px; }
  .signature-block { margin-top: 32px; display: flex; justify-content: flex-end; align-items: flex-end; page-break-inside: avoid; break-inside: avoid; }
  .signature-col { min-width: 220px; }
  .signature-line-wrap { display: flex; align-items: baseline; gap: 10px; }
  .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
  .signature-line { flex: 1; display: inline-block; min-height: 38px; position: relative; overflow: visible; }
  .signature-img { display: inline-block; max-width: 180px; max-height: 36px; width: auto; height: auto; object-fit: contain; opacity: 0.85; vertical-align: middle; margin-right: 6px; background: transparent; }
  .signature-name { display: inline-block; font-family: "KaiTi", "楷体", serif; font-size: 18px; color: #000; vertical-align: middle; }
  .signature-line-inner { position: absolute; bottom: 2px; left: 0; white-space: nowrap; }
  .print-page-wrap { position: relative; width: 100%; min-height: 100%; }
</style></head><body>
  <div class="print-page-wrap">
  ${stamped ? `<img src="${stampUrl}" alt="医院公章" style="position:absolute;right:40px;top:40px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />` : ''}
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapeHtml(r.patient)} &nbsp; 性别：${escapeHtml(r.gender)} &nbsp; 年龄：${r.age || ''}岁</div>
      <div>${formatPatientLine({ department: '', bedNo: '', patientNo: '' })}</div>
    </div>
  </div>
  <h1 class="print-title">术 后 复 苏 记 录 单</h1>
  <div style="text-align:right;font-size:12px;color:#64748b;margin-top:-14px;margin-bottom:10px;">状态：${statusText}</div>

  <table class="info-table">
    <tbody>
      <tr>
        <td class="label-col">记录编号</td>
        <td>${escapeHtml(r.id)}</td>
        <td class="label-col">复苏床位</td>
        <td>${escapeHtml(r.room)}</td>
      </tr>
      <tr>
        <td class="label-col">手术名称</td>
        <td colspan="3">${escapeHtml(r.surgery || '—')}</td>
      </tr>
      <tr>
        <td class="label-col">入室时间</td>
        <td>${escapeHtml(r.inTime || '—')}</td>
        <td class="label-col">出室时间</td>
        <td>${escapeHtml(r.outTime || '—')}</td>
      </tr>
      <tr>
        <td class="label-col">停留时间</td>
        <td>${escapeHtml(r.stay || '—')}</td>
        <td class="label-col">Aldrete评分</td>
        <td>${r.score || 0} 分</td>
      </tr>
      <tr>
        <td class="label-col">麻醉医师</td>
        <td colspan="3">${escapeHtml(r.anesthetist || '—')}</td>
      </tr>
    </tbody>
  </table>

  <div class="section-title">观察记录</div>
  <div class="content-box">${r.note ? escapeHtml(r.note) : '—'}</div>

  <div class="section-title">出室评估</div>
  <div style="font-size:13px;line-height:2;">
    &nbsp;&nbsp;患者术后在 PACU 观察期间生命体征${r.score >= 9 ? '平稳' : '基本平稳'}，Aldrete 评分 ${r.score || 0} 分，${r.score >= 9 ? '达到出室标准，准予转出 PACU。' : '继续观察。'}
  </div>

  <div class="signature-block">
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">麻醉医师签名：</span>
        <span class="signature-line">
          <span class="signature-line-inner">
            ${sigUrl ? `<img src="${sigUrl}" class="signature-img" alt="麻醉医师签名" />` : ''}
            ${r.anesthetist ? `<span class="signature-name">${r.anesthetist}</span>` : ''}
          </span>
        </span>
      </div>
      <div style="font-size:12px;color:#64748b;text-align:right;margin-top:4px;">
        日期：${new Date().toLocaleDateString('zh-CN')}
      </div>
    </div>
  </div>
</body></html>
`;
  };

  // A4打印
  const handlePrint = (): void => {
    if (!viewItem) return;
    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWin.document.write(buildPrintHtml(viewItem));
    printWin.document.close();
    printWin.onload = () => {
      setTimeout(() => {
        try {
          printWin.focus();
          printWin.print();
        } catch (e) {
          logger.warn('PACU记录打印失败', e);
        }
      }, 200);
    };
  };

  const handleExportImage = () => {
    if (!viewItem) {
      toast.warning('没有可导出的PACU记录');
      return;
    }
    toast.info('正在生成图片...');
    const html = buildPrintHtml(viewItem);
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      toast.error('导出图片失败');
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) {
        document.body.removeChild(iframe);
        return;
      }
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: `术后复苏记录_${viewItem?.patient || ''}`,
          });
        })
        .then(() => { document.body.removeChild(iframe); toast.success('导出图片成功'); })
        .catch((e) => {
          document.body.removeChild(iframe);
          logger.error('PACU记录导出图片失败', e);
          toast.error('导出图片失败');
        });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  useEffect(() => {
    if (!viewMode) return;
    const iframe = viewIframeRef.current;
    if (!iframe || !viewItem) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildPrintHtml(viewItem));
    doc.close();
  }, [viewMode, viewItem]);

  const stats = {
    total: records.length,
    observing: records.filter((r) => r.status === 'observing').length,
    critical: records.filter((r) => r.status === 'critical').length,
    discharged: records.filter((r) => r.status === 'discharged').length,
  };

  const handleSelectPatient = (p: { name: string; gender?: string; age?: string | number; department?: string }) => {
    const matching = approvedRequests
      .filter((r) => r.patient === p.name)
      .sort((a, b) => (b.id > a.id ? 1 : -1));
    const latest = matching[0];
    setFormData({
      ...formData,
      patient: p.name,
      gender: p.gender || formData.gender,
      age: p.age ? String(p.age) : formData.age,
      surgery: latest?.surgeries && latest.surgeries.length > 0 ? latest.surgeries[0] : formData.surgery,
      anesthetist: formData.anesthetist,
    });
    if (latest) {
      toast.success('已自动带入该患者的手术申请信息');
    }
  };

  const renderForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">患者姓名</Label>
          <PatientSelect
            value={formData.patient}
            onChange={(p) => handleSelectPatient({ name: p.name, gender: p.gender, age: p.age, department: p.department })}
            placeholder="搜索或输入患者姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">性别</Label>
          <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男</SelectItem>
              <SelectItem value="女">女</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">年龄</Label>
          <Input
            className="h-9 text-sm"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            placeholder="请输入年龄"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">手术名称</Label>
          <button
            type="button"
            onClick={() => setSurgeryPickerOpen(true)}
            className="w-full h-9 px-3 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span className={formData.surgery ? 'text-slate-800 truncate' : 'text-slate-400 truncate'}>
              {formData.surgery || '点击选择手术名称'}
            </span>
          </button>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">复苏床位</Label>
          <Select value={formData.room} onValueChange={(v) => setFormData({ ...formData, room: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PACU_ROOMS.map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">麻醉医师</Label>
          <DoctorSelect
            value={formData.anesthetist}
            onChange={(d) => setFormData({ ...formData, anesthetist: d.name })}
            placeholder="搜索或输入麻醉医师姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">入室时间</Label>
          <Input
            type="time"
            className="h-9 text-sm"
            value={formData.inTime}
            onChange={(e) => setFormData({ ...formData, inTime: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">出室时间</Label>
          <Input
            type="time"
            className="h-9 text-sm"
            value={formData.outTime}
            onChange={(e) => setFormData({ ...formData, outTime: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">停留时间</Label>
          <Input
            className="h-9 text-sm"
            value={formData.stay}
            onChange={(e) => setFormData({ ...formData, stay: e.target.value })}
            placeholder="如：45min"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Aldrete评分</Label>
          <Input
            className="h-9 text-sm"
            value={formData.score}
            onChange={(e) => setFormData({ ...formData, score: e.target.value })}
            placeholder="0-10"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">状态</Label>
          <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="observing">观察中</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="discharged">已转出</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">观察记录</Label>
        <Textarea
          className="min-h-[80px] text-sm"
          value={formData.note}
          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          placeholder="请输入观察记录..."
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <HeartPulse className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">术后复苏（PACU）</h1>
            <p className="text-sm text-slate-500">麻醉恢复室 · 术后复苏监护</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Activity className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">今日PACU</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Clock className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.observing}</div><div className="text-xs text-slate-500">观察中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{stats.critical}</div><div className="text-xs text-slate-500">危重</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.discharged}</div><div className="text-xs text-slate-500">已转出</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/记录号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="observing">观察中</SelectItem>
              <SelectItem value="critical">危重</SelectItem>
              <SelectItem value="discharged">已转出</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            PACU 复苏记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>复苏床位</TableHead>
                <TableHead>入室时间</TableHead>
                <TableHead>出室时间</TableHead>
                <TableHead>停留时间</TableHead>
                <TableHead>Aldrete评分</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} className="py-8 text-center text-slate-400">
                    暂无PACU复苏记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r: PacuRecord) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.gender} / {r.age}岁</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.surgery}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.room}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.inTime}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.outTime || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.stay || '-'}</TableCell>
                    <TableCell className={getScoreColor(r.score)}>{r.score}分</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.anesthetist || '-'}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                          <Edit size={14} className="text-amber-600" />
                        </Button>
                        {r.status !== 'discharged' && (
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600" onClick={() => handleDischarge(r)}>
                            转出
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 查看模式 - 全屏 A4 文档 */}
      {viewMode && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 flex flex-col items-center p-6"
          onClick={() => setViewMode(false)}
        >
            <div className="w-full max-w-4xl flex justify-between items-center mb-3 text-white">
            <div className="text-base font-medium">PACU 复苏记录 - {viewItem?.patient || ''}</div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => { e.stopPropagation(); setStamped((prev) => !prev); }}
              >
                {stamped ? '取消盖章' : '盖章'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleExportImage(); }}
              >
                <Image className="w-4 h-4 mr-1" /> 导出图片
              </Button>
              <Button
                size="sm"
                onClick={(e) => { e.stopPropagation(); handlePrint(); }}
              >
                <Printer className="w-4 h-4 mr-1" /> 打印
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="w-9 h-9 rounded-full bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={(e) => { e.stopPropagation(); setViewMode(false); }}
                aria-label="关闭查看"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div
            className="flex-1 w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              ref={viewIframeRef}
              title="PACU复苏记录查看"
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                borderRadius: '8px',
                background: '#fff',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              }}
            />
          </div>
        </div>
      )}

      {/* 编辑 */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { setShowEditDialog(o); if (!o) setEditItem(null); }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>编辑PACU记录</DialogTitle></DialogHeader>
          {renderForm()}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEditDialog(false); setEditItem(null); }}>取消</Button>
            <Button onClick={handleSubmitEdit}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={(items: SurgeryEntry[]) => {
          const item = items[0];
          if (item) {
            setFormData({ ...formData, surgery: item.name });
          }
        }}
        title="选择手术"
        mode="single"
        defaultSystem="icd9cm3"
      />
    </div>
  );
}
