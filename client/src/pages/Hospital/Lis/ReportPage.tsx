import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import {
  FileCheck,
  User,
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye,
  Download,
  Image as ImageIcon,
  Printer,
  ThumbsUp,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Edit,
  Save,
  X,
  Plus,
  Trash2,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { ExamItemSelect } from '@client/src/components/selectors/ExamItemSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import type { Patient } from '@client/src/data/patients';
import type { HisDepartment } from '@shared/api.interface';
import type { ExamItem } from '@client/src/data/exam-items';
import type { Doctor } from '@client/src/data/doctors';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


type ReportStatus = 'draft' | 'pending' | 'approved' | 'rejected';

interface ReportItem {
  name: string;
  result: string;
  unit: string;
  refRange: string;
  status: 'normal' | 'high' | 'low';
}

interface Report {
  id: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  dept: string;
  bedNo: string;
  item: string;
  sampleType: string;
  sampleNo: string;
  collectTime: string;
  receivedTime: string;
  reportTime: string;
  status: ReportStatus;
  inspector: string;
  reviewer: string;
  doctor: string;
  diagnosis: string;
  hasAbnormal: boolean;
  urgent?: boolean;
  items: ReportItem[];
  comment: string;
  rejectReason?: string;
}

const INITIAL_REPORTS: Report[] = [];

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function ReportPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [selectedId, setSelectedId] = useState('R20240115001');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterPatientId, setFilterPatientId] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isEditing, setIsEditing] = useState(false);
  const [editedItems, setEditedItems] = useState<ReportItem[]>([]);
  const [editedComment, setEditedComment] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [newPatient, setNewPatient] = useState<Patient | null>(null);
  const [newPatientName, setNewPatientName] = useState('');
  const [newDeptObj, setNewDeptObj] = useState<HisDepartment | null>(null);
  const [newDept, setNewDept] = useState('');
  const [newExamItems, setNewExamItems] = useState<ExamItem[]>([]);
  const [newItem, setNewItem] = useState('');
  const [newDoctor, setNewDoctor] = useState<Doctor | null>(null);
  const [newGender, setNewGender] = useState('男');

  const filtered = reports.filter((r) => {
    const matchKw = r.patientName.includes(searchKeyword) || r.id.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const selectedReport = reports.find((r) => r.id === selectedId);
  const currentIndex = filtered.findIndex((r) => r.id === selectedId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="text-xs bg-slate-50">草稿</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="text-xs">待审核</Badge>;
      case 'approved':
        return <Badge variant="default" className="text-xs bg-emerald-500">已审核</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="text-xs">已退回</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{status}</Badge>;
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedId(filtered[currentIndex - 1].id);
      setIsEditing(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < filtered.length - 1) {
      setSelectedId(filtered[currentIndex + 1].id);
      setIsEditing(false);
    }
  };

  const handleEdit = () => {
    if (!selectedReport) return;
    setEditedItems(selectedReport.items.map((item) => ({ ...item })));
    setEditedComment(selectedReport.comment);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== selectedId) return r;
        const hasAbnormal = editedItems.some((item) => item.status !== 'normal');
        return { ...r, items: editedItems, comment: editedComment, hasAbnormal };
      })
    );
    setIsEditing(false);
    toast.success('报告已保存');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    toast.info('已取消编辑');
  };

  const handleItemResultChange = (index: number, value: string) => {
    setEditedItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], result: value };
      return next;
    });
  };

  const handleSubmitReview = () => {
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedId ? { ...r, status: 'pending' as ReportStatus, rejectReason: undefined } : r
      )
    );
    toast.success('已提交审核');
  };

  const handleConfirmApprove = () => {
    if (!selectedReport || selectedReport.status !== 'pending') return;
    setReports((prev) =>
      prev.map((r) => (r.id === selectedId ? { ...r, status: 'approved' as ReportStatus } : r))
    );
    setShowApproveDialog(false);
    toast.success('审核通过');
  };

  const handleApprove = () => {
    if (!selectedReport || selectedReport.status !== 'pending') return;
    setShowApproveDialog(true);
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请输入退回原因');
      return;
    }
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedId
          ? { ...r, status: 'rejected' as ReportStatus, rejectReason: rejectReason }
          : r
      )
    );
    setShowRejectDialog(false);
    setRejectReason('');
    toast.success('报告已退回');
  };

  const buildPrintHtml = (): string => {
    if (!selectedReport) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const inspectorSig = getSignatureByName(selectedReport.inspector, 'technician');
    const reviewerSig = getSignatureByName(selectedReport.reviewer, 'doctor');

    const itemsHtml = selectedReport.items.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px;">暂无检验项目</td></tr>'
      : selectedReport.items.map((item: ReportItem) => {
          const flag = item.status === 'high' ? '↑' : item.status === 'low' ? '↓' : '';
          const flagColor = item.status === 'high' ? '#dc2626' : item.status === 'low' ? '#2563eb' : '#94a3b8';
          const resultColor = item.status === 'high' ? '#dc2626' : item.status === 'low' ? '#2563eb' : '#1e293b';
          return `
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;color:#334155;">${item.name.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:13px;font-weight:600;color:${resultColor};">${item.result.replace(/</g, '&lt;').replace(/>/g, '&gt;')}<span style="margin-left:4px;color:${flagColor};font-weight:bold;">${flag}</span></td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${item.unit.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:#64748b;">${item.refRange.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:13px;color:${flagColor};font-weight:bold;">${flag || '—'}</td>
            </tr>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>检验报告单</title>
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
  .print-info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px 16px; font-size: 13px; line-height: 1.8; }
  .print-info-grid .label { color: #64748b; }
  .print-table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; }
  .print-table th { background: #f1f5f9; padding: 8px; border: 1px solid #cbd5e1; font-size: 13px; font-weight: 600; color: #475569; text-align: center; }
  .print-sign-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; }
  .print-sign-img { height: 28px; width: auto; object-fit: contain; background: transparent; display: block; margin: 4px auto 0; }
  .print-comment { background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 10px 12px; font-size: 13px; color: #78350f; line-height: 1.8; }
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
      <div>科室：${selectedReport.dept} &nbsp; 床号：${selectedReport.bedNo || '—'} &nbsp; 住院号：${selectedReport.patientId}</div>
    </div>
  </div>
  <h1 class="print-title">检验报告单</h1>
  <div class="print-body">
    <div class="print-section">
      <div class="print-section-title">标本信息</div>
      <div class="print-info-grid">
        <div><span class="label">标本编号：</span>${selectedReport.sampleNo}</div>
        <div><span class="label">标本类型：</span>${selectedReport.sampleType}</div>
        <div><span class="label">采集时间：</span>${selectedReport.collectTime}</div>
        <div><span class="label">接收时间：</span>${selectedReport.receivedTime}</div>
        <div><span class="label">报告时间：</span>${selectedReport.reportTime}</div>
        <div><span class="label">检验项目：</span>${selectedReport.item}</div>
        <div><span class="label">临床诊断：</span>${selectedReport.diagnosis || '—'}</div>
        <div><span class="label">送检医生：</span>${selectedReport.doctor || '—'}</div>
        <div><span class="label">报告状态：</span>${selectedReport.status === 'approved' ? '已审核' : selectedReport.status === 'pending' ? '待审核' : selectedReport.status === 'rejected' ? '已退回' : '草稿'}</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">检验结果</div>
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:36%;">项目名称</th>
            <th style="width:18%;">结果</th>
            <th style="width:14%;">单位</th>
            <th style="width:20%;">参考值</th>
            <th style="width:12%;">异常</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>
    </div>
    ${selectedReport.comment ? `
    <div class="print-section">
      <div class="print-section-title">备注</div>
      <div class="print-comment">${selectedReport.comment.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
    </div>
    ` : ''}
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>检验技师</div>
        <img src="${inspectorSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${selectedReport.inspector || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>审核医师</div>
        <img src="${reviewerSig}" alt="签名" class="print-sign-img" />
        <div style="font-size:13px;margin-top:2px;color:#334155;">${selectedReport.reviewer || '—'}</div>
      </div>
      <div class="print-sign-item">
        <div>报告时间</div>
        <div style="font-size:13px;margin-top:2px;color:#334155;">${selectedReport.reportTime}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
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
          return exportA4PagedImages(body, { fileName: '检验报告' });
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

  const handleDownload = () => {
    if (!selectedReport) return;
    const lines: string[] = [];
    lines.push('临床生化检验报告单');
    lines.push('='.repeat(50));
    lines.push('');
    lines.push('【患者信息】');
    lines.push(`姓名：${selectedReport.patientName}`);
    lines.push(`性别：${selectedReport.gender}`);
    lines.push(`年龄：${formatAge(selectedReport.age)}`);
    lines.push(`科室：${selectedReport.dept}`);
    lines.push(`${getPatientNoLabel(selectedReport.patientId)}：${selectedReport.patientId}`);
    lines.push(`床号：${selectedReport.bedNo}`);
    lines.push(`临床诊断：${selectedReport.diagnosis}`);
    lines.push(`送检医生：${selectedReport.doctor}`);
    lines.push('');
    lines.push('【标本信息】');
    lines.push(`标本编号：${selectedReport.sampleNo}`);
    lines.push(`标本类型：${selectedReport.sampleType}`);
    lines.push(`采集时间：${selectedReport.collectTime}`);
    lines.push(`接收时间：${selectedReport.receivedTime}`);
    lines.push(`报告时间：${selectedReport.reportTime}`);
    lines.push('');
    lines.push('【检验结果】');
    lines.push('-'.repeat(50));
    lines.push('项目名称                    结果    单位    参考值    异常');
    lines.push('-'.repeat(50));
    selectedReport.items.forEach((item) => {
      const flag = item.status === 'high' ? '↑' : item.status === 'low' ? '↓' : '';
      lines.push(
        `${item.name.padEnd(24, ' ')} ${item.result.padStart(6, ' ')} ${item.unit.padEnd(8, ' ')} ${item.refRange.padEnd(10, ' ')} ${flag}`
      );
    });
    lines.push('');
    lines.push('【备注】');
    lines.push(selectedReport.comment);
    lines.push('');
    lines.push('【签名】');
    lines.push(`检验医生：${selectedReport.inspector}`);
    lines.push(`审核医生：${selectedReport.status === 'approved' ? selectedReport.reviewer : '待审核'}`);
    lines.push(`报告状态：${selectedReport.status === 'approved' ? '已审核' : selectedReport.status === 'rejected' ? '已退回' : '待审核'}`);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `检验报告_${selectedReport.patientName}_${selectedReport.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('报告已下载');
  };

  const handleInspectorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setReports((prev) =>
      prev.map((r) => (r.id === selectedId ? { ...r, inspector: person.name } : r))
    );
  };

  const handleInspectorRevoke = () => {
    setReports((prev) =>
      prev.map((r) => (r.id === selectedId ? { ...r, inspector: '' } : r))
    );
  };

  const handleReviewerSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setReports((prev) =>
      prev.map((r) => (r.id === selectedId ? { ...r, reviewer: person.name } : r))
    );
  };

  const handleReviewerRevoke = () => {
    setReports((prev) =>
      prev.map((r) => (r.id === selectedId ? { ...r, reviewer: '' } : r))
    );
  };

  const handleDelete = () => {
    if (!selectedReport) return;
    setReports((prev) => prev.filter((r) => r.id !== selectedId));
    setShowDeleteDialog(false);
    toast.success('报告已删除');
    if (filtered.length > 1) {
      const nextIdx = Math.max(0, currentIndex - 1);
      if (filtered[nextIdx]) {
        setSelectedId(filtered[nextIdx].id);
      }
    } else {
      setSelectedId('');
    }
  };

  const handleCreateReport = () => {
    const patientName = newPatient?.name || newPatientName;
    if (!patientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    const deptName = newDeptObj?.name || newDept || '未填写';
    const itemNames = newExamItems.length > 0
      ? newExamItems.map((i) => i.name).join('、')
      : (newItem || '生化全项');
    const doctorName = newDoctor?.name || '';
    const newId = `R${Date.now().toString().slice(-10)}`;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newReport: Report = {
      id: newId,
      patientName,
      patientId: newPatient?.patientNo || `P${Math.floor(Math.random() * 900 + 100)}`,
      gender: newGender,
      age: Number(newPatient?.age) || 30,
      dept: deptName,
      bedNo: newPatient?.bedNo || '',
      item: itemNames,
      sampleType: '静脉血清',
      sampleNo: `S${Date.now().toString().slice(-10)}`,
      collectTime: now,
      receivedTime: now,
      reportTime: now,
      status: 'draft' as ReportStatus,
      inspector: '李检验',
      reviewer: '乐康',
      doctor: doctorName,
      diagnosis: '',
      hasAbnormal: false,
      items: [
        { name: '谷丙转氨酶（ALT）', result: '30', unit: 'U/L', refRange: '9-50', status: 'normal' },
        { name: '谷草转氨酶（AST）', result: '25', unit: 'U/L', refRange: '15-40', status: 'normal' },
        { name: '总胆红素（TBIL）', result: '12.0', unit: 'μmol/L', refRange: '5-21', status: 'normal' },
        { name: '血糖（GLU）', result: '5.2', unit: 'mmol/L', refRange: '3.9-6.1', status: 'normal' },
      ],
      comment: '',
    };
    setReports((prev) => [newReport, ...prev]);
    setSelectedId(newId);
    setShowNewDialog(false);
    setNewPatient(null);
    setNewPatientName('');
    setNewDeptObj(null);
    setNewDept('');
    setNewExamItems([]);
    setNewItem('');
    setNewDoctor(null);
    toast.success('报告已创建');
  };

  const displayItems = isEditing ? editedItems : selectedReport?.items ?? [];

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col md:flex-row gap-4 print:block">
      {/* 左侧报告列表 */}
      <Card className="w-full md:w-80 flex-shrink-0 flex flex-col overflow-hidden print:hidden max-h-[40vh] md:max-h-none">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-blue-600" />
            报告列表
            <Button size="sm" variant="default" className="ml-auto h-7 px-2 text-xs" onClick={() => setShowNewDialog(true)}>
              <Plus className="w-3.5 h-3.5 mr-1" />
              新增
            </Button>
          </CardTitle>
          <div className="relative">
            <PatientSelect
              value={filterPatientId}
              onChange={(p: Patient) => {
                setFilterPatientId(p.id);
                setSearchKeyword(p.name);
              }}
              patientType="all"
              placeholder="搜索患者姓名筛选报告"
              width="100%"
              allowDelete={false}
            />
          </div>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={statusFilter === 'all' ? 'default' : 'outline'}
              className="flex-1 text-xs h-7"
              onClick={() => setStatusFilter('all')}
            >
              全部
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'pending' ? 'default' : 'outline'}
              className="flex-1 text-xs h-7"
              onClick={() => setStatusFilter('pending')}
            >
              待审核
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'approved' ? 'default' : 'outline'}
              className="flex-1 text-xs h-7"
              onClick={() => setStatusFilter('approved')}
            >
              已审核
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
          <div className="divide-y divide-slate-100">
            {filtered.map((report) => (
              <div
                key={report.id}
                onClick={() => {
                  setSelectedId(report.id);
                  setIsEditing(false);
                }}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedId === report.id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : 'bg-white hover:bg-slate-50 border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-slate-800">{report.patientName}</span>
                  <div className="flex items-center gap-1">
                    {report.urgent && <Badge variant="destructive" className="text-xs">急</Badge>}
                    {report.hasAbnormal && (
                      <Badge variant="outline" className="text-xs text-red-600 border-red-300">异常</Badge>
                    )}
                  </div>
                </div>
                <div className="text-xs text-slate-500 mb-1">{report.item}</div>
                 <div className="flex items-center justify-between text-xs text-slate-400">
                   <span>{report.dept}</span>
                    <div className="flex items-center gap-1">
                      {getStatusBadge(report.status)}
                      {(report.status === 'draft' || report.status === 'rejected') && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-5 px-1.5 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            setReports((prev) =>
                              prev.map((r) =>
                                r.id === report.id ? { ...r, status: 'pending' as ReportStatus, rejectReason: undefined } : r
                              )
                            );
                            toast.success('已提交审核');
                          }}
                        >
                          提交
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-5 px-1 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(report.id);
                          setIsEditing(false);
                        }}
                        aria-label="查看报告"
                      >
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-5 px-1 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(report.id);
                          setShowDeleteDialog(true);
                        }}
                        aria-label="删除报告"
                      >
                       <Trash2 className="w-3 h-3" />
                     </Button>
                   </div>
                 </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-400">暂无匹配报告</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 右侧报告详情 */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedReport ? (
          <>
             {/* 操作栏 */}
             <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-2 print:hidden">
              <div className="flex items-center gap-2 flex-wrap">
                <Button size="sm" variant="outline" onClick={handlePrev} disabled={currentIndex <= 0}>
                  <ChevronLeft className="w-4 h-4" />
                  上一份
                </Button>
                <Button size="sm" variant="outline" onClick={handleNext} disabled={currentIndex >= filtered.length - 1}>
                  下一份
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <span className="text-sm text-slate-500 ml-2">
                  {currentIndex + 1} / {filtered.length}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-1" />
                  打印
                </Button>
                <Button size="sm" variant="outline" onClick={handleExportImage}>
                  <ImageIcon className="w-4 h-4 mr-1" />
                  导出图片
                </Button>
                <Button size="sm" variant="outline" onClick={() => setViewMode(true)}>
                  <Eye className="w-4 h-4 mr-1" />
                  查看
                </Button>
                <Button size="sm" variant="outline" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-1" />
                  下载
                </Button>
                {!isEditing && selectedReport.status !== 'approved' && (
                  <Button size="sm" variant="outline" onClick={handleEdit}>
                    <Edit className="w-4 h-4 mr-1" />
                    编辑
                  </Button>
                )}
                {isEditing && (
                  <>
                    <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                      <X className="w-4 h-4 mr-1" />
                      取消
                    </Button>
                    <Button size="sm" variant="default" onClick={handleSaveEdit}>
                      <Save className="w-4 h-4 mr-1" />
                      保存
                    </Button>
                  </>
                )}
                {selectedReport.status === 'pending' && !isEditing && (
                  <>
                    <Button size="sm" variant="destructive" onClick={() => setShowRejectDialog(true)}>
                      <XCircle className="w-4 h-4 mr-1" />
                      退回
                    </Button>
                    <Button size="sm" variant="default" onClick={handleApprove}>
                      <ThumbsUp className="w-4 h-4 mr-1" />
                      审核通过
                    </Button>
                  </>
                )}
                {selectedReport.status === 'rejected' && (
                  <Button size="sm" variant="default" onClick={handleSubmitReview}>
                    <Send className="w-4 h-4 mr-1" />
                    提交审核
                  </Button>
                )}
                {selectedReport.status === 'draft' && !isEditing && (
                  <Button size="sm" variant="default" onClick={handleSubmitReview}>
                    <Send className="w-4 h-4 mr-1" />
                    提交审核
                  </Button>
                )}
              </div>
            </CardHeader>

             {/* 报告内容 */}
             <CardContent className="flex-1 overflow-y-auto p-4 print:overflow-visible print:p-0">
              <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-4 md:p-6">
                {/* 报告标题 */}
                <div className="text-center mb-6 pb-4 border-b border-slate-200">
                  <h2 className="text-xl font-bold text-slate-800">临床生化检验报告单</h2>
                </div>

                {/* 患者信息 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 text-sm">
                  <div>
                    <span className="text-slate-400">姓名：</span>
                    <span className="text-slate-800 font-medium">{selectedReport.patientName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">性别：</span>
                    <span className="text-slate-800">{selectedReport.gender}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">年龄：</span>
                    <span className="text-slate-800">{formatAge(selectedReport.age)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">科室：</span>
                    <span className="text-slate-800">{selectedReport.dept}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">{getPatientNoLabel(selectedReport.patientId)}：</span>
                    <span className="text-slate-800 font-mono">{selectedReport.patientId}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">床号：</span>
                    <span className="text-slate-800">{selectedReport.bedNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">临床诊断：</span>
                    <span className="text-slate-800">{selectedReport.diagnosis}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">送检医生：</span>
                    <span className="text-slate-800">{selectedReport.doctor}</span>
                  </div>
                </div>

                {/* 标本信息 */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mb-6 text-sm bg-slate-50 p-3 rounded-lg">
                  <div>
                    <span className="text-slate-400">标本编号：</span>
                    <span className="text-slate-800 font-mono">{selectedReport.sampleNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">标本类型：</span>
                    <span className="text-slate-800">{selectedReport.sampleType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">采集时间：</span>
                    <span className="text-slate-800">{selectedReport.collectTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">接收时间：</span>
                    <span className="text-slate-800">{selectedReport.receivedTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">报告时间：</span>
                    <span className="text-slate-800">{selectedReport.reportTime}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">报告状态：</span>
                    {getStatusBadge(selectedReport.status)}
                  </div>
                </div>

                {/* 检验结果表格 */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-slate-700 mb-2">
                    检验结果
                    <Badge variant="secondary" className="ml-2 text-xs">
                      共 {displayItems.length} 项
                    </Badge>
                  </h4>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <div className="min-w-[500px]">
                    <div className="grid grid-cols-12 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 border-b border-slate-200">
                      <div className="col-span-5">项目名称</div>
                      <div className="col-span-2 text-right">结果</div>
                      <div className="col-span-2 text-center">单位</div>
                      <div className="col-span-2 text-center">参考值</div>
                      <div className="col-span-1 text-center">异常</div>
                    </div>
                    {displayItems.map((item, index) => (
                      <div
                        key={index}
                        className={`grid grid-cols-12 px-3 py-2 text-sm border-b border-slate-100 last:border-b-0 items-center ${
                          item.status !== 'normal' ? 'bg-red-50/60' : 'bg-white'
                        }`}
                      >
                        <div className="col-span-5 text-slate-700">{item.name}</div>
                        <div className={`col-span-2 text-right font-medium ${
                          item.status === 'high' ? 'text-red-600' : item.status === 'low' ? 'text-blue-600' : 'text-slate-800'
                        }`}>
                          {isEditing ? (
                            <Input
                              value={item.result}
                              onChange={(e) => handleItemResultChange(index, e.target.value)}
                              className="h-7 text-right text-sm w-full"
                            />
                          ) : (
                            item.result
                          )}
                        </div>
                        <div className="col-span-2 text-center text-slate-500 text-xs">{item.unit}</div>
                        <div className="col-span-2 text-center text-slate-400 text-xs">{item.refRange}</div>
                        <div className="col-span-1 text-center">
                          {item.status === 'high' && <span className="text-red-600 font-bold text-base">↑</span>}
                          {item.status === 'low' && <span className="text-blue-600 font-bold text-base">↓</span>}
                          {item.status === 'normal' && <span className="text-slate-300 text-xs">—</span>}
                        </div>
                      </div>
                    ))}
                    </div>
                  </div>
                </div>

                {/* 退回原因 */}
                {selectedReport.status === 'rejected' && selectedReport.rejectReason && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-red-600 mb-2 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      退回原因
                    </h4>
                    <p className="text-sm text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">
                      {selectedReport.rejectReason}
                    </p>
                  </div>
                )}

                {/* 备注 */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-slate-700 mb-2">备注</h4>
                  {isEditing ? (
                    <Textarea
                      value={editedComment}
                      onChange={(e) => setEditedComment(e.target.value)}
                      className="min-h-[80px] text-sm"
                    />
                  ) : (
                    <p className="text-sm text-slate-600 bg-amber-50 p-3 rounded-lg border border-amber-200">
                      {selectedReport.comment}
                    </p>
                  )}
                </div>

                {/* 签名 */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-sm items-end">
                  <div>
                    <SignatureSelect
                      role="technician"
                      label="检验技师"
                      value={selectedReport.inspector}
                      editable
                      variant="text"
                      onSelect={handleInspectorSelect}
                      onRevoke={handleInspectorRevoke}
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
                  <div className="text-right">
                    {selectedReport.status === 'approved' ? (
                      <Badge variant="default" className="bg-emerald-500">
                        <CheckCircle className="w-3 h-3 mr-1" />已审核签发
                      </Badge>
                    ) : selectedReport.status === 'rejected' ? (
                      <Badge variant="destructive">
                        <XCircle className="w-3 h-3 mr-1" />已退回
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <Clock className="w-3 h-3 mr-1" />待审核
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <p>请选择报告查看详情</p>
          </div>
        )}
      </Card>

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
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>取消</Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-1" />
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增报告 Dialog */}
      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增检验报告</DialogTitle>
            <DialogDescription>请填写患者基本信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>患者姓名 <span className="text-red-500">*</span></Label>
                <PatientSelect
                  value={newPatient?.id || ''}
                  onChange={(p) => { setNewPatient(p); setNewPatientName(p.name); }}
                  allowCreate
                  placeholder="搜索或输入患者姓名"
                />
              </div>
              <div className="space-y-1.5">
                <Label>性别</Label>
                <div className="flex gap-2 h-9 items-center">
                  <label className="flex items-center gap-1 text-sm">
                    <input type="radio" checked={newGender === '男'} onChange={() => setNewGender('男')} /> 男
                  </label>
                  <label className="flex items-center gap-1 text-sm">
                    <input type="radio" checked={newGender === '女'} onChange={() => setNewGender('女')} /> 女
                  </label>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>申请科室</Label>
              <DepartmentSelect
                value={newDeptObj?.id || ''}
                onChange={(d) => { setNewDeptObj(d); setNewDept(d.name); }}
                allowCreate
                placeholder="搜索或选择科室"
              />
            </div>
            <div className="space-y-1.5">
              <Label>检验项目</Label>
              <ExamItemSelect
                value={newExamItems.map((i) => i.id)}
                onChange={(items) => setNewExamItems(items)}
                typeFilter="lab"
                allowCreate
                placeholder="搜索或选择检验项目"
                enableModal={false}
              />
            </div>
            <div className="space-y-1.5">
              <Label>申请医生</Label>
              <DoctorSelect
                value={newDoctor?.id || ''}
                onChange={(d) => setNewDoctor(d)}
                allowCreate
                placeholder="搜索或选择医生"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowNewDialog(false);
              setNewPatient(null);
              setNewPatientName('');
              setNewDeptObj(null);
              setNewDept('');
              setNewExamItems([]);
              setNewItem('');
              setNewDoctor(null);
            }}>取消</Button>
            <Button variant="default" onClick={handleCreateReport}>
              <Plus className="w-4 h-4 mr-1" />
              创建报告
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 退回原因 Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>退回报告</DialogTitle>
            <DialogDescription>请填写退回原因，退回后报告将返回检验医生修改。</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="reject-reason">退回原因 <span className="text-red-500">*</span></Label>
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入退回原因，例如：结果异常需复核、标本溶血需重新采集等"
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
