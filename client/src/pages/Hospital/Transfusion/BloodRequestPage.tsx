import { useState, useMemo, useRef, useEffect } from 'react';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Spinner } from '@client/src/components/ui/spinner';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Droplets,
  Plus,
  Search,
  Eye,
  X,
  Check,
  Printer,
  Image as ImageIcon,
  FileText,
  Edit3,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { DepartmentSelect, BedSelect, DoctorSelect } from '@client/src/components/selectors';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';
import type { Doctor } from '@client/src/data/doctors';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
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
import {
  listBloodRequests,
  createBloodRequest,
  updateBloodRequest,
  submitBloodRequest,
  auditBloodRequest,
  issueBloodRequest,
  transfuseBloodRequest,
  cancelBloodRequest,
} from '@client/src/api/his';
import type {
  HisBloodRequest,
  HisBloodRequestStatus,
  HisBloodComponentType,
} from '@shared/api.interface';

type BloodTab = 'mine' | 'pending_audit' | 'pending_issue' | 'completed' | 'all';

const STATUS_LABELS: Record<HisBloodRequestStatus, string> = {
  draft: '草稿',
  pending_audit: '待审核',
  approved: '已审核',
  rejected: '已拒绝',
  issued: '已发血',
  transfused: '已输血',
  cancelled: '已取消',
};

const STATUS_COLORS: Record<HisBloodRequestStatus, string> = {
  draft: 'bg-slate-100 text-slate-600',
  pending_audit: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
  issued: 'bg-purple-100 text-purple-700',
  transfused: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const BLOOD_COMPONENTS: { value: HisBloodComponentType; label: string }[] = [
  { value: 'whole_blood', label: '全血' },
  { value: 'rbc', label: '红细胞' },
  { value: 'platelet', label: '血小板' },
  { value: 'plasma', label: '血浆' },
  { value: 'cryoprecipitate', label: '冷沉淀' },
];

const BLOOD_TYPES = ['A', 'B', 'AB', 'O'];
const RH_TYPES = ['RhD阳性', 'RhD阴性'];

export default function BloodRequestPage() {
  const currentUser = useCurrentUserProfile();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<BloodTab>('mine');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HisBloodRequest | null>(null);
  const [actionDialog, setActionDialog] = useState<{ type: string; open: boolean }>({ type: '', open: false });
  const [actionForm, setActionForm] = useState<Record<string, string>>({});
  const [viewMode, setViewMode] = useState<'dialog' | 'a4'>('dialog');
  const [printMode, setPrintMode] = useState<'request' | 'issue'>('request');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [form, setForm] = useState({
    patientName: '',
    patientGender: 'male',
    patientAge: '',
    department: '',
    ward: '',
    bedNo: '',
    inpatientNo: '',
    bloodType: 'A',
    rhType: 'RhD阳性',
    bloodComponent: 'rbc' as HisBloodComponentType,
    quantity: 2,
    unit: '单位(U)',
    indication: '',
    hemoglobin: '',
    requestingDoctor: '',
    requestingDoctorTitle: '',
  });

  // 表单内选中的患者信息（PatientSearchBar 回显用）
  const [formPatient, setFormPatient] = useState<PatientInfo | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedBedId, setSelectedBedId] = useState('');
  const [requestingDoctorId, setRequestingDoctorId] = useState('');

  const tabStatusFilter = useMemo(() => {
    switch (activeTab) {
      case 'pending_audit':
        return ['pending_audit'];
      case 'pending_issue':
        return ['approved'];
      case 'completed':
        return ['transfused'];
      default:
        return undefined;
    }
  }, [activeTab]);

  const { data, isLoading } = useQuery({
    queryKey: ['blood-requests', activeTab, search],
    queryFn: () =>
      listBloodRequests({
        page: 1,
        pageSize: 50,
        keyword: search || undefined,
      }),
  });

  const filteredItems = useMemo(() => {
    let items = data?.items ?? [];
    if (tabStatusFilter) {
      items = items.filter((i) => tabStatusFilter.includes(i.status));
    }
    if (activeTab === 'mine') {
      const currentName = currentUser?.userName || '';
      if (currentName) {
        items = items.filter((i) => i.requestingDoctor === currentName);
      }
    }
    return items;
  }, [data, tabStatusFilter, activeTab, currentUser]);

  const createMutation = useMutation({
    mutationFn: () => createBloodRequest(form),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('输血申请创建成功');
      setCreateOpen(false);
      resetForm();
    },
    onError: (err) => {
      logger.error('创建输血申请失败', err);
      toast.error('创建失败');
    },
  });

  const submitMutation = useMutation({
    mutationFn: (id: string) => submitBloodRequest(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('已提交审核');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('提交失败', err);
      toast.error('提交失败');
    },
  });

  const auditMutation = useMutation({
    mutationFn: (id: string) =>
      auditBloodRequest(id, {
        auditDoctor: actionForm.auditDoctor || '输血科医师',
        auditOpinion: actionForm.auditOpinion,
        approved: actionForm.approved === 'true',
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('审核完成');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('审核失败', err);
      toast.error('审核失败');
    },
  });

  const issueMutation = useMutation({
    mutationFn: (id: string) =>
      issueBloodRequest(id, {
        issuedBy: actionForm.issuedBy || '发血人',
        bloodBagNo: actionForm.bloodBagNo,
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('已发血');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('发血失败', err);
      toast.error('发血失败');
    },
  });

  const transfuseMutation = useMutation({
    mutationFn: (id: string) =>
      transfuseBloodRequest(id, {
        transfusedBy: actionForm.transfusedBy || '执行人',
        transfusionReaction: actionForm.transfusionReaction,
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('输血完成');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('输血执行失败', err);
      toast.error('操作失败');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelBloodRequest(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('已取消申请');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('取消失败', err);
      toast.error('取消失败');
    },
  });

  // 患者选择联动（PatientSearchBar 选中后自动回填）
  const handleFormPatientSelect = (patient: PatientInfo) => {
    setFormPatient(patient);
    const genderCode = patient.gender === '女' ? 'female' : patient.gender === '男' ? 'male' : 'other';
    // 尝试匹配科室 ID（用于 DepartmentSelect 回显）
    const matchedDept = patient.department
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.name === patient.department ||
            d.name.includes(patient.department!) ||
            patient.department!.includes(d.name),
        )
      : null;
    setForm((prev) => ({
      ...prev,
      patientName: patient.name,
      patientGender: genderCode as 'male' | 'female' | 'other',
      patientAge: patient.age ? patient.age.replace(' 岁', '').replace('岁', '') : '',
      department: patient.department || '',
      ward: patient.ward || '',
      bedNo: patient.bedNo || '',
      inpatientNo: patient.inpatientNo || '',
    }));
    setSelectedDeptId(matchedDept?.id || '');
    setSelectedBedId('');
  };

  // 科室选择联动：清空病区、床位和申请医生，逐级选择
  const handleDepartmentChange = (dept: { id: string; name: string }) => {
    setSelectedDeptId(dept.id);
    setForm((prev) => ({
      ...prev,
      department: dept.name,
      ward: '',
      requestingDoctor: '',
      requestingDoctorTitle: '',
    }));
    setSelectedBedId('');
    setRequestingDoctorId('');
  };

  // 床位选择
  const handleBedChange = (bed: { id: string; bedNo: string }) => {
    setSelectedBedId(bed.id);
    setForm((prev) => ({ ...prev, bedNo: bed.bedNo }));
  };

  // 申请医生选择：自动回填姓名+职称
  const handleRequestingDoctorChange = (doctor: Doctor) => {
    setRequestingDoctorId(doctor.id);
    setForm((prev) => ({
      ...prev,
      requestingDoctor: doctor.name,
      requestingDoctorTitle: doctor.title || '',
    }));
  };

  const resetForm = () => {
    setForm({
      patientName: '',
      patientGender: 'male',
      patientAge: '',
      department: '',
      ward: '',
      bedNo: '',
      inpatientNo: '',
      bloodType: 'A',
      rhType: 'RhD阳性',
      bloodComponent: 'rbc' as HisBloodComponentType,
      quantity: 2,
      unit: '单位(U)',
      indication: '',
      hemoglobin: '',
      requestingDoctor: '',
      requestingDoctorTitle: '',
    });
    setFormPatient(null);
    setSelectedDeptId('');
    setSelectedBedId('');
    setRequestingDoctorId('');
  };

  // ===== 编辑相关 =====
  const openEdit = (record: HisBloodRequest) => {
    setSelectedRecord(record);
    setForm({
      patientName: record.patientName,
      patientGender: record.patientGender || 'male',
      patientAge: record.patientAge || '',
      department: record.department || '',
      ward: record.ward || '',
      bedNo: record.bedNo || '',
      inpatientNo: record.inpatientNo || '',
      bloodType: record.bloodType || 'A',
      rhType: record.rhType || 'RhD阳性',
      bloodComponent: record.bloodComponent || 'rbc',
      quantity: record.quantity || 2,
      unit: record.unit || '单位(U)',
      indication: record.indication || '',
      hemoglobin: record.hemoglobin || '',
      requestingDoctor: record.requestingDoctor || '',
      requestingDoctorTitle: '',
    });
    setFormPatient({
      id: record.inpatientNo || record.id,
      name: record.patientName,
      gender: record.patientGender === 'male' ? '男' : record.patientGender === 'female' ? '女' : '-',
      age: record.patientAge ? `${record.patientAge} 岁` : '-',
      type: record.inpatientNo ? 'inpatient' : 'outpatient',
      inpatientNo: record.inpatientNo,
      department: record.department || '',
      ward: record.ward || '',
      bedNo: record.bedNo || '',
    });
    setRequestingDoctorId('');
    const matchedDept = record.department
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.name === record.department ||
            d.name.includes(record.department) ||
            record.department.includes(d.name),
        )
      : null;
    setSelectedDeptId(matchedDept?.id || '');
    setSelectedBedId('');
    setEditOpen(true);
  };

  const editMutation = useMutation({
    mutationFn: () => {
      if (!selectedRecord) return Promise.reject(new Error('无记录'));
      return updateBloodRequest(selectedRecord.id, {
        bloodComponent: form.bloodComponent,
        quantity: form.quantity,
        unit: form.unit,
        indication: form.indication,
        hemoglobin: form.hemoglobin,
        bloodType: form.bloodType,
        rhType: form.rhType,
      });
    },
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('输血申请更新成功');
      setEditOpen(false);
      resetForm();
    },
    onError: (err) => {
      logger.error('更新输血申请失败', err);
      toast.error('更新失败');
    },
  });

  const openDetail = (record: HisBloodRequest) => {
    setSelectedRecord(record);
    setDetailOpen(true);
  };

  const handleAction = (type: string, record: HisBloodRequest) => {
    setSelectedRecord(record);
    setActionForm({});
    setActionDialog({ type, open: true });
  };

  const confirmAction = () => {
    if (!selectedRecord) return;
    switch (actionDialog.type) {
      case 'submit':
        submitMutation.mutate(selectedRecord.id);
        break;
      case 'audit_approve':
        setActionForm((f) => ({ ...f, approved: 'true' }));
        setTimeout(() => auditMutation.mutate(selectedRecord.id), 0);
        break;
      case 'audit_reject':
        setActionForm((f) => ({ ...f, approved: 'false' }));
        setTimeout(() => auditMutation.mutate(selectedRecord.id), 0);
        break;
      case 'issue':
        issueMutation.mutate(selectedRecord.id);
        break;
      case 'transfuse':
        transfuseMutation.mutate(selectedRecord.id);
        break;
      case 'cancel':
        cancelMutation.mutate(selectedRecord.id);
        break;
    }
  };

  const isActionPending =
    submitMutation.isPending ||
    auditMutation.isPending ||
    issueMutation.isPending ||
    transfuseMutation.isPending ||
    cancelMutation.isPending;

  // ===== A4 文档版式 =====
  const buildPrintHtml = (r: HisBloodRequest, mode: 'request' | 'issue' = 'request'): string => {
    const genderText = r.patientGender === 'male' ? '男' : r.patientGender === 'female' ? '女' : '';
    const componentText = BLOOD_COMPONENTS.find((c) => c.value === r.bloodComponent)?.label || '';
    const requestDate = r.createdAt ? new Date(r.createdAt).toLocaleDateString('zh-CN') : '';
    const issueDate = r.issuedAt ? new Date(r.issuedAt).toLocaleDateString('zh-CN') : '';
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const title = mode === 'issue' ? '发 血 单' : '临床输血申请单';
    const titleEn = mode === 'issue' ? 'BLOOD ISSUE FORM' : 'BLOOD TRANSFUSION REQUEST FORM';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${title} - ${r.patientName}</title>
<style>
  @page { size: A4; margin: 0; }
  body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
  .print-page { width: 210mm; padding: 20mm 18mm; box-sizing: border-box; background: #fff; page-break-after: always; }
  .print-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 16px; }
  .header-left { display: flex; align-items: center; gap: 10px; }
  .print-emblem { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; }
  .hospital-name { font-size: 16px; font-weight: bold; letter-spacing: 2px; }
  .header-right { font-size: 12px; color: #333; text-align: right; }
  .print-title { font-size: 22px; font-weight: bold; text-align: center; letter-spacing: 6px; margin: 12px 0 4px; }
  .print-subtitle { text-align: justify; text-align-last: justify; font-size: 11px; color: #555; letter-spacing: 1.5px; margin-bottom: 18px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; width: 100%; display: block; padding-left: 2px; }
  .info-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
  .info-table td { border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 14px; }
  .info-label { width: 90px; background: #fafafa; text-align: center; font-weight: bold; }
  .section-title { font-weight: bold; font-size: 15px; margin: 12px 0 6px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
  .content-box { border: 1px solid #cbd5e1; padding: 10px 12px; min-height: 60px; white-space: pre-wrap; line-height: 1.8; background: #fff; }
  .signature-block { margin-top: 40px; display: flex; justify-content: space-between; gap: 20px; page-break-inside: avoid; flex-wrap: wrap; }
  .signature-col { flex: 1; min-width: 140px; }
  .signature-line-wrap { display: flex; align-items: baseline; gap: 10px; }
  .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
  .signature-line { flex: 1; display: inline-block; min-height: 36px; }
  .footer-date { margin-top: 20px; text-align: right; font-size: 14px; }
</style></head><body>
  <div class="print-page">
    <div class="print-header">
      <div class="header-left">
        <img src="${emblemUrl}" class="print-emblem" alt="院徽" />
        <div class="hospital-name">奶龙国第一人民医院</div>
      </div>
      <div class="header-right">
        <div>申请单号：${r.requestNo || ''}</div>
      </div>
    </div>
    <div class="print-title">${title}</div>
    <div class="print-subtitle">${titleEn}</div>

    <table class="info-table">
      <tr>
        <td class="info-label">患者姓名</td>
        <td style="width: 28%;">${r.patientName || ''}</td>
        <td class="info-label">性别</td>
        <td style="width: 22%;">${genderText}</td>
        <td class="info-label">年龄</td>
        <td style="width: 20%;">${r.patientAge || ''} 岁</td>
      </tr>
      <tr>
        <td class="info-label">申请科室</td>
        <td>${r.department || ''}</td>
        <td class="info-label">病房</td>
        <td>${r.ward || ''}</td>
        <td class="info-label">床号</td>
        <td>${r.bedNo || ''}</td>
      </tr>
    </table>

    <table class="info-table">
      <tr>
        <td class="info-label">ABO血型</td>
        <td style="width: 28%;">${r.bloodType || ''} 型</td>
        <td class="info-label">Rh血型</td>
        <td style="width: 22%;">${r.rhType || ''}</td>
        <td class="info-label">血红蛋白</td>
        <td style="width: 20%;">${r.hemoglobin || ''} g/L</td>
      </tr>
      <tr>
        <td class="info-label">血液成分</td>
        <td>${componentText}</td>
        <td class="info-label">申请数量</td>
        <td colspan="3">${r.quantity || 0} ${r.unit || '单位(U)'}</td>
      </tr>
    </table>

    <div class="section-title">临床诊断</div>
    <div class="content-box">${mode === 'issue' && r.auditOpinion ? r.auditOpinion : (r.indication ? r.indication.split('\n')[0] || '' : '')}</div>

    <div class="section-title">输血指征 / 输血原因</div>
    <div class="content-box" style="min-height: 80px;">${r.indication || ''}</div>

    ${mode === 'issue' ? `
    <div class="section-title">发血信息</div>
    <table class="info-table">
      <tr>
        <td class="info-label">发血日期</td>
        <td style="width: 40%;">${issueDate}</td>
        <td class="info-label">血袋号</td>
        <td>${r.bloodBagNo || ''}</td>
      </tr>
      <tr>
        <td class="info-label">发血人</td>
        <td>${r.issuedBy || ''}</td>
        <td class="info-label">取血人</td>
        <td>${r.transfusedBy || ''}</td>
      </tr>
    </table>
    ` : ''}

    <div class="signature-block">
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">申请医师签名：</span>
          <span class="signature-line"></span>
        </div>
      </div>
      ${mode === 'issue' ? `
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">发血人签名：</span>
          <span class="signature-line"></span>
        </div>
      </div>
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">取血人签名：</span>
          <span class="signature-line"></span>
        </div>
      </div>
      ` : `
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">审核医师签名：</span>
          <span class="signature-line"></span>
        </div>
      </div>
      `}
    </div>

    <div class="footer-date">日　　期：${mode === 'issue' ? issueDate : requestDate}</div>
  </div>
<script>
(function() {
  function doPrint() {
    try { window.focus(); window.print(); } catch(e) {}
  }
  if (document.readyState === 'complete') {
    setTimeout(doPrint, 150);
  } else {
    window.addEventListener('load', function() { setTimeout(doPrint, 150); });
  }
})();
<\/script>
</body></html>
`;
  };

  const handlePrint = (r: HisBloodRequest) => {
    toast.info('正在准备打印...');
    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    const htmlContent = buildPrintHtml(r, printMode);
    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
  };

  const handleExportImage = async () => {
    if (!selectedRecord) {
      toast.warning('没有可导出的输血申请单');
      return;
    }
    toast.info('正在生成图片...');
    try {
      const html = buildPrintHtml(selectedRecord, printMode);
      const container = document.createElement('div');
      container.innerHTML = html;
      const printNode = container.querySelector('.print-page') as HTMLElement | null;
      if (!printNode) {
        toast.error('导出图片失败：内容构建失败');
        return;
      }
      document.body.appendChild(container);
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
      container.style.visibility = 'hidden';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';

      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      try {
        const suffix = printMode === 'issue' ? '发血单' : '输血申请单';
        await exportA4PagedImages(printNode, { fileName: `${suffix}_${selectedRecord.patientName}` });
        toast.success('导出图片成功');
      } finally {
        if (container.parentNode) container.parentNode.removeChild(container);
      }
    } catch (e) {
      logger.error('输血申请单导出图片失败', e);
      toast.error('导出图片失败，请稍后重试');
    }
  };

  // iframe 预览渲染
  useEffect(() => {
    if (viewMode !== 'a4' || !detailOpen || !selectedRecord || !iframeRef.current) return;
    const iframe = iframeRef.current;
    const doc = iframe.contentDocument;
    if (!doc) return;
    const html = buildPrintHtml(selectedRecord, printMode);
    doc.open();
    doc.write(html);
    doc.close();
  }, [viewMode, detailOpen, selectedRecord, printMode]);

  const tabs: { key: BloodTab; label: string }[] = [
    { key: 'mine', label: '我的申请' },
    { key: 'pending_audit', label: '待审核' },
    { key: 'pending_issue', label: '待发血' },
    { key: 'completed', label: '已完成' },
    { key: 'all', label: '全部' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2b6cb0] flex items-center justify-center">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">输血申请</h1>
            <p className="text-sm text-slate-500">输血申请、审核与发血管理</p>
          </div>
        </div>
        <Button
          className="bg-[#2b6cb0] hover:bg-[#2c5282]"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="w-4 h-4 mr-1" /> 新建申请
        </Button>
      </div>

      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="flex gap-1">
            {tabs.map((t) => (
              <Button
                key={t.key}
                size="sm"
                variant={activeTab === t.key ? 'default' : 'ghost'}
                className="h-8 text-xs"
                style={activeTab === t.key ? { backgroundColor: '#2b6cb0' } : undefined}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </Button>
            ))}
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div className="relative flex-1 min-w-[200px] max-w-md ml-auto">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索申请单号 / 患者 / 血液成分"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            申请列表
            <Badge variant="secondary" className="text-xs">
              共 {filteredItems.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>申请单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>血液成分</TableHead>
                <TableHead>数量/单位</TableHead>
                <TableHead>血型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>申请医生</TableHead>
                <TableHead>申请时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
              {filteredItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">
                    {item.requestNo}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">
                    {item.patientName}
                  </TableCell>
                  <TableCell className="text-sm text-slate-700">
                    {BLOOD_COMPONENTS.find((c) => c.value === item.bloodComponent)?.label}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.quantity} {item.unit}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.bloodType || '-'} {item.rhType ? `(${item.rhType})` : ''}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${STATUS_COLORS[item.status]}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.requestingDoctor || '-'}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString('zh-CN')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => openDetail(item)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" /> 查看
                      </Button>
                      {item.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => handleAction('submit', item)}
                        >
                          提交
                        </Button>
                      )}
                      {item.status === 'pending_audit' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-amber-600 border-amber-200"
                          onClick={() => handleAction('audit_approve', item)}
                        >
                          审核
                        </Button>
                      )}
                      {item.status === 'approved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-purple-600 border-purple-200"
                          onClick={() => handleAction('issue', item)}
                        >
                          发血
                        </Button>
                      )}
                      {item.status === 'issued' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-emerald-600 border-emerald-200"
                          onClick={() => handleAction('transfuse', item)}
                        >
                          执行输血
                        </Button>
                      )}
                      {item.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-[#2b6cb0]"
                          onClick={() => openEdit(item)}
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" /> 编辑
                        </Button>
                      )}
                      {item.status !== 'transfused' && item.status !== 'cancelled' && item.status !== 'rejected' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-red-500"
                          onClick={() => handleAction('cancel', item)}
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新建申请 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建输血申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">患者信息 *</Label>
              <PatientSearchBar
                patient={formPatient}
                onSelect={handleFormPatientSelect}
                placeholder="搜索患者姓名/住院号/门诊号"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">性别</Label>
                <Select
                  value={form.patientGender}
                  onValueChange={(v) => setForm({ ...form, patientGender: v })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">男</SelectItem>
                    <SelectItem value="female">女</SelectItem>
                    <SelectItem value="other">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">年龄</Label>
                <Input
                  value={form.patientAge}
                  onChange={(e) => setForm({ ...form, patientAge: e.target.value })}
                  placeholder="岁"
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">住院号</Label>
                <Input
                  value={form.inpatientNo}
                  onChange={(e) => setForm({ ...form, inpatientNo: e.target.value })}
                  className="h-9"
                  placeholder="自动带出"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">科室</Label>
                <DepartmentSelect
                  value={selectedDeptId}
                  onChange={handleDepartmentChange}
                  placeholder="请选择科室"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">病房</Label>
                <Input
                  value={form.ward}
                  onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  className="h-9"
                  placeholder={form.department ? '请输入病区名称' : '请先选择科室'}
                  disabled={!form.department}
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">床号</Label>
                <BedSelect
                  value={selectedBedId}
                  onChange={handleBedChange}
                  department={form.department || undefined}
                  ward={form.ward || undefined}
                  placeholder={form.ward ? '请选择床位' : '请先选择病区'}
                  disabled={!form.ward}
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="text-sm font-medium text-slate-700 mb-3">血液信息</div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">ABO血型</Label>
                  <Select
                    value={form.bloodType}
                    onValueChange={(v) => setForm({ ...form, bloodType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_TYPES.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}型
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">Rh血型</Label>
                  <Select
                    value={form.rhType}
                    onValueChange={(v) => setForm({ ...form, rhType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RH_TYPES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血液成分</Label>
                  <Select
                    value={form.bloodComponent}
                    onValueChange={(v) =>
                      setForm({ ...form, bloodComponent: v as HisBloodComponentType })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_COMPONENTS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">数量</Label>
                  <Input
                    type="number"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">单位</Label>
                  <Input
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="h-9"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血红蛋白 (g/L)</Label>
                  <Input
                    value={form.hemoglobin}
                    onChange={(e) => setForm({ ...form, hemoglobin: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">申请医生</Label>
                  <DoctorSelect
                    value={requestingDoctorId}
                    onChange={handleRequestingDoctorChange}
                    placeholder={form.department ? '请选择申请医生' : '请先选择科室'}
                    deptFilter={form.department || undefined}
                    disabled={!form.department}
                  />
                  {form.requestingDoctorTitle && (
                    <div className="text-xs text-slate-400 mt-1">职称：{form.requestingDoctorTitle}</div>
                  )}
                </div>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">输血指征</Label>
                <Textarea
                  value={form.indication}
                  onChange={(e) => setForm({ ...form, indication: e.target.value })}
                  rows={3}
                  placeholder="请描述输血指征"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending || !form.patientName}
            >
              {createMutation.isPending ? '创建中...' : '创建申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑申请对话框 */}
      <Dialog open={editOpen} onOpenChange={(o) => { if (!o) { setEditOpen(false); resetForm(); } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑输血申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">患者姓名</Label>
              <Input
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                className="h-9"
                readOnly
              />
            </div>
            <div className="border-t border-slate-200 pt-4">
              <div className="text-sm font-medium text-slate-700 mb-3">血液信息</div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">ABO血型</Label>
                  <Select
                    value={form.bloodType}
                    onValueChange={(v) => setForm({ ...form, bloodType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_TYPES.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}型
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">Rh血型</Label>
                  <Select
                    value={form.rhType}
                    onValueChange={(v) => setForm({ ...form, rhType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RH_TYPES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血液成分</Label>
                  <Select
                    value={form.bloodComponent}
                    onValueChange={(v) =>
                      setForm({ ...form, bloodComponent: v as HisBloodComponentType })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_COMPONENTS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">数量</Label>
                  <Input
                    type="number"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">单位</Label>
                  <Input
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="h-9"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血红蛋白 (g/L)</Label>
                  <Input
                    value={form.hemoglobin}
                    onChange={(e) => setForm({ ...form, hemoglobin: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">申请医生</Label>
                  <Input
                    value={form.requestingDoctor}
                    onChange={(e) => setForm({ ...form, requestingDoctor: e.target.value })}
                    className="h-9"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">输血指征 / 输血原因</Label>
                <Textarea
                  value={form.indication}
                  onChange={(e) => setForm({ ...form, indication: e.target.value })}
                  rows={4}
                  placeholder="请描述输血指征和原因"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditOpen(false); resetForm(); }}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => editMutation.mutate()}
              disabled={editMutation.isPending || !form.patientName}
            >
              {editMutation.isPending ? '保存中...' : '保存修改'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情 */}
      <Dialog open={detailOpen} onOpenChange={(o) => { setDetailOpen(o); if (!o) { setViewMode('dialog'); setPrintMode('request'); } }}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>输血申请详情</span>
              {selectedRecord && (
                <Badge
                  variant="secondary"
                  className={`text-xs ${STATUS_COLORS[selectedRecord.status]}`}
                >
                  {STATUS_LABELS[selectedRecord.status]}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2 mb-3">
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={viewMode === 'dialog' ? 'default' : 'ghost'}
                className="h-7 text-xs"
                style={viewMode === 'dialog' ? { backgroundColor: '#2b6cb0' } : undefined}
                onClick={() => setViewMode('dialog')}
              >
                <FileText className="w-3.5 h-3.5 mr-1" /> 详情
              </Button>
              <Button
                size="sm"
                variant={viewMode === 'a4' ? 'default' : 'ghost'}
                className="h-7 text-xs"
                style={viewMode === 'a4' ? { backgroundColor: '#2b6cb0' } : undefined}
                onClick={() => setViewMode('a4')}
              >
                <Eye className="w-3.5 h-3.5 mr-1" /> A4 查看
              </Button>
            </div>
            {viewMode === 'a4' && selectedRecord && selectedRecord.status === 'issued' && (
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant={printMode === 'request' ? 'outline' : 'ghost'}
                  className="h-7 text-xs"
                  onClick={() => setPrintMode('request')}
                >
                  申请单
                </Button>
                <Button
                  size="sm"
                  variant={printMode === 'issue' ? 'default' : 'ghost'}
                  className="h-7 text-xs"
                  style={printMode === 'issue' ? { backgroundColor: '#2b6cb0' } : undefined}
                  onClick={() => setPrintMode('issue')}
                >
                  发血单
                </Button>
              </div>
            )}
          </div>

          {selectedRecord && viewMode === 'dialog' && (
            <div className="space-y-4 text-sm overflow-y-auto flex-1 min-h-0">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-slate-500 text-xs mb-1">申请单号</div>
                  <div className="font-mono text-slate-800">{selectedRecord.requestNo}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">申请时间</div>
                  <div className="text-slate-800">
                    {new Date(selectedRecord.createdAt).toLocaleString('zh-CN')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">申请医生</div>
                  <div className="text-slate-800">{selectedRecord.requestingDoctor || '-'}</div>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <div className="text-sm font-medium text-slate-700 mb-2">患者信息</div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-slate-500 text-xs mb-1">姓名</div>
                    <div className="text-slate-800">{selectedRecord.patientName}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">性别</div>
                    <div className="text-slate-800">
                      {selectedRecord.patientGender === 'male' ? '男' : '女'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">年龄</div>
                    <div className="text-slate-800">{selectedRecord.patientAge || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">科室</div>
                    <div className="text-slate-800">{selectedRecord.department || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">病房</div>
                    <div className="text-slate-800">{selectedRecord.ward || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">床号</div>
                    <div className="text-slate-800">{selectedRecord.bedNo || '-'}</div>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <div className="text-sm font-medium text-slate-700 mb-2">血液信息</div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血型</div>
                    <div className="text-slate-800">{selectedRecord.bloodType || '-'}型</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">Rh</div>
                    <div className="text-slate-800">{selectedRecord.rhType || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血红蛋白</div>
                    <div className="text-slate-800">{selectedRecord.hemoglobin || '-'} g/L</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血液成分</div>
                    <div className="text-slate-800">
                      {BLOOD_COMPONENTS.find((c) => c.value === selectedRecord.bloodComponent)?.label}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">数量</div>
                    <div className="text-slate-800">
                      {selectedRecord.quantity} {selectedRecord.unit}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血袋号</div>
                    <div className="text-slate-800">{selectedRecord.bloodBagNo || '-'}</div>
                  </div>
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-xs mb-1">输血指征</div>
                <div className="text-slate-800">{selectedRecord.indication || '-'}</div>
              </div>
              {selectedRecord.auditOpinion && (
                <div className="border-t border-slate-200 pt-3">
                  <div className="text-slate-500 text-xs mb-1">
                    审核意见（{selectedRecord.auditDoctor}）
                  </div>
                  <div className="text-slate-800">{selectedRecord.auditOpinion}</div>
                </div>
              )}
              {selectedRecord.transfusionReaction && (
                <div className="border-t border-slate-200 pt-3">
                  <div className="text-slate-500 text-xs mb-1">输血反应</div>
                  <div className="text-slate-800">{selectedRecord.transfusionReaction}</div>
                </div>
              )}
            </div>
          )}

          {selectedRecord && viewMode === 'a4' && (
            <div className="flex-1 min-h-0 bg-slate-200 rounded-md overflow-hidden" style={{ minHeight: 500 }}>
              <iframe
                ref={iframeRef}
                title="输血申请单 A4 预览"
                style={{ width: '100%', height: '100%', minHeight: 500, border: 'none', background: '#fff' }}
                srcDoc={buildPrintHtml(selectedRecord, printMode)}
              />
            </div>
          )}

          <DialogFooter className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
            {selectedRecord && (
              <>
                <Button variant="outline" onClick={handleExportImage}>
                  <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
                </Button>
                <Button onClick={() => selectedRecord && handlePrint(selectedRecord)}>
                  <Printer className="w-4 h-4 mr-1" /> 打印
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 操作对话框 */}
      <Dialog open={actionDialog.open} onOpenChange={(o) => !o && setActionDialog({ type: '', open: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog.type === 'submit' && '提交审核'}
              {actionDialog.type === 'audit_approve' && '输血科审核（通过）'}
              {actionDialog.type === 'audit_reject' && '输血科审核（拒绝）'}
              {actionDialog.type === 'issue' && '发血确认'}
              {actionDialog.type === 'transfuse' && '执行输血'}
              {actionDialog.type === 'cancel' && '取消申请'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {(actionDialog.type === 'audit_approve' || actionDialog.type === 'audit_reject') && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">审核医师</Label>
                  <Input
                    value={actionForm.auditDoctor || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, auditDoctor: e.target.value })
                    }
                    placeholder="请输入审核医师姓名"
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">审核意见</Label>
                  <Textarea
                    value={actionForm.auditOpinion || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, auditOpinion: e.target.value })
                    }
                    rows={3}
                    placeholder="请输入审核意见"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'issue' && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">发血人</Label>
                  <Input
                    value={actionForm.issuedBy || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, issuedBy: e.target.value })
                    }
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血袋号</Label>
                  <Input
                    value={actionForm.bloodBagNo || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, bloodBagNo: e.target.value })
                    }
                    placeholder="请输入血袋编号"
                    className="h-9"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'transfuse' && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">执行人</Label>
                  <Input
                    value={actionForm.transfusedBy || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, transfusedBy: e.target.value })
                    }
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">输血反应</Label>
                  <Textarea
                    value={actionForm.transfusionReaction || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, transfusionReaction: e.target.value })
                    }
                    rows={3}
                    placeholder="如有输血反应请填写，无则留空"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'submit' && (
              <p className="text-sm text-slate-600">确定提交输血申请？提交后将进入输血科审核。</p>
            )}
            {actionDialog.type === 'cancel' && (
              <p className="text-sm text-slate-600">确定取消该输血申请？取消后不可恢复。</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog({ type: '', open: false })}>
              取消
            </Button>
            <Button
              className={
                actionDialog.type === 'cancel'
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-[#2b6cb0] hover:bg-[#2c5282]'
              }
              onClick={confirmAction}
              disabled={isActionPending}
            >
              <Check className="w-4 h-4 mr-1" /> 确认
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
