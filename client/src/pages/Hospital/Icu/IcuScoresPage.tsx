import { useState } from 'react';
import {
  Heart,
  Calculator,
  Save,
  History,
  AlertTriangle,
  CheckCircle,
  Inbox,
  Plus,
  Printer,
  Image as ImageIcon,
  Eye,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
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
import { DoctorSelect, NurseSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import type { NurseItem } from '@client/src/components/selectors';
import { useIcuStorage } from './hooks/useIcuStorage';

interface ScoreRecord {
  id: string;
  time: string;
  type: string;
  typeLabel: string;
  score: number;
  level: string;
  evaluatorName: string;
  evaluatorId: string;
  evaluatorType: 'doctor' | 'nurse';
  patientName: string;
}

// ============ APACHE II ============
const apacheAgeOptions = [
  { label: '≤44岁', value: 0 },
  { label: '45-54岁', value: 2 },
  { label: '55-64岁', value: 3 },
  { label: '65-74岁', value: 5 },
  { label: '≥75岁', value: 6 },
];
const apacheTempOptions = [
  { label: '36-38.4℃', value: 0 },
  { label: '34-35.9℃ / 38.5-38.9℃', value: 1 },
  { label: '32-33.9℃ / 39-40.9℃', value: 3 },
  { label: '30-31.9℃', value: 4 },
  { label: '＜30℃ / ＞41℃', value: 4 },
];
const apacheMapOptions = [
  { label: '70-109 mmHg', value: 0 },
  { label: '＜70', value: 5 },
  { label: '110-129', value: 2 },
  { label: '130-159', value: 3 },
  { label: '≥160', value: 4 },
];
const apacheHrOptions = [
  { label: '70-109 次/分', value: 0 },
  { label: '＜70 / 110-139', value: 2 },
  { label: '140-179', value: 3 },
  { label: '≤54 / ≥180', value: 4 },
];
const apacheRrOptions = [
  { label: '12-24 次/分', value: 0 },
  { label: '10-11 / 25-34', value: 1 },
  { label: '6-9 / 35-49', value: 3 },
  { label: '≤5 / ≥50', value: 4 },
];
const apacheOxygenOptions = [
  { label: 'PaO2 ≥70mmHg', value: 0 },
  { label: 'PaO2 61-70', value: 3 },
  { label: 'PaO2 55-60', value: 1 },
  { label: 'PaO2 ＜55', value: 15 },
];
const apachePhOptions = [
  { label: '7.33-7.49', value: 0 },
  { label: '7.5-7.59', value: 0 },
  { label: '7.25-7.32', value: 2 },
  { label: '7.15-7.24 / 7.60-7.69', value: 3 },
  { label: '＜7.15 / ＞7.7', value: 12 },
];
const apacheNaOptions = [
  { label: '130-149 mmol/L', value: 0 },
  { label: '120-129 / 150-154', value: 1 },
  { label: '111-119 / 155-159', value: 2 },
  { label: '≤110 / ≥160', value: 4 },
];
const apacheKOptions = [
  { label: '3.5-5.4 mmol/L', value: 0 },
  { label: '3-3.4 / 5.5-5.9', value: 1 },
  { label: '2.5-2.9', value: 2 },
  { label: '＜2.5 / ≥6', value: 3 },
];
const apacheCrOptions = [
  { label: '0.6-1.4 mg/dL (急性肾衰翻倍)', value: 0 },
  { label: '＜0.6', value: 2 },
  { label: '1.5-1.9', value: 2 },
  { label: '2-3.4', value: 3 },
  { label: '＞3.5', value: 4 },
];
const apacheHctOptions = [
  { label: '30-45.9%', value: 0 },
  { label: '20-29.9 / 46-49.9', value: 2 },
  { label: '＜20 / ≥50', value: 4 },
];
const apacheWbcOptions = [
  { label: '3-14.9 ×10^9/L', value: 0 },
  { label: '1-2.9 / 15-19.9', value: 1 },
  { label: '＜1 / ≥20', value: 4 },
];
const apacheGcsOptions = [
  { label: '15', value: 0 },
  { label: '13-14', value: 3 },
  { label: '10-12', value: 5 },
  { label: '7-9', value: 6 },
  { label: '5-6', value: 8 },
  { label: '3-4', value: 12 },
];

// ============ SOFA ============
const sofaRespOptions = [
  { label: 'PaO2/FiO2 ≥400', value: 0 },
  { label: '＜400', value: 1 },
  { label: '＜300', value: 2 },
  { label: '＜200 (机械通气)', value: 3 },
  { label: '＜100 (机械通气)', value: 4 },
];
const sofaCoagOptions = [
  { label: '血小板 ≥150×10^9/L', value: 0 },
  { label: '＜150', value: 1 },
  { label: '＜100', value: 2 },
  { label: '＜50', value: 3 },
  { label: '＜20', value: 4 },
];
const sofaLiverOptions = [
  { label: '胆红素 ＜1.2 mg/dL', value: 0 },
  { label: '1.2-1.9', value: 1 },
  { label: '2-5.9', value: 2 },
  { label: '6-11.9', value: 3 },
  { label: '＞12', value: 4 },
];
const sofaCardioOptions = [
  { label: 'MAP ≥70 mmHg', value: 0 },
  { label: 'MAP ＜70', value: 1 },
  { label: '多巴胺≤5μg/kg/min 或 多巴酚丁胺（任何剂量）', value: 2 },
  { label: '多巴胺＞5 或 去甲肾≤0.1 或 肾上腺素≤0.1', value: 3 },
  { label: '多巴胺＞15 或 去甲肾＞0.1 或 肾上腺素＞0.1', value: 4 },
];
const sofaNeuroOptions = [
  { label: 'GCS 15', value: 0 },
  { label: '13-14', value: 1 },
  { label: '10-12', value: 2 },
  { label: '6-9', value: 3 },
  { label: '＜6', value: 4 },
];
const sofaRenalOptions = [
  { label: '肌酐 ＜1.2 mg/dL 或 尿量≥500', value: 0 },
  { label: '肌酐 1.2-1.9 或 尿量＜500', value: 1 },
  { label: '肌酐 2-3.4 或 尿量＜200', value: 2 },
  { label: '肌酐 3.5-4.9 或 尿量＜100', value: 3 },
  { label: '肌酐 ＞5 或 尿量＜0', value: 4 },
];

// ============ GCS ============
const gcsEyeOptions = [
  { label: '1分 - 无反应', value: 1 },
  { label: '2分 - 疼痛刺激睁眼', value: 2 },
  { label: '3分 - 语言命令睁眼', value: 3 },
  { label: '4分 - 自发睁眼', value: 4 },
];
const gcsVerbalOptions = [
  { label: '1分 - 无反应', value: 1 },
  { label: '2分 - 不可理解声音', value: 2 },
  { label: '3分 - 言语不当', value: 3 },
  { label: '4分 - 定向力障碍', value: 4 },
  { label: '5分 - 定向力正常', value: 5 },
];
const gcsMotorOptions = [
  { label: '1分 - 无反应', value: 1 },
  { label: '2分 - 去大脑强直', value: 2 },
  { label: '3分 - 去皮层强直', value: 3 },
  { label: '4分 - 疼痛刺激回缩', value: 4 },
  { label: '5分 - 疼痛定位', value: 5 },
  { label: '6分 - 按指令运动', value: 6 },
];

export default function IcuScoresPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [activeScore, setActiveScore] = useState('apache');
  const [showCalcDialog, setShowCalcDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [records, setRecords] = useIcuStorage<ScoreRecord[]>('icu_score_records', []);
  const [evaluatorType, setEvaluatorType] = useState<'doctor' | 'nurse'>('doctor');
  const [evaluatorId, setEvaluatorId] = useState('');
  const [evaluatorName, setEvaluatorName] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');

  // APACHE II state
  const [apacheState, setApacheState] = useState({
    age: 0, temp: 0, map: 0, hr: 0, rr: 0,
    hasOxygen: false, oxygen: 0, ph: 0,
    na: 0, k: 0, cr: 0, crAcute: false,
    hct: 0, wbc: 0, gcs: 0,
    chronic: false, chronicSevere: false,
  });

  // SOFA state
  const [sofaState, setSofaState] = useState({
    resp: 0, coag: 0, liver: 0, cardio: 0, neuro: 0, renal: 0,
  });

  // GCS state
  const [gcsState, setGcsState] = useState({ eye: 4, verbal: 5, motor: 6 });

  // APACHE 计算
  const apacheTotal =
    apacheState.age + apacheState.temp + apacheState.map + apacheState.hr +
    apacheState.rr + (apacheState.hasOxygen ? apacheState.oxygen : 0) +
    apacheState.ph + apacheState.na + apacheState.k +
    apacheState.cr + apacheState.hct + apacheState.wbc + (15 - apacheState.gcs) +
    (apacheState.chronicSevere ? 5 : apacheState.chronic ? 2 : 0);

  // SOFA 计算
  const sofaTotal = sofaState.resp + sofaState.coag + sofaState.liver + sofaState.cardio + sofaState.neuro + sofaState.renal;

  // GCS 计算
  const gcsTotal = gcsState.eye + gcsState.verbal + gcsState.motor;

  const getScoreLevel = (type: string, score: number) => {
    if (type === 'apache') {
      if (score >= 25) return { label: '极高危', className: 'bg-red-600' };
      if (score >= 15) return { label: '高危', className: 'bg-red-500' };
      if (score >= 10) return { label: '中危', className: 'bg-amber-500' };
      return { label: '低危', className: 'bg-emerald-500' };
    }
    if (type === 'sofa') {
      if (score >= 12) return { label: '极重度', className: 'bg-red-600' };
      if (score >= 6) return { label: '重度', className: 'bg-red-500' };
      if (score >= 3) return { label: '中度', className: 'bg-amber-500' };
      return { label: '轻度', className: 'bg-emerald-500' };
    }
    if (type === 'gcs') {
      if (score >= 13) return { label: '轻度意识障碍', className: 'bg-emerald-500' };
      if (score >= 9) return { label: '中度意识障碍', className: 'bg-amber-500' };
      return { label: '重度意识障碍', className: 'bg-red-500' };
    }
    return { label: '未知', className: 'bg-slate-500' };
  };

  const currentTotal = activeScore === 'apache' ? apacheTotal : activeScore === 'sofa' ? sofaTotal : gcsTotal;
  const currentLabel = activeScore === 'apache' ? 'APACHE II' : activeScore === 'sofa' ? 'SOFA' : 'GCS';

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const buildPrintHtml = (): string => {
    const hName = hospitalName || '奶龙国奶蛙市第一人民医院';
    const hEn = hospitalEnName || "NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL";
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const printDate = new Date().toLocaleString('zh-CN', { hour12: false });
    const dateStr = printDate.split(' ')[0];

    const title = `${currentLabel} 评分表`;
    const scoreLevel = getScoreLevel(activeScore, currentTotal);
    const sigUrl = evaluatorName ? getSignatureByName(evaluatorName, evaluatorType === 'doctor' ? 'doctor' : 'nurse') : '';

    let scoreItemsHtml = '';
    if (activeScore === 'apache') {
      const items = [
        { label: '年龄', value: apacheAgeOptions.find((o) => o.value === apacheState.age)?.label || '—', score: apacheState.age },
        { label: '体温', value: apacheTempOptions.find((o) => o.value === apacheState.temp)?.label || '—', score: apacheState.temp },
        { label: '平均动脉压', value: apacheMapOptions.find((o) => o.value === apacheState.map)?.label || '—', score: apacheState.map },
        { label: '心率', value: apacheHrOptions.find((o) => o.value === apacheState.hr)?.label || '—', score: apacheState.hr },
        { label: '呼吸频率', value: apacheRrOptions.find((o) => o.value === apacheState.rr)?.label || '—', score: apacheState.rr },
        { label: '氧合', value: apacheState.hasOxygen ? (apacheOxygenOptions.find((o) => o.value === apacheState.oxygen)?.label || '—') : '未吸氧', score: apacheState.hasOxygen ? apacheState.oxygen : 0 },
        { label: '动脉血pH', value: apachePhOptions.find((o) => o.value === apacheState.ph)?.label || '—', score: apacheState.ph },
        { label: '血钠', value: apacheNaOptions.find((o) => o.value === apacheState.na)?.label || '—', score: apacheState.na },
        { label: '血钾', value: apacheKOptions.find((o) => o.value === apacheState.k)?.label || '—', score: apacheState.k },
        { label: '血肌酐', value: apacheCrOptions.find((o) => o.value === apacheState.cr)?.label || '—', score: apacheState.cr },
        { label: '红细胞压积', value: apacheHctOptions.find((o) => o.value === apacheState.hct)?.label || '—', score: apacheState.hct },
        { label: '白细胞计数', value: apacheWbcOptions.find((o) => o.value === apacheState.wbc)?.label || '—', score: apacheState.wbc },
        { label: 'GCS评分', value: apacheGcsOptions.find((o) => o.value === apacheState.gcs)?.label || '—', score: 15 - apacheState.gcs },
        { label: '慢性健康状况', value: apacheState.chronicSevere ? '严重器官功能不全' : apacheState.chronic ? '有慢性疾病' : '无', score: apacheState.chronicSevere ? 5 : apacheState.chronic ? 2 : 0 },
      ];
      scoreItemsHtml = items.map((item) => `
        <tr>
          <td class="text-center">${escapeHtml(item.label)}</td>
          <td>${escapeHtml(item.value)}</td>
          <td class="text-center">${item.score}</td>
        </tr>
      `).join('');
    } else if (activeScore === 'sofa') {
      const items = [
        { label: '呼吸系统 (PaO2/FiO2)', value: sofaRespOptions.find((o) => o.value === sofaState.resp)?.label || '—', score: sofaState.resp },
        { label: '凝血系统 (血小板)', value: sofaCoagOptions.find((o) => o.value === sofaState.coag)?.label || '—', score: sofaState.coag },
        { label: '肝脏 (胆红素)', value: sofaLiverOptions.find((o) => o.value === sofaState.liver)?.label || '—', score: sofaState.liver },
        { label: '心血管系统 (MAP)', value: sofaCardioOptions.find((o) => o.value === sofaState.cardio)?.label || '—', score: sofaState.cardio },
        { label: '神经系统 (GCS)', value: sofaNeuroOptions.find((o) => o.value === sofaState.neuro)?.label || '—', score: sofaState.neuro },
        { label: '肾脏 (肌酐/尿量)', value: sofaRenalOptions.find((o) => o.value === sofaState.renal)?.label || '—', score: sofaState.renal },
      ];
      scoreItemsHtml = items.map((item) => `
        <tr>
          <td class="text-center">${escapeHtml(item.label)}</td>
          <td>${escapeHtml(item.value)}</td>
          <td class="text-center">${item.score}</td>
        </tr>
      `).join('');
    } else {
      const items = [
        { label: '睁眼反应 (E)', value: gcsEyeOptions.find((o) => o.value === gcsState.eye)?.label || '—', score: gcsState.eye },
        { label: '语言反应 (V)', value: gcsVerbalOptions.find((o) => o.value === gcsState.verbal)?.label || '—', score: gcsState.verbal },
        { label: '运动反应 (M)', value: gcsMotorOptions.find((o) => o.value === gcsState.motor)?.label || '—', score: gcsState.motor },
      ];
      scoreItemsHtml = items.map((item) => `
        <tr>
          <td class="text-center">${escapeHtml(item.label)}</td>
          <td>${escapeHtml(item.value)}</td>
          <td class="text-center">${item.score}</td>
        </tr>
      `).join('');
    }

    const recordsHtml = filteredRecords.length === 0
      ? '<tr><td colspan="5" class="print-empty">暂无评分记录</td></tr>'
      : filteredRecords.map((r) => `
        <tr>
          <td class="text-center">${escapeHtml(r.time)}</td>
          <td>${escapeHtml(r.patientName)}</td>
          <td class="text-center">${r.score}</td>
          <td class="text-center">${escapeHtml(r.level)}</td>
          <td>${escapeHtml(r.evaluatorName)}</td>
        </tr>
      `).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 15mm 12mm; box-sizing: border-box; page-break-after: always; position: relative; background: #fff; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-patient, .print-result, .print-sign-area { page-break-inside: avoid; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 10px; }
  .print-logo { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 20px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 9px; color: #64748b; letter-spacing: 0.1em; margin-top: 2px; font-family: Georgia, serif; }
  .print-header-right { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 8px 0 16px 0; letter-spacing: 0.15em; }
  .print-patient { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; margin-bottom: 16px; font-size: 12px; }
  .print-patient-item { display: flex; border-bottom: 1px solid #cbd5e1; padding: 4px 0; }
  .print-patient-label { color: #475569; flex-shrink: 0; }
  .print-patient-value { flex: 1; text-align: left; color: #1e293b; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin: 16px 0 8px 0; padding-left: 8px; border-left: 4px solid #dc2626; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table .text-center { text-align: center; }
  .print-result { display: flex; align-items: center; justify-content: center; gap: 24px; margin: 16px 0; padding: 16px; background: #f1f5f9; border-radius: 4px; }
  .print-result-score { font-size: 32px; font-weight: bold; color: #2563eb; }
  .print-result-label { font-size: 14px; padding: 4px 12px; border-radius: 3px; color: #fff; font-weight: bold; }
  .print-empty { text-align: center; color: #94a3b8; padding: 24px 0; }
  .print-sign-area { margin-top: 30px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 40px; }
  .print-sign-block { text-align: right; }
  .print-sign-label { font-size: 12px; color: #475569; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #1e293b; margin-bottom: 2px; }
  .print-sign-img { height: 26px; width: auto; object-fit: contain; background: transparent; }
  .print-sign-date { font-size: 11px; color: #64748b; margin-top: 2px; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${escapeHtml(hName)}</div>
        <div class="print-hospital-en">${escapeHtml(hEn)}</div>
      </div>
    </div>
    <div class="print-header-right">
      <div>科室：重症医学科 (ICU)</div>
      <div>打印时间：${printDate}</div>
    </div>
  </div>
  <h1 class="print-title">${escapeHtml(title)}</h1>
  <div class="print-patient">
    <div class="print-patient-item">
      <span class="print-patient-label">患者姓名：</span>
      <span class="print-patient-value">${patientName ? escapeHtml(patientName) : '—'}</span>
    </div>
    <div class="print-patient-item">
      <span class="print-patient-label">评估日期：</span>
      <span class="print-patient-value">${dateStr}</span>
    </div>
    <div class="print-patient-item">
      <span class="print-patient-label">评估人：</span>
      <span class="print-patient-value">${evaluatorName ? escapeHtml(evaluatorName) : '—'}</span>
    </div>
  </div>
  <div class="print-section-title">评分项目</div>
  <table class="print-table">
    <thead>
      <tr>
        <th style="width:25%">项目</th>
        <th>评估内容</th>
        <th style="width:15%">得分</th>
      </tr>
    </thead>
    <tbody>${scoreItemsHtml}</tbody>
  </table>
  <div class="print-result">
    <div>
      <div style="font-size:12px;color:#64748b;margin-bottom:4px;">总评分</div>
      <div class="print-result-score">${currentTotal} 分</div>
    </div>
    <div class="print-result-label" style="background:${activeScore === 'apache' ? (currentTotal >= 25 ? '#dc2626' : currentTotal >= 15 ? '#ef4444' : currentTotal >= 10 ? '#f59e0b' : '#10b981') : activeScore === 'sofa' ? (currentTotal >= 12 ? '#dc2626' : currentTotal >= 6 ? '#ef4444' : currentTotal >= 3 ? '#f59e0b' : '#10b981') : (currentTotal >= 13 ? '#10b981' : currentTotal >= 9 ? '#f59e0b' : '#ef4444')};">
      ${escapeHtml(scoreLevel.label)}
    </div>
  </div>
  <div class="print-section-title">历史记录（${currentLabel}）</div>
  <table class="print-table">
    <thead>
      <tr>
        <th>评估时间</th>
        <th>患者姓名</th>
        <th>评分</th>
        <th>等级</th>
        <th>评估人</th>
      </tr>
    </thead>
    <tbody>${recordsHtml}</tbody>
  </table>
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">${evaluatorType === 'doctor' ? '医师' : '护士'}签名</div>
      <div class="print-sign-name">${evaluatorName ? escapeHtml(evaluatorName) : '&nbsp;'}</div>
      ${sigUrl ? `<img src="${sigUrl}" class="print-sign-img" alt="签名" />` : ''}
      <div class="print-sign-date">${dateStr}</div>
    </div>
  </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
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
          return exportA4PagedImages(body, { fileName: `${currentLabel}评分表` });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  const handleSave = () => {
    if (!evaluatorId) {
      toast.error('请选择评估人');
      return;
    }
    if (!patientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    });
    const record: ScoreRecord = {
      id: `sc_${Date.now()}`,
      time: timeStr,
      type: activeScore,
      typeLabel: currentLabel,
      score: currentTotal,
      level: getScoreLevel(activeScore, currentTotal).label,
      evaluatorName,
      evaluatorId,
      evaluatorType,
      patientName: patientName.trim(),
    };
    setRecords((prev) => [record, ...prev]);
    setShowCalcDialog(false);
    setPatientName('');
    setPatientId('');
    setEvaluatorId('');
    setEvaluatorName('');
    toast.success('评分记录已保存');
  };

  const handleReset = () => {
    if (activeScore === 'apache') {
      setApacheState({
        age: 0, temp: 0, map: 0, hr: 0, rr: 0,
        hasOxygen: false, oxygen: 0, ph: 0,
        na: 0, k: 0, cr: 0, crAcute: false,
        hct: 0, wbc: 0, gcs: 0,
        chronic: false, chronicSevere: false,
      });
    } else if (activeScore === 'sofa') {
      setSofaState({ resp: 0, coag: 0, liver: 0, cardio: 0, neuro: 0, renal: 0 });
    } else {
      setGcsState({ eye: 4, verbal: 5, motor: 6 });
    }
  };

  const filteredRecords = records.filter((r) => r.type === activeScore);

  const StatOptionSelect = ({
    label, value, options, onChange,
  }: {
    label: string;
    value: number;
    options: { label: string; value: number }[];
    onChange: (v: number) => void;
  }) => (
    <div className="space-y-1">
      <Label className="text-xs text-slate-600">{label}</Label>
      <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
        <SelectTrigger className="h-8 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value + '_' + opt.label} value={String(opt.value)}>
              {opt.label}（{opt.value}分）
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Heart className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">ICU 评分系统</h1>
          <p className="text-sm text-slate-500">病情评估 · 评分计算</p>
        </div>
        <div className="ml-auto flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" /> 打印
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
            <Eye className="w-4 h-4 mr-1" /> 查看
          </Button>
          <Button size="sm" onClick={() => { handleReset(); setShowCalcDialog(true); }}>
            <Calculator className="w-4 h-4 mr-1" />
            开始评分
          </Button>
        </div>
      </div>

      {/* 评分类型切换 */}
      <Card className="overflow-hidden">
        <CardContent className="p-2">
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'apache', label: 'APACHE II', desc: '急性生理与慢性健康评分', icon: <AlertTriangle className="w-4 h-4" /> },
              { key: 'sofa', label: 'SOFA 评分', desc: '序贯器官衰竭评估', icon: <Heart className="w-4 h-4" /> },
              { key: 'gcs', label: 'GCS 评分', desc: '格拉斯哥昏迷评分', icon: <CheckCircle className="w-4 h-4" /> },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveScore(item.key)}
                className={`p-3 rounded-lg text-left transition-all ${activeScore === item.key
                  ? 'bg-blue-50 border-2 border-blue-500'
                  : 'bg-white border-2 border-transparent hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    activeScore === item.key ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {item.icon}
                  </div>
                  <div>
                    <div className={`font-medium text-sm ${activeScore === item.key ? 'text-blue-700' : 'text-slate-700'}`}>
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-400">{item.desc}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 评分记录列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600" />
            {currentLabel} 评分记录
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {filteredRecords.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>暂无评分记录</p>
            <p className="text-xs mt-1">点击"开始评分"进行评估</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredRecords.map((record) => (
              <div key={record.id} className="p-3 flex items-center gap-3 hover:bg-slate-50">
                <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center text-white ${getScoreLevel(record.type, record.score).className}`}>
                  <div className="text-lg font-bold leading-none">{record.score}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">分</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-800">
                    {record.patientName}
                    <Badge variant="outline" className="ml-2 text-xs">
                      {record.level}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {record.time} · 评估人：{record.evaluatorName}
                  </div>
                </div>
                <Button variant="outline" size="sm" className="h-7 text-xs">
                  查看详情
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 评分计算弹窗 */}
      <Dialog open={showCalcDialog} onOpenChange={setShowCalcDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-blue-600" />
              {currentLabel} 评分计算
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* 患者信息 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">患者姓名</Label>
                <PatientSelect
                  value={patientId || ''}
                  onChange={(p: Patient) => {
                    setPatientId(p.id);
                    setPatientName(p.name);
                  }}
                  allowCreate
                  placeholder="搜索或输入患者姓名"
                  patientType="inpatient"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">评估人类型</Label>
                <Select
                  value={evaluatorType}
                  onValueChange={(v) => {
                    setEvaluatorType(v as 'doctor' | 'nurse');
                    setEvaluatorId('');
                    setEvaluatorName('');
                  }}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">医生</SelectItem>
                    <SelectItem value="nurse">护士</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">评估人</Label>
              {evaluatorType === 'doctor' ? (
                <DoctorSelect
                  value={evaluatorId}
                  onChange={(doctor: Doctor) => {
                    setEvaluatorId(doctor.id);
                    setEvaluatorName(doctor.name);
                  }}
                  placeholder="请选择评估医生"
                  allowCreate={true}
                />
              ) : (
                <NurseSelect
                  value={evaluatorId}
                  onChange={(nurse: NurseItem) => {
                    setEvaluatorId(nurse.id);
                    setEvaluatorName(nurse.name);
                  }}
                  placeholder="请选择评估护士"
                  allowCreate={true}
                />
              )}
            </div>

            {/* APACHE II */}
            {activeScore === 'apache' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <StatOptionSelect label="年龄" value={apacheState.age} options={apacheAgeOptions}
                    onChange={(v) => setApacheState({ ...apacheState, age: v })} />
                  <StatOptionSelect label="体温" value={apacheState.temp} options={apacheTempOptions}
                    onChange={(v) => setApacheState({ ...apacheState, temp: v })} />
                  <StatOptionSelect label="平均动脉压" value={apacheState.map} options={apacheMapOptions}
                    onChange={(v) => setApacheState({ ...apacheState, map: v })} />
                  <StatOptionSelect label="心率" value={apacheState.hr} options={apacheHrOptions}
                    onChange={(v) => setApacheState({ ...apacheState, hr: v })} />
                  <StatOptionSelect label="呼吸频率" value={apacheState.rr} options={apacheRrOptions}
                    onChange={(v) => setApacheState({ ...apacheState, rr: v })} />
                  <StatOptionSelect label="动脉血pH" value={apacheState.ph} options={apachePhOptions}
                    onChange={(v) => setApacheState({ ...apacheState, ph: v })} />
                  <StatOptionSelect label="血钠" value={apacheState.na} options={apacheNaOptions}
                    onChange={(v) => setApacheState({ ...apacheState, na: v })} />
                  <StatOptionSelect label="血钾" value={apacheState.k} options={apacheKOptions}
                    onChange={(v) => setApacheState({ ...apacheState, k: v })} />
                  <StatOptionSelect label="血肌酐" value={apacheState.cr} options={apacheCrOptions}
                    onChange={(v) => setApacheState({ ...apacheState, cr: v })} />
                  <StatOptionSelect label="红细胞压积" value={apacheState.hct} options={apacheHctOptions}
                    onChange={(v) => setApacheState({ ...apacheState, hct: v })} />
                  <StatOptionSelect label="白细胞计数" value={apacheState.wbc} options={apacheWbcOptions}
                    onChange={(v) => setApacheState({ ...apacheState, wbc: v })} />
                  <StatOptionSelect label="GCS评分" value={apacheState.gcs} options={apacheGcsOptions}
                    onChange={(v) => setApacheState({ ...apacheState, gcs: v })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">氧合情况</Label>
                  <div className="flex gap-3 items-center">
                    <label className="flex items-center gap-1.5 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={apacheState.hasOxygen}
                        onChange={(e) => setApacheState({ ...apacheState, hasOxygen: e.target.checked })}
                        className="rounded"
                      />
                      吸氧/机械通气
                    </label>
                    {apacheState.hasOxygen && (
                      <Select
                        value={String(apacheState.oxygen)}
                        onValueChange={(v) => setApacheState({ ...apacheState, oxygen: Number(v) })}
                      >
                        <SelectTrigger className="h-7 text-xs w-48">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {apacheOxygenOptions.map((opt) => (
                            <SelectItem key={opt.value + '_' + opt.label} value={String(opt.value)}>
                              {opt.label}（{opt.value}分）
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">慢性健康状况</Label>
                  <div className="flex gap-4 items-center text-xs text-slate-600">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={apacheState.chronic}
                        onChange={(e) => {
                          setApacheState({ ...apacheState, chronic: e.target.checked, chronicSevere: false });
                        }}
                        className="rounded"
                      />
                      有慢性疾病
                    </label>
                    {apacheState.chronic && (
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={apacheState.chronicSevere}
                          onChange={(e) => setApacheState({ ...apacheState, chronicSevere: e.target.checked })}
                          className="rounded"
                        />
                        严重器官功能不全（手术前加2分，术后/非手术加5分）
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SOFA */}
            {activeScore === 'sofa' && (
              <div className="grid grid-cols-2 gap-3">
                <StatOptionSelect label="呼吸系统 (PaO2/FiO2)" value={sofaState.resp} options={sofaRespOptions}
                  onChange={(v) => setSofaState({ ...sofaState, resp: v })} />
                <StatOptionSelect label="凝血系统 (血小板)" value={sofaState.coag} options={sofaCoagOptions}
                  onChange={(v) => setSofaState({ ...sofaState, coag: v })} />
                <StatOptionSelect label="肝脏 (胆红素)" value={sofaState.liver} options={sofaLiverOptions}
                  onChange={(v) => setSofaState({ ...sofaState, liver: v })} />
                <StatOptionSelect label="心血管系统" value={sofaState.cardio} options={sofaCardioOptions}
                  onChange={(v) => setSofaState({ ...sofaState, cardio: v })} />
                <StatOptionSelect label="神经系统 (GCS)" value={sofaState.neuro} options={sofaNeuroOptions}
                  onChange={(v) => setSofaState({ ...sofaState, neuro: v })} />
                <StatOptionSelect label="肾脏 (肌酐/尿量)" value={sofaState.renal} options={sofaRenalOptions}
                  onChange={(v) => setSofaState({ ...sofaState, renal: v })} />
              </div>
            )}

            {/* GCS */}
            {activeScore === 'gcs' && (
              <div className="grid grid-cols-1 gap-3">
                <StatOptionSelect label="睁眼反应 (E)" value={gcsState.eye} options={gcsEyeOptions}
                  onChange={(v) => setGcsState({ ...gcsState, eye: v })} />
                <StatOptionSelect label="语言反应 (V)" value={gcsState.verbal} options={gcsVerbalOptions}
                  onChange={(v) => setGcsState({ ...gcsState, verbal: v })} />
                <StatOptionSelect label="运动反应 (M)" value={gcsState.motor} options={gcsMotorOptions}
                  onChange={(v) => setGcsState({ ...gcsState, motor: v })} />
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-xs text-slate-500">E {gcsState.eye} + V {gcsState.verbal} + M {gcsState.motor}</div>
                </div>
              </div>
            )}

            {/* 计算结果 */}
            <div className={`rounded-lg p-4 border text-center ${
              currentTotal >= 15 ? 'bg-red-50 border-red-200' :
              currentTotal >= 8 ? 'bg-amber-50 border-amber-200' :
              'bg-emerald-50 border-emerald-200'
            }`}>
              <div className="text-sm text-slate-500">当前评分</div>
              <div className="text-4xl font-bold text-slate-800 my-1">{currentTotal}</div>
              <Badge className={getScoreLevel(activeScore, currentTotal).className}>
                {getScoreLevel(activeScore, currentTotal).label}
              </Badge>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCalcDialog(false)}>取消</Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-3.5 h-3.5 mr-1" />
              保存记录
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 全屏预览 */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6">
          <div className="relative w-full max-w-[820px] h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white text-sm">A4 文档预览 - {currentLabel} 评分表</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(false)}
                className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              >
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 overflow-auto bg-white rounded-lg shadow-2xl">
              <iframe
                title={`${currentLabel}评分表预览`}
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: 'calc(100vh - 140px)' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
