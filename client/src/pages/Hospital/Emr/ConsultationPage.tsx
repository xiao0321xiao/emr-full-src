import type { CSSProperties } from 'react';
import { useState, useMemo, useCallback } from 'react';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { SECTION_EN_MAP, BilingualTitle, buildBilingualTitleHtml, buildSectionTitleCnHtml, EMR_SECTION_TITLE_CSS } from './utils/section-titles';
import { Image } from '@client/src/components/ui/image';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { Spinner } from '@client/src/components/ui/spinner';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  MessageSquare,
  Plus,
  Search,
  Eye,
  X,
  Check,
  Printer,
  Image as ImageIcon,
  FileText,
  Edit3,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { DepartmentSelect } from '@client/src/components/selectors';
import PatientSearchBar from '@client/src/components/PatientSearchBar';
import type { PatientInfo } from '@client/src/services/patient-service';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { Badge } from '@client/src/components/ui/badge';
import DoctorSelect from '@client/src/components/DoctorSelect';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import type { Doctor } from '@client/src/data/doctors';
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
  listConsultations,
  createConsultation,
  updateConsultation,
  submitConsultation,
  replyConsultation,
  cancelConsultation,
  deleteConsultation,
} from '@client/src/api/his';
import type {
  HisConsultation,
  HisConsultationStatus,
  HisConsultationType,
} from '@shared/api.interface';

type ConsultationTab = 'mine' | 'pending_reply' | 'completed' | 'all';

const STATUS_LABELS: Record<HisConsultationStatus, string> = {
  draft: '草稿',
  pending_reply: '待回复',
  replied: '已回复',
  cancelled: '已取消',
};

const STATUS_COLORS: Record<HisConsultationStatus, string> = {
  draft: 'bg-slate-100 text-slate-600',
  pending_reply: 'bg-amber-100 text-amber-700',
  replied: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const CONSULTATION_TYPES: { value: HisConsultationType; label: string }[] = [
  { value: 'general', label: '普通会诊' },
  { value: 'specialty', label: '专科会诊' },
  { value: 'emergency', label: '急诊会诊' },
  { value: 'mdt', label: '多学科会诊' },
  { value: 'remote', label: '远程会诊' },
];

// A4 打印内容样式（与手术记录详情 view 保持一致）
const consLabelStyle: CSSProperties = {
  border: '1px solid #000',
  padding: '4px 6px',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap',
  height: 34,
  textAlign: 'center',
  fontWeight: 'bold',
  background: 'transparent',
  fontSize: 13,
  fontFamily: '"Songti SC", "SimSun", "宋体", serif',
};

const consValueStyle: CSSProperties = {
  border: '1px solid #000',
  padding: '4px 6px',
  verticalAlign: 'middle',
  textAlign: 'center',
  whiteSpace: 'nowrap',
  fontSize: 13,
  fontFamily: '"Songti SC", "SimSun", "宋体", serif',
};

const consSectionDividerStyle: CSSProperties = {
  borderBottom: '1px solid #ccc',
  marginBottom: 6,
};

const consContentBoxStyle: CSSProperties = {
  border: '1px solid #cbd5e1',
  padding: '8px 12px',
  minHeight: 56,
  whiteSpace: 'pre-wrap',
  lineHeight: 1.8,
  background: '#fff',
  fontSize: 13,
  fontFamily: '"Songti SC", "SimSun", "宋体", serif',
  color: '#000',
};

function ConsultationPrintContent({ record }: { record: HisConsultation }) {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const genderText = record.patientGender === 'male' ? '男' : record.patientGender === 'female' ? '女' : '';
  const typeText = CONSULTATION_TYPES.find((t) => t.value === record.consultationType)?.label || '';
  const formatDate = (iso: string | undefined): string => {
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const requestDate = formatDate(record.createdAt);
  const replyDate = formatDate(record.repliedAt);
  const requestDoctorSig = record.requestingDoctor
    ? getSignatureByName(record.requestingDoctor, 'doctor')
    : '';
  const consultantDoctorSig = record.consultantDoctor
    ? getSignatureByName(record.consultantDoctor, 'doctor')
    : '';

  return (
    <div style={{ position: 'relative' }}>
      <PrintDocumentHeader
        hospitalName={hospitalName}
        hospitalEn={hospitalEnName}
        title="会 诊 单"
        cnFontSize={22}
        cnLetterSpacing="2px"
        enFontSize={11}
        enLetterSpacing="1.5px"
        titleFontSize={20}
        titleLetterSpacing="0.15em"
        hospitalBlockWidth={340}
        subtitleContent={null}
        rightContent={null}
      />

      {/* 会诊单号 + 类型：横排 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px 0 8px', fontSize: 14, fontFamily: '"SimSun", "宋体", serif', color: '#000' }}>
        <span style={{ whiteSpace: 'nowrap' }}>会诊单号：{record.requestNo || ''}</span>
        <span style={{ whiteSpace: 'nowrap' }}>类型：{typeText}</span>
      </div>

      {/* 信息表格 */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', margin: '0 auto' }}>
        <tbody>
          <tr>
            <td style={consLabelStyle}>申请科室</td>
            <td style={consValueStyle}>{record.fromDepartment || ''}</td>
            <td style={consLabelStyle}>申请日期</td>
            <td style={consValueStyle}>{requestDate}</td>
            <td style={consLabelStyle}>被邀科室</td>
            <td style={consValueStyle}>{record.toDepartment || ''}</td>
            <td style={consLabelStyle}>医师</td>
            <td style={consValueStyle}>{record.requestingDoctor || ''}</td>
          </tr>
          <tr>
            <td style={consLabelStyle}>患者姓名</td>
            <td style={consValueStyle}>{record.patientName || ''}</td>
            <td style={consLabelStyle}>性别</td>
            <td style={consValueStyle}>{genderText}</td>
            <td style={consLabelStyle}>年龄</td>
            <td style={{ ...consValueStyle }} colSpan={3}>{record.patientAge || ''} 岁</td>
          </tr>
          <tr>
            <td style={consLabelStyle}>会诊时间</td>
            <td style={{ ...consValueStyle, whiteSpace: 'normal' }} colSpan={4}>{record.consultationDate || ''} {record.consultationTime || ''}</td>
            <td style={consLabelStyle}>会诊地点</td>
            <td style={consValueStyle} colSpan={2}>{record.consultationPlace || ''}</td>
          </tr>
        </tbody>
      </table>

      <BilingualTitle cn="诊断" level={2} />
      <div style={consSectionDividerStyle} />
      <div style={{ ...consContentBoxStyle, minHeight: 56 }}>{record.diagnosis || ''}</div>

      <BilingualTitle cn="会诊目的" level={2} />
      <div style={consSectionDividerStyle} />
      <div style={{ ...consContentBoxStyle, minHeight: 60 }}>{record.consultationReason || ''}</div>

      <BilingualTitle cn="病情摘要" level={2} />
      <div style={consSectionDividerStyle} />
      <div style={{ ...consContentBoxStyle, minHeight: 80 }}>{record.conditionSummary || ''}</div>

      <BilingualTitle cn="会诊意见" level={2} />
      <div style={consSectionDividerStyle} />
      <div style={{ ...consContentBoxStyle, minHeight: 120 }}>{record.replyContent || ''}</div>

      {/* 签名区 */}
      <div style={{ marginTop: 36, display: 'flex', justifyContent: 'space-between', gap: 40 }}>
        {[
          { label: '申请医师签名', name: record.requestingDoctor, date: requestDate, sig: requestDoctorSig },
          { label: '会诊医师签名', name: record.consultantDoctor, date: replyDate, sig: consultantDoctorSig },
        ].map((item, idx) => (
          <div key={idx} style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
              <span style={{
                flexShrink: 0,
                width: 120,
                whiteSpace: 'nowrap',
                fontSize: 13,
                fontWeight: 'normal',
                color: '#000',
                fontFamily: '"SimSun", "宋体", serif',
                textAlign: 'left',
              }}>
                {item.label}：
              </span>
              <div style={{
                flex: 1,
                borderBottom: '1px solid #000',
                minHeight: 32,
                position: 'relative',
                paddingBottom: 2,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: 6,
              }}>
                {item.sig ? (
                  <Image
                    src={item.sig}
                    alt={`${item.name}签名`}
                    style={{
                      maxHeight: 28,
                      maxWidth: 140,
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      opacity: 0.85,
                      background: 'transparent',
                      flexShrink: 0,
                    }}
                  />
                ) : null}
                {item.name && (
                  <span style={{
                    fontFamily: '"KaiTi", "楷体", serif',
                    fontSize: 18,
                    fontWeight: 'normal',
                    color: '#000',
                    lineHeight: 1.2,
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                    paddingBottom: 1,
                  }}>
                    {item.name}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 8 }}>
              <span style={{ flexShrink: 0, whiteSpace: 'nowrap', fontSize: 13, fontWeight: 'normal', color: '#000', fontFamily: '"SimSun", "宋体", serif', textAlign: 'left', width: 120 }}>
                日　　期：
              </span>
              <div style={{
                flex: 1,
                borderBottom: '1px solid #000',
                minHeight: 26,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 2,
              }}>
                <span style={{
                  fontFamily: '"SimSun", "宋体", serif',
                  fontSize: 13,
                  color: '#000',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.2,
                  paddingBottom: 1,
                  fontVariantNumeric: 'tabular-nums',
                }}>
                  {item.date || ''}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ConsultationPage() {
  const currentUser = useCurrentUserProfile();
  const { hospitalName, hospitalEnName } = useHospitalName();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<ConsultationTab>('mine');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HisConsultation | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<PatientInfo | null>(null);
  const [actionDialog, setActionDialog] = useState<{ type: string; open: boolean }>({ type: '', open: false });
  const [actionForm, setActionForm] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    patientName: '',
    patientGender: 'male',
    patientAge: '',
    fromDepartment: '',
    toDepartment: '',
    consultationType: 'general' as HisConsultationType,
    diagnosis: '',
    consultationReason: '',
    conditionSummary: '',
    requestingDoctor: '',
    requestingDoctorTitle: '',
    consultationDate: '',
    consultationTime: '',
    consultationPlace: '',
  });

  // 申请科室 & 被邀科室对应的科室 ID（用于 DepartmentSelect value）
  const [fromDeptId, setFromDeptId] = useState('');
  const [toDeptId, setToDeptId] = useState('');
  // 申请医生 ID（用于 DoctorSelect value）
  const [requestingDoctorId, setRequestingDoctorId] = useState('');
  // 回复医师 ID（用于 DoctorSelect value）
  const [consultantDoctorId, setConsultantDoctorId] = useState('');

  const tabStatusFilter = useMemo(() => {
    switch (activeTab) {
      case 'pending_reply':
        return ['pending_reply'];
      case 'completed':
        return ['replied'];
      default:
        return undefined;
    }
  }, [activeTab]);

  const { data, isLoading } = useQuery({
    queryKey: ['consultations', activeTab, search],
    queryFn: () =>
      listConsultations({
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
    mutationFn: () =>
      createConsultation({
        ...form,
        toDepartment: form.toDepartment || '相关科室',
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      toast.success('会诊申请创建成功');
      setFormOpen(false);
      resetForm();
    },
    onError: (err) => {
      logger.error('创建会诊申请失败', err);
      toast.error('创建失败');
    },
  });

  const submitMutation = useMutation({
    mutationFn: (id: string) => submitConsultation(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      toast.success('已提交');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('提交失败', err);
      toast.error('提交失败');
    },
  });

  const replyMutation = useMutation({
    mutationFn: (id: string) =>
      replyConsultation(id, {
        consultantDoctor: actionForm.consultantDoctor || '会诊医师',
        replyContent: actionForm.replyContent || '',
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      toast.success('会诊已回复');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('回复失败', err);
      toast.error('回复失败');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelConsultation(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      toast.success('已取消');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('取消失败', err);
      toast.error('取消失败');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteConsultation(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      toast.success('已删除');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('删除失败', err);
      toast.error('删除失败');
    },
  });

  const resetForm = () => {
    setForm({
      patientName: '',
      patientGender: 'male',
      patientAge: '',
      fromDepartment: '',
      toDepartment: '',
      consultationType: 'general' as HisConsultationType,
      diagnosis: '',
      consultationReason: '',
      conditionSummary: '',
      requestingDoctor: '',
      requestingDoctorTitle: '',
      consultationDate: '',
      consultationTime: '',
      consultationPlace: '',
    });
    setFromDeptId('');
    setToDeptId('');
    setRequestingDoctorId('');
    setSelectedPatient(null);
  };

  // ===== 打开新建/编辑弹窗 =====
  const openCreate = () => {
    setIsEditMode(false);
    setSelectedRecord(null);
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (record: HisConsultation) => {
    setIsEditMode(true);
    setSelectedRecord(record);
    setForm({
      patientName: record.patientName,
      patientGender: record.patientGender || 'male',
      patientAge: record.patientAge || '',
      fromDepartment: record.fromDepartment || '',
      toDepartment: record.toDepartment || '',
      consultationType: record.consultationType || 'general',
      diagnosis: record.diagnosis || '',
      consultationReason: record.consultationReason || '',
      conditionSummary: record.conditionSummary || '',
      requestingDoctor: record.requestingDoctor || '',
      requestingDoctorTitle: '',
      consultationDate: record.consultationDate || '',
      consultationTime: record.consultationTime || '',
      consultationPlace: record.consultationPlace || '',
    });
    setSelectedPatient({
      id: record.id,
      name: record.patientName,
      gender: record.patientGender === 'male' ? '男' : record.patientGender === 'female' ? '女' : '',
      age: record.patientAge ? `${record.patientAge} 岁` : '',
      type: record.inpatientId ? 'inpatient' : 'outpatient',
      department: record.fromDepartment || '',
      diagnosis: record.diagnosis || '',
    });
    setRequestingDoctorId('');
    const matchedFrom = record.fromDepartment
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.name === record.fromDepartment ||
            d.name.includes(record.fromDepartment) ||
            record.fromDepartment.includes(d.name),
        )
      : null;
    setFromDeptId(matchedFrom?.id || '');
    const matchedTo = record.toDepartment
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.name === record.toDepartment ||
            d.name.includes(record.toDepartment) ||
            record.toDepartment.includes(d.name),
        )
      : null;
    setToDeptId(matchedTo?.id || '');
    setFormOpen(true);
  };

  const editMutation = useMutation({
    mutationFn: () => {
      if (!selectedRecord) return Promise.reject(new Error('无记录'));
      return updateConsultation(selectedRecord.id, {
        consultationType: form.consultationType,
        toDepartment: form.toDepartment,
      diagnosis: form.diagnosis,
      consultationReason: form.consultationReason,
      conditionSummary: form.conditionSummary,
      consultationDate: form.consultationDate,
        consultationTime: form.consultationTime,
        consultationPlace: form.consultationPlace,
      });
    },
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consultations'] });
      toast.success('会诊申请更新成功');
      setFormOpen(false);
      resetForm();
    },
    onError: (err) => {
      logger.error('更新会诊申请失败', err);
      toast.error('更新失败');
    },
  });

  // 患者选择联动：自动回填性别/年龄/科室/病区/床号/诊断等
  const handlePatientSelect = (patient: PatientInfo) => {
    setSelectedPatient(patient);
    const genderCode = patient.gender === '女' ? 'female' : patient.gender === '男' ? 'male' : 'other';
    // 尝试匹配科室 ID（用于 DepartmentSelect 回显）
    const deptName = patient.department || patient.clinicDept || '';
    const matchedDept = deptName
      ? EXTRA_DEPARTMENTS.find(
          (d) =>
            d.name === deptName ||
            d.name.includes(deptName) ||
            deptName.includes(d.name),
        )
      : null;
    const ageStr = patient.age ? patient.age.replace(/\s*岁\s*/, '') : '';
    setForm((prev) => ({
      ...prev,
      patientName: patient.name,
      patientGender: genderCode as 'male' | 'female' | 'other',
      patientAge: ageStr,
      fromDepartment: deptName || prev.fromDepartment,
      diagnosis: patient.diagnosis || prev.diagnosis,
    }));
    if (matchedDept) {
      setFromDeptId(matchedDept.id);
    }
  };

  // 自动摘要：从患者入院记录/病程记录提取前 300 字
  const handleAutoSummary = useCallback(() => {
    if (!selectedPatient) {
      toast.warning('请先选择患者');
      return;
    }
    // 从已有的患者信息/诊断/现病史拼接摘要
    const parts: string[] = [];
    if (form.diagnosis) parts.push(`诊断：${form.diagnosis}`);
    if (form.consultationReason) parts.push(`会诊目的：${form.consultationReason}`);
    const summary = parts.length > 0
      ? parts.join('\n')
      : '患者目前诊断待明确，需进一步完善相关检查及专科会诊协助诊疗。';
    const truncated = summary.length > 300 ? summary.slice(0, 300) + '...' : summary;
    setForm((prev) => ({ ...prev, conditionSummary: truncated }));
    toast.success('已生成病情摘要，可继续编辑');
  }, [selectedPatient, form.diagnosis, form.consultationReason]);

  // 申请科室选择回调
  const handleFromDeptChange = (dept: { id: string; name: string }) => {
    setFromDeptId(dept.id);
    setForm((prev) => ({ ...prev, fromDepartment: dept.name }));
  };

  // 被邀科室选择回调
  const handleToDeptChange = (dept: { id: string; name: string }) => {
    setToDeptId(dept.id);
    setForm((prev) => ({ ...prev, toDepartment: dept.name }));
  };

  // 申请医生选择回调：自动填充姓名和职称
  const handleRequestingDoctorChange = (doctor: Doctor | null) => {
    setRequestingDoctorId(doctor?.id || '');
    setForm({
      ...form,
      requestingDoctor: doctor?.name || '',
      requestingDoctorTitle: doctor?.title || '',
    });
  };

  // 回复医师选择回调
  const handleConsultantDoctorChange = (doctor: Doctor | null) => {
    setConsultantDoctorId(doctor?.id || '');
    setActionForm({
      ...actionForm,
      consultantDoctor: doctor?.name || '',
      consultantDoctorTitle: doctor?.title || '',
    });
  };

  const openDetail = (record: HisConsultation) => {
    setSelectedRecord(record);
    setDetailOpen(true);
  };

  const handleAction = (type: string, record: HisConsultation) => {
    setSelectedRecord(record);
    setActionForm({});
    setConsultantDoctorId('');
    setActionDialog({ type, open: true });
  };

  const confirmAction = () => {
    if (!selectedRecord) return;
    switch (actionDialog.type) {
      case 'submit':
        submitMutation.mutate(selectedRecord.id);
        break;
      case 'reply':
        replyMutation.mutate(selectedRecord.id);
        break;
      case 'cancel':
        cancelMutation.mutate(selectedRecord.id);
        break;
      case 'delete':
        deleteMutation.mutate(selectedRecord.id);
        break;
    }
  };

  const isActionPending =
    submitMutation.isPending ||
    replyMutation.isPending ||
    cancelMutation.isPending ||
    deleteMutation.isPending;

  // ===== A4 文档版式 =====
  const buildPrintHtml = (r: HisConsultation): string => {
    const genderText = r.patientGender === 'male' ? '男' : r.patientGender === 'female' ? '女' : '';
    const typeText = CONSULTATION_TYPES.find((t) => t.value === r.consultationType)?.label || '';
    const formatDate = (iso: string | undefined) => {
      if (!iso) return '';
      const d = new Date(iso);
      const pad = (n: number) => n.toString().padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    const requestDate = formatDate(r.createdAt);
    const replyDate = formatDate(r.repliedAt);
    const requestDoctorSig = r.requestingDoctor
      ? getSignatureByName(r.requestingDoctor, 'doctor')
      : '';
    const consultantDoctorSig = r.consultantDoctor
      ? getSignatureByName(r.consultantDoctor, 'doctor')
      : '';
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;

    const sigLabelWidth = 120;

    const buildSigCol = (label: string, name: string, sigUrl: string, date: string) => `
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;">
        <div style="display:flex;align-items:flex-end;width:100%;">
          <span style="flex-shrink:0;width:${sigLabelWidth}px;white-space:nowrap;font-size:14px;font-weight:normal;color:#000;font-family:'SimSun','宋体',serif;text-align:left;">
            ${label}：
          </span>
          <div style="flex:1;border-bottom:1px solid #000;min-height:36px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px;overflow:visible;">
            ${sigUrl
              ? `<div style="display:flex;align-items:flex-end;gap:6px;justify-content:center;">
                  <img src="${sigUrl}" alt="${name}签名" style="max-height:32px;max-width:140px;width:auto;height:auto;object-fit:contain;opacity:0.9;background:transparent;flex-shrink:0;" />
                  ${name ? `<span style="font-family:'KaiTi','楷体',serif;font-size:16px;color:#000;flex-shrink:0;white-space:nowrap;line-height:1.2;padding-bottom:1px;">${name}</span>` : ''}
                 </div>`
              : name
                ? `<span style="font-family:'KaiTi','楷体',serif;font-size:20px;color:#000;flex-shrink:0;white-space:nowrap;line-height:1.2;padding-bottom:2px;">${name}</span>`
                : ''}
          </div>
        </div>
        <div style="display:flex;align-items:flex-end;margin-top:8px;width:100%;">
          <span style="flex-shrink:0;width:${sigLabelWidth}px;white-space:nowrap;font-size:14px;font-weight:normal;color:#000;font-family:'SimSun','宋体',serif;text-align:left;">
            日　　期：
          </span>
          <div style="flex:1;border-bottom:1px solid #000;min-height:28px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2px;">
            <span style="font-family:'SimSun','宋体',serif;font-size:14px;color:#000;flex-shrink:0;white-space:nowrap;line-height:1.2;padding-bottom:2px;font-variant-numeric:tabular-nums;">
              ${date}
            </span>
          </div>
        </div>
      </div>
    `;

    const sectionTitle = (cn: string) => `
      <div style="font-weight:bold;font-size:15px;margin:14px 0 8px;border-bottom:1px solid #000;padding-bottom:4px;font-family:'SimHei','微软雅黑','黑体',sans-serif;">${cn}</div>
    `;

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>会诊单 - ${r.patientName}</title>
<style>
  ${PRINT_HEADER_CSS}
  @page { size: A4; margin: 0; }
  body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  .print-page { position: relative; width: 210mm; padding: 20mm 18mm; box-sizing: border-box; background: #fff; page-break-after: always; }
  .info-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed; }
  .info-table th, .info-table td { border: 1px solid #000; padding: 6px 8px; font-size: 14px; text-align: center; vertical-align: middle; min-height: 36px; font-family: "SimSun", "宋体", serif; word-break: break-word; overflow-wrap: anywhere; }
  .info-table td.info-label { font-weight: bold; background: transparent; white-space: nowrap; }
  .info-table td.cell-wrap { white-space: normal; }
  .consult-meta-row { display: flex; justify-content: space-between; align-items: center; margin: 10px 0 8px; font-size: 14px; font-family: "SimSun", "宋体", serif; color: #000; }
  .consult-meta-row .meta-left, .consult-meta-row .meta-right { white-space: nowrap; }
  .content-box { border: 1px solid #000; padding: 10px 12px; min-height: 60px; white-space: pre-wrap; line-height: 1.8; background: #fff; }
  .signature-block { margin-top: 40px; display: flex; justify-content: space-between; gap: 40px; page-break-inside: auto; width: 100%; }
</style></head><body>
  <div class="print-page">
    ${buildPrintHeaderHtml({
      emblemUrl,
      title: '会 诊 单',
      titleEn: '',
      titleLetterSpacing: '0.15em',
      showDivider: true,
      dividerWidth: '2px',
      hospitalBlockWidth: 380,
    })}

    <div class="consult-meta-row">
      <span class="meta-left">会诊单号：${r.requestNo || ''}</span>
      <span class="meta-right">类型：${typeText}</span>
    </div>

    <table class="info-table">
      <tr>
        <td class="info-label">申请科室</td>
        <td>${r.fromDepartment || ''}</td>
        <td class="info-label">申请日期</td>
        <td>${requestDate}</td>
        <td class="info-label">被邀科室</td>
        <td>${r.toDepartment || ''}</td>
        <td class="info-label">医师</td>
        <td>${r.requestingDoctor || ''}</td>
      </tr>
      <tr>
        <td class="info-label">患者姓名</td>
        <td>${r.patientName || ''}</td>
        <td class="info-label">性别</td>
        <td>${genderText}</td>
        <td class="info-label">年龄</td>
        <td colspan="3">${r.patientAge || ''} 岁</td>
      </tr>
      <tr>
        <td class="info-label">会诊时间</td>
        <td class="cell-wrap" colspan="4">${r.consultationDate || ''} ${r.consultationTime || ''}</td>
        <td class="info-label">会诊地点</td>
        <td colspan="2">${r.consultationPlace || ''}</td>
      </tr>
    </table>

    ${sectionTitle('诊断')}
    <div class="content-box">${r.diagnosis || ''}</div>

    ${sectionTitle('会诊目的')}
    <div class="content-box" style="min-height: 60px;">${r.consultationReason || ''}</div>

    ${sectionTitle('病情摘要')}
    <div class="content-box" style="min-height: 80px;">${r.conditionSummary || ''}</div>

    ${sectionTitle('会诊意见')}
    <div class="content-box" style="min-height: 120px;">${r.replyContent || ''}</div>

    <div class="signature-block">
      ${buildSigCol('申请医师签名', r.requestingDoctor || '', requestDoctorSig, requestDate)}
      ${buildSigCol('会诊医师签名', r.consultantDoctor || '', consultantDoctorSig, replyDate)}
    </div>
  </div>
</body></html>
`;
  };

  const handlePrint = (r: HisConsultation) => {
    printDocument(buildPrintHtml(r), '会诊单打印');
  };

  const handleExportImage = async () => {
    if (!selectedRecord) {
      toast.warning('没有可导出的会诊单');
      return;
    }
    toast.info('正在生成图片...');
    try {
      const html = buildPrintHtml(selectedRecord);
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

      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `${selectedRecord.patientName || '患者'}_会诊单_${dateStr}`;
      const { exportA4PagedImages } = await import('@client/src/utils/export-a4-image');
      try {
        await exportA4PagedImages(printNode, { fileName });
        toast.success('导出图片成功');
      } finally {
        if (container.parentNode) container.parentNode.removeChild(container);
      }
    } catch (e) {
      logger.error('会诊单导出图片失败', e);
      toast.error('导出图片失败，请稍后重试');
    }
  };

  const handleExportTemplate = async () => {
    toast.info('正在生成模板图片...');
    try {
      const emptyRecord: HisConsultation = {
        id: '',
        requestNo: '',
        consultationType: 'general',
        patientName: '',
        patientGender: '',
        patientAge: '',
        fromDepartment: '',
        toDepartment: '',
        diagnosis: '',
        consultationReason: '',
        requestingDoctor: '',
        status: 'draft',
        consultantDoctor: '',
        replyContent: '',
        createdAt: '',
        updatedAt: '',
      };
      const html = buildPrintHtml(emptyRecord);
      const container = document.createElement('div');
      container.innerHTML = html;
      const printNode = container.querySelector('.print-page') as HTMLElement | null;
      if (!printNode) {
        toast.error('导出模板失败：内容构建失败');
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
        await exportA4PagedImages(printNode, { fileName: '会诊单-模板' });
        toast.success('导出模板成功');
      } finally {
        if (container.parentNode) container.parentNode.removeChild(container);
      }
    } catch (e) {
      logger.error('会诊单导出模板失败', e);
      toast.error('导出模板失败，请稍后重试');
    }
  };

  const tabs: { key: ConsultationTab; label: string }[] = [
    { key: 'mine', label: '我发起的' },
    { key: 'pending_reply', label: '待我回复' },
    { key: 'completed', label: '已完成' },
    { key: 'all', label: '全部' },
  ];

  return (
    <div className="space-y-4">
      <PatientSearchBar
        patient={selectedPatient}
        onSelect={handlePatientSelect}
        showArrow
        className="rounded-lg shadow-sm"
      />
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2b6cb0] flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">会诊申请</h1>
            <p className="text-sm text-slate-500">院内会诊申请与回复管理</p>
          </div>
        </div>
        <Button
          className="bg-[#2b6cb0] hover:bg-[#2c5282]"
          onClick={openCreate}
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
              placeholder="搜索申请单号 / 患者 / 科室"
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
            会诊列表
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
                <TableHead>申请科室</TableHead>
                <TableHead>被邀科室</TableHead>
                <TableHead>类型</TableHead>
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
                  <TableCell className="text-sm text-slate-600">
                    {item.fromDepartment || '-'}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.toDepartment || '-'}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {CONSULTATION_TYPES.find((t) => t.value === item.consultationType)?.label}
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
                      {(activeTab === 'mine') && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-[#2b6cb0]"
                          onClick={() => openEdit(item)}
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" /> 重新编辑
                        </Button>
                      )}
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
                      {item.status === 'pending_reply' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-amber-600 border-amber-200"
                          onClick={() => handleAction('reply', item)}
                        >
                          回复
                        </Button>
                      )}
                      {item.status !== 'replied' && item.status !== 'cancelled' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-red-500"
                          onClick={() => handleAction('cancel', item)}
                          title="取消申请"
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      {activeTab === 'mine' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleAction('delete', item)}
                          title="删除"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* 新建 / 编辑会诊申请（共用弹窗） */}
      <A4DocumentDialog
        open={formOpen}
        onOpenChange={(o) => { if (!o) { setFormOpen(false); resetForm(); } }}
        title={isEditMode ? '编辑会诊申请' : '新建会诊申请'}
        paperPadding="15mm 18mm"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setFormOpen(false); resetForm(); }}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => {
                if (isEditMode) {
                  editMutation.mutate();
                } else {
                  createMutation.mutate();
                }
              }}
              disabled={
                (isEditMode ? editMutation.isPending : createMutation.isPending) ||
                !form.patientName ||
                !form.toDepartment ||
                (!isEditMode && !form.consultationReason)
              }
            >
              {isEditMode
                ? (editMutation.isPending ? '保存中...' : '保存修改')
                : (createMutation.isPending ? '创建中...' : '创建申请')}
            </Button>
          </>
        }
      >
        <div className="space-y-4" style={{ fontSize: 14 }}>
            <div>
              <Label className="text-sm text-slate-600 mb-1 block">患者信息 *</Label>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <PatientSearchBar
                  patient={selectedPatient}
                  onSelect={handlePatientSelect}
                  placeholder="点击搜索患者姓名 / 住院号 / 门诊号"
                />
              </div>
              {!isEditMode && (
                <p className="text-xs text-slate-400 mt-1.5">
                  选择患者后将自动回填性别、年龄、科室、诊断等信息
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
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
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">申请科室</Label>
                <DepartmentSelect
                  value={fromDeptId}
                  onChange={handleFromDeptChange}
                  placeholder="请选择申请科室"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">被邀科室 *</Label>
                <DepartmentSelect
                  value={toDeptId}
                  onChange={handleToDeptChange}
                  placeholder="请选择被邀科室"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">会诊类型</Label>
                <Select
                  value={form.consultationType}
                  onValueChange={(v) =>
                    setForm({ ...form, consultationType: v as HisConsultationType })
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CONSULTATION_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">申请医生</Label>
                  <DoctorSelect
                    value={requestingDoctorId || undefined}
                    onChange={handleRequestingDoctorChange}
                    placeholder="选择申请医生"
                    department={form.fromDepartment || undefined}
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">职称</Label>
                  <Input
                    value={form.requestingDoctorTitle}
                    readOnly
                    className="h-9 bg-slate-50 text-slate-600"
                    placeholder="选择医生后自动填充"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="text-sm font-medium text-slate-700 mb-3">会诊信息</div>
              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">诊断</Label>
                <IcdSearchInput
                  value={form.diagnosis}
                  onChange={(v) => setForm({ ...form, diagnosis: v })}
                  rows={1}
                  enableNumbering
                />
              </div>
              <div className="mb-3">
                <Label className="text-sm text-slate-600 mb-1 block">会诊理由 {!isEditMode && '*'}</Label>
                <Textarea
                  value={form.consultationReason}
                  onChange={(e) => setForm({ ...form, consultationReason: e.target.value })}
                  rows={3}
                  placeholder="请详细描述会诊目的和理由"
                />
              </div>
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <Label className="text-sm text-slate-600">病情摘要</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={handleAutoSummary}
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1" /> 自动摘要
                  </Button>
                </div>
                <Textarea
                  value={form.conditionSummary}
                  onChange={(e) => setForm({ ...form, conditionSummary: e.target.value })}
                  rows={4}
                  placeholder="请输入患者病情摘要，或点击右侧「自动摘要」从患者信息生成"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">会诊日期</Label>
                  <Input
                    type="date"
                    value={form.consultationDate}
                    onChange={(e) => setForm({ ...form, consultationDate: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">时间</Label>
                  <Input
                    type="time"
                    value={form.consultationTime}
                    onChange={(e) => setForm({ ...form, consultationTime: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">地点</Label>
                  <Input
                    value={form.consultationPlace}
                    onChange={(e) => setForm({ ...form, consultationPlace: e.target.value })}
                    placeholder="会诊地点"
                    className="h-9"
                  />
                </div>
              </div>
            </div>
          </div>
      </A4DocumentDialog>

      {/* 详情 - A4 样式 */}
      <A4DocumentDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title="会诊申请详情"
        titleBadge={
          selectedRecord && (
            <Badge
              variant="secondary"
              className={`text-xs ${STATUS_COLORS[selectedRecord.status]}`}
            >
              {STATUS_LABELS[selectedRecord.status]}
            </Badge>
          )
        }
        paperPadding="15mm 18mm"
        footerActions={
          <>
            {selectedRecord && activeTab === 'mine' && (
              <Button
                variant="outline"
                onClick={() => {
                  setDetailOpen(false);
                  setTimeout(() => selectedRecord && openEdit(selectedRecord), 50);
                }}
              >
                <Edit3 className="w-4 h-4 mr-1" /> 重新编辑
              </Button>
            )}
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button variant="outline" onClick={handleExportTemplate}>
              <FileText className="w-4 h-4 mr-1" /> 导出模板
            </Button>
            {selectedRecord && activeTab === 'mine' && (
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                onClick={() => {
                  setDetailOpen(false);
                  setTimeout(() => {
                    if (selectedRecord) handleAction('delete', selectedRecord);
                  }, 50);
                }}
              >
                <Trash2 className="w-4 h-4 mr-1" /> 删除
              </Button>
            )}
            <Button onClick={() => selectedRecord && handlePrint(selectedRecord)}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        {selectedRecord && (
          <iframe
            title="会诊单预览"
            srcDoc={buildPrintHtml(selectedRecord)}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              display: 'block',
              background: '#fff',
            }}
            onLoad={(e) => {
              const iframe = e.currentTarget;
              const doc = iframe.contentDocument;
              if (!doc) return;
              const page = doc.querySelector('.print-page') as HTMLElement | null;
              if (page) {
                iframe.style.height = page.offsetHeight + 20 + 'px';
              }
            }}
          />
        )}
      </A4DocumentDialog>

      {/* 操作对话框 */}
      <Dialog open={actionDialog.open} onOpenChange={(o) => !o && setActionDialog({ type: '', open: false })}>
        <DialogContent className="max-h-[calc(100vh-100px)] flex flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>
              {actionDialog.type === 'submit' && '提交会诊申请'}
              {actionDialog.type === 'reply' && '会诊回复'}
              {actionDialog.type === 'cancel' && '取消申请'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 overflow-y-auto flex-1 min-h-0 px-1">
            {actionDialog.type === 'reply' && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">回复医师</Label>
                  <DoctorSelect
                    value={consultantDoctorId || undefined}
                    onChange={handleConsultantDoctorChange}
                    placeholder="选择回复医师"
                    department={selectedRecord?.toDepartment || undefined}
                  />
                </div>
                {actionForm.consultantDoctorTitle && (
                  <div>
                    <Label className="text-sm text-slate-600 mb-1 block">职称</Label>
                    <Input
                      value={actionForm.consultantDoctorTitle}
                      readOnly
                      className="h-9 bg-slate-50 text-slate-600"
                    />
                  </div>
                )}
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">回复内容</Label>
                  <Textarea
                    value={actionForm.replyContent || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, replyContent: e.target.value })
                    }
                    rows={5}
                    placeholder="请输入会诊意见和回复内容"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'submit' && (
              <p className="text-sm text-slate-600">确定提交会诊申请？提交后将通知被邀科室。</p>
            )}
            {actionDialog.type === 'cancel' && (
              <p className="text-sm text-slate-600">确定取消该会诊申请？取消后不可恢复。</p>
            )}
            {actionDialog.type === 'delete' && (
              <p className="text-sm text-slate-600">确定删除该会诊申请？删除后不可恢复，请谨慎操作。</p>
            )}
          </div>
          <DialogFooter className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-3 m-0 flex-shrink-0">
            <Button variant="outline" onClick={() => setActionDialog({ type: '', open: false })}>
              取消
            </Button>
            <Button
              className={
                actionDialog.type === 'cancel' || actionDialog.type === 'delete'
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
