import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import {
  getAnesthesiaRecordsByPatient,
  saveAnesthesiaRecord,
  type SharedAnesthesiaRecord,
} from '@client/src/data/shared-anesthesia-records';
import {
  Activity,
  Pill,
  FileText,
  Plus,
  Heart,
  Droplets,
  Wind,
  Thermometer,
  AlertTriangle,
  Eye,
  Printer,
  X,
  Image as ImageIcon,
  Pencil,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { formatPatientLine } from '@client/src/utils/patient-info';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { DrugSelect } from '@client/src/components/selectors/DrugSelect';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { ANESTHESIA_TYPES } from '@client/src/data/surgery-library';
import type { DrugSpecItem } from '@client/src/data/drugs';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';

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

interface PatientInfo {
  name: string;
  gender: string;
  age: number;
  dept: string;
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  anesthesiaType: string;
  room: string;
}

interface VitalRecord {
  id: string;
  time: string;
  hr: number;
  sbp: number;
  dbp: number;
  spo2: number;
  rr: number;
  temp: number;
  depth: string;
  drug: string;
  infusion: string;
  urine: string;
  remark: string;
}

interface DrugRecord {
  id: string;
  name: string;
  dose: string;
  route: string;
  time: string;
  admin: string;
}

const PATIENT_INFO: PatientInfo | null = null;
const VITAL_RECORDS: VitalRecord[] = [];
const DRUG_RECORDS: DrugRecord[] = [];

export default function AnesthesiaPage() {
  const [rawPatient, setRawPatient] = useLocalStorage<(PatientInfo & { surgery?: string }) | null>('or_anesthesia_patient', PATIENT_INFO);
  const patient: PatientInfo | null = rawPatient
    ? {
        ...rawPatient,
        surgeries: rawPatient.surgeries ?? (typeof rawPatient.surgery === 'string' && rawPatient.surgery ? [rawPatient.surgery] : []),
      }
    : null;
  const setPatient = (value: PatientInfo | null | ((prev: PatientInfo | null) => PatientInfo | null)) => {
    setRawPatient((prevRaw) => {
      const prevMapped: PatientInfo | null = prevRaw
        ? {
            ...prevRaw,
            surgeries: prevRaw.surgeries ?? (typeof prevRaw.surgery === 'string' && prevRaw.surgery ? [prevRaw.surgery] : []),
          }
        : null;
      const next = typeof value === 'function' ? value(prevMapped) : value;
      return next as (PatientInfo & { surgery?: string }) | null;
    });
  };
  const [vitalRecords, setVitalRecords] = useLocalStorage<VitalRecord[]>('or_anesthesia_vitals', VITAL_RECORDS);
  const [drugRecords, setDrugRecords] = useLocalStorage<DrugRecord[]>('or_anesthesia_drugs', DRUG_RECORDS);
  // 当前共享麻醉记录 ID（与 EMR 端共用）
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [showAddVitalDialog, setShowAddVitalDialog] = useState(false);
  const [showAddDrugDialog, setShowAddDrugDialog] = useState(false);
  const [showSelectPatientDialog, setShowSelectPatientDialog] = useState(false);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editPatient, setEditPatient] = useState<PatientInfo | null>(null);
  const [editDrugs, setEditDrugs] = useState<DrugRecord[]>([]);
  const [viewMode, setViewMode] = useState(false);

  const viewIframeRef = useRef<HTMLIFrameElement>(null);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedPatientInfo, setSelectedPatientInfo] = useState<Patient | null>(null);
  const [approvedRequests, setApprovedRequests] = useState<SurgeryRequestSource[]>([]);

  useEffect(() => {
    if (!showSelectPatientDialog) return;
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
  }, [showSelectPatientDialog]);

  const [vitalForm, setVitalForm] = useState({
    time: '12:00',
    hr: '',
    sbp: '',
    dbp: '',
    spo2: '',
    rr: '',
    temp: '',
    depth: '全麻',
    drug: '',
    remark: '',
  });

  const [drugForm, setDrugForm] = useState({
    drug: '',
    dose: '',
    route: '静推',
    time: '12:00',
    admin: '',
  });

  const handlePickPatient = (p: Patient) => {
    setSelectedPatientId(p.id);
    setSelectedPatientInfo(p);
  };

  const handleConfirmSelectPatient = () => {
    if (!selectedPatientInfo && !selectedPatientId) {
      toast.error('请选择患者');
      return;
    }
    const p = selectedPatientInfo;
    const patientName = p?.name || '未命名患者';
    const patientId = p?.id || '';
    const matching = approvedRequests
      .filter((r) => r.patient === patientName)
      .sort((a, b) => (b.id > a.id ? 1 : -1));
    const latest = matching[0];

    // 优先从共享数据层加载该患者的麻醉记录（EMR 端写入的也能读到）
    const sharedRecords = getAnesthesiaRecordsByPatient(patientId, patientName);
    if (sharedRecords.length > 0) {
      const first = sharedRecords[0];
      setCurrentRecordId(first.id);
      setPatient({
        name: first.patient || patientName,
        gender: first.gender || p?.gender || '男',
        age: typeof first.age === 'number' ? first.age : Number(first.age) || Number(p?.age) || 0,
        dept: first.dept || p?.department || '普通外科',
        surgeries: first.surgeries && first.surgeries.length > 0
          ? [...first.surgeries]
          : latest?.surgeries && latest.surgeries.length > 0
            ? [...latest.surgeries]
            : [],
        surgeon: first.surgeon || latest?.doctor || '',
        anesthetist: first.anesthetist || first.signingDoctor || '',
        anesthesiaType: first.anesthesiaType || latest?.anesthesiaType || '全身麻醉（气管插管全麻）',
        room: first.room || 'OR-01',
      });
      setVitalRecords(first.vitalRecords || []);
      setDrugRecords(first.drugRecords || []);
    } else {
      setCurrentRecordId(null);
      setPatient({
        name: patientName,
        gender: p?.gender || '男',
        age: p?.age ? Number(p.age) || 0 : 0,
        dept: p?.department || '普通外科',
        surgeries: latest?.surgeries && latest.surgeries.length > 0
          ? [...latest.surgeries]
          : [],
        surgeon: latest?.doctor || '',
        anesthetist: '',
        anesthesiaType: latest?.anesthesiaType || '全身麻醉（气管插管全麻）',
        room: 'OR-01',
      });
      setVitalRecords([]);
      setDrugRecords([]);
    }

    setShowSelectPatientDialog(false);
    setSelectedPatientId('');
    setSelectedPatientInfo(null);
    if (latest) {
      toast.success(`已选择患者并带入手术申请信息：${patientName}`);
    } else {
      toast.success(`已选择患者：${patientName}`);
    }
  };

  // 数据变化时同步到共享数据层（与 EMR 端共用）
  useEffect(() => {
    if (!patient) return;
    if (vitalRecords.length === 0 && drugRecords.length === 0 && !patient.anesthetist) return;
    try {
      const recordId = currentRecordId || `anes_${Date.now()}`;
      const record: SharedAnesthesiaRecord = {
        id: recordId,
        patientId: selectedPatientInfo?.id || '',
        patient: patient.name,
        gender: patient.gender,
        age: patient.age,
        dept: patient.dept,
        surgeries: patient.surgeries,
        surgeon: patient.surgeon,
        anesthetist: patient.anesthetist,
        anesthesiaType: patient.anesthesiaType,
        room: patient.room,
        date: new Date().toISOString().slice(0, 10),
        content: '',
        status: 'ongoing',
        signingDoctor: patient.anesthetist,
        vitalRecords,
        drugRecords,
      };
      saveAnesthesiaRecord(record);
      if (!currentRecordId) {
        setCurrentRecordId(recordId);
      }
    } catch {
      // 忽略同步失败
    }
  }, [patient, vitalRecords, drugRecords, currentRecordId, selectedPatientInfo]);

  const handleAddVital = () => {
    if (!vitalForm.hr && !vitalForm.sbp) {
      toast.error('请至少填写一项生命体征');
      return;
    }
    const newRecord: VitalRecord = {
      id: `V${Date.now()}`,
      time: vitalForm.time,
      hr: Number(vitalForm.hr) || 0,
      sbp: Number(vitalForm.sbp) || 0,
      dbp: Number(vitalForm.dbp) || 0,
      spo2: Number(vitalForm.spo2) || 0,
      rr: Number(vitalForm.rr) || 0,
      temp: Number(vitalForm.temp) || 0,
      depth: vitalForm.depth,
      drug: vitalForm.drug,
      infusion: '-',
      urine: '-',
      remark: vitalForm.remark,
    };
    setVitalRecords((prev) => [...prev, newRecord]);
    setShowAddVitalDialog(false);
    setVitalForm({
      time: '12:00', hr: '', sbp: '', dbp: '', spo2: '', rr: '', temp: '',
      depth: '全麻', drug: '', remark: '',
    });
    toast.success('生命体征记录已添加');
  };

  const handleAddDrug = () => {
    if (!drugForm.drug.trim()) {
      toast.error('请选择药品');
      return;
    }
    if (!drugForm.dose.trim()) {
      toast.error('请输入剂量');
      return;
    }
    const newDrug: DrugRecord = {
      id: `D${Date.now()}`,
      name: drugForm.drug,
      dose: drugForm.dose,
      route: drugForm.route,
      time: drugForm.time,
      admin: drugForm.admin || '未填写',
    };
    setDrugRecords((prev) => [...prev, newDrug]);
    setShowAddDrugDialog(false);
    setDrugForm({ drug: '', dose: '', route: '静推', time: '12:00', admin: '' });
    toast.success(`已追加用药：${drugForm.drug} ${drugForm.dose}`);
  };

  const latestVital = vitalRecords.length > 0 ? vitalRecords[vitalRecords.length - 1] : null;

  const { hospitalName, hospitalEnName } = useHospitalName();
  const HOSPITAL_NAME = '奶龙国第一人民医院';
  const HOSPITAL_EN = "NAILONG FIRST PEOPLE'S HOSPITAL";

  const escapeHtml = (str: string): string => {
    return str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const buildPrintHtml = useCallback((): string => {
    if (!patient) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const surgeriesText = patient.surgeries.length > 0
      ? patient.surgeries.map((s, i) =>
          `<div style="display:flex;align-items:baseline;gap:4px;line-height:1.6;">
            <span style="flex-shrink:0;min-width:20px;text-align:right;">${i + 1}.</span>
            <span style="flex:1;">${escapeHtml(s)}</span>
          </div>`
        ).join('')
      : '—';

    const sigUrl = patient.anesthetist
      ? getSignatureByName(patient.anesthetist, 'doctor')
      : '';

    const anesthesiaStart = vitalRecords.length > 0 ? vitalRecords[0].time : '';
    const anesthesiaEnd = vitalRecords.length > 0
      ? vitalRecords[vitalRecords.length - 1].time
      : '';

    // 生命体征表格
    const vitalRowsHtml = vitalRecords.length === 0
      ? `<tr><td colspan="11" style="border:1px solid #333;padding:8px;text-align:center;color:#94a3b8;">暂无生命体征记录</td></tr>`
      : vitalRecords.map((v) => `
        <tr>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${escapeHtml(v.time)}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${v.hr || ''}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${v.sbp || ''}/${v.dbp || ''}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${v.spo2 ? v.spo2 + '%' : ''}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${v.rr || ''}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${v.temp || ''}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${escapeHtml(v.depth)}</td>
          <td style="border:1px solid #333;padding:4px 6px;font-size:12px;">${escapeHtml(v.drug || '-')}</td>
          <td style="border:1px solid #333;padding:4px 6px;font-size:12px;">${escapeHtml(v.infusion || '-')}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${escapeHtml(v.urine || '-')}</td>
          <td style="border:1px solid #333;padding:4px 6px;font-size:12px;">${escapeHtml(v.remark || '-')}</td>
        </tr>
      `).join('');

    // 用药记录表格
    const drugRowsHtml = drugRecords.length === 0
      ? `<tr><td colspan="5" style="border:1px solid #333;padding:8px;text-align:center;color:#94a3b8;">暂无用药记录</td></tr>`
      : drugRecords.map((d) => `
        <tr>
          <td style="border:1px solid #333;padding:4px 6px;font-size:12px;">${escapeHtml(d.name)}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${escapeHtml(d.dose)}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${escapeHtml(d.route)}</td>
          <td style="border:1px solid #333;padding:4px 6px;text-align:center;font-size:12px;">${escapeHtml(d.time)}</td>
          <td style="border:1px solid #333;padding:4px 6px;font-size:12px;">${escapeHtml(d.admin)}</td>
        </tr>
      `).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>麻醉记录单 - ${escapeHtml(patient.name)}</title>
<style>
  @page { size: A4 portrait; margin: 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 13px; line-height: 1.6; color: #000; margin: 0; padding: 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  img { max-width: 100%; height: auto; }
  img.print-emblem { width: 67px !important; height: 67px !important; max-width: 67px !important; max-height: 67px !important; min-width: 67px !important; min-height: 67px !important; flex-shrink: 0; object-fit: cover; }
  ${PRINT_HEADER_CSS}
  .print-patient-info { text-align: right; font-size: 11px; color: #334155; line-height: 1.6; max-width: 260px; word-break: break-all; }
  .print-patient-info > div { white-space: normal; word-break: break-all; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 6px 0 14px 0; letter-spacing: 0.3em; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 16px; margin: 8px 0 12px; }
  .info-row { font-size: 12.5px; margin: 2px 0; display: flex; align-items: baseline; line-height: 1.5; }
  .info-label { font-weight: bold; white-space: nowrap; flex-shrink: 0; }
  .info-row > span:last-child { flex: 1; word-break: break-all; min-width: 0; }
  .section-title { font-weight: bold; font-size: 14px; margin: 12px 0 6px; border-bottom: 1px solid #999; padding-bottom: 3px; }
  .data-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .data-table th { border: 1px solid #000; padding: 5px 6px; background: #e2e8f0; font-weight: bold; font-size: 12px; text-align: center; }
  .signature-block { margin-top: 24px; display: flex; justify-content: flex-end; align-items: flex-end; page-break-inside: avoid; break-inside: avoid; }
  .signature-col { min-width: 200px; }
  .signature-line-wrap { display: flex; align-items: baseline; gap: 10px; }
  .signature-label { font-size: 13px; white-space: nowrap; flex-shrink: 0; }
  .signature-line { flex: 1; display: inline-block; min-height: 34px; position: relative; overflow: visible; }
  .signature-img { display: inline-block; max-width: 200px; max-height: 38px; width: auto; height: auto; object-fit: contain; opacity: 0.85; vertical-align: middle; margin-right: 6px; background: transparent; }
  .signature-name { display: inline-block; font-family: "KaiTi", "楷体", serif; font-size: 16px; color: #000; vertical-align: middle; }
  .signature-line-inner { position: absolute; bottom: 2px; left: 8px; white-space: nowrap; }
  .print-page-wrap { position: relative; width: 100%; min-height: 100%; }
</style></head><body>
  <div class="print-page-wrap">
  ${buildPrintHeaderHtml({
    emblemUrl,
    hospitalName: hName,
    hospitalEn: hEn,
    title: '麻 醉 记 录 单',
    emblemSize: 67,
    cnFontSize: 24,
    enFontSize: 12,
    titleFontSize: 22,
    titleLetterSpacing: '0.3em',
    hospitalBlockWidth: 320,
    rightContentHtml: `<div class="print-patient-info"><div>姓名：${escapeHtml(patient.name)} &nbsp; 性别：${escapeHtml(patient.gender)} &nbsp; 年龄：${patient.age || ''}岁</div><div>${formatPatientLine({ department: patient.dept, bedNo: '-', patientNo: '-' })}</div></div>`,
    showDivider: true,
    titleMarginTop: 6,
    titleMarginBottom: 14,
  })}

  <div class="info-grid">
    <div class="info-row"><span class="info-label">科室：</span>${escapeHtml(patient.dept)}</div>
    <div class="info-row"><span class="info-label">手术间：</span>${escapeHtml(patient.room || '—')}</div>
    <div class="info-row"><span class="info-label">手术名称：</span><span>${surgeriesText}</span></div>
    <div class="info-row"><span class="info-label">麻醉方式：</span>${escapeHtml(patient.anesthesiaType || '—')}</div>
    <div class="info-row"><span class="info-label">主刀医生：</span>${escapeHtml(patient.surgeon || '—')}</div>
    <div class="info-row"><span class="info-label">麻醉医师：</span>${escapeHtml(patient.anesthetist || '—')}</div>
    <div class="info-row"><span class="info-label">麻醉开始：</span>${escapeHtml(anesthesiaStart || '—')}</div>
    <div class="info-row"><span class="info-label">麻醉结束：</span>${escapeHtml(anesthesiaEnd || '—')}</div>
  </div>

  <div class="section-title">生命体征记录</div>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width:70px;">时间</th>
        <th style="width:45px;">心率</th>
        <th style="width:70px;">血压</th>
        <th style="width:50px;">SpO₂</th>
        <th style="width:45px;">呼吸</th>
        <th style="width:45px;">体温</th>
        <th style="width:70px;">麻醉深度</th>
        <th>用药</th>
        <th style="width:70px;">输液</th>
        <th style="width:45px;">尿量</th>
        <th>备注</th>
      </tr>
    </thead>
    <tbody>
      ${vitalRowsHtml}
    </tbody>
  </table>

  <div class="section-title">麻醉用药记录</div>
  <table class="data-table">
    <thead>
      <tr>
        <th>药名</th>
        <th style="width:90px;">剂量</th>
        <th style="width:90px;">给药方式</th>
        <th style="width:80px;">给药时间</th>
        <th style="width:100px;">给药人</th>
      </tr>
    </thead>
    <tbody>
      ${drugRowsHtml}
    </tbody>
  </table>

  <div class="section-title">麻醉总结</div>
  <div style="font-size:13px;line-height:1.8;">
    麻醉效果：待评估 &nbsp;&nbsp; 术中并发症：待记录 &nbsp;&nbsp; 术后镇痛方案：待制定 &nbsp;&nbsp; 苏醒情况：待记录
  </div>

  <div class="signature-block">
    <div class="signature-col">
      <div class="signature-line-wrap">
        <span class="signature-label">麻醉医师签名：</span>
        <span class="signature-line">
          <span class="signature-line-inner">
            ${sigUrl ? `<img src="${sigUrl}" class="signature-img" alt="麻醉医师签名" />` : ''}
            ${patient.anesthetist ? `<span class="signature-name">${patient.anesthetist}</span>` : ''}
          </span>
        </span>
      </div>
      <div style="font-size:11px;color:#64748b;text-align:right;margin-top:4px;">
        日期：${new Date().toLocaleDateString('zh-CN')}
      </div>
    </div>
  </div>
</body></html>
`;
  }, [patient, vitalRecords, drugRecords, hospitalName, hospitalEnName]);

  const handlePrint = useCallback((): void => {
    if (!patient) {
      toast.warning('请先选择患者');
      return;
    }
    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    const html = buildPrintHtml();
    printWin.document.write(html);
    printWin.document.close();
    printWin.onload = () => {
      setTimeout(() => {
        try {
          printWin.focus();
          printWin.print();
        } catch (e) {
          logger.warn('麻醉记录打印失败', e);
        }
      }, 200);
    };
  }, [patient, buildPrintHtml]);

  const handleExportImage = useCallback((): void => {
    if (!patient) {
      toast.warning('请先选择患者');
      return;
    }
    toast.info('正在生成图片...');
    const html = buildPrintHtml();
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
            fileName: `麻醉记录_${patient?.name || ''}`,
          });
        })
        .then(() => { document.body.removeChild(iframe); toast.success('导出图片成功'); })
        .catch((e) => {
          document.body.removeChild(iframe);
          logger.error('麻醉记录导出图片失败', e);
          toast.error('导出图片失败');
        });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  }, [patient, buildPrintHtml]);

  const handleOpenViewMode = () => {
    if (!patient) {
      toast.warning('请先选择患者');
      return;
    }
    setViewMode(true);
  };

  const handleOpenEdit = () => {
    if (!patient) {
      toast.warning('请先选择患者');
      return;
    }
    setEditPatient({ ...patient, surgeries: [...patient.surgeries] });
    setEditDrugs(drugRecords.map((d) => ({ ...d })));
    setShowEditDialog(true);
  };

  const handleEditSave = () => {
    if (!editPatient) return;
    setPatient({ ...editPatient, surgeries: [...editPatient.surgeries] });
    setDrugRecords(editDrugs.map((d) => ({ ...d })));
    toast.success('麻醉记录已更新');
    setShowEditDialog(false);
  };

  const handleEditDrugChange = (id: string, field: keyof DrugRecord, value: string) => {
    setEditDrugs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const handleRemoveEditDrug = (id: string) => {
    setEditDrugs((prev) => prev.filter((d) => d.id !== id));
  };

  useEffect(() => {
    if (!viewMode) return;
    const iframe = viewIframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();
  }, [viewMode, buildPrintHtml]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">麻醉记录</h1>
            <p className="text-sm text-slate-500">术中麻醉管理 · 生命体征监测</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSelectPatientDialog(true)}>
            选择患者
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenViewMode}
            disabled={!patient}
          >
            <Eye className="w-4 h-4 mr-1" />
            查看
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenEdit}
            disabled={!patient}
          >
            <Pencil className="w-4 h-4 mr-1" />
            编辑
          </Button>
        </div>
      </div>

      {/* 患者信息卡 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          {patient ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-slate-400">患者姓名</div>
                <div className="text-base font-medium text-slate-800 mt-1">{patient.name}</div>
                <div className="text-xs text-slate-500">{patient.gender} · {patient.age || '--'}岁</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">科室 / 手术间</div>
                <div className="text-sm text-slate-800 mt-1">{patient.dept}</div>
                <div className="text-xs text-slate-500">{patient.room}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">手术名称</div>
                <div className="text-sm text-slate-800 mt-1">
                  {patient.surgeries.length > 0 ? (
                    <div className="space-y-0.5">
                      {patient.surgeries.map((s, i) => (
                        <div key={i} className="leading-tight">{s}</div>
                      ))}
                    </div>
                  ) : (
                    '未填写'
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">麻醉方式</div>
                <Badge className="mt-1 text-xs bg-purple-100 text-purple-700">{patient.anesthesiaType}</Badge>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-slate-400">
              请先选择患者开始麻醉记录
            </div>
          )}
        </CardContent>
      </Card>

      {/* 生命体征概览 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <Heart className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital?.hr || '--'}
                </div>
                <div className="text-xs text-slate-500">心率 bpm</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital ? `${latestVital.sbp}/${latestVital.dbp}` : '--/--'}
                </div>
                <div className="text-xs text-slate-500">血压 mmHg</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Wind className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital?.spo2 ? `${latestVital.spo2}%` : '--%'}
                </div>
                <div className="text-xs text-slate-500">血氧饱和度</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Thermometer className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital?.temp || '--'}
                </div>
                <div className="text-xs text-slate-500">体温 °C</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 生命体征记录表格 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              生命体征记录
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => setShowAddVitalDialog(true)}>
              <Plus className="w-4 h-4 mr-1" />
              新增记录
            </Button>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">时间</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">心率</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">血压</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">SpO₂</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">呼吸</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">体温</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">麻醉深度</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">用药</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">输液</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">尿量</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">备注</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {vitalRecords.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-2 py-8 text-center text-slate-400 text-sm">
                    暂无生命体征记录
                  </td>
                </tr>
              ) : (
                vitalRecords.map((record, idx) => (
                  <tr key={record.id + idx} className="hover:bg-slate-50">
                    <td className="px-2 py-2 font-mono text-xs text-slate-600">{record.time}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.hr}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.sbp}/{record.dbp}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.spo2}%</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.rr}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.temp}</td>
                    <td className="px-2 py-2 text-center">
                      <Badge variant="outline" className="text-xs">{record.depth}</Badge>
                    </td>
                    <td className="px-2 py-2 text-xs text-slate-600">{record.drug || '-'}</td>
                    <td className="px-2 py-2 text-xs text-slate-600">{record.infusion}</td>
                    <td className="px-2 py-2 text-center text-xs text-slate-600">{record.urine}</td>
                    <td className="px-2 py-2 text-xs text-slate-500">{record.remark || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 麻醉用药记录 + 麻醉总结 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Pill className="w-4 h-4 text-purple-500" />
                麻醉用药记录
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => setShowAddDrugDialog(true)}>
                <Plus className="w-4 h-4 mr-1" />
                追加用药
              </Button>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">药名</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">剂量</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">给药方式</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">给药时间</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">给药人</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {drugRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-slate-400 text-sm">
                      暂无用药记录
                    </td>
                  </tr>
                ) : (
                  drugRecords.map((drug) => (
                    <tr key={drug.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-800">{drug.name}</td>
                      <td className="px-3 py-2 text-center text-slate-600">{drug.dose}</td>
                      <td className="px-3 py-2 text-center text-slate-600">{drug.route}</td>
                      <td className="px-3 py-2 text-center text-slate-500 text-xs">{drug.time}</td>
                      <td className="px-3 py-2 text-xs text-slate-500">{drug.admin}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              麻醉总结
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {patient ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">麻醉方式</div>
                    <div className="text-sm text-slate-800">{patient.anesthesiaType}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">麻醉效果</div>
                    <Badge className="text-xs bg-slate-200 text-slate-600">待评估</Badge>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">主刀医生</div>
                    <div className="text-sm text-slate-800">{patient.surgeon || '未填写'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">麻醉医师</div>
                    <div className="text-sm text-slate-800">{patient.anesthetist || '未填写'}</div>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">术中并发症</div>
                  <div className="text-sm text-slate-700">待记录</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">术后镇痛方案</div>
                  <div className="text-sm text-slate-700">待制定</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">苏醒情况</div>
                  <div className="text-sm text-slate-700">待记录</div>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-slate-400 text-sm">
                请先选择患者
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 打印预览弹窗 */}
      <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
        <DialogContent
          className="p-0 overflow-hidden"
          style={{ width: '860px', maxWidth: '95vw', maxHeight: '92vh' }}
        >
          <div className="px-5 py-3 border-b border-blue-200 bg-gradient-to-r from-blue-600 to-blue-700 text-white flex items-center justify-between">
            <DialogTitle className="text-base font-medium text-white m-0">麻醉记录单 - 打印预览</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/20"
              onClick={() => setShowPrintDialog(false)}
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          {patient && (
            <div
              className="flex justify-center py-5 overflow-auto"
              style={{ backgroundColor: '#e2e8f0', maxHeight: 'calc(92vh - 130px)' }}
              id="anesthesia-print-area"
            >
              <div
                style={{
                  width: '794px',
                  minHeight: '1123px',
                  margin: '0 auto',
                  background: '#fff',
                  border: '1px solid #2563eb',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                  boxSizing: 'border-box',
                }}
              >
                <iframe
                  title="麻醉记录打印预览"
                  srcDoc={buildPrintHtml()}
                  style={{ width: '100%', height: '1123px', border: 'none', display: 'block' }}
                />
              </div>
            </div>
          )}
          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowPrintDialog(false)}>关闭</Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1.5" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1.5" /> 打印
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 查看模式 - 全屏 A4 文档 */}
      {viewMode && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6"
          onClick={() => setViewMode(false)}
        >
          <div
            className="relative w-full h-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="outline"
              size="icon"
              className="absolute -top-3 -right-3 z-10 bg-white rounded-full shadow-lg w-9 h-9"
              onClick={() => setViewMode(false)}
              aria-label="关闭查看"
            >
              <X className="w-4 h-4" />
            </Button>
            <div className="absolute top-3 left-3 z-10 flex gap-2">
              <Button
                size="sm"
                onClick={() => {
                  setViewMode(false);
                  setShowEditDialog(true);
                }}
                className="gap-1 h-8 text-xs shadow-lg"
                style={{ backgroundColor: '#2b6cb0' }}
              >
                <Pencil className="w-3.5 h-3.5" />
                重新编辑
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="gap-1 h-8 text-xs shadow-lg bg-white"
              >
                <Printer className="w-3.5 h-3.5" />
                打印
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportImage}
                className="gap-1 h-8 text-xs shadow-lg bg-white"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                导出图片
              </Button>
            </div>
            <iframe
              ref={viewIframeRef}
              title="麻醉记录单查看"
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

      {/* 编辑麻醉记录弹窗 */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg flex items-center gap-2">
              <Pencil className="w-5 h-5 text-purple-600" />
              编辑麻醉记录
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            {/* 患者基本信息 */}
            <div>
              <div className="text-sm font-medium text-slate-800 mb-3 pb-2 border-b border-slate-100">
                患者基本信息
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">患者姓名</Label>
                  <Input
                    className="h-9 text-sm"
                    value={editPatient?.name || ''}
                    onChange={(e) =>
                      setEditPatient((prev) => (prev ? { ...prev, name: e.target.value } : null))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">性别</Label>
                  <Select
                    value={editPatient?.gender || '男'}
                    onValueChange={(v) =>
                      setEditPatient((prev) => (prev ? { ...prev, gender: v } : null))
                    }
                  >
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
                    type="number"
                    className="h-9 text-sm"
                    value={editPatient?.age || 0}
                    onChange={(e) =>
                      setEditPatient((prev) => (prev ? { ...prev, age: Number(e.target.value) || 0 } : null))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">科室</Label>
                  <Input
                    className="h-9 text-sm"
                    value={editPatient?.dept || ''}
                    onChange={(e) =>
                      setEditPatient((prev) => (prev ? { ...prev, dept: e.target.value } : null))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">手术间</Label>
                  <Input
                    className="h-9 text-sm"
                    value={editPatient?.room || ''}
                    onChange={(e) =>
                      setEditPatient((prev) => (prev ? { ...prev, room: e.target.value } : null))
                    }
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs">手术名称（每行一个手术）</Label>
                  <Textarea
                    className="text-sm min-h-[60px] resize-y"
                    value={editPatient?.surgeries?.join('\n') || ''}
                    onChange={(e) => {
                      const lines = e.target.value.split('\n').filter((s) => s.trim());
                      setEditPatient((prev) => (prev ? { ...prev, surgeries: lines } : null));
                    }}
                    placeholder="每行输入一个手术名称"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">麻醉方式</Label>
                  <Select
                    value={editPatient?.anesthesiaType || ''}
                    onValueChange={(v) =>
                      setEditPatient((prev) => (prev ? { ...prev, anesthesiaType: v } : null))
                    }
                  >
                    <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ANESTHESIA_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">主刀医生</Label>
                  <Input
                    className="h-9 text-sm"
                    value={editPatient?.surgeon || ''}
                    onChange={(e) =>
                      setEditPatient((prev) => (prev ? { ...prev, surgeon: e.target.value } : null))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">麻醉医师</Label>
                  <AnesthesiologistSelect
                    value={editPatient?.anesthetist || ''}
                    onChange={(d) =>
                      setEditPatient((prev) => (prev ? { ...prev, anesthetist: d.name } : null))
                    }
                    placeholder="选择麻醉医师"
                    allowCreate
                  />
                </div>
              </div>
            </div>

            {/* 麻醉用药 */}
            <div>
              <div className="text-sm font-medium text-slate-800 mb-3 pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>麻醉用药记录</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const newDrug: DrugRecord = {
                      id: `D${Date.now()}`,
                      name: '',
                      dose: '',
                      route: '静推',
                      time: '09:00',
                      admin: editPatient?.anesthetist || '',
                    };
                    setEditDrugs((prev) => [...prev, newDrug]);
                  }}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  追加
                </Button>
              </div>
              {editDrugs.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-sm">暂无用药记录</div>
              ) : (
                <div className="space-y-2">
                  {editDrugs.map((drug) => (
                    <div
                      key={drug.id}
                      className="grid grid-cols-12 gap-2 items-end p-2 border border-slate-200 rounded-md bg-slate-50/50"
                    >
                      <div className="col-span-4 space-y-1">
                        <Label className="text-xs">药名</Label>
                        <Input
                          className="h-8 text-sm"
                          value={drug.name}
                          onChange={(e) => handleEditDrugChange(drug.id, 'name', e.target.value)}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">剂量</Label>
                        <Input
                          className="h-8 text-sm"
                          value={drug.dose}
                          onChange={(e) => handleEditDrugChange(drug.id, 'dose', e.target.value)}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">给药方式</Label>
                        <Select value={drug.route} onValueChange={(v) => handleEditDrugChange(drug.id, 'route', v)}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="静推">静推</SelectItem>
                            <SelectItem value="静脉泵注">静脉泵注</SelectItem>
                            <SelectItem value="吸入">吸入</SelectItem>
                            <SelectItem value="肌注">肌注</SelectItem>
                            <SelectItem value="口服">口服</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">时间</Label>
                        <Input
                          type="time"
                          className="h-8 text-sm"
                          value={drug.time}
                          onChange={(e) => handleEditDrugChange(drug.id, 'time', e.target.value)}
                        />
                      </div>
                      <div className="col-span-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveEditDrug(drug.id)}
                          className="text-red-500 hover:text-red-700 h-8 w-full"
                          aria-label="删除"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={handleEditSave}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 选择患者弹窗 */}
       <Dialog open={showSelectPatientDialog} onOpenChange={(o) => {
         setShowSelectPatientDialog(o);
         if (!o) {
           setSelectedPatientId('');
           setSelectedPatientInfo(null);
         }
       }}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>选择麻醉患者</DialogTitle>
           </DialogHeader>
           <div className="space-y-3">
             <div className="space-y-1">
               <Label className="text-xs">患者（从患者库搜索）</Label>
               <PatientSelect
                 value={selectedPatientId}
                 onChange={handlePickPatient}
                 placeholder="搜索患者姓名/住院号..."
                 allowCreate
               />
             </div>
           </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => {
               setShowSelectPatientDialog(false);
               setSelectedPatientId('');
               setSelectedPatientInfo(null);
             }}>取消</Button>
             <Button onClick={handleConfirmSelectPatient}>确认选择</Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

      {/* 新增记录弹窗 */}
      <Dialog open={showAddVitalDialog} onOpenChange={setShowAddVitalDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增生命体征记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">记录时间</Label>
                <Input
                  type="time"
                  className="h-9 text-sm"
                  value={vitalForm.time}
                  onChange={(e) => setVitalForm({ ...vitalForm, time: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">心率</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.hr}
                  onChange={(e) => setVitalForm({ ...vitalForm, hr: e.target.value })}
                  placeholder="bpm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">收缩压</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.sbp}
                  onChange={(e) => setVitalForm({ ...vitalForm, sbp: e.target.value })}
                  placeholder="mmHg"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">舒张压</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.dbp}
                  onChange={(e) => setVitalForm({ ...vitalForm, dbp: e.target.value })}
                  placeholder="mmHg"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">血氧饱和度</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.spo2}
                  onChange={(e) => setVitalForm({ ...vitalForm, spo2: e.target.value })}
                  placeholder="%"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">呼吸频率</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.rr}
                  onChange={(e) => setVitalForm({ ...vitalForm, rr: e.target.value })}
                  placeholder="次/分"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">体温</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.temp}
                  onChange={(e) => setVitalForm({ ...vitalForm, temp: e.target.value })}
                  placeholder="°C"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">麻醉深度</Label>
                <Select value={vitalForm.depth} onValueChange={(v) => setVitalForm({ ...vitalForm, depth: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="清醒">清醒</SelectItem>
                    <SelectItem value="镇静">镇静</SelectItem>
                    <SelectItem value="全麻">全麻</SelectItem>
                    <SelectItem value="苏醒期">苏醒期</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">用药</Label>
              <Input
                className="h-9 text-sm"
                value={vitalForm.drug}
                onChange={(e) => setVitalForm({ ...vitalForm, drug: e.target.value })}
                placeholder="如：舒芬太尼10μg"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input
                className="h-9 text-sm"
                value={vitalForm.remark}
                onChange={(e) => setVitalForm({ ...vitalForm, remark: e.target.value })}
                placeholder="备注说明"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddVitalDialog(false)}>取消</Button>
            <Button onClick={handleAddVital}>保存记录</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 追加用药弹窗 */}
      <Dialog open={showAddDrugDialog} onOpenChange={setShowAddDrugDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>追加麻醉用药</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">药品名称</Label>
              <DrugSelect
                value={drugForm.drug}
                onChange={(d: DrugSpecItem) => setDrugForm({ ...drugForm, drug: d.genericName + (d.spec ? ` ${d.spec}` : '') })}
                placeholder="搜索或选择药品"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">剂量</Label>
                <Input
                  className="h-9 text-sm"
                  value={drugForm.dose}
                  onChange={(e) => setDrugForm({ ...drugForm, dose: e.target.value })}
                  placeholder="如：50mg"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">给药方式</Label>
                <Select value={drugForm.route} onValueChange={(v) => setDrugForm({ ...drugForm, route: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="静推">静推</SelectItem>
                    <SelectItem value="静脉泵注">静脉泵注</SelectItem>
                    <SelectItem value="吸入">吸入</SelectItem>
                    <SelectItem value="肌注">肌注</SelectItem>
                    <SelectItem value="口服">口服</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">给药时间</Label>
                <Input
                  type="time"
                  className="h-9 text-sm"
                  value={drugForm.time}
                  onChange={(e) => setDrugForm({ ...drugForm, time: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">给药人</Label>
                <AnesthesiologistSelect
                  value={drugForm.admin}
                  onChange={(d) => setDrugForm({ ...drugForm, admin: d.name })}
                  placeholder="选择给药人"
                  allowCreate
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDrugDialog(false)}>取消</Button>
            <Button onClick={handleAddDrug}>确认给药</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
