import { useState, useEffect, useRef } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import { Stethoscope, Plus, Search, Eye, Edit, Download, AlertTriangle, X, Printer, ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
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
import { searchIcd, type IcdEntry, lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';
import { PreopVisitPrint } from '@client/src/components/PreopVisitPrint';
import { formatSurgery, formatSurgeriesList } from '@client/src/utils/surgery-code';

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
  airway?: string;
  allergy?: string;
  pastHistory?: string;
  medication?: string;
  fasting?: string;
  premedication?: string;
  skinPrep?: string;
  bowelPrep?: string;
  surgeryConsent?: string;
  anesthesiaConsent?: string;
}

const MOCK_VISITS: PreopVisit[] = [];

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
};

export default function PreopVisitPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rawVisits, setRawVisits] = useLocalStorage<(PreopVisit & { surgery?: string })[]>('or_preop_visits', MOCK_VISITS);
  const visits: PreopVisit[] = rawVisits.map((v) => ({
    ...v,
    surgeries: v.surgeries ?? (typeof v.surgery === 'string' && v.surgery ? [v.surgery] : []),
  }));
  const setVisits = (value: PreopVisit[] | ((prev: PreopVisit[]) => PreopVisit[])) => {
    setRawVisits((prevRaw) => {
      const prevMapped: PreopVisit[] = prevRaw.map((v) => ({
        ...v,
        surgeries: v.surgeries ?? (typeof v.surgery === 'string' && v.surgery ? [v.surgery] : []),
      }));
      const next = typeof value === 'function' ? value(prevMapped) : value;
      return next as (PreopVisit & { surgery?: string })[];
    });
  };
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewItem, setViewItem] = useState<PreopVisit | null>(null);
  const [viewFormData, setViewFormData] = useState<FormData>(emptyForm);
  const [editItem, setEditItem] = useState<PreopVisit | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [diagnosisSearch, setDiagnosisSearch] = useState('');
  const [diagnosisCandidates, setDiagnosisCandidates] = useState<IcdEntry[]>([]);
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
    try {
      const raw = window.localStorage.getItem('or_surgery_requests');
      if (raw) {
        const all = JSON.parse(raw) as (SurgeryRequestSource & { surgery?: string; patientName?: string })[];
        const migrated: SurgeryRequestSource[] = all.map((r) => ({
          ...r,
          patient: r.patient || r.patientName || '',
          surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
          diagnosis: Array.isArray(r.diagnosis) ? r.diagnosis : [],
        }));
        setApprovedRequests(migrated);
      } else {
        setApprovedRequests([]);
      }
    } catch {
      setApprovedRequests([]);
    }
  }, [showAddDialog, showEditDialog]);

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
    const results = searchIcd(kw, { limit: 20, version: 'ICD-10' });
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

  const handleToggleDiagnosis = (entry: IcdEntry) => {
    setFormData((prev) => {
      const exists = prev.diagnosis.some((d) => d.key === entry.key);
      if (exists) {
        return { ...prev, diagnosis: prev.diagnosis.filter((d) => d.key !== entry.key) };
      }
      return {
        ...prev,
        diagnosis: [...prev.diagnosis, { key: entry.key, name: entry.name, code: entry.code }],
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
      airway: v.airway || '',
      allergy: v.allergy || '',
      pastHistory: v.pastHistory || '',
      medication: v.medication || '',
      fasting: v.fasting || '',
      premedication: v.premedication || '',
      skinPrep: v.skinPrep || '',
      bowelPrep: v.bowelPrep || '',
      surgeryConsent: v.surgeryConsent || '',
      anesthesiaConsent: v.anesthesiaConsent || '',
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
      airway: v.airway || '',
      allergy: v.allergy || '',
      pastHistory: v.pastHistory || '',
      medication: v.medication || '',
      fasting: v.fasting || '',
      premedication: v.premedication || '',
      skinPrep: v.skinPrep || '',
      bowelPrep: v.bowelPrep || '',
      surgeryConsent: v.surgeryConsent || '',
      anesthesiaConsent: v.anesthesiaConsent || '',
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
  });

  const handleSaveView = () => {
    if (!viewItem) return;
    const updated = buildVisitFromForm(viewFormData, viewItem.id);
    setVisits((prev) => prev.map((item) => (item.id === viewItem.id ? updated : item)));
    setViewItem(updated);
    setShowViewDialog(false);
    toast.success('已保存');
  };

  // 新窗口打印术前访视记录单
  const handlePrint = async (): Promise<void> => {
    if (!viewItem) return;
    const printData = viewItem ? buildVisitFromForm(viewFormData, viewItem.id) : null;
    if (!printData) return;
    try {
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(
        <html>
          <head>
            <meta charSet="UTF-8" />
            <title>术前访视记录单 - {printData.patient}</title>
            <style>{`
              @page { size: A4; margin: 0; }
              body { margin: 0; padding: 0; }
              * { box-sizing: border-box; }
              .no-break-inside { page-break-inside: avoid; break-inside: avoid; }
            `}</style>
          </head>
          <body>
            <PreopVisitPrint data={{ ...printData }} />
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
        toast.error('请允许弹出窗口以打印术前访视记录单');
      }
    } catch (err: unknown) {
      logger.error('打印术前访视记录单失败', err);
      toast.error('打印失败');
    }
  };

  // 导出术前访视记录单为图片
  const handleExportImage = () => {
    const node = document.getElementById('preop-visit-print-area');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        const patientName = viewItem?.patient || '';
        exportA4PagedImages(node, { fileName: `术前访视记录_${patientName}` }).catch(() => {});
      }).catch(() => {});
    }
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
                <span className="text-slate-400 font-mono">
                  [{d.code || '—'}/{lookupIcd11ByName(d.name) || '—'}]
                </span>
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
          <SearchableSelect<IcdEntry>
            items={diagnosisCandidates}
            value=""
            onChange={(v) => {
              const item = v as IcdEntry;
              if (item) handleToggleDiagnosis(item);
            }}
            searchKeys={['name', 'code']}
            labelKey="name"
            valueKey="key"
            subLabelKey="code"
            placeholder="搜索ICD诊断名称或编码..."
            emptyText="输入关键词搜索诊断"
            allowCreate
            onCreate={handleAddCustomDiagnosis}
            createText={(kw) => `新增自定义诊断：${kw}`}
            onSearch={handleDiagnosisSearch}
            renderItem={(item) => (
              <div className="flex flex-col gap-0.5">
                <div className="text-sm font-medium">{item.name}</div>
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="font-mono">{item.code}</span>
                  <span className="text-slate-400">{item.version}</span>
                  {item.version === 'ICD-10' && (
                    <span className="text-slate-400">
                      ICD-11: {lookupIcd11ByName(item.name) || '—'}
                    </span>
                  )}
                </div>
              </div>
            )}
          />
          <p className="text-xs text-slate-400">搜索后点击选择，输入自定义诊断名回车新增</p>
        </div>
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
          <Label className="text-xs">麻醉医师</Label>
          <AnesthesiologistSelect
            value={formData.anesthetist}
            onChange={(d) => setFormData({ ...formData, anesthetist: d.name })}
            placeholder="搜索或输入麻醉医师姓名"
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

      <div className="space-y-1">
        <Label className="text-xs">麻醉评估</Label>
        <Textarea
          className="min-h-[60px] text-sm"
          value={formData.evaluation}
          onChange={(e) => setFormData({ ...formData, evaluation: e.target.value })}
          placeholder="请输入麻醉评估意见..."
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">访视建议</Label>
        <Textarea
          className="min-h-[60px] text-sm"
          value={formData.advice}
          onChange={(e) => setFormData({ ...formData, advice: e.target.value })}
          placeholder="请输入访视建议..."
        />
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
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(v)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(v)} aria-label="编辑">
                          <Edit size={14} className="text-amber-600" />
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
            <div ref={containerRef} className="overflow-hidden bg-slate-300 p-2 flex items-center justify-center">
              <div
                ref={previewRef}
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                  flexShrink: 0,
                  background: '#fff',
                  transformOrigin: 'top center',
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
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmitAdd}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看弹窗 - 左预览 + 右编辑 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">术前访视记录 - 编辑与预览</DialogTitle>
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
                      <Label className="text-[11px] text-slate-600">身高 (cm)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.height} onChange={(e) => setViewFormData({ ...viewFormData, height: e.target.value })} placeholder="如：170" />
                    </div>
                    <div className="space-y-0.5 col-span-2">
                      <Label className="text-[11px] text-slate-600">体重 (kg)</Label>
                      <Input className="h-8 text-xs" value={viewFormData.weight} onChange={(e) => setViewFormData({ ...viewFormData, weight: e.target.value })} placeholder="如：65" />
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
                      <Input className="h-8 text-xs" value={viewFormData.heartFunction} onChange={(e) => setViewFormData({ ...viewFormData, heartFunction: e.target.value })} placeholder="如：I级" />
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
                      <Select value={viewFormData.fasting} onValueChange={(v) => setViewFormData({ ...viewFormData, fasting: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="未禁食">未禁食</SelectItem>
                          <SelectItem value="已禁食">已禁食</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">术前用药</Label>
                      <Input className="h-8 text-xs" value={viewFormData.premedication} onChange={(e) => setViewFormData({ ...viewFormData, premedication: e.target.value })} placeholder="如：苯巴比妥" />
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">皮肤准备</Label>
                      <Select value={viewFormData.skinPrep} onValueChange={(v) => setViewFormData({ ...viewFormData, skinPrep: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="未准备">未准备</SelectItem>
                          <SelectItem value="已准备">已准备</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <Label className="text-[11px] text-slate-600">肠道准备</Label>
                      <Select value={viewFormData.bowelPrep} onValueChange={(v) => setViewFormData({ ...viewFormData, bowelPrep: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="请选择" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="未准备">未准备</SelectItem>
                          <SelectItem value="已准备">已准备</SelectItem>
                        </SelectContent>
                      </Select>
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
              <div ref={viewContainerRef} className="overflow-hidden bg-slate-300 p-2 flex items-center justify-center order-1">
                <div
                  ref={viewPreviewRef}
                  id="preop-visit-print-area"
                  style={{
                    width: '210mm',
                    minHeight: '297mm',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                    flexShrink: 0,
                    background: '#fff',
                    transformOrigin: 'center center',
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
            <div ref={containerRef} className="overflow-hidden bg-slate-300 p-2 flex items-center justify-center">
              <div
                ref={previewRef}
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                  flexShrink: 0,
                  background: '#fff',
                  transformOrigin: 'top center',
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
    </div>
  );
}
