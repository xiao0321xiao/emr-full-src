import { useState, useEffect, useCallback } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import {
  FileText,
  User,
  Printer,
  Save,
  Search,
  ChevronRight,
  Hospital,
  Stethoscope,
  Pill,
  Scissors,
  DollarSign,
  PenTool,
  X,
  Eye,
} from 'lucide-react';
import * as api from '@client/src/api';
import type { HisInpatient, HisInpatientRecordHome } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { DoctorSelect, NurseSelect } from '@client/src/components/selectors';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import type { Doctor } from '@client/src/data/doctors';
import {
  loadSurgeryData,
  searchSurgeries,
  type SurgeryEntry,
} from '@client/src/data/surgery-loader';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';

import { formatAge } from '@shared/utils/age';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


interface SectionCardProps {
  title: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  children: React.ReactNode;
}

function SectionCard({ title, icon, iconBg, iconColor, children }: SectionCardProps) {
  return (
    <Card className="overflow-hidden border-t-4 border-t-blue-500">
      <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-50 to-transparent border-b border-slate-200">
        <div className={`w-7 h-7 rounded ${iconBg} flex items-center justify-center`}>
          <span className={iconColor}>{icon}</span>
        </div>
        <span className="font-semibold text-slate-700">{title}</span>
      </div>
      <CardContent className="p-4">{children}</CardContent>
    </Card>
  );
}

interface FieldRowProps {
  label: string;
  value: string;
}

function FieldDisplay({ label, value }: FieldRowProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-500 font-medium">{label}</label>
      <div className="text-sm text-slate-700 font-medium min-h-[24px]">
        {value || <span className="text-slate-300">—</span>}
      </div>
    </div>
  );
}

interface FieldInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

function FieldInput({ label, value, onChange, placeholder }: FieldInputProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-500 font-medium">{label}</label>
      <Input
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder={placeholder || '请输入'}
        className="h-8 text-sm"
      />
    </div>
  );
}

interface FieldTextareaProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}

function FieldTextarea({ label, value, onChange, rows = 2 }: FieldTextareaProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-slate-500 font-medium">{label}</label>
      <Textarea
        value={value}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        rows={rows}
        className="text-sm"
        placeholder="请输入"
      />
    </div>
  );
}

const EMPTY_RECORD_HOME: HisInpatientRecordHome = {
  id: '',
  inpatientId: '',
  patientName: '',
  gender: '',
  age: '',
  idCard: '',
  address: '',
  phone: '',
  admissionDate: '',
  dischargeDate: '',
  hospitalDays: 0,
  admittingDept: '',
  dischargingDept: '',
  bedNo: '',
  admissionDiagnosis: '',
  dischargeDiagnosis: '',
  pathologicalDiagnosis: '',
  operations: [],
  complications: '',
  hospitalCost: 0,
  attendingDoctor: '',
};

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function RecordHomePage() {
  const hospitalName = HOSPITAL_NAME;
  const hospitalEnName = HOSPITAL_EN;
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<HisInpatientRecordHome>(EMPTY_RECORD_HOME);
  const [selectedInpatient, setSelectedInpatient] = useState<HisInpatient | null>(null);

  // 手术名称搜索下拉（懒加载）
  const [surgeryQuery, setSurgeryQuery] = useState('');
  const [surgeryDropdownOpen, setSurgeryDropdownOpen] = useState(false);
  const [surgeryData, setSurgeryData] = useState<SurgeryEntry[]>([]);
  const [surgeryLoading, setSurgeryLoading] = useState(false);

  const surgeryResults: SurgeryEntry[] =
    surgeryQuery && surgeryData.length > 0
      ? searchSurgeries(surgeryData, surgeryQuery, 30)
      : [];

  // 第一次搜索时触发懒加载
  useEffect(() => {
    if (!surgeryQuery.trim()) return;
    if (surgeryData.length > 0 || surgeryLoading) return;

    let cancelled = false;
    async function load(): Promise<void> {
      setSurgeryLoading(true);
      try {
        const data = await loadSurgeryData('icd9cm3');
        if (!cancelled) setSurgeryData(data);
      } catch (err) {
        logger.error('加载手术数据失败', err);
      } finally {
        if (!cancelled) setSurgeryLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [surgeryQuery, surgeryData.length, surgeryLoading]);

  // 费用明细字段（扩展展示）
  const [feeDetail, setFeeDetail] = useState({
    bedFee: '',
    drugFee: '',
    treatmentFee: '',
    examFee: '',
    labFee: '',
    otherFee: '',
  });

  // 签名字段
  const [signatures, setSignatures] = useState({
    attendingDoctor: '',
    residentDoctor: '',
    chargeNurse: '',
  });
  const [showSignature, setShowSignature] = useState(false);
  const [viewMode, setViewMode] = useState(false);

  const fetchInpatients = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await api.his.listInpatients({ page: 1, pageSize: 50 });
      setInpatients(res.items || []);
      if (res.items?.length && !selectedId) {
        setSelectedId(res.items[0].id);
        setSelectedInpatient(res.items[0]);
      }
    } catch (error) {
      logger.error('获取住院患者列表失败', error);
    } finally {
      setLoadingList(false);
    }
  }, [selectedId]);

  useEffect(() => {
    fetchInpatients();
  }, [fetchInpatients]);

  const fetchRecordHome = useCallback(
    async (inpatientId: string) => {
      setLoadingRecord(true);
      try {
        const data = await api.his.getInpatientRecordHome(inpatientId);
        if (data) {
          setRecord(data);
          // 初始化费用明细（从总费用粗略拆分）
          const total = data.hospitalCost || 0;
          setFeeDetail({
            bedFee: String(Math.round(total * 0.1)),
            drugFee: String(Math.round(total * 0.35)),
            treatmentFee: String(Math.round(total * 0.2)),
            examFee: String(Math.round(total * 0.15)),
            labFee: String(Math.round(total * 0.12)),
            otherFee: String(Math.round(total * 0.08)),
          });
          setSignatures({
            attendingDoctor: data.attendingDoctor || '',
            residentDoctor: '',
            chargeNurse: '',
          });
        } else {
          // 空数据，从住院信息预填
          const inpatient = inpatients.find((p: HisInpatient) => p.id === inpatientId);
          if (inpatient) {
            setRecord({
              ...EMPTY_RECORD_HOME,
              inpatientId: inpatient.id,
              patientName: inpatient.patientName,
              gender: inpatient.gender || '',
              age: inpatient.age || '',
              admissionDate: inpatient.admissionDate || '',
              dischargeDate: inpatient.dischargeDate || '',
              hospitalDays: inpatient.daysHospitalized || 0,
              admittingDept: inpatient.admittingDeptName || '',
              dischargingDept: inpatient.currentDeptName || '',
              bedNo: inpatient.bedNo || '',
              admissionDiagnosis: inpatient.diagnosis || '',
              dischargeDiagnosis: inpatient.dischargeDiagnosis || '',
              hospitalCost: inpatient.totalCost || 0,
              attendingDoctor: '',
            });
          }
        }
      } catch (error) {
        logger.error('获取病案首页失败', error);
      } finally {
        setLoadingRecord(false);
      }
    },
    [inpatients]
  );

  useEffect(() => {
    if (selectedId) {
      fetchRecordHome(selectedId);
      const inpatient = inpatients.find((p: HisInpatient) => p.id === selectedId);
      if (inpatient) setSelectedInpatient(inpatient);
    }
  }, [selectedId, fetchRecordHome, inpatients]);

  const filteredInpatients = inpatients.filter((p: HisInpatient) => {
    if (!patientSearch.trim()) return true;
    const kw = patientSearch.trim().toLowerCase();
    return (
      p.patientName.toLowerCase().includes(kw) ||
      p.inpatientNo.toLowerCase().includes(kw)
    );
  });

  const handleSelectPatient = (inpatient: HisInpatient) => {
    setSelectedId(inpatient.id);
    setSelectedInpatient(inpatient);
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      const totalCost =
        Number(feeDetail.bedFee) +
        Number(feeDetail.drugFee) +
        Number(feeDetail.treatmentFee) +
        Number(feeDetail.examFee) +
        Number(feeDetail.labFee) +
        Number(feeDetail.otherFee);

      await api.his.upsertInpatientRecordHome(selectedId, {
        ...record,
        hospitalCost: totalCost,
        attendingDoctor: signatures.attendingDoctor,
      });
      fetchRecordHome(selectedId);
    } catch (error) {
      logger.error('保存病案首页失败', error);
    } finally {
      setSaving(false);
    }
  };

  const escapeHtml = (s: string): string =>
    (s || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;

    const attendingSig = signatures.attendingDoctor
      ? getSignatureByName(signatures.attendingDoctor, 'doctor')
      : '';
    const residentSig = signatures.residentDoctor
      ? getSignatureByName(signatures.residentDoctor, 'doctor')
      : '';
    const nurseSig = signatures.chargeNurse
      ? getSignatureByName(signatures.chargeNurse, 'nurse')
      : '';

    const operationsHtml = (record.operations || []).length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:16px 0;">暂无手术记录</td></tr>'
      : record.operations!.map((op, i) => `
        <tr>
          <td style="text-align:center;">${i + 1}</td>
          <td>${escapeHtml(op.name || '')}</td>
          <td>${escapeHtml(op.date || '')}</td>
          <td>${escapeHtml(op.operator || '')}</td>
          <td>${escapeHtml(op.anesthesia || '')}</td>
        </tr>
      `).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>住院病案首页 - ${escapeHtml(record.patientName)}</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .print-hospital-text { display: flex; flex-direction: column; justify-content: center; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; display: inline-block; letter-spacing: 0; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: Georgia, serif; white-space: nowrap; display: inline-block; }
  .print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin: 16px 0 10px 0; padding-left: 8px; border-left: 3px solid #2563eb; }
  .print-info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px 16px; font-size: 13px; }
  .print-info-item { display: flex; gap: 4px; }
  .print-info-label { color: #64748b; white-space: nowrap; }
  .print-info-value { color: #1a202c; font-weight: 500; word-break: break-all; }
  .print-diagnosis-box { padding: 10px 12px; background: #f8fafc; border-radius: 4px; font-size: 13px; line-height: 1.8; min-height: 48px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #f1f5f9; font-weight: bold; color: #334155; }
  .text-center { text-align: center; }
  .text-right { text-align: right; }
  .print-days-box { display: inline-block; padding: 2px 12px; background: #dbeafe; color: #1d4ed8; border-radius: 4px; font-weight: bold; font-size: 16px; }
  .print-cost-section { display: flex; justify-content: flex-end; align-items: center; gap: 8px; font-size: 14px; margin-top: 8px; }
  .print-cost-total { font-size: 18px; font-weight: bold; color: #2563eb; }
  .print-signature-area { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 36px; padding-top: 20px; border-top: 1px dashed #cbd5e1; }
  .print-sign-item { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 100px; }
  .print-sign-img { height: 30px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-label { font-size: 13px; color: #475569; }
  .print-sign-name { font-size: 13px; color: #334155; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div class="print-hospital-text">
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapeHtml(record.patientName)} &nbsp; 性别：${escapeHtml(record.gender || '')} &nbsp; 年龄：${escapeHtml(formatAge(record.age))}</div>
      <div>住院号：${escapeHtml(selectedInpatient?.inpatientNo || '')} &nbsp; 床号：${escapeHtml(record.bedNo || '')}</div>
      <div>入院科室：${escapeHtml(record.admittingDept || '')} &nbsp; 出院科室：${escapeHtml(record.dischargingDept || '')}</div>
    </div>
  </div>
  <h1 class="print-title">住院病案首页</h1>

  <div class="print-section-title">一、基本信息</div>
  <div class="print-info-grid">
    <div class="print-info-item"><span class="print-info-label">姓名：</span><span class="print-info-value">${escapeHtml(record.patientName)}</span></div>
    <div class="print-info-item"><span class="print-info-label">性别：</span><span class="print-info-value">${escapeHtml(record.gender || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">年龄：</span><span class="print-info-value">${escapeHtml(formatAge(record.age))}</span></div>
    <div class="print-info-item"><span class="print-info-label">住院号：</span><span class="print-info-value">${escapeHtml(selectedInpatient?.inpatientNo || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">身份证号：</span><span class="print-info-value">${escapeHtml(record.idCard || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">联系电话：</span><span class="print-info-value">${escapeHtml(record.phone || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">入院日期：</span><span class="print-info-value">${escapeHtml(record.admissionDate || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">出院日期：</span><span class="print-info-value">${escapeHtml(record.dischargeDate || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">入院科室：</span><span class="print-info-value">${escapeHtml(record.admittingDept || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">出院科室：</span><span class="print-info-value">${escapeHtml(record.dischargingDept || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">床号：</span><span class="print-info-value">${escapeHtml(record.bedNo || '')}</span></div>
    <div class="print-info-item"><span class="print-info-label">住院天数：</span><span class="print-info-value"><span class="print-days-box">${record.hospitalDays || 0}</span> 天</span></div>
  </div>

  <div class="print-section-title">二、入院诊断</div>
  <div class="print-diagnosis-box">${escapeHtml(record.admissionDiagnosis || '') || '—'}</div>

  <div class="print-section-title">三、出院诊断</div>
  <div class="print-info-grid" style="grid-template-columns: 1fr 1fr; margin-bottom: 8px;">
    <div>
      <div class="print-info-label" style="margin-bottom: 4px;">主要诊断</div>
      <div class="print-diagnosis-box">${escapeHtml(record.dischargeDiagnosis || '') || '—'}</div>
    </div>
    <div>
      <div class="print-info-label" style="margin-bottom: 4px;">病理诊断</div>
      <div class="print-diagnosis-box">${escapeHtml(record.pathologicalDiagnosis || '') || '—'}</div>
    </div>
  </div>

  <div class="print-section-title">四、手术操作</div>
  <table>
    <thead>
      <tr>
        <th class="text-center" style="width:50px">序号</th>
        <th>手术名称</th>
        <th style="width:110px">手术日期</th>
        <th style="width:100px">手术医师</th>
        <th style="width:100px">麻醉方式</th>
      </tr>
    </thead>
    <tbody>${operationsHtml}</tbody>
  </table>

  <div class="print-section-title">五、住院费用</div>
  <div class="print-info-grid" style="grid-template-columns: repeat(6, 1fr);">
    <div class="print-info-item"><span class="print-info-label">床位费：</span><span class="print-info-value">¥${Number(feeDetail.bedFee || 0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">药费：</span><span class="print-info-value">¥${Number(feeDetail.drugFee || 0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">治疗费：</span><span class="print-info-value">¥${Number(feeDetail.treatmentFee || 0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">检查费：</span><span class="print-info-value">¥${Number(feeDetail.examFee || 0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">化验费：</span><span class="print-info-value">¥${Number(feeDetail.labFee || 0).toLocaleString()}</span></div>
    <div class="print-info-item"><span class="print-info-label">其他：</span><span class="print-info-value">¥${Number(feeDetail.otherFee || 0).toLocaleString()}</span></div>
  </div>
  <div class="print-cost-section">
    <span style="color:#64748b;">合计：</span>
    <span class="print-cost-total">¥${totalFee.toLocaleString()}</span>
  </div>

  <div class="print-signature-area">
    <div class="print-sign-item">
      <div class="print-sign-label">主治医师</div>
      ${attendingSig ? `<img src="${attendingSig}" class="print-sign-img" alt="签名" />` : '<div style="height:30px;"></div>'}
      <div class="print-sign-name">${escapeHtml(signatures.attendingDoctor || '')}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">住院医师</div>
      ${residentSig ? `<img src="${residentSig}" class="print-sign-img" alt="签名" />` : '<div style="height:30px;"></div>'}
      <div class="print-sign-name">${escapeHtml(signatures.residentDoctor || '')}</div>
    </div>
    <div class="print-sign-item">
      <div class="print-sign-label">责任护士</div>
      ${nurseSig ? `<img src="${nurseSig}" class="print-sign-img" alt="签名" />` : '<div style="height:30px;"></div>'}
      <div class="print-sign-name">${escapeHtml(signatures.chargeNurse || '')}</div>
    </div>
  </div>
<script>
(function() {
  // 中英文院名运行时等宽对齐
  function alignHospitalName() {
    var cnEl = document.querySelector('.print-hospital-name');
    var enEl = document.querySelector('.print-hospital-en');
    if (!cnEl || !enEl) return;

    // 重置
    cnEl.style.letterSpacing = '0';
    enEl.style.letterSpacing = '0.08em';

    var wCn = cnEl.getBoundingClientRect().width;
    var wEn = enEl.getBoundingClientRect().width;

    // 阶段1：若中文 > 英文，迭代加宽英文字距（英文不压缩，只扩展）
    if (wCn > wEn) {
      var enText = (enEl.textContent || '').trim();
      var enLen = enText.length;
      if (enLen > 1) {
        var enLS = 0.08 * parseFloat(getComputedStyle(enEl).fontSize) || 0;
        var enStep = 1;
        var maxIter = 50;
        while (wEn < wCn && maxIter-- > 0) {
          enLS += enStep;
          enEl.style.letterSpacing = enLS + 'px';
          wEn = enEl.getBoundingClientRect().width;
          if (wEn > wCn + 2 && enStep > 0.1) {
            enStep = enStep / 5;
          }
        }
      }
    }

    // 阶段2：迭代调整中文字距，使中文宽 ≈ 英文宽（差值 ≤ 0.3px）
    wCn = cnEl.getBoundingClientRect().width;
    wEn = enEl.getBoundingClientRect().width;
    var cnLS = 0;
    var step = 2;
    var iter = 40;

    while (iter-- > 0 && Math.abs(wEn - wCn) > 0.3) {
      var diff = wEn - wCn;
      if (Math.abs(diff) < Math.abs(step) * 4) {
        step = step / 4;
      }
      if (diff > 0) {
        cnLS += step;
      } else {
        cnLS = Math.max(0, cnLS - step);
      }
      cnEl.style.letterSpacing = cnLS + 'px';
      wCn = cnEl.getBoundingClientRect().width;
    }
  }

  // DOMContentLoaded 时机
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      alignHospitalName();
      requestAnimationFrame(function() {
        requestAnimationFrame(alignHospitalName);
      });
    });
  } else {
    alignHospitalName();
    requestAnimationFrame(function() {
      requestAnimationFrame(alignHospitalName);
    });
  }

  // fonts.ready 时机
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function() {
      alignHospitalName();
      requestAnimationFrame(alignHospitalName);
    }).catch(function() {});
  }
})();
<\/script>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!selectedId) return;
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

  const handleView = () => {
    if (!selectedId) return;
    setViewMode(true);
  };

  const totalFee =
    Number(feeDetail.bedFee) +
    Number(feeDetail.drugFee) +
    Number(feeDetail.treatmentFee) +
    Number(feeDetail.examFee) +
    Number(feeDetail.labFee) +
    Number(feeDetail.otherFee);

  const statusBadge = (status: string) => {
    if (status === 'admitted') {
      return <Badge variant="default" className="bg-emerald-500 border-emerald-600">在院</Badge>;
    }
    if (status === 'discharged') {
      return <Badge variant="secondary">已出院</Badge>;
    }
    return <Badge variant="outline">{status}</Badge>;
  };

  return (
    <div className="flex h-[calc(100vh-120px)] min-h-[600px] gap-4 p-4">
      {/* 左侧患者列表 */}
       <Card className="w-64 flex-shrink-0 flex flex-col overflow-hidden print:hidden">
        <div className="p-3 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-blue-600" />
            <span className="font-medium text-slate-700">住院患者</span>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input
              placeholder="搜索姓名/住院号"
              value={patientSearch}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPatientSearch(e.target.value)}
              className="h-8 pl-8 text-sm"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingList && (
            <div className="p-3 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-md" />
              ))}
            </div>
          )}
          {!loadingList && filteredInpatients.length === 0 && (
            <div className="p-6 text-center text-sm text-slate-400">暂无患者</div>
          )}
          {!loadingList &&
            filteredInpatients.map((inpatient: HisInpatient) => (
              <div
                key={inpatient.id}
                onClick={() => handleSelectPatient(inpatient)}
                className={`px-3 py-2.5 border-b border-slate-100 cursor-pointer transition-colors ${
                  selectedId === inpatient.id
                    ? 'bg-blue-50 border-l-2 border-l-blue-600'
                    : 'hover:bg-slate-50 border-l-2 border-l-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-medium text-sm text-slate-700 truncate">
                    {inpatient.patientName}
                  </span>
                  {statusBadge(inpatient.status)}
                </div>
                <div className="text-xs text-slate-500 flex items-center justify-between">
                  <span className="truncate">{inpatient.currentDeptName || '—'}</span>
                  <span>{inpatient.bedNo || '—'}</span>
                </div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  {inpatient.inpatientNo}
                </div>
              </div>
            ))}
        </div>
      </Card>

      {/* 右侧病案首页 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部标题栏 */}
        <div id="print-content" className="space-y-3 pr-1">
          <div className="flex items-center justify-between mb-3 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">住院病案首页</h1>
                <p className="text-sm text-slate-500">
                  {selectedInpatient
                    ? `${selectedInpatient.patientName} · ${selectedInpatient.inpatientNo}`
                    : '请选择患者'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 print:hidden">
              <Button variant="outline" onClick={handleView} disabled={!selectedId}>
                <Eye className="w-4 h-4" />
                查看
              </Button>
              <Button variant="outline" onClick={handlePrint} disabled={!selectedId}>
                <Printer className="w-4 h-4" />
                打印
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || !selectedId}
                className="bg-blue-600 hover:bg-blue-700 border-blue-700"
              >
                <Save className="w-4 h-4" />
                {saving ? '保存中...' : '保存首页'}
              </Button>
            </div>
          </div>

          {/* 首页内容区 */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {loadingRecord && (
            <Card className="p-8">
              <ListLoader />
            </Card>
          )}

          {!loadingRecord && !selectedId && (
            <Card className="p-12">
              <div className="text-center text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>请从左侧选择患者查看病案首页</p>
              </div>
            </Card>
          )}

          {!loadingRecord && selectedId && (
            <>
              {/* 一、基本信息 */}
              <SectionCard
                title="基本信息"
                icon={<User className="w-4 h-4" />}
                iconBg="bg-blue-100"
                iconColor="text-blue-600"
              >
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <FieldInput
                    label="姓名"
                    value={record.patientName}
                    onChange={(v) => setRecord({ ...record, patientName: v })}
                  />
                  <FieldInput
                    label="性别"
                    value={record.gender || ''}
                    onChange={(v) => setRecord({ ...record, gender: v })}
                  />
                  <FieldInput
                    label="年龄"
                    value={record.age || ''}
                    onChange={(v) => setRecord({ ...record, age: v })}
                  />
                  <FieldInput
                    label="住院号"
                    value={selectedInpatient?.inpatientNo || ''}
                    onChange={() => {}}
                  />
                  <FieldInput
                    label="入院日期"
                    value={record.admissionDate || ''}
                    onChange={(v) => setRecord({ ...record, admissionDate: v })}
                  />
                  <FieldInput
                    label="出院日期"
                    value={record.dischargeDate || ''}
                    onChange={(v) => setRecord({ ...record, dischargeDate: v })}
                  />
                  <FieldInput
                    label="住院天数"
                    value={String(record.hospitalDays || '')}
                    onChange={(v) =>
                      setRecord({ ...record, hospitalDays: Number(v) || 0 })
                    }
                  />
                  <FieldInput
                    label="身份证号"
                    value={record.idCard || ''}
                    onChange={(v) => setRecord({ ...record, idCard: v })}
                  />
                  <FieldInput
                    label="入院科室"
                    value={record.admittingDept || ''}
                    onChange={(v) => setRecord({ ...record, admittingDept: v })}
                  />
                  <FieldInput
                    label="出院科室"
                    value={record.dischargingDept || ''}
                    onChange={(v) => setRecord({ ...record, dischargingDept: v })}
                  />
                  <FieldInput
                    label="床号"
                    value={record.bedNo || ''}
                    onChange={(v) => setRecord({ ...record, bedNo: v })}
                  />
                  <FieldInput
                    label="联系电话"
                    value={record.phone || ''}
                    onChange={(v) => setRecord({ ...record, phone: v })}
                  />
                </div>
              </SectionCard>

              {/* 二、入院诊断 */}
              <SectionCard
                title="入院诊断"
                icon={<Stethoscope className="w-4 h-4" />}
                iconBg="bg-emerald-100"
                iconColor="text-emerald-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <IcdSearchInput
                    label="门诊诊断"
                    value={record.admissionDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, admissionDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                  <IcdSearchInput
                    label="入院初步诊断"
                    value={record.admissionDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, admissionDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                </div>
              </SectionCard>

              {/* 三、出院诊断 */}
              <SectionCard
                title="出院诊断"
                icon={<Hospital className="w-4 h-4" />}
                iconBg="bg-purple-100"
                iconColor="text-purple-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <IcdSearchInput
                    label="主要诊断"
                    value={record.dischargeDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, dischargeDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                  <FieldTextarea
                    label="其他诊断"
                    value=""
                    onChange={() => {}}
                    rows={2}
                  />
                  <IcdSearchInput
                    label="病理诊断"
                    value={record.pathologicalDiagnosis || ''}
                    onChange={(v) => setRecord({ ...record, pathologicalDiagnosis: v })}
                    rows={2}
                    placeholder="搜索诊断名称或ICD编码"
                  />
                  <FieldTextarea
                    label="损伤中毒外部原因"
                    value=""
                    onChange={() => {}}
                    rows={2}
                  />
                </div>
              </SectionCard>

              {/* 四、手术操作 */}
              <SectionCard
                title="手术操作"
                icon={<Scissors className="w-4 h-4" />}
                iconBg="bg-rose-100"
                iconColor="text-rose-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">手术名称</label>
                    <div className="relative">
                      <Input
                        value={record.operations?.[0]?.name || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const v = e.target.value;
                          setSurgeryQuery(v);
                          setSurgeryDropdownOpen(true);
                          const ops = [...(record.operations || [])];
                          if (ops.length === 0) ops.push({ name: '', date: '' });
                          ops[0] = { ...ops[0], name: v };
                          setRecord({ ...record, operations: ops });
                        }}
                        onFocus={() => setSurgeryDropdownOpen(true)}
                        onBlur={() => setTimeout(() => setSurgeryDropdownOpen(false), 150)}
                        placeholder="搜索手术名称或ICD编码"
                        className="h-8 text-sm"
                      />
                      {surgeryDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                          {surgeryLoading && (
                            <div className="px-3 py-4 text-center text-xs text-slate-400">
                              加载手术编码库中...
                            </div>
                          )}
                          {!surgeryLoading && surgeryResults.length > 0 &&
                            surgeryResults.map((surgery: SurgeryEntry) => (
                              <button
                                key={surgery.code}
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                  const ops = [...(record.operations || [])];
                                  if (ops.length === 0) ops.push({ name: '', date: '' });
                                  ops[0] = { ...ops[0], name: surgery.name };
                                  setRecord({ ...record, operations: ops });
                                  setSurgeryQuery(surgery.name);
                                  setSurgeryDropdownOpen(false);
                                }}
                                className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium text-slate-800 truncate">
                                    {surgery.name}
                                  </span>
                                </div>
                                {surgery.chapter && (
                                  <div className="text-xs text-slate-400 mt-0.5 truncate">
                                    {surgery.chapter}
                                  </div>
                                )}
                              </button>
                            ))}
                          {!surgeryLoading && surgeryQuery.trim() && surgeryResults.length === 0 && (
                            <div className="px-3 py-4 text-center text-xs text-slate-400">
                              无匹配手术
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <FieldInput
                    label="麻醉方式"
                    value={record.operations?.[0]?.anesthesia || ''}
                    onChange={(v) => {
                      const ops = [...(record.operations || [])];
                      if (ops.length === 0) ops.push({ name: '', date: '' });
                      ops[0] = { ...ops[0], anesthesia: v };
                      setRecord({ ...record, operations: ops });
                    }}
                  />
                  <FieldInput
                    label="手术日期"
                    value={record.operations?.[0]?.date || ''}
                    onChange={(v) => {
                      const ops = [...(record.operations || [])];
                      if (ops.length === 0) ops.push({ name: '', date: '' });
                      ops[0] = { ...ops[0], date: v };
                      setRecord({ ...record, operations: ops });
                    }}
                  />
                  <FieldInput
                    label="手术医师"
                    value={record.operations?.[0]?.operator || ''}
                    onChange={(v) => {
                      const ops = [...(record.operations || [])];
                      if (ops.length === 0) ops.push({ name: '', date: '' });
                      ops[0] = { ...ops[0], operator: v };
                      setRecord({ ...record, operations: ops });
                    }}
                  />
                  <FieldInput
                    label="麻醉医师"
                    value=""
                    onChange={() => {}}
                  />
                </div>
              </SectionCard>

              {/* 五、住院费用 */}
              <SectionCard
                title="住院费用"
                icon={<DollarSign className="w-4 h-4" />}
                iconBg="bg-amber-100"
                iconColor="text-amber-600"
              >
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  <FieldInput
                    label="床位费"
                    value={feeDetail.bedFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, bedFee: v })}
                  />
                  <FieldInput
                    label="药费"
                    value={feeDetail.drugFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, drugFee: v })}
                  />
                  <FieldInput
                    label="治疗费"
                    value={feeDetail.treatmentFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, treatmentFee: v })}
                  />
                  <FieldInput
                    label="检查费"
                    value={feeDetail.examFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, examFee: v })}
                  />
                  <FieldInput
                    label="化验费"
                    value={feeDetail.labFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, labFee: v })}
                  />
                  <FieldInput
                    label="其他"
                    value={feeDetail.otherFee}
                    onChange={(v) => setFeeDetail({ ...feeDetail, otherFee: v })}
                  />
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-end">
                  <span className="text-sm text-slate-500 mr-2">合计：</span>
                  <span className="text-lg font-bold text-blue-600">
                    ¥{totalFee.toLocaleString()}
                  </span>
                </div>
              </SectionCard>

              {/* 六、签名 */}
              <SectionCard
                title="签名"
                icon={<PenTool className="w-4 h-4" />}
                iconBg="bg-cyan-100"
                iconColor="text-cyan-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">主治医师</label>
                    <DoctorSelect
                      value={signatures.attendingDoctor ? `name_${signatures.attendingDoctor}` : ''}
                      onChange={(doc: Doctor) =>
                        setSignatures({ ...signatures, attendingDoctor: doc.name })
                      }
                      placeholder="搜索并选择主治医师"
                      allowCreate
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">住院医师</label>
                    <DoctorSelect
                      value={signatures.residentDoctor ? `name_${signatures.residentDoctor}` : ''}
                      onChange={(doc: Doctor) =>
                        setSignatures({ ...signatures, residentDoctor: doc.name })
                      }
                      placeholder="搜索并选择住院医师"
                      allowCreate
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-slate-500 font-medium">责任护士</label>
                    <NurseSelect
                      value={signatures.chargeNurse ? `name_${signatures.chargeNurse}` : ''}
                      onChange={(nurse) =>
                        setSignatures({ ...signatures, chargeNurse: nurse.name })
                      }
                      placeholder="搜索并选择责任护士"
                      allowCreate
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showSignature}
                      onChange={(e) => setShowSignature(e.target.checked)}
                      className="rounded"
                    />
                     显示签名
                  </label>
                </div>
                {showSignature && (
                  <div className="mt-3 flex justify-end flex-wrap gap-8">
                    {signatures.attendingDoctor && (
                      <DoctorSignature doctorName={signatures.attendingDoctor} showImage label="主治医师" />
                    )}
                    {signatures.residentDoctor && (
                      <DoctorSignature doctorName={signatures.residentDoctor} showImage label="住院医师" />
                    )}
                  </div>
                )}
              </SectionCard>
            </>
          )}
          </div>
        </div>
      </div>

      {/* 查看模式 - 全屏 A4 文档 */}
      {viewMode && selectedId && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center">
          <button
            onClick={() => setViewMode(false)}
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="关闭查看"
          >
            <X size={20} />
          </button>
          <iframe
            title="病历首页预览"
            srcDoc={buildPrintHtml()}
            style={{
              width: '794px',
              height: '1123px',
              maxWidth: '95vw',
              maxHeight: '95vh',
              border: 'none',
              borderRadius: '4px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              background: '#fff',
            }}
          />
        </div>
      )}
    </div>
  );
}
