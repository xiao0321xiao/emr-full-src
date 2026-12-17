import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
import React from 'react';
import {
  FileText,
  Search,
  User,
  CheckCircle,
  Clock,
  Edit,
  Download,
  Image as ImageIcon,
  Printer,
  ThumbsUp,
  XCircle,
  Filter,
  Save,
  X,
  AlertCircle,
  Plus,
  Trash2,
  Send,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import type { Patient } from '@client/src/data/patients';
import type { HisDepartment } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';

interface BodyPartItem {
  id: string;
  name: string;
}

const BODY_PARTS: BodyPartItem[] = [
  { id: 'bp-chest', name: '胸部' },
  { id: 'bp-head', name: '头颅' },
  { id: 'bp-abdomen', name: '腹部' },
  { id: 'bp-pelvis', name: '盆腔' },
  { id: 'bp-spine', name: '脊柱' },
  { id: 'bp-neck', name: '颈部' },
  { id: 'bp-shoulder', name: '肩关节' },
  { id: 'bp-elbow', name: '肘关节' },
  { id: 'bp-wrist', name: '腕关节' },
  { id: 'bp-hand', name: '手部' },
  { id: 'bp-hip', name: '髋关节' },
  { id: 'bp-knee', name: '膝关节' },
  { id: 'bp-ankle', name: '踝关节' },
  { id: 'bp-foot', name: '足部' },
  { id: 'bp-chest-abdomen', name: '胸腹部' },
  { id: 'bp-whole-body', name: '全身' },
];

type ReportStatus = 'draft' | 'pending' | 'approved' | 'rejected';

interface Report {
  id: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  dept: string;
  modality: string;
  bodyPart: string;
  studyType: string;
  accessionNo: string;
  equipment: string;
  studyDate: string;
  reportDate: string;
  status: ReportStatus;
  reporter: string;
  reviewer: string;
  finding: string;
  impression: string;
  urgent?: boolean;
  rejectReason?: string;
}

const INITIAL_REPORTS: Report[] = [];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

interface BodyPartSelectProps {
  value: string;
  onChange: (item: BodyPartItem) => void;
  customItems?: BodyPartItem[];
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  placeholder?: string;
}

function BodyPartSelect({
  value,
  onChange,
  customItems = [],
  allowCreate = false,
  onCreate,
  placeholder = '请选择检查部位',
}: BodyPartSelectProps) {
  const allItems: BodyPartItem[] = [...BODY_PARTS, ...customItems];
  const SelectComp = SearchableSelect as unknown as React.FC<{
    items: BodyPartItem[];
    value: string;
    onChange: (v: BodyPartItem | BodyPartItem[]) => void;
    searchKeys: (keyof BodyPartItem)[];
    labelKey: keyof BodyPartItem;
    valueKey: keyof BodyPartItem;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
    createText?: (kw: string) => string;
    emptyText?: string;
  }>;

  const handleChange = (v: BodyPartItem | BodyPartItem[]) => {
    onChange(v as BodyPartItem);
  };

  return (
    <SelectComp
      items={allItems}
      value={value}
      onChange={handleChange}
      searchKeys={['name']}
      labelKey="name"
      valueKey="id"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={onCreate}
      createText={(kw) => `添加自定义部位：${kw}`}
      emptyText="无匹配部位"
    />
  );
}

export default function ReportPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalityFilter, setModalityFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [editFinding, setEditFinding] = useState('');
  const [editImpression, setEditImpression] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newPatient, setNewPatient] = useState<Patient | null>(null);
  const [newDept, setNewDept] = useState<HisDepartment | null>(null);
  const [newModality, setNewModality] = useState('CT');
  const [newBodyPartId, setNewBodyPartId] = useState('');
  const [customBodyParts, setCustomBodyParts] = useState<BodyPartItem[]>([]);
  const [newDoctor, setNewDoctor] = useState<Doctor | null>(null);

  const handleCreateBodyPart = (keyword: string) => {
    const name = keyword.trim();
    if (!name) return;
    const newPart: BodyPartItem = { id: `custom-bp-${Date.now()}`, name };
    setCustomBodyParts((prev) => [...prev, newPart]);
    setNewBodyPartId(newPart.id);
    toast.success(`已添加自定义部位：${name}`);
  };

  const filtered = reports.filter((r) => {
    const matchKw = r.patientName.includes(searchKeyword) || r.id.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchModality = modalityFilter === 'all' || r.modality === modalityFilter;
    return matchKw && matchStatus && matchModality;
  });

  const selectedReport = reports.find((r) => r.id === selectedReportId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">待审核</Badge>;
      case 'approved':
        return <Badge variant="default" className="text-xs bg-emerald-500">已审核</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="text-xs">已退回</Badge>;
      default:
        return null;
    }
  };

  const getModalityBadge = (modality: string) => {
    const colors: Record<string, string> = {
      CT: 'bg-blue-100 text-blue-700',
      MRI: 'bg-purple-100 text-purple-700',
      DR: 'bg-emerald-100 text-emerald-700',
      US: 'bg-amber-100 text-amber-700',
    };
    return (
      <Badge variant="outline" className={`text-xs border-0 ${colors[modality] || 'bg-slate-100 text-slate-700'}`}>
        {modality}
      </Badge>
    );
  };

  const openDetail = (report: Report) => {
    setSelectedReportId(report.id);
    setIsEditing(false);
    setShowDetail(true);
  };

  const handleSubmitReview = (id: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'pending' as ReportStatus, rejectReason: undefined } : r
      )
    );
    toast.success('已提交审核');
  };

  const openDeleteDialog = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteDialog(true);
  };

  const handleDelete = () => {
    if (!deleteTargetId) return;
    setReports((prev) => prev.filter((r) => r.id !== deleteTargetId));
    if (selectedReportId === deleteTargetId) {
      setShowDetail(false);
    }
    setShowDeleteDialog(false);
    setDeleteTargetId(null);
    toast.success('报告已删除');
  };

  const handleConfirmApprove = () => {
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id
          ? { ...r, status: 'approved' as ReportStatus, reviewer: '乐辉' }
          : r
      )
    );
    setShowApproveDialog(false);
    toast.success('审核通过');
  };

  const handleReporterSelect = (person: { id: string; name: string; title: string; department: string }) => {
    if (!selectedReportId) return;
    setReports((prev) =>
      prev.map((r) => (r.id === selectedReportId ? { ...r, reporter: person.name } : r))
    );
  };

  const handleReporterRevoke = () => {
    if (!selectedReportId) return;
    setReports((prev) =>
      prev.map((r) => (r.id === selectedReportId ? { ...r, reporter: '' } : r))
    );
  };

  const handleReviewerSelect = (person: { id: string; name: string; title: string; department: string }) => {
    if (!selectedReportId) return;
    setReports((prev) =>
      prev.map((r) => (r.id === selectedReportId ? { ...r, reviewer: person.name } : r))
    );
  };

  const handleReviewerRevoke = () => {
    if (!selectedReportId) return;
    setReports((prev) =>
      prev.map((r) => (r.id === selectedReportId ? { ...r, reviewer: '' } : r))
    );
  };

  const handleApprove = () => {
    if (!selectedReport) return;
    setShowApproveDialog(true);
  };

  const handleCreateReport = () => {
    if (!newPatient || !newPatient.name.trim()) {
      toast.error('请选择患者');
      return;
    }
    const newId = `RPT${Date.now().toString().slice(-7)}`;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newReport: Report = {
      id: newId,
      patientName: newPatient.name,
      patientId: newPatient.patientNo || newPatient.id,
      gender: newPatient.gender || '男',
      age: Number(newPatient.age) || 35,
      dept: newDept?.name || '未填写',
      modality: newModality,
      bodyPart: [...BODY_PARTS, ...customBodyParts].find((bp) => bp.id === newBodyPartId)?.name || '胸部',
      studyType: `${[...BODY_PARTS, ...customBodyParts].find((bp) => bp.id === newBodyPartId)?.name || '胸部'}${newModality}平扫`,
      accessionNo: `ACC${Date.now().toString().slice(-10)}`,
      equipment: newModality === 'CT' ? 'GE 64排CT' : newModality === 'MRI' ? '西门子3.0T MRI' : 'DR 1号机',
      studyDate: now,
      reportDate: now,
      status: 'draft',
      reporter: newDoctor?.name || '王影像',
      reviewer: '',
      finding: '',
      impression: '',
    };
    setReports((prev) => [newReport, ...prev]);
    setShowNewDialog(false);
    setNewPatient(null);
    setNewDept(null);
    setNewBodyPartId('');
    setNewDoctor(null);
    toast.success('报告已创建');
  };

  const handleEdit = () => {
    if (!selectedReport) return;
    setEditFinding(selectedReport.finding);
    setEditImpression(selectedReport.impression);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id
          ? { ...r, finding: editFinding, impression: editImpression }
          : r
      )
    );
    setIsEditing(false);
    toast.success('报告已保存');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    toast.info('已取消编辑');
  };



  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请输入退回原因');
      return;
    }
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id
          ? { ...r, status: 'rejected' as ReportStatus, rejectReason: rejectReason }
          : r
      )
    );
    setShowRejectDialog(false);
    setRejectReason('');
    toast.success('报告已退回');
  };

  const handlePrint = () => {
    if (!selectedReport) {
      toast.error('请先选择报告');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const buildPrintHtml = (): string => {
    if (!selectedReport) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const reporterSig = getSignatureByName(selectedReport.reporter, 'technician');
    const reviewerSig = getSignatureByName(selectedReport.reviewer, 'doctor');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>影像检查报告单</title>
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
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #2b6cb0; }
  .print-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }
  .print-pre.impression { background: #fffbeb; border-color: #fde68a; color: #78350f; }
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
      <div>姓名：${selectedReport.patientName} &nbsp; 性别：${selectedReport.gender} &nbsp; 年龄：${formatAge(selectedReport.age)}</div>
      <div>科室：${selectedReport.dept} &nbsp; 检查号：${selectedReport.accessionNo}</div>
    </div>
  </div>
  <h1 class="print-title">影像检查报告单</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">检查信息</div>
      <div class="print-info-grid">
        <div><span class="label">检查类型：</span>${selectedReport.modality}</div>
        <div><span class="label">检查部位：</span>${selectedReport.bodyPart}</div>
        <div><span class="label">检查项目：</span>${selectedReport.studyType}</div>
        <div><span class="label">检查设备：</span>${selectedReport.equipment}</div>
        <div><span class="label">检查时间：</span>${selectedReport.studyDate}</div>
        <div><span class="label">报告时间：</span>${selectedReport.reportDate}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">影像所见</div>
      <div class="print-pre">${(selectedReport.finding || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">影像诊断</div>
      <div class="print-pre impression">${(selectedReport.impression || '（未填写）').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>报告医师</div>
        <img src="${reporterSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${selectedReport.reporter || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>审核医师</div>
        <img src="${reviewerSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${selectedReport.reviewer || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>报告状态</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${selectedReport.status === 'approved' ? '已审核' : selectedReport.status === 'pending' ? '待审核' : selectedReport.status === 'rejected' ? '已退回' : '草稿'}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  };

  const handleExportImage = () => {
    if (!selectedReport) {
      toast.error('请先选择报告');
      return;
    }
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
          return exportA4PagedImages(body, { fileName: '影像报告' });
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

  const handleBatchExport = () => {
    const targets = selectedIds.length > 0
      ? reports.filter((r) => selectedIds.includes(r.id))
      : filtered;
    if (targets.length === 0) {
      toast.info('暂无数据可导出');
      return;
    }
    const headers = ['报告编号', '患者姓名', '患者ID', '性别', '年龄', '科室', '检查类型', '检查部位', '检查项目', '检查设备', '检查时间', '报告时间', '报告医师', '审核医师', '状态', '影像所见', '影像诊断'];
    const statusMap: Record<string, string> = { draft: '草稿', pending: '待审核', approved: '已审核', rejected: '已退回' };
    const rows = targets.map((r) => [
      r.id, r.patientName, r.patientId, r.gender, String(r.age), r.dept,
      r.modality, r.bodyPart, r.studyType, r.equipment, r.studyDate,
      r.reportDate, r.reporter, r.reviewer, statusMap[r.status] || r.status,
      r.finding, r.impression
    ]);
    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell.replace(/"/g, '""').replace(/\n/g, ' ')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `影像报告批量导出_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${targets.length} 份报告${selectedIds.length > 0 ? '（已选）' : '（全部）'}`);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((r) => r.id));
    }
  };

  const handleDownload = () => {
    if (!selectedReport) return;
    const lines: string[] = [];
    lines.push('影像检查报告');
    lines.push('='.repeat(50));
    lines.push('');
    lines.push('【患者信息】');
    lines.push(`姓名：${selectedReport.patientName}`);
    lines.push(`性别：${selectedReport.gender}`);
    lines.push(`年龄：${formatAge(selectedReport.age)}`);
    lines.push(`科室：${selectedReport.dept}`);
    lines.push(`检查号：${selectedReport.accessionNo}`);
    lines.push('');
    lines.push('【检查信息】');
    lines.push(`检查类型：${selectedReport.modality}`);
    lines.push(`检查部位：${selectedReport.bodyPart}`);
    lines.push(`检查项目：${selectedReport.studyType}`);
    lines.push(`检查设备：${selectedReport.equipment}`);
    lines.push(`检查时间：${selectedReport.studyDate}`);
    lines.push(`报告时间：${selectedReport.reportDate}`);
    lines.push('');
    lines.push('【影像所见】');
    lines.push(selectedReport.finding || '（未填写）');
    lines.push('');
    lines.push('【影像诊断】');
    lines.push(selectedReport.impression || '（未填写）');
    lines.push('');
    lines.push('【签名】');
    lines.push(`报告医师：${selectedReport.reporter}`);
    lines.push(`审核医师：${selectedReport.status === 'approved' ? selectedReport.reviewer : '待审核'}`);
    lines.push(`报告状态：${selectedReport.status === 'approved' ? '已审核' : selectedReport.status === 'pending' ? '待审核' : selectedReport.status === 'rejected' ? '已退回' : '草稿'}`);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `影像报告_${selectedReport.patientName}_${selectedReport.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('报告已下载');
  };

  return (
    <div className="space-y-4 print:space-y-2 print:p-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">报告管理</h1>
            <p className="text-sm text-slate-500">影像报告列表 · 报告编辑与审核</p>
          </div>
        </div>
         <div className="flex items-center gap-2 print:hidden">
           <Button variant="default" size="sm" onClick={() => setShowNewDialog(true)}>
             <Plus className="w-4 h-4 mr-1" />
             新增报告
           </Button>
           <Button variant="outline" size="sm" onClick={handleBatchExport}>
             <Download className="w-4 h-4 mr-1" />
             批量导出
             {selectedIds.length > 0 && (
               <Badge variant="default" className="ml-1 h-5 text-xs px-1">{selectedIds.length}</Badge>
             )}
           </Button>
         </div>
      </div>

       {/* 状态统计 */}
       <div className="print:hidden">
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: '全部报告', count: reports.length, color: 'bg-blue-100 text-blue-600' },
          { label: '待审核', count: reports.filter((r) => r.status === 'pending').length, color: 'bg-amber-100 text-amber-600' },
          { label: '已审核', count: reports.filter((r) => r.status === 'approved').length, color: 'bg-emerald-100 text-emerald-600' },
          { label: '草稿', count: reports.filter((r) => r.status === 'draft').length, color: 'bg-slate-100 text-slate-600' },
        ].map((item) => (
          <Card key={item.label} className="overflow-hidden">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{item.count}</div>
                <div className="text-sm text-slate-500">{item.label}</div>
              </div>
              <div className={`w-10 h-10 rounded-lg ${item.color} flex items-center justify-center`}>
                <FileText className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

       </div>

       {/* 筛选栏 */}
       <Card className="overflow-hidden print:hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-md min-w-[200px]">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索报告/患者姓名"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={modalityFilter} onValueChange={setModalityFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="CT">CT</SelectItem>
              <SelectItem value="MRI">MRI</SelectItem>
              <SelectItem value="DR">DR/X光</SelectItem>
              <SelectItem value="US">超声</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="approved">已审核</SelectItem>
              <SelectItem value="rejected">已退回</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9 ml-auto">
            <Filter className="w-4 h-4 mr-1" />
            高级筛选
          </Button>
        </CardContent>
      </Card>

      {/* 报告列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            报告列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
               <TableRow className="bg-slate-50">
                 <TableHead className="w-10">
                   <Checkbox
                     checked={filtered.length > 0 && selectedIds.length === filtered.length}
                     onCheckedChange={toggleSelectAll}
                     aria-label="全选"
                   />
                 </TableHead>
                 <TableHead>报告编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>检查类型</TableHead>
                <TableHead>检查部位</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>报告时间</TableHead>
                <TableHead>报告医师</TableHead>
                <TableHead>审核医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
               {filtered.length === 0 ? (
                 <TableRow>
                   <TableCell colSpan={11} className="py-16 text-center text-slate-400 text-sm">
                     暂无报告记录
                   </TableCell>
                 </TableRow>
               ) : (
                 filtered.map((report) => (
                   <TableRow key={report.id} className="hover:bg-slate-50 bg-white">
                     <TableCell>
                       <Checkbox
                         checked={selectedIds.includes(report.id)}
                         onCheckedChange={() => toggleSelect(report.id)}
                         aria-label={`选择报告 ${report.id}`}
                       />
                     </TableCell>
                      <TableCell className="font-mono text-sm text-slate-600">{report.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-slate-800 text-sm">{report.patientName}</span>
                          {report.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>{getModalityBadge(report.modality)}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.bodyPart}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.studyType}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.reportDate}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.reporter}</TableCell>
                      <TableCell className="text-sm text-slate-600">{report.reviewer || '-'}</TableCell>
                      <TableCell>{getStatusBadge(report.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 flex-wrap">
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => openDetail(report)}>
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          查看
                        </Button>
                        {(report.status === 'draft' || report.status === 'rejected') && (
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50" onClick={() => handleSubmitReview(report.id)}>
                            <Send className="w-3.5 h-3.5 mr-1" />
                            提交
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => openDeleteDialog(report.id)} aria-label="删除">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                    </TableRow>
                 ))
               )}
            </TableBody>
          </Table>
        </div>
      </Card>

       {/* 报告详情弹窗 */}
       <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto print:max-w-none print:max-h-none print:border-0 print:shadow-none">
          <DialogHeader>
            <DialogTitle>影像检查报告</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              {/* 患者信息 */}
              <div className="grid grid-cols-4 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-400">姓名：</span>
                  <span className="text-slate-800 font-medium">{selectedReport.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-400">性别/年龄：</span>
                  <span className="text-slate-800">{selectedReport.gender}，{formatAge(selectedReport.age)}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查号：</span>
                  <span className="text-slate-800 font-mono">{selectedReport.accessionNo}</span>
                </div>
                <div>
                  <span className="text-slate-400">科室：</span>
                  <span className="text-slate-800">{selectedReport.dept}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查设备：</span>
                  <span className="text-slate-800">{selectedReport.equipment}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查部位：</span>
                  <span className="text-slate-800">{selectedReport.bodyPart}</span>
                </div>
                <div>
                  <span className="text-slate-400">检查时间：</span>
                  <span className="text-slate-800">{selectedReport.studyDate}</span>
                </div>
                <div>
                  <span className="text-slate-400">报告时间：</span>
                  <span className="text-slate-800">{selectedReport.reportDate}</span>
                </div>
              </div>

              {/* 检查项目 + 状态 */}
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-slate-400">检查项目：</span>
                  <span className="text-slate-800 font-medium">{selectedReport.studyType}</span>
                </div>
                {getStatusBadge(selectedReport.status)}
              </div>

              {/* 退回原因 */}
              {selectedReport.status === 'rejected' && selectedReport.rejectReason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-sm font-medium text-red-700 flex items-center gap-1 mb-1">
                    <AlertCircle className="w-4 h-4" />
                    退回原因
                  </div>
                  <p className="text-sm text-red-600">{selectedReport.rejectReason}</p>
                </div>
              )}

              {/* 影像所见 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-blue-500 pl-2">
                  影像所见
                </h4>
                {isEditing ? (
                  <Textarea
                    value={editFinding}
                    onChange={(e) => setEditFinding(e.target.value)}
                    className="min-h-[160px] text-sm leading-relaxed resize-y"
                  />
                ) : (
                  <div className="p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {selectedReport.finding}
                  </div>
                )}
              </div>

              {/* 诊断印象 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-red-500 pl-2">
                  影像诊断
                </h4>
                {isEditing ? (
                  <Textarea
                    value={editImpression}
                    onChange={(e) => setEditImpression(e.target.value)}
                    className="min-h-[120px] text-sm leading-relaxed resize-y bg-amber-50/50 border-amber-200"
                  />
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedReport.impression}
                  </div>
                )}
              </div>

              {/* 签名 */}
              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-200 text-sm items-end">
                <div>
                  <SignatureSelect
                    role="technician"
                    label="报告技师"
                    value={selectedReport.reporter}
                    editable
                    variant="text"
                    onSelect={handleReporterSelect}
                    onRevoke={handleReporterRevoke}
                    width={120}
                  />
                </div>
                <div>
                  <SignatureSelect
                    role="doctor"
                    label="审核医师"
                    value={selectedReport.reviewer}
                    editable
                    variant="text"
                    onSelect={handleReviewerSelect}
                    onRevoke={handleReviewerRevoke}
                    width={120}
                  />
                </div>
                <div className="text-right">{getStatusBadge(selectedReport.status)}</div>
              </div>
            </div>
          )}
           <DialogFooter>
             <div className="mr-auto flex gap-2">
               <Button variant="outline" onClick={handlePrint}>
                 <Printer className="w-4 h-4 mr-1" />
                 打印
               </Button>
               <Button variant="outline" onClick={handleExportImage}>
                 <ImageIcon className="w-4 h-4 mr-1" />
                 导出图片
               </Button>
               <Button variant="outline" onClick={() => setViewMode(true)}>
                 <Eye className="w-4 h-4 mr-1" />
                 查看
               </Button>
               <Button variant="outline" onClick={handleDownload}>
                 <Download className="w-4 h-4 mr-1" />
                 下载
               </Button>
             </div>
             {!isEditing && selectedReport?.status === 'rejected' && (
               <Button variant="default" onClick={() => { handleSubmitReview(selectedReport.id); }}>
                 <Send className="w-4 h-4 mr-1" />
                 提交审核
               </Button>
             )}
             {isEditing ? (
              <>
                <Button variant="outline" onClick={handleCancelEdit}>
                  <X className="w-4 h-4 mr-1" />
                  取消
                </Button>
                <Button variant="default" onClick={handleSaveEdit}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
                </Button>
              </>
            ) : (
              <>
                {selectedReport && (selectedReport.status === 'pending' || selectedReport.status === 'draft' || selectedReport.status === 'rejected') && (
                  <Button variant="outline" onClick={handleEdit}>
                    <Edit className="w-4 h-4 mr-1" />
                    编辑报告
                  </Button>
                )}
                {selectedReport?.status === 'pending' && (
                  <>
                    <Button variant="destructive" onClick={() => setShowRejectDialog(true)}>
                      <XCircle className="w-4 h-4 mr-1" />
                      退回修改
                    </Button>
                    <Button variant="default" onClick={handleApprove}>
                      <ThumbsUp className="w-4 h-4 mr-1" />
                      审核通过
                    </Button>
                  </>
                )}
                {selectedReport?.status !== 'pending' && selectedReport?.status !== 'draft' && selectedReport?.status !== 'rejected' && (
                  <Button variant="default" onClick={() => setShowDetail(false)}>关闭</Button>
                )}
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

       {/* 审核确认 Dialog */}
       <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>确认审核通过</DialogTitle>
             <DialogDescription>审核通过后报告将正式签发，确认继续？</DialogDescription>
           </DialogHeader>
           <DialogFooter>
             <Button variant="outline" onClick={() => setShowApproveDialog(false)}>取消</Button>
             <Button variant="default" onClick={handleConfirmApprove}>
               <ThumbsUp className="w-4 h-4 mr-1" />
               确认通过
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 删除确认 Dialog */}
       <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>确认删除</DialogTitle>
             <DialogDescription>此操作不可撤销，确定要删除这份报告吗？</DialogDescription>
           </DialogHeader>
           <DialogFooter>
             <Button variant="outline" onClick={() => { setShowDeleteDialog(false); setDeleteTargetId(null); }}>取消</Button>
             <Button variant="destructive" onClick={handleDelete}>
               <Trash2 className="w-4 h-4 mr-1" />
               确认删除
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 新增报告 Dialog */}
       <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>新增影像报告</DialogTitle>
             <DialogDescription>请填写患者基本信息</DialogDescription>
           </DialogHeader>
            <div className="space-y-3 py-2">
              <div className="space-y-1.5">
                <Label>患者姓名 <span className="text-red-500">*</span></Label>
                <PatientSelect
                  value={newPatient?.id || ''}
                  onChange={(p) => setNewPatient(p)}
                  allowCreate
                  placeholder="搜索或输入患者姓名"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>申请科室</Label>
                  <DepartmentSelect
                    value={newDept?.id || ''}
                    onChange={(d) => setNewDept(d)}
                    allowCreate
                    placeholder="搜索或选择科室"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>检查类型</Label>
                  <Select value={newModality} onValueChange={setNewModality}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CT">CT</SelectItem>
                      <SelectItem value="MRI">MRI</SelectItem>
                      <SelectItem value="DR">DR/X光</SelectItem>
                      <SelectItem value="US">超声</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>检查部位</Label>
                <BodyPartSelect
                  value={newBodyPartId}
                  onChange={(item) => setNewBodyPartId(item.id)}
                  customItems={customBodyParts}
                  allowCreate
                  onCreate={handleCreateBodyPart}
                  placeholder="搜索或选择检查部位"
                />
              </div>
              <div className="space-y-1.5">
                <Label>申请医生</Label>
                <DoctorSelect
                  value={newDoctor?.id || ''}
                  onChange={(d) => setNewDoctor(d)}
                  allowCreate
                  placeholder="搜索或选择申请医生"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setShowNewDialog(false); setNewPatient(null); setNewDept(null); setNewBodyPartId(''); setNewDoctor(null); }}>取消</Button>
             <Button variant="default" onClick={handleCreateReport}>
               <Plus className="w-4 h-4 mr-1" />
               创建报告
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* 退回 Dialog */}
       <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>退回报告</DialogTitle>
            <DialogDescription>请填写退回原因，报告将返回给书写医生修改。</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="pacs-reject-reason">退回原因 <span className="text-red-500">*</span></Label>
            <Textarea
              id="pacs-reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入退回原因，例如：描述不完整、诊断意见需复核等"
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowRejectDialog(false); setRejectReason(''); }}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              <XCircle className="w-4 h-4 mr-1" />
              确认退回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* 查看模式全屏覆盖 */}
      {viewMode && selectedReport && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览</span>
              <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={() => setViewMode(false)}>
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden shadow-2xl">
              <iframe
                title="A4 预览"
                srcDoc={buildPrintHtml()}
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
