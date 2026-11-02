import { useState, useEffect, useRef } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import { ClipboardList, Plus, Search, Eye, Edit2, Trash2, Download, Check, X, RotateCcw, Printer, ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import { Label } from '@client/src/components/ui/label';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { ANESTHESIA_TYPES, SURGERY_DEPARTMENTS, SURGERY_LIBRARY, getSurgeryGrade, maxGrade, inferSurgeryGrade } from '@client/src/data/surgery-library';
import { exportToCsv } from '@client/src/utils/csv-export';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { Patient } from '@client/src/data/patients';
import { searchIcd, searchIcdGrouped, type IcdEntry, type GroupedIcdEntry, lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import SignatureSelect from '@client/src/components/SignatureSelect';
import SurgeryRequestPrint from '@client/src/components/SurgeryRequestPrint';
import { formatSurgery } from '@client/src/utils/surgery-code';

interface DiagnosisItem {
  key: string;
  name: string;
  code: string;
}

interface SurgeryRequest {
  id: string;
  patient: string;
  gender: string;
  age: number;
  birthDate: string;
  phone: string;
  dept: string;
  bedNo: string;
  patientNo: string;
  medicalRecordNo: string;
  surgeries: string[];
  surgeryCode: string;
  surgerySite: string;
  surgeryPosition: string;
  incisionType: string;
  surgeryIndication: string;
  surgeryPurpose: string;
  anesthesiaRequirements: string;
  intraoperativeRequirements: string;
  postoperativeNotes: string;
  level: string;
  date: string;
  doctor: string;
  firstAssistant: string;
  secondAssistant: string;
  anesthesiologist: string;
  scrubNurse: string;
  circulatingNurse: string;
  operatingRoom: string;
  estimatedDuration: string;
  bloodPreparation: string;
  bloodAmount: string;
  skinTest: string;
  implants: string;
  preoperativeMeds: string;
  needIcu: string;
  status: string;
  urgency: string;
  anesthesiaType: string;
  diagnosis: DiagnosisItem[];
  preoperativePrep: string;
  specialNotes: string;
  allergies: string;
  pastSurgeryHistory: string;
  pastMedicalHistory: string;
  comorbidities: string;
  directorOpinion: string;
  anesthesiaOpinion: string;
  directorSignName?: string;
  directorTitle?: string;
  anesthesiologistSignName?: string;
  anesDate?: string;
  applicantTitle?: string;
  createdAt?: string;
  patientType?: string;
}

const MOCK_REQUESTS: SurgeryRequest[] = [];

interface FormData {
  patient: string;
  gender: string;
  age: string;
  birthDate: string;
  phone: string;
  dept: string;
  depts: string[];
  bedNo: string;
  patientNo: string;
  medicalRecordNo: string;
  surgeries: string[];
  surgeryCode: string;
  surgerySite: string;
  surgeryPosition: string;
  incisionType: string;
  surgeryIndication: string;
  surgeryPurpose: string;
  anesthesiaRequirements: string;
  intraoperativeRequirements: string;
  postoperativeNotes: string;
  level: string;
  date: string;
  doctor: string;
  firstAssistant: string;
  secondAssistant: string;
  anesthesiologist: string;
  scrubNurse: string;
  circulatingNurse: string;
  operatingRoom: string;
  estimatedDuration: string;
  bloodPreparation: string;
  bloodAmount: string;
  skinTest: string;
  implants: string;
  preoperativeMeds: string;
  needIcu: string;
  urgency: string;
  anesthesiaType: string;
  diagnosis: DiagnosisItem[];
  preoperativePrep: string;
  specialNotes: string;
  allergies: string;
  pastSurgeryHistory: string;
  pastMedicalHistory: string;
  comorbidities: string;
  directorOpinion: string;
  anesthesiaOpinion: string;
  patientType: string;
  applicantTitle: string;
}

const emptyForm: FormData = {
  patient: '',
  gender: '男',
  age: '',
  birthDate: '',
  phone: '',
  dept: '普通外科',
  depts: ['普通外科'],
  bedNo: '',
  patientNo: '',
  medicalRecordNo: '',
  surgeries: [''],
  surgeryCode: '',
  surgerySite: '',
  surgeryPosition: '',
  incisionType: 'Ⅰ类',
  surgeryIndication: '',
  surgeryPurpose: '',
  anesthesiaRequirements: '',
  intraoperativeRequirements: '',
  postoperativeNotes: '',
  level: '',
  date: new Date().toISOString().split('T')[0],
  doctor: '',
  firstAssistant: '',
  secondAssistant: '',
  anesthesiologist: '',
  scrubNurse: '',
  circulatingNurse: '',
  operatingRoom: '',
  estimatedDuration: '',
  bloodPreparation: '否',
  bloodAmount: '',
  skinTest: '否',
  implants: '无',
  preoperativeMeds: '无',
  needIcu: '否',
  urgency: '择期',
  anesthesiaType: '全身麻醉（气管插管全麻）',
  diagnosis: [],
  preoperativePrep: '',
  specialNotes: '',
  allergies: '无',
  pastSurgeryHistory: '无',
  pastMedicalHistory: '无',
  comorbidities: '无',
  directorOpinion: '',
  anesthesiaOpinion: '',
  patientType: '',
  applicantTitle: '',
};

export default function SurgeryRequestPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [rawRequests, setRawRequests] = useLocalStorage<(SurgeryRequest & { surgery?: string })[]>('or_surgery_requests', MOCK_REQUESTS);
  const requests: SurgeryRequest[] = rawRequests.map((r) => ({
    ...r,
    surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
  }));
  const setRequests = (value: SurgeryRequest[] | ((prev: SurgeryRequest[]) => SurgeryRequest[])) => {
    setRawRequests((prevRaw) => {
      const prevMapped: SurgeryRequest[] = prevRaw.map((r) => ({
        ...r,
        surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
      }));
      const next = typeof value === 'function' ? value(prevMapped) : value;
      return next as (SurgeryRequest & { surgery?: string })[];
    });
  };
  const [deleteTarget, setDeleteTarget] = useState<SurgeryRequest | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewItem, setViewItem] = useState<SurgeryRequest | null>(null);
  const [viewDirectorSign, setViewDirectorSign] = useState('');
  const [viewAnesSign, setViewAnesSign] = useState('');
  const [editItem, setEditItem] = useState<SurgeryRequest | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [diagnosisSearch, setDiagnosisSearch] = useState('');
  const [diagnosisCandidates, setDiagnosisCandidates] = useState<GroupedIcdEntry[]>([]);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // A4预览自动等比缩放
  useEffect(() => {
    if (!showAddDialog && !showEditDialog) return;
    const paper = previewRef.current;
    const container = containerRef.current;
    if (!paper || !container) return;

    const fitScale = () => {
      const containerH = container.clientHeight - 32;
      const containerW = container.clientWidth - 32;
      const paperW = 210 * 3.78;
      const paperH = 297 * 3.78;
      const scale = Math.min(containerW / paperW, containerH / paperH, 1);
      paper.style.transform = `scale(${scale})`;
      paper.style.transformOrigin = 'center center';
    };

    fitScale();
    window.addEventListener('resize', fitScale);
    return () => window.removeEventListener('resize', fitScale);
  }, [showAddDialog, showEditDialog, formData]);

  const handleDiagnosisSearch = (kw: string) => {
    setDiagnosisSearch(kw);
    if (!kw.trim()) {
      setDiagnosisCandidates([]);
      return;
    }
    const results = searchIcdGrouped(kw, { limit: 20, version: 'all' });
    setDiagnosisCandidates(results);
  };

  const handleAddCustomDiagnosis = (kw: string) => {
    const custom: DiagnosisItem = {
      key: `custom_${Date.now()}`,
      name: kw,
      code: '',
    };
    setFormData((prev) => ({ ...prev, diagnosis: [...prev.diagnosis, custom] }));
    setDiagnosisSearch('');
  };

  const handleToggleDiagnosis = (entry: GroupedIcdEntry) => {
    setFormData((prev) => {
      const exists = prev.diagnosis.some((d) => d.key === entry.key);
      if (exists) {
        return { ...prev, diagnosis: prev.diagnosis.filter((d) => d.key !== entry.key) };
      }
      const code = entry.icd10Code || entry.icd11Code || '';
      return {
        ...prev,
        diagnosis: [...prev.diagnosis, { key: entry.key, name: entry.name, code }],
      };
    });
  };

  const handleRemoveDiagnosis = (key: string) => {
    setFormData((prev) => ({ ...prev, diagnosis: prev.diagnosis.filter((d) => d.key !== key) }));
  };

  const filtered = requests.filter((r: SurgeryRequest) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search) || r.surgeries.some((s) => s.includes(search));
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchLevel = levelFilter === 'all' || r.level === levelFilter;
    return matchKw && matchStatus && matchLevel;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待审批', className: 'bg-amber-100 text-amber-700' },
      approved: { label: '已批准', className: 'bg-emerald-100 text-emerald-700' },
      rejected: { label: '已驳回', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getLevelBadge = (level: string) => {
    const map: Record<string, string> = {
      '一级': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      '二级': 'bg-blue-100 text-blue-700 border-blue-200',
      '三级': 'bg-amber-100 text-amber-700 border-amber-200',
      '四级': 'bg-red-100 text-red-700 border-red-200',
    };
    return <Badge variant="outline" className={`text-xs ${map[level] || ''}`}>{level}手术</Badge>;
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedPatientId('');
  };

  const handleAdd = () => {
    resetForm();
    setShowAddDialog(true);
  };

  const handleView = (r: SurgeryRequest) => {
    setViewItem(r);
    setViewDirectorSign(r.directorSignName || '');
    setViewAnesSign(r.anesthesiologistSignName || '');
    setShowViewDialog(true);
  };

  // 新窗口打印手术申请表
  const handlePrint = async (): Promise<void> => {
    if (!viewItem) return;
    try {
      const SurgeryRequestPrintMod = await import('@client/src/components/SurgeryRequestPrint');
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(
        <html>
          <head>
            <meta charSet="UTF-8" />
            <title>手术申请表 - {viewItem.patient}</title>
            <style>{`
              @page { size: A4; margin: 0; }
              body { margin: 0; padding: 0; }
              * { box-sizing: border-box; }
              .no-break-inside { page-break-inside: avoid; break-inside: avoid; }
            `}</style>
          </head>
          <body>
            <SurgeryRequestPrintMod.default data={{ ...viewItem, directorSignName: viewDirectorSign, anesthesiologistSignName: viewAnesSign }} />
          </body>
        </html>
      );
      const printWin = window.open('', '_blank', 'width=900,height=1200');
      if (printWin) {
        printWin.document.open();
        printWin.document.write(`<!DOCTYPE html>${html}`);
        printWin.document.close();
        printWin.onload = () => {
          printWin.focus();
          const imgs = printWin.document.querySelectorAll('img');
          let loaded = 0;
          const total = imgs.length;
          const tryPrint = () => {
            if (loaded >= total) {
              printWin.print();
            }
          };
          if (total === 0) {
            printWin.print();
          } else {
            imgs.forEach((img) => {
              if (img.complete) {
                loaded += 1;
                tryPrint();
              } else {
                img.onload = () => {
                  loaded += 1;
                  tryPrint();
                };
                img.onerror = () => {
                  loaded += 1;
                  tryPrint();
                };
              }
            });
            setTimeout(() => {
              if (loaded < total) {
                printWin.print();
              }
            }, 3000);
          }
        };
      } else {
        toast.error('请允许弹出窗口以打印手术申请表');
      }
    } catch (err: unknown) {
      logger.error('打印手术申请表失败', err);
      toast.error('打印失败');
    }
  };

  // 导出手术申请表为图片
  const handleExportImage = () => {
    const node = document.getElementById('surgery-request-print-area');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '手术申请表' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const handleEdit = (r: SurgeryRequest) => {
    setEditItem(r);
    setFormData({
      ...emptyForm,
      patient: r.patient,
      gender: r.gender,
      age: String(r.age),
      birthDate: r.birthDate || '',
      phone: r.phone || '',
      dept: r.dept,
      depts: r.dept ? [r.dept] : ['普通外科'],
      bedNo: r.bedNo || '',
      patientNo: r.patientNo || '',
      medicalRecordNo: r.medicalRecordNo || '',
      surgeries: r.surgeries.length > 0 ? [...r.surgeries] : [''],
      surgeryCode: r.surgeryCode || '',
      surgerySite: r.surgerySite || '',
      surgeryPosition: r.surgeryPosition || '',
      incisionType: r.incisionType || 'Ⅰ类',
      surgeryIndication: r.surgeryIndication || '',
      surgeryPurpose: r.surgeryPurpose || '',
      anesthesiaRequirements: r.anesthesiaRequirements || '',
      intraoperativeRequirements: r.intraoperativeRequirements || '',
      postoperativeNotes: r.postoperativeNotes || '',
      level: r.level,
      date: r.date,
      doctor: r.doctor,
      firstAssistant: r.firstAssistant || '',
      secondAssistant: r.secondAssistant || '',
      anesthesiologist: r.anesthesiologist || '',
      scrubNurse: r.scrubNurse || '',
      circulatingNurse: r.circulatingNurse || '',
      operatingRoom: r.operatingRoom || '',
      estimatedDuration: r.estimatedDuration || '',
      bloodPreparation: r.bloodPreparation || '否',
      bloodAmount: r.bloodAmount || '',
      skinTest: r.skinTest || '否',
      implants: r.implants || '无',
      preoperativeMeds: r.preoperativeMeds || '无',
      needIcu: r.needIcu || '否',
      urgency: r.urgency,
      anesthesiaType: r.anesthesiaType,
      diagnosis: r.diagnosis ? [...r.diagnosis] : [],
      preoperativePrep: r.preoperativePrep || '',
      specialNotes: r.specialNotes || '',
      allergies: r.allergies || '无',
      pastSurgeryHistory: r.pastSurgeryHistory || '无',
      pastMedicalHistory: r.pastMedicalHistory || '无',
      comorbidities: r.comorbidities || '无',
      directorOpinion: r.directorOpinion || '',
      anesthesiaOpinion: r.anesthesiaOpinion || '',
      patientType: '',
      applicantTitle: r.applicantTitle || '',
    });
    setSelectedPatientId('');
    setShowEditDialog(true);
  };

  const validateForm = (): boolean => {
    if (!formData.patient.trim()) {
      toast.error('请输入患者姓名');
      return false;
    }
    const firstSurgery = formData.surgeries[0] || '';
    if (!firstSurgery.trim()) {
      toast.error('请输入至少一个手术名称');
      return false;
    }
    if (!formData.doctor.trim()) {
      toast.error('请选择主刀医生');
      return false;
    }
    return true;
  };

  const handleSubmitAdd = () => {
    if (!validateForm()) return;
    const newRequest: SurgeryRequest = {
      id: `SR${Date.now()}`,
      patient: formData.patient,
      gender: formData.gender,
      age: Number(formData.age) || 0,
      birthDate: formData.birthDate,
      phone: formData.phone,
      dept: formData.dept,
      bedNo: formData.bedNo,
      patientNo: formData.patientNo,
      medicalRecordNo: formData.medicalRecordNo,
      surgeries: formData.surgeries.filter((s) => s.trim()),
      surgeryCode: formData.surgeryCode,
      surgerySite: formData.surgerySite,
      surgeryPosition: formData.surgeryPosition,
      incisionType: formData.incisionType,
      surgeryIndication: formData.surgeryIndication,
      surgeryPurpose: formData.surgeryPurpose,
      anesthesiaRequirements: formData.anesthesiaRequirements,
      intraoperativeRequirements: formData.intraoperativeRequirements,
      postoperativeNotes: formData.postoperativeNotes,
      level: formData.level,
      date: formData.date,
      doctor: formData.doctor,
      firstAssistant: formData.firstAssistant,
      secondAssistant: formData.secondAssistant,
      anesthesiologist: formData.anesthesiologist,
      scrubNurse: formData.scrubNurse,
      circulatingNurse: formData.circulatingNurse,
      operatingRoom: formData.operatingRoom,
      estimatedDuration: formData.estimatedDuration,
      bloodPreparation: formData.bloodPreparation,
      bloodAmount: formData.bloodAmount,
      skinTest: formData.skinTest,
      implants: formData.implants,
      preoperativeMeds: formData.preoperativeMeds,
      needIcu: formData.needIcu,
      status: 'pending',
      urgency: formData.urgency,
      anesthesiaType: formData.anesthesiaType,
      diagnosis: formData.diagnosis,
      preoperativePrep: formData.preoperativePrep,
      specialNotes: formData.specialNotes,
      allergies: formData.allergies,
      pastSurgeryHistory: formData.pastSurgeryHistory,
      pastMedicalHistory: formData.pastMedicalHistory,
      comorbidities: formData.comorbidities,
      directorOpinion: formData.directorOpinion,
      anesthesiaOpinion: formData.anesthesiaOpinion,
      applicantTitle: formData.applicantTitle,
      createdAt: new Date().toISOString(),
    };
    setRequests((prev) => [...prev, newRequest]);

    // 同步写入手术排班数据
    try {
      const raw = localStorage.getItem('or_surgeries');
      const surgeries = raw ? JSON.parse(raw) : [];
      if (Array.isArray(surgeries)) {
        const scheduleRecord = {
          id: `SCH${newRequest.id}`,
          room: '',
          startTime: '08:00',
          duration: 2,
          patient: newRequest.patient,
          surgeries: newRequest.surgeries,
          surgeon: newRequest.doctor,
          type: newRequest.dept,
          anesthesiaType: newRequest.anesthesiaType,
          surgeryDate: newRequest.date,
          status: '已申请',
          requestId: newRequest.id,
          gender: newRequest.gender,
          age: newRequest.age,
          dept: newRequest.dept,
        };
        surgeries.push(scheduleRecord);
        localStorage.setItem('or_surgeries', JSON.stringify(surgeries));
      }
    } catch {
      // 写入失败不影响申请主流程
    }

    setShowAddDialog(false);
    resetForm();
    toast.success(`手术申请已提交：${formData.patient} - ${formData.surgeries.filter((s) => s.trim()).join('、')}`);
  };

  const handleSubmitEdit = () => {
    if (!validateForm() || !editItem) return;
    setRequests((prev) =>
      prev.map((item) =>
        item.id === editItem.id
          ? {
              ...item,
              patient: formData.patient,
              gender: formData.gender,
              age: Number(formData.age) || 0,
              birthDate: formData.birthDate,
              phone: formData.phone,
              dept: formData.dept,
              bedNo: formData.bedNo,
              patientNo: formData.patientNo,
              medicalRecordNo: formData.medicalRecordNo,
              surgeries: formData.surgeries.filter((s) => s.trim()),
              surgeryCode: formData.surgeryCode,
              surgerySite: formData.surgerySite,
              surgeryPosition: formData.surgeryPosition,
              incisionType: formData.incisionType,
              surgeryIndication: formData.surgeryIndication,
              surgeryPurpose: formData.surgeryPurpose,
              anesthesiaRequirements: formData.anesthesiaRequirements,
              intraoperativeRequirements: formData.intraoperativeRequirements,
              postoperativeNotes: formData.postoperativeNotes,
              level: formData.level,
              date: formData.date,
              doctor: formData.doctor,
              firstAssistant: formData.firstAssistant,
              secondAssistant: formData.secondAssistant,
              anesthesiologist: formData.anesthesiologist,
              scrubNurse: formData.scrubNurse,
              circulatingNurse: formData.circulatingNurse,
              operatingRoom: formData.operatingRoom,
              estimatedDuration: formData.estimatedDuration,
              bloodPreparation: formData.bloodPreparation,
              bloodAmount: formData.bloodAmount,
              skinTest: formData.skinTest,
              implants: formData.implants,
              preoperativeMeds: formData.preoperativeMeds,
              needIcu: formData.needIcu,
              urgency: formData.urgency,
              anesthesiaType: formData.anesthesiaType,
              diagnosis: formData.diagnosis,
              preoperativePrep: formData.preoperativePrep,
              specialNotes: formData.specialNotes,
              allergies: formData.allergies,
              pastSurgeryHistory: formData.pastSurgeryHistory,
              pastMedicalHistory: formData.pastMedicalHistory,
              comorbidities: formData.comorbidities,
              directorOpinion: formData.directorOpinion,
              anesthesiaOpinion: formData.anesthesiaOpinion,
              applicantTitle: formData.applicantTitle,
            }
          : item,
      ),
    );
    setShowEditDialog(false);
    setEditItem(null);
    resetForm();
    toast.success('手术申请已更新');
  };

  const handleApprove = (r: SurgeryRequest) => {
    setRequests((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'approved' } : item)));
    toast.success(`已批准 ${r.patient} 的手术申请`);
  };

  const handleReject = (r: SurgeryRequest) => {
    setRequests((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'rejected' } : item)));
    toast.error(`已驳回 ${r.patient} 的手术申请`);
  };

  const handleRevokeApproval = (r: SurgeryRequest) => {
    setRequests((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'pending' } : item)));
    toast.info(`已撤销 ${r.patient} 的手术批准`);
  };

  const handleReopen = (r: SurgeryRequest) => {
    setRequests((prev) => prev.map((item) => (item.id === r.id ? { ...item, status: 'pending' } : item)));
    toast.info(`已重新提交 ${r.patient} 的手术审批`);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setRequests((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      toast.success(`已删除手术申请 ${deleteTarget.id}`);
      setDeleteTarget(null);
    }
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'id', label: '申请单号' },
        { key: 'patient', label: '患者' },
        { key: 'gender', label: '性别' },
        { key: 'age', label: '年龄' },
        { key: 'dept', label: '申请科室' },
        { key: 'surgeries', label: '手术名称' },
        { key: 'level', label: '手术级别' },
        { key: 'date', label: '拟手术日期' },
        { key: 'doctor', label: '主刀医生' },
        { key: 'anesthesiaType', label: '麻醉方式' },
        { key: 'urgency', label: '急诊类型' },
        { key: 'status', label: '状态' },
      ],
      `手术申请单_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条手术申请记录`);
  };

  const stats = {
    total: requests.length,
    pending: requests.filter((r: SurgeryRequest) => r.status === 'pending').length,
    approved: requests.filter((r: SurgeryRequest) => r.status === 'approved').length,
    rejected: requests.filter((r: SurgeryRequest) => r.status === 'rejected').length,
  };

  const renderForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 items-start">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">患者姓名</Label>
          <PatientSelect
            value={selectedPatientId}
            onChange={(p) => {
              setSelectedPatientId(p.id);
              const no = p.patientNo || '';
              const upper = no.toUpperCase().trim();
              const isIp = upper.startsWith('ZY') || (!upper.startsWith('MZ') && (p.patientType === '住院' || p.patientType === 'inpatient'));
              setFormData({
                ...formData,
                patient: p.name,
                gender: p.gender || formData.gender,
                age: String(p.age) || formData.age,
                phone: p.phone || formData.phone,
                patientNo: p.patientNo || formData.patientNo,
                dept: p.department || formData.dept,
                depts: p.department ? [p.department] : formData.depts,
                bedNo: isIp ? (p.bedNo || formData.bedNo) : '',
                patientType: isIp ? '住院' : '门诊',
              });
            }}
            placeholder="搜索患者姓名/住院号..."
            allowCreate
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">性别</Label>
          <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男</SelectItem>
              <SelectItem value="女">女</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">年龄</Label>
          <Input
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            placeholder="请输入年龄"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术科室（多选）</Label>
          <DepartmentSelect
            value={formData.depts}
            onChange={(items) => {
              const arr = Array.isArray(items) ? items : [items];
              const names = arr.map((d) => d.name).filter(Boolean);
              setFormData({
                ...formData,
                depts: names.length > 0 ? names : ['普通外科'],
                dept: names[0] || '普通外科',
              });
            }}
            allowCreate
            multiple
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">床号</Label>
          <Input
            value={formData.patientType === '门诊' ? '—' : formData.bedNo}
            onChange={(e) => setFormData({ ...formData, bedNo: e.target.value })}
            placeholder="如：12床"
            disabled={formData.patientType === '门诊'}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">
            {formData.patientType === '门诊' ? '门诊号' : '住院号'}
          </Label>
          <Input
            value={formData.patientNo}
            onChange={(e) => setFormData({ ...formData, patientNo: e.target.value })}
            placeholder={formData.patientType === '门诊' ? '门诊号' : '住院号'}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 items-start">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术名称</Label>
          <SearchableSelect
            items={SURGERY_LIBRARY}
            value={formData.surgeries.filter((s) => s.trim())}
            onChange={(v) => {
              const arr = Array.isArray(v) ? v.map((item) => item.name) : [v.name];
              const validNames = arr.filter((s) => s && s.trim());
              setFormData({ ...formData, surgeries: validNames.length > 0 ? validNames : [''] });
              if (validNames.length > 0) {
                const grades: ('一级' | '二级' | '三级' | '四级')[] = validNames.map((name) => {
                  const found = SURGERY_LIBRARY.find((s) => s.name === name);
                  return found ? getSurgeryGrade(found) : inferSurgeryGrade(name);
                });
                const highest = maxGrade(grades);
                setFormData((prev) => ({ ...prev, level: highest }));
              }
            }}
            multiple={true}
            showChips={true}
            searchKeys={['name', 'aliases', 'dept']}
            labelKey="name"
            valueKey="name"
            allowCreate={true}
            onCreate={(kw) => {
              const trimmed = kw.trim();
              if (!trimmed) return;
              setFormData((prev) => ({
                ...prev,
                surgeries: [...prev.surgeries.filter((s) => s.trim()), trimmed],
              }));
            }}
            placeholder="搜索或输入手术名称..."
            width="100%"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">主刀医生</Label>
          <DoctorSelect
            value={formData.doctor}
            onChange={(d) => setFormData({ ...formData, doctor: d.name })}
            placeholder="搜索或输入主刀医生姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术级别</Label>
          <Select value={formData.level} onValueChange={(v) => setFormData({ ...formData, level: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="一级">一级</SelectItem>
              <SelectItem value="二级">二级</SelectItem>
              <SelectItem value="三级">三级</SelectItem>
              <SelectItem value="四级">四级</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">麻醉方式</Label>
          <ComboboxSelect
            value={formData.anesthesiaType}
            onChange={(v) => setFormData({ ...formData, anesthesiaType: v })}
            options={ANESTHESIA_TYPES.map((t) => ({ value: t, label: t }))}
            placeholder="请选择麻醉方式"
            searchPlaceholder="搜索麻醉方式"
            allowCustom
            size="default"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">拟手术日期</Label>
          <Input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">急诊类型</Label>
          <Select value={formData.urgency} onValueChange={(v) => setFormData({ ...formData, urgency: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="择期">择期</SelectItem>
              <SelectItem value="急诊">急诊</SelectItem>
              <SelectItem value="加急">加急</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 手术扩展信息 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术部位</Label>
          <Input
            value={formData.surgerySite}
            onChange={(e) => setFormData({ ...formData, surgerySite: e.target.value })}
            placeholder="如：右上腹、左下肢"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术体位</Label>
          <Select value={formData.surgeryPosition} onValueChange={(v) => setFormData({ ...formData, surgeryPosition: v })}>
            <SelectTrigger>
              <SelectValue placeholder="请选择体位" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="仰卧位">仰卧位</SelectItem>
              <SelectItem value="侧卧位">侧卧位</SelectItem>
              <SelectItem value="俯卧位">俯卧位</SelectItem>
              <SelectItem value="截石位">截石位</SelectItem>
              <SelectItem value="半坐卧位">半坐卧位</SelectItem>
              <SelectItem value="膀胱截石位">膀胱截石位</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">切口类型</Label>
          <Select value={formData.incisionType} onValueChange={(v) => setFormData({ ...formData, incisionType: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Ⅰ类">Ⅰ类（清洁切口）</SelectItem>
              <SelectItem value="Ⅱ类">Ⅱ类（清洁-污染）</SelectItem>
              <SelectItem value="Ⅲ类">Ⅲ类（污染切口）</SelectItem>
              <SelectItem value="Ⅳ类">Ⅳ类（感染切口）</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">是否需ICU</Label>
          <Select value={formData.needIcu} onValueChange={(v) => setFormData({ ...formData, needIcu: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="否">否</SelectItem>
              <SelectItem value="是">是</SelectItem>
              <SelectItem value="待定">待定</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 人员与手术室扩展 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">第一助手</Label>
          <DoctorSelect
            value={formData.firstAssistant}
            onChange={(d) => setFormData({ ...formData, firstAssistant: d.name })}
            placeholder="搜索或输入姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">第二助手</Label>
          <DoctorSelect
            value={formData.secondAssistant}
            onChange={(d) => setFormData({ ...formData, secondAssistant: d.name })}
            placeholder="搜索或输入姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">麻醉医师</Label>
          <DoctorSelect
            value={formData.anesthesiologist}
            onChange={(d) => setFormData({ ...formData, anesthesiologist: d.name })}
            placeholder="搜索或输入姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术间</Label>
          <Select value={formData.operatingRoom} onValueChange={(v) => setFormData({ ...formData, operatingRoom: v })}>
            <SelectTrigger>
              <SelectValue placeholder="请选择手术间" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="OR-01">OR-01</SelectItem>
              <SelectItem value="OR-02">OR-02</SelectItem>
              <SelectItem value="OR-03">OR-03</SelectItem>
              <SelectItem value="OR-04">OR-04</SelectItem>
              <SelectItem value="OR-05">OR-05</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 备血与用药 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">预计时长</Label>
          <Input
            value={formData.estimatedDuration}
            onChange={(e) => setFormData({ ...formData, estimatedDuration: e.target.value })}
            placeholder="如：2小时30分钟"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">是否备血</Label>
          <Select value={formData.bloodPreparation} onValueChange={(v) => setFormData({ ...formData, bloodPreparation: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="否">否</SelectItem>
              <SelectItem value="是">是</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">备血量</Label>
          <Input
            value={formData.bloodAmount}
            onChange={(e) => setFormData({ ...formData, bloodAmount: e.target.value })}
            placeholder="如：悬浮红细胞2U"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">是否皮试</Label>
          <Select value={formData.skinTest} onValueChange={(v) => setFormData({ ...formData, skinTest: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="否">否</SelectItem>
              <SelectItem value="是">是</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 植入物与术前用药 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">植入物/特殊器材</Label>
          <Input
            value={formData.implants}
            onChange={(e) => setFormData({ ...formData, implants: e.target.value })}
            placeholder="如：人工关节、补片等"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">术前用药</Label>
          <Input
            value={formData.preoperativeMeds}
            onChange={(e) => setFormData({ ...formData, preoperativeMeds: e.target.value })}
            placeholder="如：术前30分钟静注抗生素"
          />
        </div>
      </div>

      {/* 既往史与过敏史 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">过敏史</Label>
          <Input
            value={formData.allergies}
            onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
            placeholder="如：青霉素过敏"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">既往史</Label>
          <Input
            value={formData.pastMedicalHistory}
            onChange={(e) => setFormData({ ...formData, pastMedicalHistory: e.target.value })}
            placeholder="如：高血压、糖尿病"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">既往手术史</Label>
          <Input
            value={formData.pastSurgeryHistory}
            onChange={(e) => setFormData({ ...formData, pastSurgeryHistory: e.target.value })}
            placeholder="如：2018年阑尾切除术"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">合并症</Label>
          <Input
            value={formData.comorbidities}
            onChange={(e) => setFormData({ ...formData, comorbidities: e.target.value })}
            placeholder="如：冠心病、慢阻肺"
          />
        </div>
      </div>

      {/* 手术指征与目的 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术指征</Label>
          <Textarea
            value={formData.surgeryIndication}
            onChange={(e) => setFormData({ ...formData, surgeryIndication: e.target.value })}
            placeholder="简述手术适应症"
            rows={2}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">手术目的</Label>
          <Textarea
            value={formData.surgeryPurpose}
            onChange={(e) => setFormData({ ...formData, surgeryPurpose: e.target.value })}
            placeholder="简述手术目的与预期效果"
            rows={2}
          />
        </div>
      </div>

      {/* 麻醉要求 / 术中特殊要求 / 术后注意事项 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">麻醉要求</Label>
          <Textarea
            value={formData.anesthesiaRequirements}
            onChange={(e) => setFormData({ ...formData, anesthesiaRequirements: e.target.value })}
            placeholder="对麻醉的特殊要求"
            rows={2}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">术中特殊要求</Label>
          <Textarea
            value={formData.intraoperativeRequirements}
            onChange={(e) => setFormData({ ...formData, intraoperativeRequirements: e.target.value })}
            placeholder="术中特殊注意事项"
            rows={2}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-slate-700">术后注意事项</Label>
        <Textarea
          value={formData.postoperativeNotes}
          onChange={(e) => setFormData({ ...formData, postoperativeNotes: e.target.value })}
          placeholder="术后护理、监测、用药等注意事项"
          rows={2}
        />
      </div>

      {/* 术前准备 / 特殊注意 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">术前准备</Label>
          <Textarea
            value={formData.preoperativePrep}
            onChange={(e) => setFormData({ ...formData, preoperativePrep: e.target.value })}
            placeholder="术前准备工作"
            rows={2}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">特殊注意事项</Label>
          <Textarea
            value={formData.specialNotes}
            onChange={(e) => setFormData({ ...formData, specialNotes: e.target.value })}
            placeholder="其他特殊注意事项"
            rows={2}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-slate-700">术前诊断（ICD-10/ICD-11 双码，支持多选、搜索、自定义）</Label>
        <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 border border-slate-200 rounded-md bg-slate-50/50 mb-2">
          {formData.diagnosis.map((d) => (
            <Badge key={d.key} variant="secondary" className="text-xs font-normal gap-1">
              {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
              <button
                className="ml-0.5 hover:text-red-500"
                onClick={() => handleRemoveDiagnosis(d.key)}
                aria-label={`移除${d.name}`}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
          {formData.diagnosis.length === 0 && (
            <span className="text-xs text-slate-400 px-1">未选择诊断</span>
          )}
        </div>
        <SearchableSelect<GroupedIcdEntry>
          items={diagnosisCandidates}
          value=""
          onChange={(v) => {
            const item = v as GroupedIcdEntry;
            if (item) handleToggleDiagnosis(item);
          }}
          searchKeys={['name', 'icd10Code', 'icd11Code']}
          labelKey="name"
          valueKey="key"
          placeholder="搜索ICD诊断名称或编码..."
          emptyText="输入关键词搜索诊断"
          allowCreate
          onCreate={handleAddCustomDiagnosis}
          createText={(kw) => `新增自定义诊断：${kw}`}
          onSearch={handleDiagnosisSearch}
          renderItem={(item) => (
            <div className="text-sm font-medium">{item.name}</div>
          )}
        />
        <p className="text-xs text-slate-400">搜索后点击选择，输入自定义诊断名回车新增</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术申请</h1>
            <p className="text-sm text-slate-500">手术申请单管理 · 审批流程</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增申请
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
            <div className="text-xs text-slate-500 mt-1">申请总数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
            <div className="text-xs text-slate-500 mt-1">待审批</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-emerald-600">{stats.approved}</div>
            <div className="text-xs text-slate-500 mt-1">已批准</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-xs text-slate-500 mt-1">已驳回</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/申请单号/手术名称" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待审批</SelectItem>
              <SelectItem value="approved">已批准</SelectItem>
              <SelectItem value="rejected">已驳回</SelectItem>
            </SelectContent>
          </Select>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="手术级别" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部级别</SelectItem>
              <SelectItem value="一级">一级</SelectItem>
              <SelectItem value="二级">二级</SelectItem>
              <SelectItem value="三级">三级</SelectItem>
              <SelectItem value="四级">四级</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            手术申请列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>申请单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>申请科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>手术级别</TableHead>
                <TableHead>拟手术日期</TableHead>
                <TableHead>主刀医生</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="py-8 text-center text-slate-400">
                    暂无手术申请记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r: SurgeryRequest) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.gender} / {r.age}岁</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                    <TableCell className="text-sm text-slate-700">
                      <div className="space-y-0.5">
                        {r.surgeries.length > 0 ? (
                          r.surgeries.map((s, i) => (
                            <div key={i} className="leading-tight">{formatSurgery(s)}</div>
                          ))
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getLevelBadge(r.level)}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.doctor}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        {r.status === 'pending' && (
                          <>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleApprove(r)} aria-label="批准">
                              <Check size={14} className="text-emerald-600" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReject(r)} aria-label="驳回">
                              <X size={14} className="text-red-500" />
                            </Button>
                          </>
                        )}
                        {r.status === 'approved' && (
                          <>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRevokeApproval(r)} aria-label="撤销批准">
                              <RotateCcw size={14} className="text-amber-600" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReject(r)} aria-label="驳回">
                              <X size={14} className="text-red-500" />
                            </Button>
                          </>
                        )}
                        {r.status === 'rejected' && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReopen(r)} aria-label="重新提交审批">
                            <RotateCcw size={14} className="text-blue-600" />
                          </Button>
                        )}
                         <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                           <Edit2 size={14} className="text-amber-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(r)} aria-label="删除">
                          <Trash2 size={14} className="text-red-500" />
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

      {/* 新增弹窗 - 左预览 + 右编辑 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">新增手术申请</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0">
            {/* 左侧A4实时预览 */}
            <div ref={containerRef} className="overflow-hidden bg-slate-300 p-2 flex items-center justify-center">
              <div
                ref={previewRef}
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                  flexShrink: 0,
                  background: '#fff',
                  transformOrigin: 'center center',
                }}
                className="a4-preview-paper"
              >
                <SurgeryRequestPrint
                  data={{
                    id: '预览',
                    patient: formData.patient || '—',
                    gender: formData.gender,
                    age: Number(formData.age) || 0,
                    dept: formData.dept || '—',
                    bedNo: formData.bedNo || '',
                    patientNo: formData.patientNo || '',
                    surgeries: formData.surgeries.filter((s) => s.trim()),
                    level: formData.level,
                    date: formData.date,
                    doctor: formData.doctor || '',
                    urgency: formData.urgency,
                    anesthesiaType: formData.anesthesiaType,
                    diagnosis: formData.diagnosis,
                    directorSignName: '',
                    anesthesiologistSignName: '',
                    createdAt: new Date().toISOString().split('T')[0],
                    patientType: formData.patientType as any,
                  }}
                />
              </div>
            </div>
            {/* 右侧编辑表单 */}
            <div className="overflow-y-auto border-l border-slate-200 px-5 py-4">
              {renderForm()}
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0 justify-end">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmitAdd}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看弹窗 - 打印预览 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-[980px] max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-medium">手术申请表 - 打印预览</DialogTitle>
          </DialogHeader>
          {/* 审批签名选择区 */}
          <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded-md">
            <div className="text-xs text-slate-500 mb-2 font-medium">审批签名</div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs mb-1.5 block">科主任审批签名</Label>
                <SignatureSelect
                  role="doctor"
                  value={viewDirectorSign}
                  label="选择科主任"
                  editable
                  onSelect={(person) => {
                    setViewDirectorSign(person.name);
                    setRequests((prev) =>
                      prev.map((r) =>
                        r.id === viewItem?.id ? { ...r, directorSignName: person.name } : r
                      )
                    );
                  }}
                  onRevoke={() => {
                    setViewDirectorSign('');
                    setRequests((prev) =>
                      prev.map((r) =>
                        r.id === viewItem?.id ? { ...r, directorSignName: '' } : r
                      )
                    );
                  }}
                  variant="button"
                />
              </div>
              <div>
                <Label className="text-xs mb-1.5 block">麻醉科审批签名</Label>
                <SignatureSelect
                  role="anesthesia"
                  value={viewAnesSign}
                  label="选择麻醉医生"
                  editable
                  onSelect={(person) => {
                    setViewAnesSign(person.name);
                    setRequests((prev) =>
                      prev.map((r) =>
                        r.id === viewItem?.id ? { ...r, anesthesiologistSignName: person.name } : r
                      )
                    );
                  }}
                  onRevoke={() => {
                    setViewAnesSign('');
                    setRequests((prev) =>
                      prev.map((r) =>
                        r.id === viewItem?.id ? { ...r, anesthesiologistSignName: '' } : r
                      )
                    );
                  }}
                  variant="button"
                />
              </div>
            </div>
          </div>
          {viewItem && (
            <div
              className="flex justify-center py-6 bg-slate-200 rounded-md overflow-x-auto"
              id="surgery-request-print-area"
            >
              <div
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                  flexShrink: 0,
                  background: '#fff',
                }}
              >
                <SurgeryRequestPrint data={{ ...viewItem, directorSignName: viewDirectorSign, anesthesiologistSignName: viewAnesSign }} />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>关闭</Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1.5" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1.5" /> 打印
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 - 左预览 + 右编辑 */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { setShowEditDialog(o); if (!o) setEditItem(null); }}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">编辑手术申请</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0">
            {/* 左侧A4实时预览 */}
            <div ref={containerRef} className="overflow-hidden bg-slate-300 p-2 flex items-center justify-center">
              <div
                ref={previewRef}
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                  flexShrink: 0,
                  background: '#fff',
                  transformOrigin: 'center center',
                }}
                className="a4-preview-paper"
              >
                <SurgeryRequestPrint
                  data={{
                    id: editItem?.id || '预览',
                    patient: formData.patient || '—',
                    gender: formData.gender,
                    age: Number(formData.age) || 0,
                    dept: formData.dept || '—',
                    bedNo: formData.bedNo || '',
                    patientNo: formData.patientNo || '',
                    surgeries: formData.surgeries.filter((s) => s.trim()),
                    level: formData.level,
                    date: formData.date,
                    doctor: formData.doctor || '—',
                    urgency: formData.urgency,
                    anesthesiaType: formData.anesthesiaType,
                    diagnosis: formData.diagnosis,
                    directorSignName: editItem?.directorSignName || '',
                    anesthesiologistSignName: editItem?.anesthesiologistSignName || '',
                    createdAt: editItem?.createdAt || '',
                  }}
                />
              </div>
            </div>
            {/* 右侧编辑表单 */}
            <div className="overflow-y-auto border-l border-slate-200 px-5 py-4">
              {renderForm()}
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0 justify-end">
            <Button variant="outline" onClick={() => { setShowEditDialog(false); setEditItem(null); }}>取消</Button>
            <Button onClick={handleSubmitEdit}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 手术选择器 */}
      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={(items: SurgeryEntry[]) => {
          const item = items[0];
          if (item) {
            setFormData({
              ...formData,
              surgeries: [...formData.surgeries, item.name],
              level: item.level || formData.level,
            });
          }
        }}
        title="选择手术"
        mode="single"
        defaultSystem="icd9cm3"
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除手术申请单 <span className="font-medium text-slate-800">{deleteTarget?.id}</span> 吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
