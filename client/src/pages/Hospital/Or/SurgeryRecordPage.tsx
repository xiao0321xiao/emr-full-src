import { useState, useEffect, useRef } from 'react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { Image } from '@client/src/components/ui/image';
import { useLocalStorage } from './utils/useLocalStorage';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  getAllSurgeryRecords,
  saveSurgeryRecord,
  deleteSurgeryRecord,
  type SharedSurgeryRecord,
} from '@client/src/data/shared-surgery-records';
import { FileText, Plus, Search, Eye, Edit, Download, Save, Printer, X, Image as ImageIcon, Trash2 } from 'lucide-react';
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
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { ANESTHESIA_TYPES } from '@client/src/data/surgery-library';
import { exportToCsv } from '@client/src/utils/csv-export';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { searchIcd, searchIcdGrouped, type IcdEntry, type GroupedIcdEntry, lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';
import { User } from 'lucide-react';
import SignatureSelect from '@client/src/components/SignatureSelect';
import SurgeryRecordPrint from '@client/src/components/SurgeryRecordPrint';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { INITIAL_ROOMS } from './constants';

interface DiagnosisItem {
  key: string;
  name: string;
  code: string;
}

interface SurgeryRequestSource {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  depts: string[];
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  level: string;
  diagnosis: DiagnosisItem[];
  anesthesiaType: string;
  doctor: string;
  status: string;
}

interface SurgeryRecord {
  id: string;
  patient: string;
  depts: string[];
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  room: string;
  date: string;
  duration: string;
  status: string;
  anesthesiaType: string;
  process: string;
  preDiagnosis: DiagnosisItem[];
  postDiagnosis: DiagnosisItem[];
  surgeonSign: string;
  anesthetistSign: string;
  scrubNurseSign: string;
}

const MOCK_RECORDS: SurgeryRecord[] = [];

interface FormData {
  patient: string;
  depts: string[];
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  room: string;
  date: string;
  duration: string;
  status: string;
  anesthesiaType: string;
  process: string;
  preDiagnosis: DiagnosisItem[];
  postDiagnosis: DiagnosisItem[];
  surgeonSign: string;
  anesthetistSign: string;
  scrubNurseSign: string;
}

const emptyForm: FormData = {
  patient: '',
  depts: ['普通外科'],
  surgeries: [],
  surgeon: '',
  anesthetist: '',
  room: 'OR-01',
  date: new Date().toISOString().split('T')[0],
  duration: '',
  status: 'draft',
  anesthesiaType: '全身麻醉（气管插管全麻）',
  process: '',
  preDiagnosis: [],
  postDiagnosis: [],
  surgeonSign: '',
  anesthetistSign: '',
  scrubNurseSign: '',
};

// 完整115间手术室
const ROOMS = INITIAL_ROOMS.map((r) => r.code);

export default function SurgeryRecordPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  // 使用共享 key，与 EMR 端共用同一份手术记录数据
  // TODO: 后续接入后端 his_surgery_requests API 实现真正跨系统共享
  const [rawRecords, setRawRecords] = useLocalStorage<(SurgeryRecord & { surgery?: string; dept?: string; patientId?: string; ward?: string; bedNo?: string; patientNo?: string; gender?: string; age?: string | number; content?: string; signingDoctor?: string })[]>('shared_surgery_records', MOCK_RECORDS);
  const records: SurgeryRecord[] = rawRecords.map((r) => ({
    ...r,
    surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
    depts: r.depts ?? (typeof r.dept === 'string' && r.dept ? [r.dept] : ['普通外科']),
  }));
  const setRecords = (value: SurgeryRecord[] | ((prev: SurgeryRecord[]) => SurgeryRecord[])) => {
    setRawRecords((prevRaw) => {
      const prevMapped: SurgeryRecord[] = prevRaw.map((r) => ({
        ...r,
        surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
        depts: r.depts ?? (typeof r.dept === 'string' && r.dept ? [r.dept] : ['普通外科']),
      }));
      const next = typeof value === 'function' ? value(prevMapped) : value;
      return next as (SurgeryRecord & { surgery?: string; dept?: string })[];
    });
  };
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewItem, setViewItem] = useState<SurgeryRecord | null>(null);
  const [editItem, setEditItem] = useState<SurgeryRecord | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<SurgeryRecord | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [approvedRequests, setApprovedRequests] = useState<SurgeryRequestSource[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [preDiagnosisSearch, setPreDiagnosisSearch] = useState('');
  const [preDiagnosisCandidates, setPreDiagnosisCandidates] = useState<GroupedIcdEntry[]>([]);
  const [postDiagnosisSearch, setPostDiagnosisSearch] = useState('');
  const [postDiagnosisCandidates, setPostDiagnosisCandidates] = useState<GroupedIcdEntry[]>([]);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  const [stamped, setStamped] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // A4预览自动等比缩放
  useEffect(() => {
    if (!showAddDialog && !showEditDialog) return;
    const paper = previewRef.current;
    const container = containerRef.current;
    if (!paper || !container) return;

    const fitScale = () => {
      const containerW = container.clientWidth - 32;
      const paperW = 210 * 3.78;
      const scale = Math.min(containerW / paperW, 1);
      paper.style.transform = `scale(${scale})`;
      paper.style.transformOrigin = 'top center';
    };

    fitScale();
    window.addEventListener('resize', fitScale);
    return () => window.removeEventListener('resize', fitScale);
  }, [showAddDialog, showEditDialog, formData]);

  // 从共享数据层加载手术记录（与 EMR 端共用同一份数据）
  // 同时从旧 key 迁移（仅当共享 key 为空时）
  useEffect(() => {
    try {
      const sharedRecords = getAllSurgeryRecords();
      if (sharedRecords.length > 0) {
        setRawRecords(sharedRecords as unknown as (SurgeryRecord & { surgery?: string; dept?: string; patientId?: string; ward?: string; bedNo?: string; patientNo?: string; gender?: string; age?: string | number; content?: string; signingDoctor?: string })[]);
        return;
      }
      const oldRaw = window.localStorage.getItem('or_surgery_records');
      if (oldRaw) {
        const oldData = JSON.parse(oldRaw);
        if (Array.isArray(oldData) && oldData.length > 0) {
          setRawRecords(oldData);
          logger.info('手术记录已从旧 key or_surgery_records 迁移到 shared_surgery_records', { count: oldData.length });
        }
      }
    } catch (e) {
      logger.warn('手术记录数据加载失败', e);
    }
    // 只在组件挂载时执行一次加载
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 读取已批准手术申请
  useEffect(() => {
    if (!showAddDialog) return;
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
  }, [showAddDialog]);

  const handleSelectRequestPatient = (item: SurgeryRequestSource) => {
    setFormData({
      ...formData,
      patient: item.patient,
      depts: item.depts && item.depts.length > 0 ? [...item.depts] : (item.dept ? [item.dept] : formData.depts),
      surgeries: item.surgeries && item.surgeries.length > 0 ? [...item.surgeries] : formData.surgeries,
      surgeon: item.doctor || formData.surgeon,
      anesthesiaType: item.anesthesiaType || formData.anesthesiaType,
      preDiagnosis: Array.isArray(item.diagnosis) ? [...item.diagnosis] : formData.preDiagnosis,
    });
  };

  const handleCreateCustomPatient = (keyword: string) => {
    setFormData({ ...formData, patient: keyword });
    setPatientSearch('');
  };

  // ===== 术前诊断 =====
  const handlePreDiagnosisSearch = (kw: string) => {
    setPreDiagnosisSearch(kw);
    if (!kw.trim()) {
      setPreDiagnosisCandidates([]);
      return;
    }
    const results = searchIcdGrouped(kw, { limit: 20, version: 'all' });
    setPreDiagnosisCandidates(results);
  };

  const handleAddCustomPreDiagnosis = (kw: string) => {
    const custom: DiagnosisItem = {
      key: `custom_${Date.now()}`,
      name: kw,
      code: '',
    };
    setFormData((prev) => ({ ...prev, preDiagnosis: [...prev.preDiagnosis, custom] }));
    setPreDiagnosisSearch('');
  };

  const handleTogglePreDiagnosis = (entry: GroupedIcdEntry) => {
    setFormData((prev) => {
      const exists = prev.preDiagnosis.some((d) => d.key === entry.key);
      if (exists) {
        return { ...prev, preDiagnosis: prev.preDiagnosis.filter((d) => d.key !== entry.key) };
      }
      const code = entry.icd10Code || entry.icd11Code || '';
      return {
        ...prev,
        preDiagnosis: [...prev.preDiagnosis, { key: entry.key, name: entry.name, code }],
      };
    });
  };

  const handleRemovePreDiagnosis = (key: string) => {
    setFormData((prev) => ({ ...prev, preDiagnosis: prev.preDiagnosis.filter((d) => d.key !== key) }));
  };

  // ===== 术后诊断 =====
  const handlePostDiagnosisSearch = (kw: string) => {
    setPostDiagnosisSearch(kw);
    if (!kw.trim()) {
      setPostDiagnosisCandidates([]);
      return;
    }
    const results = searchIcdGrouped(kw, { limit: 20, version: 'all' });
    setPostDiagnosisCandidates(results);
  };

  const handleAddCustomPostDiagnosis = (kw: string) => {
    const custom: DiagnosisItem = {
      key: `custom_${Date.now()}`,
      name: kw,
      code: '',
    };
    setFormData((prev) => ({ ...prev, postDiagnosis: [...prev.postDiagnosis, custom] }));
    setPostDiagnosisSearch('');
  };

  const handleTogglePostDiagnosis = (entry: GroupedIcdEntry) => {
    setFormData((prev) => {
      const exists = prev.postDiagnosis.some((d) => d.key === entry.key);
      if (exists) {
        return { ...prev, postDiagnosis: prev.postDiagnosis.filter((d) => d.key !== entry.key) };
      }
      const code = entry.icd10Code || entry.icd11Code || '';
      return {
        ...prev,
        postDiagnosis: [...prev.postDiagnosis, { key: entry.key, name: entry.name, code }],
      };
    });
  };

  const handleRemovePostDiagnosis = (key: string) => {
    setFormData((prev) => ({ ...prev, postDiagnosis: prev.postDiagnosis.filter((d) => d.key !== key) }));
  };

  const filtered = records.filter((r: SurgeryRecord) => {
    const matchKw = r.patient.includes(search) || r.id.includes(search) || r.surgeries.some((s) => s.includes(search)) || r.depts.some((d) => d.includes(search));
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      draft: { label: '草稿', className: 'bg-slate-100 text-slate-700' },
      scheduled: { label: '已排程', className: 'bg-blue-100 text-blue-700' },
      ongoing: { label: '进行中', className: 'bg-amber-100 text-amber-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.draft;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const resetForm = () => setFormData(emptyForm);

  // ===== 查看态签名选择 =====
  const handleViewSignSelect = (
    field: 'surgeonSign' | 'anesthetistSign' | 'scrubNurseSign',
    name: string,
  ) => {
    if (!viewItem) return;
    const updated: SurgeryRecord = { ...viewItem, [field]: name };
    setViewItem(updated);
    setRecords((prev) =>
      prev.map((item) => (item.id === viewItem.id ? updated : item)),
    );
    // 同步写入共享数据层
    try {
      const shared = getAllSurgeryRecords();
      const found = shared.find((r) => r.id === viewItem.id);
      if (found) {
        saveSurgeryRecord({ ...found, [field]: name });
      }
    } catch {
      // 忽略同步失败
    }
  };

  const handleViewSignRevoke = (
    field: 'surgeonSign' | 'anesthetistSign' | 'scrubNurseSign',
  ) => {
    if (!viewItem) return;
    const updated: SurgeryRecord = { ...viewItem, [field]: '' };
    setViewItem(updated);
    setRecords((prev) =>
      prev.map((item) => (item.id === viewItem.id ? updated : item)),
    );
    // 同步写入共享数据层
    try {
      const shared = getAllSurgeryRecords();
      const found = shared.find((r) => r.id === viewItem.id);
      if (found) {
        saveSurgeryRecord({ ...found, [field]: '' });
      }
    } catch {
      // 忽略同步失败
    }
  };

  const handleAdd = () => { resetForm(); setShowAddDialog(true); };
  const handleView = (r: SurgeryRecord) => { setViewItem(r); setShowViewDialog(true); };

  const handleDeleteClick = (r: SurgeryRecord) => {
    setDeletingRecord(r);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deletingRecord) return;
    setRecords((prev) => prev.filter((r) => r.id !== deletingRecord.id));
    // 同步从共享数据层删除
    try {
      deleteSurgeryRecord(deletingRecord.id);
    } catch {
      // 忽略同步失败
    }
    setDeleteConfirmOpen(false);
    setDeletingRecord(null);
    toast.success('手术记录已删除');
  };
  const handleEdit = (r: SurgeryRecord) => {
    setEditItem(r);
    setFormData({
      patient: r.patient,
      depts: r.depts && r.depts.length > 0 ? [...r.depts] : ['普通外科'],
      surgeries: r.surgeries.length > 0 ? [...r.surgeries] : [],
      surgeon: r.surgeon,
      anesthetist: r.anesthetist,
      room: r.room,
      date: r.date,
      duration: r.duration,
      status: r.status,
      anesthesiaType: r.anesthesiaType,
      process: r.process,
      preDiagnosis: r.preDiagnosis ? [...r.preDiagnosis] : [],
      postDiagnosis: r.postDiagnosis ? [...r.postDiagnosis] : [],
      surgeonSign: r.surgeonSign || '',
      anesthetistSign: r.anesthetistSign || '',
      scrubNurseSign: r.scrubNurseSign || '',
    });
    setShowEditDialog(true);
  };

  const handleSave = (r: SurgeryRecord) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === r.id ? { ...item, status: 'completed' } : item)),
    );
    // 同步写入共享数据层
    try {
      const shared = getAllSurgeryRecords();
      const found = shared.find((s) => s.id === r.id);
      if (found) {
        saveSurgeryRecord({ ...found, status: 'completed' });
      }
    } catch {
      // 忽略同步失败
    }
    toast.success('手术记录已保存并标记为完成');
  };

  const buildPrintHtml = (r: SurgeryRecord): string => {
    const statusText = r.status === 'completed' ? '已完成' : r.status === 'ongoing' ? '进行中' : r.status === 'scheduled' ? '已排程' : '草稿';
    const deptDisplay = r.depts && r.depts.length > 0 ? r.depts.join('、') : '—';
    const preDx = r.preDiagnosis && r.preDiagnosis.length > 0
      ? r.preDiagnosis.map((d) => formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))).join('、')
      : '无';
    const postDx = r.postDiagnosis && r.postDiagnosis.length > 0
      ? r.postDiagnosis.map((d) => formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))).join('、')
      : '无';
    const surgeonSigSrc = r.surgeonSign ? getSignatureByName(r.surgeonSign, 'doctor') : '';
    const anesthetistSigSrc = r.anesthetistSign ? getSignatureByName(r.anesthetistSign, 'doctor') : '';
    const nurseSigSrc = r.scrubNurseSign ? getSignatureByName(r.scrubNurseSign, 'nurse') : '';

    const surgeriesText = r.surgeries.length > 0
      ? r.surgeries.map((s, i) =>
          `<div class="surgery-item"><span class="surgery-num">${i + 1}.</span><span class="surgery-name">${s}</span></div>`
        ).join('')
      : '—';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>手术记录 - ${r.patient}</title>
<style>
  @page { size: A4; margin: 15mm 18mm; }
  body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; visibility: visible !important; display: block !important; margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  .print-page { position: relative; width: 210mm; padding: 15mm 18mm 12mm 18mm; box-sizing: border-box; background: #fff; }
  .print-header { text-align: center; margin-bottom: 16px; border-bottom: 2px solid #000; padding-bottom: 12px; }
  .print-emblem-row { display: flex; align-items: center; justify-content: center; gap: 4px; margin-bottom: 4px; }
  .print-emblem { width: 67px; height: 67px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .print-title { font-size: 22px; font-weight: bold; letter-spacing: 4px; margin-bottom: 4px; font-family: "SimHei", "微软雅黑", sans-serif; }
  .print-subtitle { font-size: 11px; color: #333; letter-spacing: 1.5px; font-family: 'Palatino, "Palatino Linotype", Georgia, "Times New Roman", serif'; font-style: italic; font-weight: 500; text-align: justify; text-align-last: justify; width: 100%; display: block; padding-left: 2px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; margin: 12px 0; }
  .info-row { margin: 4px 0; }
  .info-label { font-weight: bold; display: inline-block; vertical-align: top; }
  .surgery-list { display: inline-block; vertical-align: top; }
  .surgery-item { display: flex; align-items: baseline; gap: 4px; line-height: 1.6; }
  .surgery-num { flex-shrink: 0; min-width: 20px; text-align: right; display: inline-block; }
  .surgery-name { flex: 1; }
  .section-group { page-break-inside: auto; break-inside: auto; }
  .section-title { font-weight: bold; font-size: 15px; margin: 12px 0 6px; border-bottom: 1px solid #000; padding-bottom: 4px; page-break-after: avoid; break-after: avoid; }
  .content-box { border: 1px solid #000; padding: 12px; min-height: 80px; white-space: pre-wrap; background: #fff; page-break-inside: auto; break-inside: auto; line-height: 1.8; }
  .signature-block { margin-top: 30px; display: flex; justify-content: flex-end; gap: 20px; page-break-inside: avoid; break-inside: avoid; }
  .signature-col { min-width: 200px; }
  .signature-line-wrap { display: flex; align-items: baseline; gap: 10px; }
  .signature-label { font-size: 14px; white-space: nowrap; flex-shrink: 0; }
  .signature-line { flex: 1; display: inline-block; min-height: 36px; position: relative; overflow: visible; }
  .signature-img { display: inline-block; max-width: 180px; max-height: 36px; width: auto; height: auto; object-fit: contain; opacity: 0.85; vertical-align: middle; margin-right: 6px; background: transparent; }
  .signature-name { display: inline-block; font-family: "KaiTi", "楷体", serif; font-size: 16px; color: #000; vertical-align: middle; }
  .signature-line-inner { position: absolute; bottom: 2px; left: 0; white-space: nowrap; }
</style></head><body>
  <div class="print-page" data-no-export-padding>
  ${stamped ? `<img src="${new URL(hospitalStampImg, window.location.href).href}" alt="医院公章" style="position:absolute;right:40px;top:60px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />` : ''}
  <div class="print-header">
    <div class="print-emblem-row">
      <img src="${new URL(nailongEmblem, window.location.href).href}" class="print-emblem" alt="院徽" />
      <div>
        <div class="print-title">奶龙国第一人民医院 手术记录</div>
        <div class="print-subtitle">SURGICAL RECORD</div>
      </div>
    </div>
  </div>
  <div class="info-grid">
    <div class="info-row"><span class="info-label">记录编号：</span>${r.id}</div>
    <div class="info-row"><span class="info-label">状态：</span>${statusText}</div>
    <div class="info-row"><span class="info-label">患者姓名：</span>${r.patient}</div>
    <div class="info-row"><span class="info-label">手术科室：</span>${deptDisplay}</div>
    <div class="info-row"><span class="info-label">手术名称：</span><span class="surgery-list">${surgeriesText}</span></div>
    <div class="info-row"><span class="info-label">麻醉方式：</span>${r.anesthesiaType || '—'}</div>
    <div class="info-row"><span class="info-label">主刀医生：</span>${r.surgeon || '—'}</div>
    <div class="info-row"><span class="info-label">麻醉医师：</span>${r.anesthetist || '—'}</div>
    <div class="info-row"><span class="info-label">手术间：</span>${r.room || '—'}</div>
    <div class="info-row"><span class="info-label">手术日期：</span>${r.date || '—'}</div>
    <div class="info-row"><span class="info-label">手术时长：</span>${r.duration || '—'}</div>
  </div>
  <div class="section-group">
    <div class="section-title">术前诊断</div>
    <div class="content-box">${preDx}</div>
  </div>
  <div class="section-group">
    <div class="section-title">术后诊断</div>
    <div class="content-box">${postDx}</div>
  </div>
  <div class="section-group">
    <div class="section-title">手术过程</div>
    <div class="content-box">${r.process || '—'}</div>
  </div>
  <div class="signature-block">
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">主刀医生签名：</span>
        <span class="signature-line">
          <span class="signature-line-inner">
            ${surgeonSigSrc ? `<img src="${surgeonSigSrc}" class="signature-img" alt="主刀医生签名" />` : ''}
            ${r.surgeon ? `<span class="signature-name">${r.surgeon}</span>` : ''}
          </span>
        </span>
      </div>
    </div>
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">麻醉医师签名：</span>
        <span class="signature-line">
          <span class="signature-line-inner">
            ${anesthetistSigSrc ? `<img src="${anesthetistSigSrc}" class="signature-img" alt="麻醉医师签名" />` : ''}
            ${r.anesthetist ? `<span class="signature-name">${r.anesthetist}</span>` : ''}
          </span>
        </span>
      </div>
    </div>
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">巡回护士签名：</span>
        <span class="signature-line">
          <span class="signature-line-inner">
            ${nurseSigSrc ? `<img src="${nurseSigSrc}" class="signature-img" alt="巡回护士签名" />` : ''}
            ${r.scrubNurseSign ? `<span class="signature-name">${r.scrubNurseSign}</span>` : ''}
          </span>
        </span>
      </div>
    </div>
  </div>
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

  const handlePrint = (r: SurgeryRecord) => {
    toast.info('正在准备打印...');
    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }

    const htmlContent = buildPrintHtml(r);

    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
  };

  const handleExportImage = async () => {
    if (!viewItem) {
      toast.warning('没有可导出的手术记录');
      return;
    }
    toast.info('正在生成图片...');
    try {
      const html = buildPrintHtml(viewItem);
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
        await exportA4PagedImages(printNode, { fileName: `手术记录_${viewItem.patient}` });
        toast.success('导出图片成功');
      } finally {
        if (container.parentNode) {
          container.parentNode.removeChild(container);
        }
      }
    } catch (e) {
      logger.error('手术记录导出图片失败', e);
      toast.error('导出图片失败，请稍后重试');
    }
  };

  const validateForm = (): boolean => {
    if (!formData.patient.trim()) { toast.error('请输入患者姓名'); return false; }
    if (!formData.surgeries.length || !formData.surgeries[0]?.trim()) { toast.error('请输入至少一个手术名称'); return false; }
    if (!formData.surgeon.trim()) { toast.error('请选择主刀医生'); return false; }
    return true;
  };

  const handleSubmitAdd = () => {
    if (!validateForm()) return;
    const newRecord: SurgeryRecord & SharedSurgeryRecord = {
      id: `SR${Date.now()}`,
      patientId: '',
      patient: formData.patient,
      gender: '',
      age: '',
      ward: '',
      bedNo: '',
      patientNo: '',
      ...formData,
      content: formData.process,
      signingDoctor: formData.surgeon,
    };
    setRecords((prev) => [...prev, newRecord as SurgeryRecord]);
    // 同步写入共享数据层（EMR 端可见）
    try {
      saveSurgeryRecord(newRecord);
    } catch {
      // 忽略同步失败
    }
    setShowAddDialog(false);
    resetForm();
    toast.success(`手术记录已创建：${formData.patient}`);
  };

  const handleSubmitEdit = () => {
    if (!validateForm() || !editItem) return;
    const updated = { ...editItem, ...formData };
    setRecords((prev) => prev.map((item) => item.id === editItem.id ? updated : item));
    // 同步写入共享数据层（EMR 端可见）
    try {
      const shared = getAllSurgeryRecords();
      const existing = shared.find((r) => r.id === editItem.id);
      if (existing) {
        saveSurgeryRecord({
          ...existing,
          ...formData,
          content: formData.process,
          signingDoctor: formData.surgeon,
        });
      } else {
        saveSurgeryRecord({
          id: editItem.id,
          patientId: '',
          patient: formData.patient,
          gender: '',
          age: '',
          ward: '',
          bedNo: '',
          patientNo: '',
          ...formData,
          content: formData.process,
          signingDoctor: formData.surgeon,
        });
      }
    } catch {
      // 忽略同步失败
    }
    setShowEditDialog(false);
    setEditItem(null);
    resetForm();
    toast.success('手术记录已更新');
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'id', label: '记录编号' },
        { key: 'patient', label: '患者' },
        { key: 'depts', label: '手术科室' },
        { key: 'surgeries', label: '手术名称' },
        { key: 'surgeon', label: '主刀医生' },
        { key: 'anesthetist', label: '麻醉医师' },
        { key: 'room', label: '手术间' },
        { key: 'date', label: '手术日期' },
        { key: 'duration', label: '时长' },
        { key: 'status', label: '状态' },
        { key: 'anesthesiaType', label: '麻醉方式' },
      ],
      `手术记录_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条手术记录`);
  };

  const stats = {
    total: records.length,
    ongoing: records.filter((r) => r.status === 'ongoing').length,
    completed: records.filter((r) => r.status === 'completed').length,
    draft: records.filter((r) => r.status === 'draft').length,
  };

  // A4详情页表格样式
  const viewLabelStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 10px',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    height: 36,
    width: '14%',
    textAlign: 'center',
    fontWeight: 'normal',
    background: 'transparent',
  };

  const viewValueStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 10px',
    verticalAlign: 'middle',
    textAlign: 'left',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  };

  const renderForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1 col-span-2">
          <Label className="text-xs">选择患者（从手术申请中选择）</Label>
          <SearchableSelect<SurgeryRequestSource>
            items={approvedRequests}
            value={formData.patient}
            onChange={(v) => {
              const item = Array.isArray(v) ? v[0] : v;
              if (item) handleSelectRequestPatient(item);
            }}
            searchKeys={['patient', 'patientNo', 'dept', 'surgeries']}
            labelKey="patient"
            valueKey="id"
            subLabelKey="patientNo"
            placeholder="搜索患者姓名/住院号/科室/手术名称"
            emptyText={approvedRequests.length === 0 ? '暂无手术申请记录' : '无匹配患者'}
            allowCreate
            onCreate={handleCreateCustomPatient}
            createText={(kw) => `手动输入患者：${kw}`}
            onSearch={setPatientSearch}
            renderItem={(item) => (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">
                    {item.patient}
                    <span className="text-xs text-slate-400 ml-2">
                      {item.level || ''}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {item.dept} · 术者：{item.doctor || '-'}
                  </div>
                  <div className="text-xs text-purple-600 truncate mt-0.5">
                    拟施：{(item.surgeries && item.surgeries.length > 0) ? item.surgeries.join('、') : '未填写'} · {item.anesthesiaType || ''}
                  </div>
                </div>
              </div>
            )}
          />
        </div>
        <div className="space-y-1 col-span-2">
          <Label className="text-xs">手术科室（可多选）</Label>
          <DepartmentSelect
            multiple
            value={formData.depts}
            onChange={(depts) => setFormData({ ...formData, depts: depts.map((d) => d.name) })}
            placeholder="搜索或选择科室，支持多选"
            allowCreate
          />
        </div>
        <div className="space-y-1 col-span-2">
          <Label className="text-xs">手术名称</Label>
          <button
            type="button"
            onClick={() => setSurgeryPickerOpen(true)}
            className="w-full min-h-[36px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {formData.surgeries.filter((s) => s.trim()).length > 0 ? (
              <div className="flex flex-wrap gap-1 flex-1 min-w-0">
                {formData.surgeries.filter((s) => s.trim()).map((s, i) => (
                  <Badge key={i} variant="secondary" className="text-xs font-normal">
                    {s}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormData((prev) => ({
                          ...prev,
                          surgeries: prev.surgeries.filter((item) => item !== s),
                        }));
                      }}
                      className="ml-1 hover:text-red-600"
                      aria-label={`删除${s}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            ) : (
              <span className="text-slate-400">点击选择手术名称</span>
            )}
          </button>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">主刀医生</Label>
          <DoctorSelect
            value={formData.surgeon}
            onChange={(d) => setFormData({ ...formData, surgeon: d.name })}
            placeholder="搜索或输入主刀医生姓名"
            allowCreate
          />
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
          <Label className="text-xs">麻醉方式</Label>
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
        <div className="space-y-1">
          <Label className="text-xs">手术间</Label>
          <Select value={formData.room} onValueChange={(v) => setFormData({ ...formData, room: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {ROOMS.map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">手术日期</Label>
          <Input
            type="date"
            className="h-9 text-sm"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">手术时长</Label>
          <Input
            className="h-9 text-sm"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            placeholder="如：2h30min"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">状态</Label>
          <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="scheduled">已排程</SelectItem>
              <SelectItem value="ongoing">进行中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">术前诊断（ICD-10/ICD-11 双码，支持多选、搜索、自定义）</Label>
        <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 border border-slate-200 rounded-md bg-slate-50/50 mb-2">
          {formData.preDiagnosis.map((d: DiagnosisItem) => (
            <Badge key={d.key} variant="secondary" className="text-xs font-normal gap-1">
              {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
              <button
                className="ml-0.5 hover:text-red-500"
                onClick={() => handleRemovePreDiagnosis(d.key)}
                aria-label={`移除${d.name}`}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
          {formData.preDiagnosis.length === 0 && (
            <span className="text-xs text-slate-400 px-1">未选择诊断</span>
          )}
        </div>
        <SearchableSelect<GroupedIcdEntry>
          items={preDiagnosisCandidates}
          value=""
          onChange={(v) => {
            const item = v as GroupedIcdEntry;
            if (item) handleTogglePreDiagnosis(item);
          }}
          searchKeys={['name', 'icd10Code', 'icd11Code']}
          labelKey="name"
          valueKey="key"
          placeholder="搜索诊断名称或ICD编码，如：阑尾炎、K35"
          emptyText="输入关键词搜索诊断"
          allowCreate
          onCreate={handleAddCustomPreDiagnosis}
          createText={(kw) => `新增自定义诊断：${kw}`}
          onSearch={handlePreDiagnosisSearch}
          renderItem={(item) => (
            <div className="text-sm font-medium">{item.name}</div>
          )}
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">术后诊断（ICD-10/ICD-11 双码，支持多选、搜索、自定义）</Label>
        <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 border border-slate-200 rounded-md bg-slate-50/50 mb-2">
          {formData.postDiagnosis.map((d: DiagnosisItem) => (
            <Badge key={d.key} variant="secondary" className="text-xs font-normal gap-1">
              {formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name))}
              <button
                className="ml-0.5 hover:text-red-500"
                onClick={() => handleRemovePostDiagnosis(d.key)}
                aria-label={`移除${d.name}`}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
          {formData.postDiagnosis.length === 0 && (
            <span className="text-xs text-slate-400 px-1">未选择诊断</span>
          )}
        </div>
        <SearchableSelect<GroupedIcdEntry>
          items={postDiagnosisCandidates}
          value=""
          onChange={(v) => {
            const item = v as GroupedIcdEntry;
            if (item) handleTogglePostDiagnosis(item);
          }}
          searchKeys={['name', 'icd10Code', 'icd11Code']}
          labelKey="name"
          valueKey="key"
          placeholder="搜索诊断名称或ICD编码，如：阑尾炎、K35"
          emptyText="输入关键词搜索诊断"
          allowCreate
          onCreate={handleAddCustomPostDiagnosis}
          createText={(kw) => `新增自定义诊断：${kw}`}
          onSearch={handlePostDiagnosisSearch}
          renderItem={(item) => (
            <div className="text-sm font-medium">{item.name}</div>
          )}
        />
        <p className="text-xs text-slate-400 mt-1">搜索后点击选择，输入自定义诊断名回车新增</p>
      </div>

       <div className="space-y-1">
         <Label className="text-xs">手术过程</Label>
         <Textarea
           className="min-h-[120px] text-sm"
           value={formData.process}
           onChange={(e) => setFormData({ ...formData, process: e.target.value })}
           placeholder="请描述手术过程..."
         />
       </div>

       <div className="pt-2 border-t border-slate-200">
         <Label className="text-xs mb-2 block">签名</Label>
         <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
           <SignatureSelect
             role="doctor"
             label="主刀医生签名"
             value={formData.surgeonSign}
             editable
             variant="text"
             onSelect={(p) => setFormData({ ...formData, surgeonSign: p.name })}
             onRevoke={() => setFormData({ ...formData, surgeonSign: '' })}
             width={110}
           />
            <SignatureSelect
              role="doctor"
              label="麻醉医师签名"
              value={formData.anesthetistSign}
              editable
              variant="text"
              onSelect={(p) => setFormData({ ...formData, anesthetistSign: p.name })}
              onRevoke={() => setFormData({ ...formData, anesthetistSign: '' })}
              width={110}
            />
           <SignatureSelect
             role="nurse"
             label="巡回护士签名"
             value={formData.scrubNurseSign}
             editable
             variant="text"
             onSelect={(p) => setFormData({ ...formData, scrubNurseSign: p.name })}
             onRevoke={() => setFormData({ ...formData, scrubNurseSign: '' })}
             width={110}
           />
         </div>
       </div>
     </div>
   );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术记录</h1>
            <p className="text-sm text-slate-500">手术记录书写 · 手术过程记录</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500 mt-1">记录总数</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{stats.ongoing}</div><div className="text-xs text-slate-500 mt-1">进行中</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{stats.completed}</div><div className="text-xs text-slate-500 mt-1">已完成</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-500">{stats.draft}</div><div className="text-xs text-slate-500 mt-1">草稿</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/记录号/手术名称" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="scheduled">已排程</SelectItem>
              <SelectItem value="ongoing">进行中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            手术记录列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录编号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>主刀医生</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>手术间</TableHead>
                <TableHead>手术日期</TableHead>
                <TableHead>时长</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-8 text-center text-slate-400">
                    暂无手术记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r: SurgeryRecord) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {r.depts && r.depts.length > 0 ? r.depts.join('、') : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-slate-700">
                      <div className="space-y-0.5">
                        {r.surgeries.length > 0 ? (
                          r.surgeries.map((s, i) => (
                            <div key={i} className="leading-tight">{s}</div>
                          ))
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{r.surgeon}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.anesthetist}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.room}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.duration || '-'}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(r)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(r)} aria-label="编辑">
                          <Edit size={14} className="text-amber-600" />
                        </Button>
                        {(r.status === 'draft' || r.status === 'ongoing') && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleSave(r)} aria-label="保存">
                            <Save size={14} className="text-emerald-600" />
                          </Button>
                        )}
                        {r.status === 'completed' && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handlePrint(r)} aria-label="打印">
                            <Printer size={14} className="text-slate-600" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteClick(r)} aria-label="删除">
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

      {/* 删除确认 */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            确定要删除手术记录「{deletingRecord?.patient} - {deletingRecord?.surgeries[0] || ''}」吗？删除后无法恢复。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>取消</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>确认删除</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增 - 左预览 + 右编辑 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">新增手术记录</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0">
            {/* 左侧A4实时预览 - 可滚动 */}
            <div
              ref={containerRef}
              className="overflow-y-auto p-4 flex items-start justify-center"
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
                <SurgeryRecordPrint data={{
                  id: '预览',
                  patient: formData.patient || '—',
                  depts: formData.depts,
                  surgeries: formData.surgeries.filter((s) => s.trim()),
                  surgeon: formData.surgeon || '—',
                  anesthetist: formData.anesthetist || '—',
                  room: formData.room,
                  date: formData.date,
                  duration: formData.duration || '—',
                  status: formData.status,
                  anesthesiaType: formData.anesthesiaType,
                  process: formData.process || '—',
                  preDiagnosis: formData.preDiagnosis,
                  postDiagnosis: formData.postDiagnosis,
                  surgeonSign: formData.surgeonSign,
                  anesthetistSign: formData.anesthetistSign,
                  scrubNurseSign: formData.scrubNurseSign,
                }} />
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

      {/* 查看 - A4纸张风格 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-[900px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-3 border-b border-slate-200 flex-shrink-0">
            <DialogTitle className="text-base font-medium flex items-center gap-2">
              手术记录详情
              {viewItem && (
                <span className="ml-2">{getStatusBadge(viewItem.status)}</span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto p-6 flex-1 min-h-0" style={{ backgroundColor: '#f1f5f9' }}>
             {viewItem && (
              <div
                style={{
                  width: '210mm',
                  maxWidth: '100%',
                  minHeight: '297mm',
                  padding: '15mm 18mm',
                  margin: '0 auto',
                  background: '#fff',
                  border: '1px solid #cbd5e1',
                  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                  boxSizing: 'border-box',
                  fontFamily: '"Songti SC", "SimSun", "宋体", "STSong", Georgia, serif',
                  color: '#000',
                  fontSize: 12.5,
                  lineHeight: 1.6,
                }}
              >
                {/* 医院名称 */}
                <div style={{ textAlign: 'center', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: 4 }}>
                    <Image
                      src={nailongEmblem}
                      alt="院徽"
                      style={{
                        width: 67,
                        height: 67,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', minWidth: 380 }}>
                      <div style={{ fontSize: 22, fontWeight: 'bold', letterSpacing: '2px', lineHeight: 1.3, textAlign: 'justify', textAlignLast: 'justify', width: '100%', display: 'block' }}>
                        奶龙国第一人民医院中心院区
                      </div>
                      <div style={{ fontFamily: "'Palatino', 'Palatino Linotype', Georgia, 'Times New Roman', serif", fontSize: 11, color: '#333', letterSpacing: '1.5px', marginTop: 6, fontStyle: 'italic', fontWeight: 500, textAlign: 'justify', textAlignLast: 'justify', paddingLeft: '2px', width: '100%', display: 'block', lineHeight: 1.3 }}>
                        THE FIRST PEOPLE'S HOSPITAL OF NAILONG
                      </div>
                    </div>
                  </div>
                </div>

                {/* 标题 */}
                <div style={{ textAlign: 'center', fontSize: 24, fontWeight: 'bold', letterSpacing: '0.5em', paddingLeft: '0.5em', marginTop: 10, marginBottom: 4 }}>
                  手 术 记 录
                </div>
                <div style={{ borderBottom: '2px solid #000', marginTop: 6, marginBottom: 12 }} />

                {/* 信息表格 */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, fontFamily: '"Songti SC", "SimSun", "宋体", serif', lineHeight: 1.6, color: '#000' }}>
                  <tbody>
                    <tr>
                      <td style={viewLabelStyle}>记录编号</td>
                      <td style={viewValueStyle}>{viewItem.id}</td>
                      <td style={viewLabelStyle}>状态</td>
                      <td style={viewValueStyle}>
                        {viewItem.status === 'completed' ? '已完成' : viewItem.status === 'ongoing' ? '进行中' : viewItem.status === 'scheduled' ? '已排程' : '草稿'}
                      </td>
                    </tr>
                    <tr>
                      <td style={viewLabelStyle}>患者姓名</td>
                      <td style={viewValueStyle}>{viewItem.patient || '—'}</td>
                      <td style={viewLabelStyle}>手术科室</td>
                      <td style={viewValueStyle}>
                        {viewItem.depts && viewItem.depts.length > 0 ? viewItem.depts.join('、') : '—'}
                      </td>
                    </tr>
                    <tr>
                      <td style={viewLabelStyle}>手术名称</td>
                      <td style={{ ...viewValueStyle, minHeight: 40 }} colSpan={3}>
                        {viewItem.surgeries && viewItem.surgeries.length > 0
                          ? viewItem.surgeries.map((s: string, i: number) => (
                              <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 4, lineHeight: 1.6 }}>
                                <span style={{ flexShrink: 0, minWidth: 20, textAlign: 'right' }}>{i + 1}.</span>
                                <span style={{ flex: 1 }}>{s}</span>
                              </div>
                            ))
                          : '—'}
                      </td>
                    </tr>
                    <tr>
                      <td style={viewLabelStyle}>麻醉方式</td>
                      <td style={viewValueStyle}>{viewItem.anesthesiaType || '—'}</td>
                      <td style={viewLabelStyle}>主刀医生</td>
                      <td style={viewValueStyle}>{viewItem.surgeon || '—'}</td>
                    </tr>
                    <tr>
                      <td style={viewLabelStyle}>麻醉医师</td>
                      <td style={viewValueStyle}>{viewItem.anesthetist || '—'}</td>
                      <td style={viewLabelStyle}>手术间</td>
                      <td style={viewValueStyle}>{viewItem.room || '—'}</td>
                    </tr>
                    <tr>
                      <td style={viewLabelStyle}>手术日期</td>
                      <td style={viewValueStyle}>{viewItem.date || '—'}</td>
                      <td style={viewLabelStyle}>手术时长</td>
                      <td style={viewValueStyle}>{viewItem.duration || '—'}</td>
                    </tr>
                    <tr>
                      <td style={{ ...viewLabelStyle, verticalAlign: 'top', paddingTop: 8 }}>术前诊断</td>
                      <td style={{ ...viewValueStyle, minHeight: 44, verticalAlign: 'top', paddingTop: 8 }} colSpan={3}>
                        {viewItem.preDiagnosis && viewItem.preDiagnosis.length > 0
                          ? viewItem.preDiagnosis.map((d: DiagnosisItem) =>
                              formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name)),
                            ).join('、')
                          : '无'}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ ...viewLabelStyle, verticalAlign: 'top', paddingTop: 8 }}>术后诊断</td>
                      <td style={{ ...viewValueStyle, minHeight: 44, verticalAlign: 'top', paddingTop: 8 }} colSpan={3}>
                        {viewItem.postDiagnosis && viewItem.postDiagnosis.length > 0
                          ? viewItem.postDiagnosis.map((d: DiagnosisItem) =>
                              formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name)),
                            ).join('、')
                          : '无'}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* 手术过程 - 段落式 */}
                <div style={{ marginTop: 16 }}>
                  <div style={{ fontWeight: 'bold', fontSize: 14, marginBottom: 6, borderBottom: '1px solid #ccc', paddingBottom: 4 }}>
                    手术过程
                  </div>
                  <div style={{
                    fontFamily: '"Songti SC", "SimSun", "宋体", "STSong", Georgia, serif',
                    fontSize: 13,
                    lineHeight: 1.9,
                    whiteSpace: 'pre-wrap',
                    textIndent: '2em',
                    minHeight: 120,
                    color: '#000',
                  }}>
                    {viewItem.process || '—'}
                  </div>
                </div>

                {/* 签名区 */}
                <div style={{ marginTop: 36, display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                  {[
                    { label: '术者签名', name: viewItem.surgeonSign, flex: 1, isDate: false, role: 'doctor' },
                    { label: '麻醉医师签名', name: viewItem.anesthetistSign, flex: 1, isDate: false, role: 'doctor' },
                    { label: '记录日期', name: viewItem.date, flex: 2, isDate: true, role: 'doctor' },
                  ].map((item, idx) => {
                    const sigSrc = !item.isDate && item.name
                      ? getSignatureByName(item.name, item.role as 'doctor' | 'nurse')
                      : '';
                    return (
                    <div key={idx} style={{ flex: item.flex, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
                        <span style={{ flexShrink: 0, whiteSpace: 'nowrap', fontSize: 12.5, fontWeight: 'normal', color: '#000', fontFamily: '"SimSun", "宋体", serif' }}>
                          {item.label}：
                        </span>
                        <div style={{
                          flex: 1,
                          borderBottom: '1px solid #000',
                          minHeight: 28,
                          position: 'relative',
                          paddingBottom: 2,
                          display: 'flex',
                          alignItems: 'flex-end',
                          gap: 8,
                        }}>
                          {item.name && (
                            <>
                              {!item.isDate && (
                                <span style={{
                                  fontFamily: '"SimSun", "宋体", serif',
                                  fontSize: 13,
                                  fontWeight: 'normal',
                                  color: '#000',
                                  padding: '0 0 0 4px',
                                  lineHeight: 1.3,
                                  flexShrink: 0,
                                }}>
                                  {item.name}
                                </span>
                              )}
                              {sigSrc ? (
                                <img
                                  src={sigSrc}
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
                              ) : !item.isDate ? (
                                <span style={{
                                  fontFamily: '"KaiTi", "楷体", serif',
                                  fontSize: 18,
                                  fontWeight: 'normal',
                                  color: '#000',
                                  padding: '0 4px',
                                  lineHeight: 1.3,
                                }}>
                                  {item.name}
                                </span>
                              ) : (
                                <span style={{
                                  fontFamily: '"SimSun", "宋体", serif',
                                  fontSize: 12,
                                  fontWeight: 'normal',
                                  color: '#000',
                                  wordBreak: 'break-all',
                                  maxWidth: '100%',
                                  padding: '0 4px',
                                  lineHeight: 1.3,
                                }}>
                                  {item.name}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                  })}
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 gap-2 flex-shrink-0">
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>关闭</Button>
            {viewItem?.status === 'completed' && (
              <Button variant="outline" onClick={() => setStamped((prev) => !prev)}>
                {stamped ? '取消盖章' : '盖章'}
              </Button>
            )}
            {viewItem?.status === 'completed' && (
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
              </Button>
            )}
            {viewItem?.status === 'completed' && (
              <Button onClick={() => viewItem && handlePrint(viewItem)}>
                <Printer className="w-4 h-4 mr-1" /> 打印
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑 - 左预览 + 右编辑 */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { setShowEditDialog(o); if (!o) setEditItem(null); }}>
        <DialogContent className="max-w-[1400px] max-h-[92vh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-5 pt-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-base font-medium">编辑手术记录</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-[52%_48%] flex-1 min-h-0">
            {/* 左侧A4实时预览 - 可滚动 */}
            <div
              ref={containerRef}
              className="overflow-y-auto p-4 flex items-start justify-center"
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
                <SurgeryRecordPrint data={{
                  id: editItem?.id || '预览',
                  patient: formData.patient || '—',
                  depts: formData.depts,
                  surgeries: formData.surgeries.filter((s) => s.trim()),
                  surgeon: formData.surgeon || '—',
                  anesthetist: formData.anesthetist || '—',
                  room: formData.room,
                  date: formData.date,
                  duration: formData.duration || '—',
                  status: formData.status,
                  anesthesiaType: formData.anesthesiaType,
                  process: formData.process || '—',
                  preDiagnosis: formData.preDiagnosis,
                  postDiagnosis: formData.postDiagnosis,
                  surgeonSign: formData.surgeonSign,
                  anesthetistSign: formData.anesthetistSign,
                  scrubNurseSign: formData.scrubNurseSign,
                }} />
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

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={(items: SurgeryEntry[]) => {
          const names = items.map((it) => it.name).filter(Boolean);
          if (names.length > 0) {
            setFormData((prev) => ({ ...prev, surgeries: names }));
          }
        }}
        title="选择手术"
        mode="multiple"
        defaultSystem="icd9cm3"
      />
    </div>
  );
}
