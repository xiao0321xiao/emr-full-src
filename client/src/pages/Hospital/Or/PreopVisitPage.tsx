import { useState, useEffect, useRef } from 'react';
import { getPreopVisits, savePreopVisits, listSurgeryRequests } from '@client/src/api/his';
import { aiChat } from '@client/src/api/ai';
import AiFloatingPanel from '@client/src/components/AiFloatingPanel';
import { Stethoscope, Plus, Search, Eye, Edit, Download, AlertTriangle, X, Printer, ImageIcon, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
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
import { Checkbox } from '@client/src/components/ui/checkbox';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { ANESTHESIA_TYPES } from '@client/src/data/surgery-library';
import { exportToCsv } from '@client/src/utils/csv-export';
import type { Patient } from '@client/src/data/patients';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { searchIcd, searchIcdGrouped, type IcdEntry, type GroupedIcdEntry } from '@client/src/data/icd-search';
import { PreopVisitPrint } from '@client/src/components/PreopVisitPrint';
import { A4DocumentDialog } from '@client/src/components/A4DocumentDialog';
import { formatSurgery, formatSurgeriesList } from '@client/src/utils/surgery-code';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface DiagnosisItem {
  key: string;
  name: string;
  code?: string;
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
  diagnosis: DiagnosisItem[];
  anesthesiaType: string;
  doctor: string;
  status: string;
}

interface PreopVisit {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  surgeryLevel: string;
  diagnosis: DiagnosisItem[];
  asa: string;
  risk: string;
  date: string;
  admissionDate?: string;
  dischargeDate?: string;
  anesthetist: string;
  status: string;
  anesthesiaType: string;
  evaluation: string;
  advice: string;
  temperature?: string;
  pulse?: string;
  respiration?: string;
  bloodPressure?: string;
  spo2?: string;
  height?: string;
  weight?: string;
  heartFunction?: string;
  lungFunction?: string;
  airway?: string;
  bloodType?: string;
  allergy?: string;
  pastHistory?: string;
  medication?: string;
  fasting?: string;
  premedication?: string;
  skinPrep?: string;
  bowelPrep?: string;
  surgeryConsent?: string;
  anesthesiaConsent?: string;
  transfusionConsent?: string;
  bmi?: string;
}

const EMPTY_VISITS: PreopVisit[] = [];

interface FormData {
  patient: string;
  gender: string;
  age: string;
  dept: string;
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  surgeryLevel: string;
  diagnosis: DiagnosisItem[];
  asa: string;
  risk: string;
  date: string;
  admissionDate?: string;
  dischargeDate?: string;
  anesthetist: string;
  status: string;
  anesthesiaType: string;
  evaluation: string;
  advice: string;
  temperature: string;
  pulse: string;
  respiration: string;
  bloodPressure: string;
  spo2: string;
  height: string;
  weight: string;
  heartFunction: string;
  airway: string;
  allergy: string;
  pastHistory: string;
  medication: string;
  fasting: string;
  premedication: string;
  skinPrep: string;
  bowelPrep: string;
  surgeryConsent: string;
  anesthesiaConsent: string;
  transfusionConsent: string;
  lungFunction: string;
  bloodType: string;
  bmi: string;
}

const emptyForm: FormData = {
  patient: '',
  gender: '男',
  age: '',
  dept: '普通外科',
  bedNo: '',
  patientNo: '',
  surgeries: [''],
  surgeryLevel: '',
  diagnosis: [],
  asa: 'ASA I级',
  risk: 'low',
  date: new Date().toISOString().split('T')[0],
  admissionDate: '',
  dischargeDate: '',
  anesthetist: '',
  status: 'unvisited',
  anesthesiaType: '全身麻醉（气管插管全麻）',
  evaluation: '',
  advice: '',
  temperature: '',
  pulse: '',
  respiration: '',
  bloodPressure: '',
  spo2: '',
  height: '',
  weight: '',
  heartFunction: '',
  airway: '',
  allergy: '',
  pastHistory: '',
  medication: '',
  fasting: '',
  premedication: '',
  skinPrep: '',
  bowelPrep: '',
  surgeryConsent: '',
  anesthesiaConsent: '',
  transfusionConsent: '',
  lungFunction: '',
  bloodType: '',
  bmi: '',
};

export default function PreopVisitPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visits, setVisitsState] = useState<PreopVisit[]>([]);
  const setVisits = (value: PreopVisit[] | ((prev: PreopVisit[]) => PreopVisit[])) => {
    setVisitsState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      savePreopVisits(next as unknown as Record<string, unknown>[]).catch(() => {
        toast.error('术前访视记录保存失败');
      });
      return next;
    });
  };

  useEffect(() => {
    let cancelled = false;
    getPreopVisits()
      .then((rows) => {
        if (cancelled) return;
        setVisitsState(Array.isArray(rows) ? (rows as unknown as PreopVisit[]) : []);
      })
      .catch(() => {
        if (!cancelled) {
          setVisitsState([]);
          toast.error('术前访视记录加载失败');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewItem, setViewItem] = useState<PreopVisit | null>(null);
  const [showViewA4Dialog, setShowViewA4Dialog] = useState(false);
  const [viewFormData, setViewFormData] = useState<FormData>(emptyForm);
  const [editItem, setEditItem] = useState<PreopVisit | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [diagnosisSearch, setDiagnosisSearch] = useState('');
  const [diagnosisCandidates, setDiagnosisCandidates] = useState<GroupedIcdEntry[]>([]);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [approvedRequests, setApprovedRequests] = useState<SurgeryRequestSource[]>([]);
  const previewRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const viewContainerRef = useRef<HTMLDivElement>(null);
  const viewPreviewRef = useRef<HTMLDivElement>(null);

  // A4预览自动等比缩放
  useEffect(() => {
    if (!showAddDialog && !showEditDialog && !showViewDialog) return;
    const paper = showViewDialog ? viewPreviewRef.current : previewRef.current;
    const container = showViewDialog ? viewContainerRef.current : containerRef.current;
    if (!paper || !container) return;

    const fitScale = () => {
      const containerH = container.clientHeight - 16;
      const containerW = container.clientWidth - 16;
      const paperW = 210 * 3.78;
      const paperH = 297 * 3.78;
      const scale = Math.min(containerW / paperW, containerH / paperH, 1);
      paper.style.transform = `scale(${scale})`;
      paper.style.transformOrigin = 'center center';
    };

    fitScale();
    window.addEventListener('resize', fitScale);
    return () => window.removeEventListener('resize', fitScale);
  }, [showAddDialog, showEditDialog, showViewDialog, formData, viewFormData]);

  useEffect(() => {
    if (!showAddDialog && !showEditDialog) return;
    let cancelled = false;
    listSurgeryRequests({ page: 1, pageSize: 200 })
      .then((result) => {
        if (cancelled) return;
        const migrated: SurgeryRequestSource[] = (result.items || []).map((r) => ({
          id: r.id,
          patient: r.patientName || '',
          gender: r.patientGender || '男',
          age: Number(r.patientAge) || 0,
          dept: r.surgeryDepartment || r.department || '',
          bedNo: r.bedNo || '',
          patientNo: r.inpatientId || r.requestNo || '',
          surgeries: r.surgeryName ? [r.surgeryName] : [],
          level: r.surgeryLevel,
          diagnosis: r.diagnosis ? [{ key: r.diagnosis, name: r.diagnosis }] : [],
          anesthesiaType: r.anesthesiaType || '',
          doctor: r.surgeonName || '',
          status: r.status,
        }));
        setApprovedRequests(migrated);
      })
      .catch(() => {
        if (!cancelled) setApprovedRequests([]);
      });
    return () => {
      cancelled = true;
    };
  }, [showAddDialog, showEditDialog]);

  const calcBmi = (h: string, w: string): string => {
    const hNum = Number(h);
    const wNum = Number(w);
    if (!hNum || !wNum || hNum <= 0) return '';
    return (wNum / Math.pow(hNum / 100, 2)).toFixed(1);
  };

  const handleSelectPatient = (p: Patient) => {
    setSelectedPatientId(p.id);
    const matching = approvedRequests
      .filter((r) => r.patient === p.name)
      .sort((a, b) => (b.id > a.id ? 1 : -1));
    const latest = matching[0];
    setFormData({
      ...formData,
      patient: p.name,
      gender: p.gender || formData.gender,
      age: p.age ? String(p.age) : formData.age,
      dept: p.department || formData.dept,
      bedNo: p.bedNo || '',
      patientNo: p.patientNo || '',
      surgeries: latest?.surgeries && latest.surgeries.length > 0
        ? [...latest.surgeries]
        : formData.surgeries,
      surgeryLevel: latest?.level || formData.surgeryLevel,
      diagnosis: latest?.diagnosis && latest.diagnosis.length > 0
        ? [...latest.diagnosis]
        : formData.diagnosis,
      anesthesiaType: latest?.anesthesiaType || formData.anesthesiaType,
      anesthetist: formData.anesthetist,
      date: new Date().toISOString().split('T')[0],
    });
    if (latest) {
      toast.success('已自动带入该患者的手术申请信息');
    }
  };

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

  const filtered = visits.filter((v: PreopVisit) => {
    const matchKw = v.patient.includes(search) || v.id.includes(search) || v.surgeries.some((s) => s.includes(search));
    const matchStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      unvisited: { label: '未访视', className: 'bg-slate-100 text-slate-600' },
      pending: { label: '待访视', className: 'bg-amber-100 text-amber-700' },
      completed: { label: '已访视', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.unvisited;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getRiskBadge = (risk: string) => {
    const map: Record<string, { label: string; className: string }> = {
      low: { label: '低风险', className: 'bg-emerald-100 text-emerald-700' },
      medium: { label: '中风险', className: 'bg-amber-100 text-amber-700' },
      high: { label: '高风险', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[risk] || map.low;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedPatientId('');
  };

  const handleAdd = () => {
    resetForm();
    setShowAddDialog(true);
  };

  const handleView = (v: PreopVisit) => {
    setViewItem(v);
    setViewFormData({
      patient: v.patient,
      gender: v.gender,
      age: String(v.age),
      dept: v.dept,
      bedNo: v.bedNo || '',
      patientNo: v.patientNo || '',
      surgeries: v.surgeries.length > 0 ? [...v.surgeries] : [''],
      surgeryLevel: v.surgeryLevel || '',
      diagnosis: v.diagnosis && Array.isArray(v.diagnosis) ? [...v.diagnosis] : [],
      asa: v.asa,
      risk: v.risk,
      date: v.date,
      admissionDate: v.admissionDate || '',
      dischargeDate: v.dischargeDate || '',
      anesthetist: v.anesthetist,
      status: v.status,
      anesthesiaType: v.anesthesiaType,
      evaluation: v.evaluation,
      advice: v.advice,
      temperature: v.temperature || '',
      pulse: v.pulse || '',
      respiration: v.respiration || '',
      bloodPressure: v.bloodPressure || '',
      spo2: v.spo2 || '',
      height: v.height || '',
      weight: v.weight || '',
      heartFunction: v.heartFunction || '',
      lungFunction: v.lungFunction || '',
      airway: v.airway || '',
      bloodType: v.bloodType || '',
      allergy: v.allergy || '',
      pastHistory: v.pastHistory || '',
      medication: v.medication || '',
      fasting: v.fasting || '',
      premedication: v.premedication || '',
      skinPrep: v.skinPrep || '',
      bowelPrep: v.bowelPrep || '',
      surgeryConsent: v.surgeryConsent || '',
      anesthesiaConsent: v.anesthesiaConsent || '',
      transfusionConsent: v.transfusionConsent || '',
      bmi: v.bmi || '',
    });
    setShowViewDialog(true);
  };

  const handleEdit = (v: PreopVisit) => {
    setEditItem(v);
    setFormData({
      patient: v.patient,
      gender: v.gender,
      age: String(v.age),
      dept: v.dept,
      bedNo: v.bedNo || '',
      patientNo: v.patientNo || '',
      surgeries: v.surgeries.length > 0 ? [...v.surgeries] : [''],
      surgeryLevel: v.surgeryLevel || '',
      diagnosis: v.diagnosis && Array.isArray(v.diagnosis) ? [...v.diagnosis] : [],

      asa: v.asa,
      risk: v.risk,
      date: v.date,
      admissionDate: v.admissionDate || '',
      dischargeDate: v.dischargeDate || '',
      anesthetist: v.anesthetist,
      status: v.status,
      anesthesiaType: v.anesthesiaType,
      evaluation: v.evaluation,
      advice: v.advice,
      temperature: v.temperature || '',
      pulse: v.pulse || '',
      respiration: v.respiration || '',
      bloodPressure: v.bloodPressure || '',
      spo2: v.spo2 || '',
      height: v.height || '',
      weight: v.weight || '',
      heartFunction: v.heartFunction || '',
      lungFunction: v.lungFunction || '',
      airway: v.airway || '',
      bloodType: v.bloodType || '',
      allergy: v.allergy || '',
      pastHistory: v.pastHistory || '',
      medication: v.medication || '',
      fasting: v.fasting || '',
      premedication: v.premedication || '',
      skinPrep: v.skinPrep || '',
      bowelPrep: v.bowelPrep || '',
      surgeryConsent: v.surgeryConsent || '',
      anesthesiaConsent: v.anesthesiaConsent || '',
      transfusionConsent: v.transfusionConsent || '',
      bmi: v.bmi || '',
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
    return true;
  };

  const handleSubmitAdd = () => {
    if (!validateForm()) return;
    const newVisit: PreopVisit = {
      id: `PV${Date.now()}`,
      patient: formData.patient,
      gender: formData.gender,
      age: Number(formData.age) || 0,
      dept: formData.dept,
      bedNo: formData.bedNo,
      patientNo: formData.patientNo,
      surgeries: formData.surgeries.filter((s) => s.trim()),
      surgeryLevel: formData.surgeryLevel,
      diagnosis: formData.diagnosis,
      asa: formData.asa,
      risk: formData.risk,
      date: formData.date,
      anesthetist: formData.anesthetist,
      status: formData.status,
      anesthesiaType: formData.anesthesiaType,
      evaluation: formData.evaluation,
      advice: formData.advice,
      temperature: formData.temperature,
      pulse: formData.pulse,
      respiration: formData.respiration,
      bloodPressure: formData.bloodPressure,
      spo2: formData.spo2,
      height: formData.height,
      weight: formData.weight,
      heartFunction: formData.heartFunction,
      airway: formData.airway,
      allergy: formData.allergy,
      pastHistory: formData.pastHistory,
      medication: formData.medication,
      fasting: formData.fasting,
      premedication: formData.premedication,
      skinPrep: formData.skinPrep,
      bowelPrep: formData.bowelPrep,
      surgeryConsent: formData.surgeryConsent,
      anesthesiaConsent: formData.anesthesiaConsent,
      transfusionConsent: formData.transfusionConsent,
      lungFunction: formData.lungFunction,
      bloodType: formData.bloodType,
      bmi: formData.bmi,
    };
    setVisits((prev) => [...prev, newVisit]);
    setShowAddDialog(false);
    resetForm();
    toast.success(`术前访视记录已创建：${formData.patient}`);
  };

  const handleSubmitEdit = () => {
    if (!validateForm() || !editItem) return;
    setVisits((prev) =>
      prev.map((item) =>
        item.id === editItem.id
          ? {
              ...item,
          patient: formData.patient,
          gender: formData.gender,
          age: Number(formData.age) || 0,
          dept: formData.dept,
          bedNo: formData.bedNo,
          patientNo: formData.patientNo,
          surgeries: formData.surgeries.filter((s) => s.trim()),
          surgeryLevel: formData.surgeryLevel,
          diagnosis: formData.diagnosis,
          asa: formData.asa,
          risk: formData.risk,
          date: formData.date,
          anesthetist: formData.anesthetist,
          status: formData.status,
          anesthesiaType: formData.anesthesiaType,
          evaluation: formData.evaluation,
          advice: formData.advice,
          temperature: formData.temperature,
          pulse: formData.pulse,
          respiration: formData.respiration,
          bloodPressure: formData.bloodPressure,
          spo2: formData.spo2,
          height: formData.height,
          weight: formData.weight,
          heartFunction: formData.heartFunction,
          airway: formData.airway,
          allergy: formData.allergy,
          pastHistory: formData.pastHistory,
          medication: formData.medication,
          fasting: formData.fasting,
          premedication: formData.premedication,
          skinPrep: formData.skinPrep,
          bowelPrep: formData.bowelPrep,
          surgeryConsent: formData.surgeryConsent,
          anesthesiaConsent: formData.anesthesiaConsent,
          transfusionConsent: formData.transfusionConsent,
          lungFunction: formData.lungFunction,
          bloodType: formData.bloodType,
          bmi: formData.bmi,
            }
          : item,
      ),
    );
    setShowEditDialog(false);
    setEditItem(null);
    resetForm();
    toast.success('术前访视记录已更新');
  };

  const buildVisitFromForm = (f: FormData, id: string): PreopVisit => ({
    id,
    patient: f.patient,
    gender: f.gender,
    age: Number(f.age) || 0,
    dept: f.dept,
    bedNo: f.bedNo,
    patientNo: f.patientNo,
    surgeries: f.surgeries.filter((s) => s.trim()),
    surgeryLevel: f.surgeryLevel,
    diagnosis: f.diagnosis,
    asa: f.asa,
    risk: f.risk,
    date: f.date,
    admissionDate: f.admissionDate,
    dischargeDate: f.dischargeDate,
    anesthetist: f.anesthetist,
    status: f.status,
    anesthesiaType: f.anesthesiaType,
    evaluation: f.evaluation,
    advice: f.advice,
    temperature: f.temperature,
    pulse: f.pulse,
    respiration: f.respiration,
    bloodPressure: f.bloodPressure,
    spo2: f.spo2,
    height: f.height,
    weight: f.weight,
    heartFunction: f.heartFunction,
    airway: f.airway,
    allergy: f.allergy,
    pastHistory: f.pastHistory,
    medication: f.medication,
    fasting: f.fasting,
    premedication: f.premedication,
    skinPrep: f.skinPrep,
    bowelPrep: f.bowelPrep,
  surgeryConsent: f.surgeryConsent,
  anesthesiaConsent: f.anesthesiaConsent,
  transfusionConsent: f.transfusionConsent,
  lungFunction: f.lungFunction,
  bloodType: f.bloodType,
  bmi: f.bmi,
});

  const handleSaveView = () => {
    if (!viewItem) return;
    const updated = buildVisitFromForm(viewFormData, viewItem.id);
    setVisits((prev) => prev.map((item) => (item.id === viewItem.id ? updated : item)));
    setViewItem(updated);
    setShowViewDialog(false);
    toast.success('已保存');
  };

  const { hospitalName, hospitalEnName } = useHospitalName();
  const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
  const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

  const escapeHtml = (str: string): string => {
    return str.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');
  };

  const buildPrintHtml = (data: PreopVisit): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const sigUrl = data.anesthetist
      ? getSignatureByName(data.anesthetist, 'anesthesia')
      : '';

    const surgeriesHtml = data.surgeries && data.surgeries.filter((s) => s && s.trim()).length > 0
      ? data.surgeries.filter((s) => s && s.trim()).map((s, i) =>
          `<div style="display:inline;margin-right:12px;">${i + 1}. ${escapeHtml(s)}</div>`
        ).join('')
      : '—';

    const diagnosisText = data.diagnosis && Array.isArray(data.diagnosis) && data.diagnosis.length > 0
      ? data.diagnosis.map((d) => escapeHtml(d.name)).join('、')
      : '—';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>术前访视记录单 - ${escapeHtml(data.patient)}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "SimSun", "宋体", serif; font-size: 12px; line-height: 1.5; color: #000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; display: block; }
  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 12mm 15mm;
    margin: 0 auto;
    background: #fff;
    position: relative;
    box-sizing: border-box;
    font-family: "SimSun", "宋体", serif;
    font-size: 12px;
    color: #000;
  }
  .header-wrap { position: relative; margin-bottom: 0; }
  .header-row {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 6px;
    width: 100%;
  }
  .header-emblem {
    width: 67px;
    height: 67px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    display: block;
    background: transparent;
  }
  .hospital-block {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    flex-shrink: 0;
    width: 320px;
    min-width: 320px;
  }
  .hospital-cn {
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 22px;
    font-weight: bold;
    color: #000;
    letter-spacing: 2px;
    line-height: 1.25;
    text-align: justify;
    text-align-last: justify;
    width: 100%;
    display: block;
    height: 28px;
    white-space: nowrap !important;
    flex-shrink: 0;
  }
  .hospital-en-wrap { margin-top: 2px; width: 100%; }
  .hospital-en {
    font-family: "Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", cursive;
    font-weight: 600;
    font-style: italic;
    font-size: 11px;
    color: #000;
    letter-spacing: 1px;
    line-height: 1.25;
    display: block;
    width: 100%;
    text-align: justify;
    text-align-last: justify;
    text-justify: inter-word;
    white-space: nowrap !important;
    height: 16px;
    overflow: visible !important;
    flex-shrink: 0;
  }
  /* 患者信息行 */
  .patient-line {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 4px 16px;
    font-family: "SimSun", "宋体", serif;
    font-size: 12px;
    color: #000;
    padding: 4px 0;
    margin-top: 0;
  }
  /* 标题 */
  .doc-title {
    text-align: center;
    font-family: "SimHei", "微软雅黑", "黑体", sans-serif;
    font-size: 20px;
    font-weight: bold;
    color: #000;
    letter-spacing: 0.25em;
    padding-left: 0.25em;
    line-height: 1.3;
    margin-top: 2px;
    margin-bottom: 4px;
  }
  .header-divider {
    border-bottom: 2px solid #000;
    margin-bottom: 8px;
  }
  /* 信息表格 */
  .info-table { width: 100%; border-collapse: collapse; font-size: 12px; font-family: "SimSun", "宋体", serif; color: #000; table-layout: fixed; }
  .info-table td { border: 1px solid #000; padding: 4px 8px; vertical-align: middle; height: 28px; font-size: 12px; }
  .info-table .label-col { width: 18%; text-align: center; font-weight: normal; background: #fff; white-space: nowrap; }
  .info-table .value-col { text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .info-table .value-wrap { white-space: normal; }
  .info-table .value-top { vertical-align: top; padding-top: 6px; white-space: normal; }
  .section-title {
    font-family: "SimSun", "宋体", serif;
    font-size: 14px;
    font-weight: bold;
    color: #000;
    margin: 10px 0 4px 0;
    line-height: 1.4;
  }
  .signature-block {
    margin-top: 24px;
    display: flex;
    justify-content: flex-end;
    page-break-inside: avoid;
  }
  .signature-col { min-width: 240px; }
  .signature-line-wrap { display: flex; align-items: flex-end; gap: 4px; }
  .signature-label { font-size: 12px; white-space: nowrap; flex-shrink: 0; color: #000; }
  .signature-line-box { flex: 1; display: flex; align-items: flex-end; gap: 6px; min-height: 32px; border-bottom: 1px solid #000; padding-bottom: 2px; overflow: visible; }
  .signature-line-inner { display: flex; align-items: flex-end; gap: 6px; }
  .signature-img { max-width: 130px; max-height: 32px; width: auto; height: auto; object-fit: contain; opacity: 0.9; background: transparent; flex-shrink: 0; display: block; }
  .signature-name { display: inline-block; font-family: "SimSun", "宋体", serif; font-size: 12px; color: #000; padding-left: 4px; line-height: 1.3; flex-shrink: 0; white-space: nowrap; }
  .signature-date-wrap { display: flex; align-items: flex-end; gap: 4px; margin-top: 6px; }
  .signature-date-placeholder { white-space: nowrap; flex-shrink: 0; visibility: hidden; font-size: 12px; color: #000; }
  .signature-date-inner { flex: 1; display: flex; align-items: flex-end; gap: 4px; }
  .signature-date-label { white-space: nowrap; flex-shrink: 0; font-size: 12px; color: #000; }
  .signature-date-value { flex: 1; padding: 0 4px; font-size: 12px; min-height: 20px; }
  /* 页码 */
  .page-num {
    position: absolute;
    right: 15mm;
    bottom: 10mm;
    font-family: "SimSun", "宋体", serif;
    font-size: 11px;
    color: #000;
  }
  .multi-line { white-space: pre-wrap; line-height: 1.7; }
</style></head><body>
  <div class="page">
    <!-- 表头：院徽（左） + 医院名（中） + 英文名（院名下方） -->
    <div class="header-wrap">
      <div class="header-row">
        <img src="${emblemUrl}" class="header-emblem" alt="院徽" />
        <div class="hospital-block">
          <div class="hospital-cn" id="hospitalCn">${escapeHtml(hName)}</div>
          <div class="hospital-en-wrap">
            <span class="hospital-en" id="hospitalEn">${escapeHtml(hEn)}</span>
          </div>
        </div>
      </div>
      <!-- 标题在横线上方 -->
      <div class="doc-title">术 前 访 视 记 录 单</div>
      <div class="header-divider"></div>
    </div>

    <!-- 患者信息行 -->
    <div class="patient-line">
      <span>姓名：${escapeHtml(data.patient)}</span>
      <span>性别：${escapeHtml(data.gender)}</span>
      <span>年龄：${data.age || ''}岁</span>
      <span>科室：${escapeHtml(data.dept)}</span>
      <span>病区：—</span>
      <span>床号：${escapeHtml(data.bedNo || '')}</span>
      <span>住院号：${escapeHtml(data.patientNo || '')}</span>
    </div>

    <!-- 信息表格 -->
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col">访视单号</td>
          <td class="value-col" style="width:36%;">${escapeHtml(data.id)}</td>
          <td class="label-col">访视日期</td>
          <td class="value-col">${escapeHtml(data.date || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">手术名称</td>
          <td class="value-col value-wrap" colspan="3">${surgeriesHtml}</td>
        </tr>
        <tr>
          <td class="label-col">手术级别</td>
          <td class="value-col">${escapeHtml(data.surgeryLevel || '—')}</td>
          <td class="label-col">麻醉方式</td>
          <td class="value-col">${escapeHtml(data.anesthesiaType || '—')}</td>
        </tr>
        <tr>
          <td class="label-col" style="vertical-align:top;padding-top:6px;">术前诊断</td>
          <td class="value-top" colspan="3">${diagnosisText}</td>
        </tr>
        <tr>
          <td class="label-col">ASA分级</td>
          <td class="value-col">${escapeHtml(data.asa || '—')}</td>
          <td class="label-col">风险等级</td>
          <td class="value-col">${escapeHtml(data.risk === 'low' ? '低风险' : data.risk === 'medium' ? '中风险' : data.risk === 'high' ? '高风险' : '—')}</td>
        </tr>
      </tbody>
    </table>

    <!-- 一、一般情况（生命体征） -->
    <div class="section-title">一、一般情况</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col" style="width:18%;">体温（℃）</td>
          <td class="value-col" style="width:32%;">${escapeHtml(data.temperature || '—')}</td>
          <td class="label-col" style="width:18%;">脉搏（次/分）</td>
          <td class="value-col" style="width:32%;">${escapeHtml(data.pulse || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">呼吸（次/分）</td>
          <td class="value-col">${escapeHtml(data.respiration || '—')}</td>
          <td class="label-col">血压（mmHg）</td>
          <td class="value-col">${escapeHtml(data.bloodPressure || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">SpO₂（%）</td>
          <td class="value-col">${escapeHtml(data.spo2 || '—')}</td>
          <td class="label-col">血型</td>
          <td class="value-col">${escapeHtml(data.bloodType || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">身高（cm）</td>
          <td class="value-col">${escapeHtml(data.height || '—')}</td>
          <td class="label-col">体重（kg）</td>
          <td class="value-col">${escapeHtml(data.weight || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">BMI</td>
          <td class="value-col">${data.bmi ? escapeHtml(data.bmi) : (data.weight && data.height && Number(data.height) > 0 ? (Number(data.weight) / Math.pow(Number(data.height) / 100, 2)).toFixed(1) : '—')}</td>
          <td class="label-col">&nbsp;</td>
          <td class="value-col">&nbsp;</td>
        </tr>
        <tr>
          <td class="label-col">心功能</td>
          <td class="value-col">${escapeHtml(data.heartFunction || '—')}</td>
          <td class="label-col">肺功能</td>
          <td class="value-col">${escapeHtml(data.lungFunction || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">气道评估</td>
          <td class="value-col">${escapeHtml(data.airway || '—')}</td>
          <td class="label-col">&nbsp;</td>
          <td class="value-col">&nbsp;</td>
        </tr>
        <tr>
          <td class="label-col">过敏史</td>
          <td class="value-col value-wrap" colspan="3">${escapeHtml(data.allergy || '—')}</td>
        </tr>
      </tbody>
    </table>

    <!-- 二、既往史与用药史 -->
    <div class="section-title">二、既往史与用药史</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col" style="width:12%;vertical-align:top;padding-top:6px;">既往病史</td>
          <td class="value-col value-top multi-line" style="min-height:40px;">${data.pastHistory ? escapeHtml(data.pastHistory) : '—'}</td>
        </tr>
        <tr>
          <td class="label-col" style="vertical-align:top;padding-top:6px;">用药史</td>
          <td class="value-col value-top multi-line" style="min-height:40px;">${data.medication ? escapeHtml(data.medication) : '—'}</td>
        </tr>
      </tbody>
    </table>

    <!-- 三、麻醉前评估 -->
    <div class="section-title">三、麻醉前评估</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="value-col value-top multi-line" style="min-height:80px;padding:8px 10px;">${data.evaluation ? escapeHtml(data.evaluation) : '—'}</td>
        </tr>
      </tbody>
    </table>

    <!-- 四、麻醉计划与注意事项 -->
    <div class="section-title">四、麻醉计划与注意事项</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="value-col value-top multi-line" style="min-height:80px;padding:8px 10px;">${data.advice ? escapeHtml(data.advice) : '—'}</td>
        </tr>
      </tbody>
    </table>

    <!-- 五、术前准备 -->
    <div class="section-title">五、术前准备</div>
    <table class="info-table">
      <tbody>
        <tr>
          <td class="label-col" style="width:15%;">禁食禁饮</td>
          <td class="value-col" style="width:35%;">${escapeHtml(data.fasting || '—')}</td>
          <td class="label-col" style="width:15%;">术前用药</td>
          <td class="value-col" style="width:35%;">${escapeHtml(data.premedication || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">皮肤准备</td>
          <td class="value-col">${escapeHtml(data.skinPrep || '—')}</td>
          <td class="label-col">肠道准备</td>
          <td class="value-col">${escapeHtml(data.bowelPrep || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">手术同意书</td>
          <td class="value-col">${escapeHtml(data.surgeryConsent || '—')}</td>
          <td class="label-col">麻醉同意书</td>
          <td class="value-col">${escapeHtml(data.anesthesiaConsent || '—')}</td>
        </tr>
        <tr>
          <td class="label-col">输血同意书</td>
          <td class="value-col">${escapeHtml(data.transfusionConsent || '—')}</td>
          <td class="label-col">&nbsp;</td>
          <td class="value-col">&nbsp;</td>
        </tr>
      </tbody>
    </table>

    <!-- 签名区：右下角 -->
    <div class="signature-block">
      <div class="signature-col">
        <div class="signature-line-wrap">
          <span class="signature-label">访视医师签名：</span>
          <div class="signature-line-box">
            ${data.anesthetist ? `<span class="signature-name">${data.anesthetist}</span>` : ''}
            ${sigUrl ? `<img src="${sigUrl}" class="signature-img" alt="访视医师签名" onerror="this.style.display='none'" />` : ''}
          </div>
        </div>
        <div class="signature-date-wrap">
          <span class="signature-date-placeholder">访视医师签名：</span>
          <div class="signature-date-inner">
            <span class="signature-date-label">日　　期：</span>
            <span class="signature-date-value">${data.date || ''}</span>
          </div>
        </div>
      </div>
    </div>

  </div>
  <script>
    (function() {
      try {
        var cn = document.getElementById('hospitalCn');
        var en = document.getElementById('hospitalEn');
        if (cn && en) {
          var cnW = cn.offsetWidth;
          var enW = en.offsetWidth;
          if (cnW > 0 && enW > 0) {
            en.style.transform = 'scaleX(' + (cnW / enW) + ')';
          }
        }
      } catch(e) {}
    })();
  </script>
</body></html>
`;
  };

  // 新窗口打印术前访视记录单
  const handlePrint = (): void => {
    const printData = viewItem ? buildVisitFromForm(viewFormData, viewItem.id) : null;
    if (!printData) {
      toast.warning('没有可打印的术前访视记录');
      return;
    }
    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWin.document.write(buildPrintHtml(printData));
    printWin.document.close();
    printWin.onload = () => {
      setTimeout(() => {
        try {
          printWin.focus();
          printWin.print();
        } catch (e) {
          logger.warn('术前访视记录单打印失败', e);
        }
      }, 200);
    };
  };

  // 导出术前访视记录单为图片
  const handleExportImage = () => {
    const printData = viewItem ? buildVisitFromForm(viewFormData, viewItem.id) : null;
    if (!printData) {
      toast.warning('没有可导出的术前访视记录');
      return;
    }
    toast.info('正在生成图片...');
    const html = buildPrintHtml(printData);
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
            fileName: `术前访视记录_${printData.patient || ''}`,
          });
        })
        .then(() => { document.body.removeChild(iframe); toast.success('导出图片成功'); })
        .catch((e) => {
          document.body.removeChild(iframe);
          logger.error('术前访视记录单导出图片失败', e);
          toast.error('导出图片失败');
        });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  // 查看模式打开（A4弹窗预览）
  const handleOpenViewMode = (v: PreopVisit) => {
    setViewItem(v);
    setViewFormData({
      patient: v.patient,
      gender: v.gender,
      age: String(v.age),
      dept: v.dept,
      bedNo: v.bedNo || '',
      patientNo: v.patientNo || '',
      surgeries: v.surgeries.length > 0 ? [...v.surgeries] : [''],
      surgeryLevel: v.surgeryLevel || '',
      diagnosis: v.diagnosis && Array.isArray(v.diagnosis) ? [...v.diagnosis] : [],
      asa: v.asa,
      risk: v.risk,
      date: v.date,
      admissionDate: v.admissionDate || '',
      dischargeDate: v.dischargeDate || '',
      anesthetist: v.anesthetist,
      status: v.status,
      anesthesiaType: v.anesthesiaType || '全身麻醉',
      evaluation: v.evaluation || '',
      advice: v.advice || '',
      temperature: v.temperature || '',
      pulse: v.pulse || '',
      respiration: v.respiration || '',
      bloodPressure: v.bloodPressure || '',
      spo2: v.spo2 || '',
      height: v.height || '',
      weight: v.weight || '',
      heartFunction: v.heartFunction || '',
      lungFunction: v.lungFunction || '',
      airway: v.airway || '',
      bloodType: v.bloodType || '',
      allergy: v.allergy || '',
      pastHistory: v.pastHistory || '',
      medication: v.medication || '',
      fasting: v.fasting || '',
      premedication: v.premedication || '',
      skinPrep: v.skinPrep || '',
      bowelPrep: v.bowelPrep || '',
      surgeryConsent: v.surgeryConsent || '',
      anesthesiaConsent: v.anesthesiaConsent || '',
      transfusionConsent: v.transfusionConsent || '',
      bmi: v.bmi || '',
    });
    setShowViewA4Dialog(true);
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'id', label: '访视单号' },
        { key: 'patient', label: '患者' },
        { key: 'gender', label: '性别' },
        { key: 'age', label: '年龄' },
        { key: 'dept', label: '科室' },
        { key: 'surgeries', label: '手术名称' },
        { key: 'asa', label: 'ASA分级' },
        { key: 'risk', label: '风险等级' },
        { key: 'date', label: '访视日期' },
        { key: 'anesthetist', label: '麻醉医师' },
        { key: 'status', label: '状态' },
        { key: 'anesthesiaType', label: '麻醉方式' },
      ],
      `术前访视记录_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条术前访视记录`);
  };

  const stats = {
    total: visits.length,
    unvisited: visits.filter((v) => v.status === 'unvisited').length,
    pending: visits.filter((v) => v.status === 'pending').length,
    completed: visits.filter((v) => v.status === 'completed').length,
    highRisk: visits.filter((v) => v.risk === 'high').length,
  };

  const [aiBusy, setAiBusy] = useState(false);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);

  const applyPreopAiText = (rawText: string): boolean => {
    const raw = String(rawText || '').replace(/```json|```/gi, '').trim();
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start < 0 || end <= start) return false;
    let obj: Record<string, unknown>;
    try {
      obj = JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
    } catch {
      return false;
    }
    const text = (k: string): string => (typeof obj[k] === 'string' ? String(obj[k]).trim() : '');
    const pick = (k: string, options: string[], fallback: string): string => {
      const v = text(k);
      return options.includes(v) ? v : fallback;
    };
    setFormData((prev) => ({
      ...prev,
      temperature: text('temperature') || prev.temperature,
      pulse: text('pulse') || prev.pulse,
      respiration: text('respiration') || prev.respiration,
      bloodPressure: text('bloodPressure') || prev.bloodPressure,
      spo2: text('spo2') || prev.spo2,
      height: text('height') || prev.height,
      weight: text('weight') || prev.weight,
      bmi: text('bmi') || prev.bmi,
      heartFunction: pick('heartFunction', ['I级', 'II级', 'III级', 'IV级'], prev.heartFunction),
      lungFunction: pick('lungFunction', ['正常', '轻度受损', '中度受损', '重度受损'], prev.lungFunction),
      airway: text('airway') || prev.airway,
      bloodType: pick('bloodType', ['A型', 'B型', 'AB型', 'O型', 'Rh阴性', '不详'], prev.bloodType),
      allergy: text('allergy') || prev.allergy,
      pastHistory: text('pastHistory') || prev.pastHistory,
      medication: text('medication') || prev.medication,
      evaluation: text('evaluation') || prev.evaluation,
      advice: text('advice') || prev.advice,
      fasting: text('fasting') || prev.fasting,
      premedication: text('premedication') || prev.premedication,
      skinPrep: text('skinPrep') || prev.skinPrep,
      bowelPrep: text('bowelPrep') || prev.bowelPrep,
      asa: pick('asa', ['ASA I级', 'ASA II级', 'ASA III级', 'ASA IV级', 'ASA V级'], prev.asa),
      risk: pick('risk', ['low', 'medium', 'high'], prev.risk),
    }));
    toast.success('AI 已填写术前三项评估与麻醉计划');
    return true;
  };

  const preopAiSystem = `你是三甲医院麻醉科术前访视医师。依据患者基本信息、手术信息和医生在对话中提出的具体要求，生成规范的术前访视记录。
只输出一个 JSON 对象，不要 Markdown 代码块，不要解释。数值用字符串。
键名固定为：temperature, pulse, respiration, bloodPressure, spo2, height, weight, bmi,
heartFunction, lungFunction, airway, bloodType, allergy, pastHistory, medication,
evaluation, advice, fasting, premedication, skinPrep, bowelPrep, asa, risk。
约束：heartFunction 只能是 I级/II级/III级/IV级；lungFunction 只能是 正常/轻度受损/中度受损/重度受损；
bloodType 只能是 A型/B型/AB型/O型/Rh阴性/不详；asa 只能是 ASA I级/ASA II级/ASA III级/ASA IV级/ASA V级；
risk 只能是 low/medium/high。evaluation 为“麻醉前评估”意见，advice 为“麻醉计划与注意事项”。
生命体征无依据时填“—”，不要编造具体异常值；BMI 可按身高体重计算。医生对话中的要求优先执行。`;

  const preopAiContext = (): string =>
    `患者：${formData.patient || '未填写'}，${formData.gender || ''}，${formData.age || ''}岁；` +
    `科室：${formData.dept || ''}；床号：${formData.bedNo || ''}；住院号：${formData.patientNo || ''}。` +
    `拟行手术：${formData.surgeries.filter((x) => x.trim()).join('、') || '未填写'}；` +
    `手术级别：${formData.surgeryLevel || '未填写'}；麻醉方式：${formData.anesthesiaType || '未填写'}；` +
    `术前诊断：${formData.diagnosis.map((d) => d.name).join('、') || '未填写'}。`;

  const handleAiFill = async (): Promise<void> => {
    if (aiBusy) return;
    setAiBusy(true);
    const tid = toast.loading('本地 AI 正在撰写术前访视记录…');
    try {
      const res = await aiChat({
        system: preopAiSystem,
        message: `${preopAiContext()}\n\n请按固定 JSON 键名输出完整内容。`,
        temperature: 0.2,
        maxTokens: 2200,
      });
      if (!applyPreopAiText(String(res.reply || ''))) throw new Error('AI 未返回有效 JSON');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'AI 撰写失败，请稍后重试');
    } finally {
      toast.dismiss(tid);
      setAiBusy(false);
    }
  };

  const renderForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1 col-span-2">
          <Label className="text-xs">选择患者（从患者库搜索）</Label>
          <PatientSelect
            value={selectedPatientId}
            onChange={handleSelectPatient}
            placeholder="搜索患者姓名/住院号..."
            allowCreate
            allowDelete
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
          <Label className="text-xs">科室</Label>
          <DepartmentSelect
            value={formData.dept}
            onChange={(d) => setFormData({ ...formData, dept: d.name })}
            placeholder="搜索或选择科室"
            allowCreate
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">床号</Label>
          <Input
            className="h-9 text-sm"
            value={formData.bedNo}
            onChange={(e) => setFormData({ ...formData, bedNo: e.target.value })}
            placeholder="如：12床"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">住院号</Label>
          <Input
            className="h-9 text-sm"
            value={formData.patientNo}
            onChange={(e) => setFormData({ ...formData, patientNo: e.target.value })}
            placeholder="住院号"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1 col-span-2">
           <Label className="text-xs">手术名称</Label>
           <div className="space-y-2">
             {formData.surgeries.map((surg, idx) => (
               <div key={idx} className="flex items-center gap-2">
                 <Input
                   readOnly
                   value={formatSurgery(surg)}
                   placeholder="点击选择手术名称"
                   onClick={() => setSurgeryPickerOpen(true)}
                   className="cursor-pointer bg-white h-9 text-sm flex-1"
                 />
                 <Button
                   variant="ghost"
                   size="icon"
                   className="h-9 w-9 flex-shrink-0"
                   onClick={() => setFormData({
                     ...formData,
                     surgeries: formData.surgeries.filter((_, i) => i !== idx),
                   })}
                   disabled={formData.surgeries.length <= 1}
                   aria-label="删除手术"
                 >
                   <X className="w-4 h-4" />
                 </Button>
               </div>
             ))}
             <Button
               variant="outline"
               size="sm"
               onClick={() => setFormData({ ...formData, surgeries: [...formData.surgeries, ''] })}
               className="w-full"
             >
               <Plus className="w-4 h-4 mr-1" /> 添加手术
             </Button>
           </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">手术级别</Label>
          <Input
            className="h-9 text-sm"
            value={formData.surgeryLevel}
            onChange={(e) => setFormData({ ...formData, surgeryLevel: e.target.value })}
            placeholder="如：三级"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">拟施麻醉方式</Label>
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
        <div className="space-y-1 col-span-2">
          <Label className="text-xs">术前诊断（ICD-10/ICD-11 双码，支持多选、搜索、自定义）</Label>
          <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 border border-slate-200 rounded-md bg-slate-50/50 mb-2">
            {formData.diagnosis.map((d) => (
              <Badge key={d.key} variant="secondary" className="text-xs font-normal gap-1">
                {d.name}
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
        <div className="space-y-1">
          <Label className="text-xs">风险等级</Label>
          <Select value={formData.risk} onValueChange={(v) => setFormData({ ...formData, risk: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low">低风险</SelectItem>
              <SelectItem value="medium">中风险</SelectItem>
              <SelectItem value="high">高风险</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">访视日期</Label>
          <Input
            type="date"
            className="h-9 text-sm"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">入院日期</Label>
          <Input
            type="date"
            className="h-9 text-sm"
            value={formData.admissionDate || ''}
            onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">出院日期</Label>
          <Input
            type="date"
            className="h-9 text-sm"
            value={formData.dischargeDate || ''}
            onChange={(e) => setFormData({ ...formData, dischargeDate: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">访视医师</Label>
          <AnesthesiologistSelect
            value={formData.anesthetist}
            onChange={(d) => setFormData({ ...formData, anesthetist: d.name })}
            placeholder="搜索或选择访视医师"
            allowCreate
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">访视状态</Label>
          <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent searchable={false}>
              <SelectItem value="unvisited" data-search="未访视">未访视</SelectItem>
              <SelectItem value="pending" data-search="待访视">待访视</SelectItem>
              <SelectItem value="completed" data-search="已访视">已访视</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 生命体征 */}
      <div className="space-y-2 pt-2 border-t border-slate-200">
        <div className="text-sm font-semibold text-slate-700">生命体征</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-xs">体温 (℃)</Label>
            <Input className="h-9 text-sm" value={formData.temperature} onChange={(e) => setFormData({ ...formData, temperature: e.target.value })} placeholder="如：36.5" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">脉搏 (次/分)</Label>
            <Input className="h-9 text-sm" value={formData.pulse} onChange={(e) => setFormData({ ...formData, pulse: e.target.value })} placeholder="如：78" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">呼吸 (次/分)</Label>
            <Input className="h-9 text-sm" value={formData.respiration} onChange={(e) => setFormData({ ...formData, respiration: e.target.value })} placeholder="如：18" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">血压 (mmHg)</Label>
            <Input className="h-9 text-sm" value={formData.bloodPressure} onChange={(e) => setFormData({ ...formData, bloodPressure: e.target.value })} placeholder="如：120/80" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">SpO₂ (%)</Label>
            <Input className="h-9 text-sm" value={formData.spo2} onChange={(e) => setFormData({ ...formData, spo2: e.target.value })} placeholder="如：98" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">血型</Label>
            <Select value={formData.bloodType} onValueChange={(v) => setFormData({ ...formData, bloodType: v })}>
              <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="请选择" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="A型">A型</SelectItem>
                <SelectItem value="B型">B型</SelectItem>
                <SelectItem value="AB型">AB型</SelectItem>
                <SelectItem value="O型">O型</SelectItem>
                <SelectItem value="Rh阴性">Rh阴性</SelectItem>
                <SelectItem value="不详">不详</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">身高 (cm)</Label>
            <Input className="h-9 text-sm" value={formData.height} onChange={(e) => {
              const h = e.target.value;
              const bmi = calcBmi(h, formData.weight);
              setFormData({ ...formData, height: h, bmi });
            }} placeholder="如：170" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">体重 (kg)</Label>
            <Input className="h-9 text-sm" value={formData.weight} onChange={(e) => {
              const w = e.target.value;
              const bmi = calcBmi(formData.height, w);
              setFormData({ ...formData, weight: w, bmi });
            }} placeholder="如：65" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">BMI</Label>
            <Input className="h-9 text-sm" value={formData.bmi} onChange={(e) => setFormData({ ...formData, bmi: e.target.value })} placeholder="自动计算，可修改" />
          </div>
        </div>
      </div>

      {/* 麻醉评估 */}
      <div className="space-y-2 pt-2 border-t border-slate-200">
        <div className="text-sm font-semibold text-slate-700">麻醉评估</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-xs">ASA分级</Label>
            <Select value={formData.asa} onValueChange={(v) => setFormData({ ...formData, asa: v })}>
              <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ASA I级">ASA I级</SelectItem>
                <SelectItem value="ASA II级">ASA II级</SelectItem>
                <SelectItem value="ASA III级">ASA III级</SelectItem>
                <SelectItem value="ASA IV级">ASA IV级</SelectItem>
                <SelectItem value="ASA V级">ASA V级</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">心功能分级</Label>
            <Select value={formData.heartFunction} onValueChange={(v) => setFormData({ ...formData, heartFunction: v })}>
              <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="请选择" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="I级">I级</SelectItem>
                <SelectItem value="II级">II级</SelectItem>
                <SelectItem value="III级">III级</SelectItem>
                <SelectItem value="IV级">IV级</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">肺功能</Label>
            <Select value={formData.lungFunction} onValueChange={(v) => setFormData({ ...formData, lungFunction: v })}>
              <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="请选择" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="正常">正常</SelectItem>
                <SelectItem value="轻度受损">轻度受损</SelectItem>
                <SelectItem value="中度受损">中度受损</SelectItem>
                <SelectItem value="重度受损">重度受损</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">气道评估</Label>
            <Input className="h-9 text-sm" value={formData.airway} onChange={(e) => setFormData({ ...formData, airway: e.target.value })} placeholder="如：Mallampati I级" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">过敏史</Label>
            <Input className="h-9 text-sm" value={formData.allergy} onChange={(e) => setFormData({ ...formData, allergy: e.target.value })} placeholder="如：青霉素" />
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">既往病史</Label>
          <Textarea className="min-h-[60px] text-sm" value={formData.pastHistory} onChange={(e) => setFormData({ ...formData, pastHistory: e.target.value })} placeholder="请输入既往病史..." />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">用药史</Label>
          <Textarea className="min-h-[60px] text-sm" value={formData.medication} onChange={(e) => setFormData({ ...formData, medication: e.target.value })} placeholder="请输入用药史..." />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">麻醉评估意见</Label>
          <Textarea
            className="min-h-[80px] text-sm"
            value={formData.evaluation}
            onChange={(e) => setFormData({ ...formData, evaluation: e.target.value })}
            placeholder="请输入麻醉评估意见..."
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">麻醉计划与注意事项</Label>
          <Textarea
            className="min-h-[80px] text-sm"
            value={formData.advice}
            onChange={(e) => setFormData({ ...formData, advice: e.target.value })}
            placeholder="请输入麻醉计划与注意事项..."
          />
        </div>
      </div>

      {/* 术前准备情况 */}
      <div className="space-y-2 pt-2 border-t border-slate-200">
        <div className="text-sm font-semibold text-slate-700">术前准备情况</div>
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <Checkbox
              id="prep-fasting"
              checked={!!formData.fasting}
              onCheckedChange={(checked) => {
                setFormData({
                  ...formData,
                  fasting: checked ? '禁食8小时，禁饮4小时' : '',
                });
              }}
            />
            <div className="flex-1 space-y-1">
              <Label htmlFor="prep-fasting" className="text-xs font-medium cursor-pointer">禁食禁饮</Label>
              <Input
                className="h-8 text-xs"
                value={formData.fasting}
                onChange={(e) => setFormData({ ...formData, fasting: e.target.value })}
                placeholder="禁食禁饮详情"
                disabled={!formData.fasting}
              />
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Checkbox
              id="prep-skin"
              checked={!!formData.skinPrep}
              onCheckedChange={(checked) => {
                setFormData({
                  ...formData,
                  skinPrep: checked ? '已备皮' : '',
                });
              }}
            />
            <div className="flex-1 space-y-1">
              <Label htmlFor="prep-skin" className="text-xs font-medium cursor-pointer">皮肤准备（备皮）</Label>
              <Input
                className="h-8 text-xs"
                value={formData.skinPrep}
                onChange={(e) => setFormData({ ...formData, skinPrep: e.target.value })}
                placeholder="皮肤准备详情"
                disabled={!formData.skinPrep}
              />
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Checkbox
              id="prep-allergy"
              checked={!!formData.allergy}
              onCheckedChange={(checked) => {
                setFormData({
                  ...formData,
                  allergy: checked ? '不详' : '',
                });
              }}
            />
            <div className="flex-1 space-y-1">
              <Label htmlFor="prep-allergy" className="text-xs font-medium cursor-pointer">药物过敏史</Label>
              <Input
                className="h-8 text-xs"
                value={formData.allergy}
                onChange={(e) => setFormData({ ...formData, allergy: e.target.value })}
                placeholder="过敏药物名称，无则填无"
                disabled={!formData.allergy}
              />
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Checkbox
              id="prep-premed"
              checked={!!formData.premedication}
              onCheckedChange={(checked) => {
                setFormData({
                  ...formData,
                  premedication: checked ? '苯巴比妥钠 0.1g im' : '',
                });
              }}
            />
            <div className="flex-1 space-y-1">
              <Label htmlFor="prep-premed" className="text-xs font-medium cursor-pointer">术前用药</Label>
              <Input
                className="h-8 text-xs"
                value={formData.premedication}
                onChange={(e) => setFormData({ ...formData, premedication: e.target.value })}
                placeholder="术前用药详情"
                disabled={!formData.premedication}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 知情同意确认 */}
      <div className="space-y-2 pt-2 border-t border-slate-200">
        <div className="text-sm font-semibold text-slate-700">知情同意确认</div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="consent-surgery"
              checked={formData.surgeryConsent === '已签署'}
              onCheckedChange={(checked) => {
                setFormData({
                  ...formData,
                  surgeryConsent: checked ? '已签署' : '未签署',
                });
              }}
            />
            <Label htmlFor="consent-surgery" className="text-xs cursor-pointer">
              手术同意书已签署，患者及家属已了解手术风险
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="consent-anesthesia"
              checked={formData.anesthesiaConsent === '已签署'}
              onCheckedChange={(checked) => {
                setFormData({
                  ...formData,
                  anesthesiaConsent: checked ? '已签署' : '未签署',
                });
              }}
            />
            <Label htmlFor="consent-anesthesia" className="text-xs cursor-pointer">
              麻醉同意书已签署，患者及家属已了解麻醉风险
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="consent-transfusion"
              checked={formData.transfusionConsent === '已签署'}
              onCheckedChange={(checked) => {
                setFormData({
                  ...formData,
                  transfusionConsent: checked ? '已签署' : '未签署',
                });
              }}
            />
            <Label htmlFor="consent-transfusion" className="text-xs cursor-pointer">
              输血同意书已签署，患者及家属已了解输血风险
            </Label>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">术前访视</h1>
            <p className="text-sm text-slate-500">术前评估 · 麻醉风险评估</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增访视
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500 mt-1">访视总数</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-500">{stats.unvisited}</div><div className="text-xs text-slate-500 mt-1">未访视</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{stats.pending}</div><div className="text-xs text-slate-500 mt-1">待访视</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{stats.completed}</div><div className="text-xs text-slate-500 mt-1">已访视</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-red-600">{stats.highRisk}</div><div className="text-xs text-slate-500 mt-1">高风险</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/访视单号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" data-search="全部状态">全部状态</SelectItem>
              <SelectItem value="unvisited" data-search="未访视">未访视</SelectItem>
              <SelectItem value="pending" data-search="待访视">待访视</SelectItem>
              <SelectItem value="completed" data-search="已访视">已访视</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            术前访视列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>访视单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>ASA分级</TableHead>
                <TableHead>风险等级</TableHead>
                <TableHead>访视日期</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-8 text-center text-slate-400">
                    暂无术前访视记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((v: PreopVisit) => (
                  <TableRow key={v.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{v.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{v.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.gender} / {v.age}岁</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.dept}</TableCell>
                    <TableCell className="text-sm text-slate-700">
                      <div className="space-y-0.5">
                        {v.surgeries.length > 0 ? (
                          v.surgeries.map((s, i) => (
                            <div key={i} className="leading-tight">{formatSurgery(s)}</div>
                          ))
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{v.asa}</Badge>
                    </TableCell>
                    <TableCell>{getRiskBadge(v.risk)}</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.date}</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.anesthetist}</TableCell>
                    <TableCell>{getStatusBadge(v.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleOpenViewMode(v)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-amber-600" onClick={() => handleEdit(v)}>
                          <Edit size={14} className="mr-1" /> 重新编辑
                        </Button>
                        {v.risk === 'high' && (
                          <Badge className="text-xs bg-red-50 text-red-600 border border-red-200">
                            <AlertTriangle className="w-3 h-3 mr-0.5" />高危
                          </Badge>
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

      {/* 新增弹窗 - 左预览 + 右编辑 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">新增术前访视</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0">
            {/* 左侧A4实时预览 */}
            <div
              ref={containerRef}
              className="overflow-auto p-4 flex items-start justify-center"
              style={{ backgroundColor: '#f1f5f9' }}
            >
              <div
                ref={previewRef}
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                  flexShrink: 0,
                  background: '#fff',
                  border: '1px solid #cbd5e1',
                  transformOrigin: 'top center',
                  boxSizing: 'border-box',
                }}
                className="a4-preview-paper"
              >
                <PreopVisitPrint
                  data={buildVisitFromForm(formData, '预览')}
                />
              </div>
            </div>
            {/* 右侧编辑表单 */}
            <div className="overflow-y-auto border-l border-slate-200 px-5 py-4">
              {renderForm()}
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" className="mr-auto" onClick={() => setAiPanelOpen(true)}>
              <Sparkles className="mr-1 h-4 w-4 text-indigo-600" />
              AI 对话撰写
            </Button>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmitAdd}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看弹窗 - 左预览 + 右编辑 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-medium">术前访视记录 - 编辑与预览</DialogTitle>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => {
                  if (viewItem) {
                    setShowViewDialog(false);
                    setTimeout(() => handleEdit(viewItem), 50);
                  }
                }}
              >
                <Edit size={14} className="mr-1" /> 重新编辑
              </Button>
            </div>
          </DialogHeader>
          {viewItem && (
            <div className="grid grid-cols-[1fr_380px] gap-0 flex-1 min-h-0">
              {/* 右侧编辑表单 */}
              <div className="overflow-y-auto border-l border-slate-200 px-4 py-3 space-y-4 bg-slate-50 order-2">
                {/* 患者基本信息（只读） */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1">患者基本信息</div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                    <div className="flex justify-between"><span className="text-slate-500">姓名</span><span className="font-medium text-slate-800">{viewFormData.patient}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">性别/年龄</span><span className="font-medium text-slate-800">{viewFormData.gender} / {viewFormData.age}岁</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">科室</span><span className="font-medium text-slate-800 truncate ml-2">{viewFormData.dept}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">床号</span><span className="font-medium text-slate-800">{viewFormData.bedNo || '-'}</span></div>
                    <div className="flex justify-between col-span-2"><span className="text-slate-500">住院号</span><span className="font-medium text-slate-800">{viewFormData.patientNo || '-'}</span></div>
                    <div className="flex justify-between col-span-2"><span className="text-slate-500">手术名称</span><span className="font-medium text-slate-800 text-right ml-2 truncate">{formatSurgeriesList(viewFormData.surgeries) || '-'}</span></div>
                    <div className="flex justify-between col-span-2"><span className="text-slate-500">麻醉方式</span><span className="font-medium text-slate-800 text-right ml-2 truncate">{viewFormData.anesthesiaType}</span></div>
                  </div>
                </div>

                {/* 生命体征 */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1">生命体征</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">体温 (℃)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.temperature} onChange={(e) => setViewFormData({ ...viewFormData, temperature: e.target.value })} placeholder="如：36.5" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">脉搏 (次/分)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.pulse} onChange={(e) => setViewFormData({ ...viewFormData, pulse: e.target.value })} placeholder="如：78" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">呼吸 (次/分)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.respiration} onChange={(e) => setViewFormData({ ...viewFormData, respiration: e.target.value })} placeholder="如：18" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">血压 (mmHg)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.bloodPressure} onChange={(e) => setViewFormData({ ...viewFormData, bloodPressure: e.target.value })} placeholder="如：120/80" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">SpO₂ (%)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.spo2} onChange={(e) => setViewFormData({ ...viewFormData, spo2: e.target.value })} placeholder="如：98" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">血型</Label>
                      <Select value={viewFormData.bloodType} onValueChange={(v) => setViewFormData({ ...viewFormData, bloodType: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A型">A型</SelectItem>
                          <SelectItem value="B型">B型</SelectItem>
                          <SelectItem value="AB型">AB型</SelectItem>
                          <SelectItem value="O型">O型</SelectItem>
                          <SelectItem value="Rh阴性">Rh阴性</SelectItem>
                          <SelectItem value="不详">不详</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">身高 (cm)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.height} onChange={(e) => {
                        const h = e.target.value;
                        const bmi = calcBmi(h, viewFormData.weight);
                        setViewFormData({ ...viewFormData, height: h, bmi });
                      }} placeholder="如：170" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">体重 (kg)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.weight} onChange={(e) => {
                        const w = e.target.value;
                        const bmi = calcBmi(viewFormData.height, w);
                        setViewFormData({ ...viewFormData, weight: w, bmi });
                      }} placeholder="如：65" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">BMI</Label>
                      <Input className="h-8 text-xs" value={viewFormData.bmi} onChange={(e) => setViewFormData({ ...viewFormData, bmi: e.target.value })} placeholder="自动计算，可手动修改" />
                    </div>
                  </div>
                </div>

                {/* 麻醉评估 */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1">麻醉评估</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">ASA分级</Label>
                      <Select value={viewFormData.asa} onValueChange={(v) => setViewFormData({ ...viewFormData, asa: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ASA I级">ASA I级</SelectItem>
                          <SelectItem value="ASA II级">ASA II级</SelectItem>
                          <SelectItem value="ASA III级">ASA III级</SelectItem>
                          <SelectItem value="ASA IV级">ASA IV级</SelectItem>
                          <SelectItem value="ASA V级">ASA V级</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">心功能分级</Label>
                      <Select value={viewFormData.heartFunction} onValueChange={(v) => setViewFormData({ ...viewFormData, heartFunction: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="I级">I级</SelectItem>
                          <SelectItem value="II级">II级</SelectItem>
                          <SelectItem value="III级">III级</SelectItem>
                          <SelectItem value="IV级">IV级</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">肺功能</Label>
                      <Select value={viewFormData.lungFunction} onValueChange={(v) => setViewFormData({ ...viewFormData, lungFunction: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="正常">正常</SelectItem>
                          <SelectItem value="轻度受损">轻度受损</SelectItem>
                          <SelectItem value="中度受损">中度受损</SelectItem>
                          <SelectItem value="重度受损">重度受损</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">气道评估</Label>
                      <Input className="h-8 text-xs" value={viewFormData.airway} onChange={(e) => setViewFormData({ ...viewFormData, airway: e.target.value })} placeholder="如：Mallampati I级" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">过敏史</Label>
                      <Input className="h-8 text-xs" value={viewFormData.allergy} onChange={(e) => setViewFormData({ ...viewFormData, allergy: e.target.value })} placeholder="如：青霉素" />
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <Label className="text-[11px] text-slate-600">既往病史</Label>
                    <Textarea className="min-h-[52px] text-xs resize-y" value={viewFormData.pastHistory} onChange={(e) => setViewFormData({ ...viewFormData, pastHistory: e.target.value })} placeholder="请输入既往病史..." />
                  </div>
                  <div className="space-y-0.5">
                    <Label className="text-[11px] text-slate-600">用药史</Label>
                    <Textarea className="min-h-[52px] text-xs resize-y" value={viewFormData.medication} onChange={(e) => setViewFormData({ ...viewFormData, medication: e.target.value })} placeholder="请输入用药史..." />
                  </div>
                  <div className="space-y-0.5">
                    <Label className="text-[11px] text-slate-600">麻醉评估意见</Label>
                    <Textarea className="min-h-[60px] text-xs resize-y" value={viewFormData.evaluation} onChange={(e) => setViewFormData({ ...viewFormData, evaluation: e.target.value })} placeholder="请输入麻醉评估意见..." />
                  </div>
                </div>

                {/* 术前准备 */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1">术前准备</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">禁食禁饮</Label>
                      <Input className="h-8 text-xs" value={viewFormData.fasting} onChange={(e) => setViewFormData({ ...viewFormData, fasting: e.target.value })} placeholder="如：禁食8小时，禁饮4小时" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">术前用药</Label>
                      <Input className="h-8 text-xs" value={viewFormData.premedication} onChange={(e) => setViewFormData({ ...viewFormData, premedication: e.target.value })} placeholder="如：苯巴比妥" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">皮肤准备</Label>
                      <Input className="h-8 text-xs" value={viewFormData.skinPrep} onChange={(e) => setViewFormData({ ...viewFormData, skinPrep: e.target.value })} placeholder="如：已备皮" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">肠道准备</Label>
                      <Input className="h-8 text-xs" value={viewFormData.bowelPrep} onChange={(e) => setViewFormData({ ...viewFormData, bowelPrep: e.target.value })} placeholder="如：清洁灌肠" />
                    </div>
                  </div>
                </div>

                {/* 知情同意 */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1">知情同意</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">手术同意书</Label>
                      <Select value={viewFormData.surgeryConsent} onValueChange={(v) => setViewFormData({ ...viewFormData, surgeryConsent: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="未签署">未签署</SelectItem>
                          <SelectItem value="已签署">已签署</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">麻醉同意书</Label>
                      <Select value={viewFormData.anesthesiaConsent} onValueChange={(v) => setViewFormData({ ...viewFormData, anesthesiaConsent: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="未签署">未签署</SelectItem>
                          <SelectItem value="已签署">已签署</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">输血同意书</Label>
                      <Select value={viewFormData.transfusionConsent} onValueChange={(v) => setViewFormData({ ...viewFormData, transfusionConsent: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="未签署">未签署</SelectItem>
                          <SelectItem value="已签署">已签署</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* 访视医师签名 */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 border-b border-slate-200 pb-1">访视医师签名</div>
                  <div className="space-y-0.5">
                    <Label className="text-[11px] text-slate-600">选择访视医师</Label>
                    <AnesthesiologistSelect
                      value={viewFormData.anesthetist}
                      onChange={(d) => setViewFormData({ ...viewFormData, anesthetist: d.name })}
                      placeholder="搜索或选择麻醉医师"
                      allowCreate
                    />
                    <p className="text-[10px] text-slate-400">选择后右侧预览自动显示电子签名</p>
                  </div>
                </div>
              </div>

              {/* 右侧A4实时预览 */}
              <div
                ref={viewContainerRef}
                className="overflow-auto p-4 flex items-start justify-center order-1"
                style={{ backgroundColor: '#f1f5f9' }}
              >
                <div
                  ref={viewPreviewRef}
                  id="preop-visit-print-area"
                  style={{
                    width: '210mm',
                    minHeight: '297mm',
                    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                    flexShrink: 0,
                    background: '#fff',
                    border: '1px solid #cbd5e1',
                    transformOrigin: 'center center',
                    boxSizing: 'border-box',
                  }}
                >
                  <PreopVisitPrint data={{ ...buildVisitFromForm(viewFormData, viewItem.id) }} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0 justify-end">
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>关闭</Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1.5" /> 导出图片
            </Button>
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1.5" /> 打印
            </Button>
            <Button onClick={handleSaveView}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 - 左预览 + 右编辑 */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { setShowEditDialog(o); if (!o) setEditItem(null); }}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">编辑术前访视</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0">
            {/* 左侧A4实时预览 */}
            <div
              ref={containerRef}
              className="overflow-auto p-4 flex items-start justify-center"
              style={{ backgroundColor: '#f1f5f9' }}
            >
              <div
                ref={previewRef}
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                  flexShrink: 0,
                  background: '#fff',
                  border: '1px solid #cbd5e1',
                  transformOrigin: 'top center',
                  boxSizing: 'border-box',
                }}
                className="a4-preview-paper"
              >
                <PreopVisitPrint
                  data={buildVisitFromForm(formData, editItem?.id || '预览')}
                />
              </div>
            </div>
            {/* 右侧编辑表单 */}
            <div className="overflow-y-auto border-l border-slate-200 px-5 py-4">
              {renderForm()}
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" className="mr-auto" onClick={() => setAiPanelOpen(true)}>
              <Sparkles className="mr-1 h-4 w-4 text-indigo-600" />
              AI 对话撰写
            </Button>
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
              surgeryLevel: item.level || formData.surgeryLevel,
            });
          }
        }}
        title="选择手术"
        mode="single"
        defaultSystem="icd9cm3"
      />

      {/* 查看模式 - A4 文档弹窗 */}
      <A4DocumentDialog
        open={showViewA4Dialog}
        onOpenChange={(open) => {
          setShowViewA4Dialog(open);
          if (!open) setViewItem(null);
        }}
        title={`术前访视记录 - ${viewItem?.patient || ''}`}
        paperPadding="0"
        footerActions={
          <>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        {viewItem && (
          <PreopVisitPrint data={{ ...buildVisitFromForm(viewFormData, viewItem.id) }} />
        )}
      </A4DocumentDialog>

      <AiFloatingPanel
        open={aiPanelOpen}
        title="AI · 术前访视记录"
        system={preopAiSystem}
        context={preopAiContext()}
        onInsert={(text) => {
          if (!applyPreopAiText(text)) {
            toast.error('AI 回复不是有效 JSON，请让它按术前访视格式重写');
          }
        }}
        onClose={() => setAiPanelOpen(false)}
        storageKey="or-preop-visit-ai-panel"
        fieldLabel="术前访视记录"
        insertLabel="写入访视记录"
        placeholder="告诉 AI 患者情况和访视要求，例如：患者高血压十年，长期服氨氯地平，评估麻醉风险并写麻醉计划…"
        emptyHint="直接说要求，AI 会按术前访视格式撰写；也可以先点下方快捷指令。"
        quickPrompts={[
          { label: '按现有病情撰写', prompt: '请根据当前患者信息、手术信息和术前诊断，撰写完整的术前访视记录。' },
          { label: '重点评估麻醉风险', prompt: '请撰写术前访视记录，重点评估心功能、肺功能、气道和 ASA 分级，并给出麻醉计划。' },
          { label: '按急诊手术访视', prompt: '请按急诊手术访视撰写，突出禁食时间、误吸风险、备血和术前用药。' },
        ]}
      />
    </div>
  );
}
