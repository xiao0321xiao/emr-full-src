import { useState, useEffect } from 'react';
import {
  FileText,
  StickyNote,
  ClipboardCheck,
  AlertCircle,
  HeartHandshake,
  Moon,
  Utensils,
  CalendarClock,
  Edit3,
  Save,
  Eye,
  Inbox,
  Plus,
  Printer,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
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
import { NurseSelect } from '@client/src/components/selectors';
import PatientSelect from '@client/src/components/selectors/PatientSelect';
import type { NurseItem } from '@client/src/components/selectors';
import { useIcuStorage } from './hooks/useIcuStorage';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';

interface NursingRecord {
  id: string;
  time: string;
  problem: string;
  measure: string;
  effect: string;
  nurseId: string;
  nurseName: string;
}

interface IcuAssessData {
  diagnosis: string;
  allergy: string;
  pastHistory: string;
  consciousness: string;
  airway: string;
  breathing: string;
  circulation: string;
  skin: string;
  drains: string;
  catheter: string;
  nutrition: string;
  bradenScore: string;
}

interface PainAssessData {
  score: number;
  location: string;
  nature: string;
  duration: string;
  trigger: string;
  plan: string;
}

interface PressureAssessData {
  sensory: number;
  moisture: number;
  activity: number;
  mobility: number;
  nutrition: number;
  friction: number;
}

interface RassAssessData {
  score: number;
  target: string;
  medication: string;
}

interface NutritionAssessData {
  bmiScore: number;
  weightScore: number;
  intakeScore: number;
  diseaseScore: number;
  ageScore: number;
  supportPlan: string;
}

const DOC_TYPES = [
  { key: 'nursing-record', label: '护理记录单', icon: <FileText className="w-4 h-4" /> },
  { key: 'icu-assess', label: 'ICU入科评估', icon: <ClipboardCheck className="w-4 h-4" /> },
  { key: 'pain-assess', label: '疼痛评估', icon: <AlertCircle className="w-4 h-4" /> },
  { key: 'pressure-assess', label: '压疮评估', icon: <HeartHandshake className="w-4 h-4" /> },
  { key: 'rass-assess', label: '镇静评估（RASS）', icon: <Moon className="w-4 h-4" /> },
  { key: 'nutrition-assess', label: '营养评估', icon: <Utensils className="w-4 h-4" /> },
];

export default function IcuNursingPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [selectedDoc, setSelectedDoc] = useState('nursing-record');
  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // 当前患者
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [selectedPatient, setSelectedPatient] = useState<{ name: string; gender: string; age: number; bedNo: string; patientNo: string; department: string } | null>(null);

  // 护理记录
  const [nursingRecords, setNursingRecords] = useIcuStorage<NursingRecord[]>('icu_nursing_records', []);
  const [newRecord, setNewRecord] = useState({
    problem: '',
    measure: '<p><br></p>',
    effect: '<p><br></p>',
    nurseId: '',
    nurseName: '',
  });

  // ICU入科评估
  const [icuAssess, setIcuAssess] = useIcuStorage<IcuAssessData>('icu_admission_assess', {
    diagnosis: '',
    allergy: '',
    pastHistory: '',
    consciousness: '清醒',
    airway: '',
    breathing: '',
    circulation: '',
    skin: '',
    drains: '',
    catheter: '',
    nutrition: '',
    bradenScore: '',
  });
  const [icuAssessNurse, setIcuAssessNurse] = useIcuStorage<{ id: string; name: string }>('icu_admission_assess_nurse', { id: '', name: '' });

  // 疼痛评估
  const [painAssess, setPainAssess] = useIcuStorage<PainAssessData>('icu_pain_assess', {
    score: 0,
    location: '',
    nature: '',
    duration: '',
    trigger: '',
    plan: '',
  });
  const [painAssessNurse, setPainAssessNurse] = useIcuStorage<{ id: string; name: string }>('icu_pain_assess_nurse', { id: '', name: '' });

  // 压疮评估
  const [pressureAssess, setPressureAssess] = useIcuStorage<PressureAssessData>('icu_pressure_assess', {
    sensory: 4,
    moisture: 4,
    activity: 4,
    mobility: 4,
    nutrition: 3,
    friction: 3,
  });
  const [pressureAssessNurse, setPressureAssessNurse] = useIcuStorage<{ id: string; name: string }>('icu_pressure_assess_nurse', { id: '', name: '' });

  // 镇静评估
  const [rassAssess, setRassAssess] = useIcuStorage<RassAssessData>('icu_rass_assess', {
    score: 0,
    target: '',
    medication: '',
  });
  const [rassAssessNurse, setRassAssessNurse] = useIcuStorage<{ id: string; name: string }>('icu_rass_assess_nurse', { id: '', name: '' });

  // 营养评估
  const [nutritionAssess, setNutritionAssess] = useIcuStorage<NutritionAssessData>('icu_nutrition_assess', {
    bmiScore: 0,
    weightScore: 0,
    intakeScore: 0,
    diseaseScore: 0,
    ageScore: 0,
    supportPlan: '',
  });
  const [nutritionAssessNurse, setNutritionAssessNurse] = useIcuStorage<{ id: string; name: string }>('icu_nutrition_assess_nurse', { id: '', name: '' });

  function plainTextToHtml(text: string): string {
    if (!text) return '<p><br></p>';
    return text.split('\n').map((line: string) => `<p>${line || '&nbsp;'}</p>`).join('');
  }

  function isHtml(text: string): boolean {
    return /^<p[> ]/i.test(text?.trim() || '');
  }

  function isEmptyHtml(html: string): boolean {
    if (!html) return true;
    const stripped = html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
    return stripped.length === 0;
  }

  // 迁移：将 localStorage 中旧的纯文本记录转为 HTML
  useEffect(() => {
    let changed = false;
    const migrated = nursingRecords.map((r) => {
      let nm = r.measure;
      let ne = r.effect;
      if (r.measure && !isHtml(r.measure)) {
        nm = plainTextToHtml(r.measure);
        changed = true;
      }
      if (r.effect && !isHtml(r.effect)) {
        ne = plainTextToHtml(r.effect);
        changed = true;
      }
      if (nm !== r.measure || ne !== r.effect) return { ...r, measure: nm, effect: ne };
      return r;
    });
    if (changed) setNursingRecords(migrated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 迁移：营养支持方案纯文本转 HTML
  useEffect(() => {
    if (nutritionAssess.supportPlan && !isHtml(nutritionAssess.supportPlan)) {
      setNutritionAssess({
        ...nutritionAssess,
        supportPlan: plainTextToHtml(nutritionAssess.supportPlan),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddRecord = () => {
    if (!newRecord.problem || isEmptyHtml(newRecord.measure)) {
      toast.error('请填写护理问题和措施');
      return;
    }
    if (!newRecord.nurseId) {
      toast.error('请选择责任护士');
      return;
    }
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    const record: NursingRecord = {
      id: `nr_${Date.now()}`,
      time: timeStr,
      problem: newRecord.problem,
      measure: newRecord.measure,
      effect: newRecord.effect,
      nurseId: newRecord.nurseId,
      nurseName: newRecord.nurseName,
    };
    setNursingRecords((prev) => [record, ...prev]);
    setNewRecord({ problem: '', measure: '<p><br></p>', effect: '<p><br></p>', nurseId: '', nurseName: '' });
    toast.success('护理记录已添加');
  };

  const bradenTotal = pressureAssess.sensory + pressureAssess.moisture + pressureAssess.activity
    + pressureAssess.mobility + pressureAssess.nutrition + pressureAssess.friction;

  const getBradenLevel = (score: number) => {
    if (score >= 19) return { label: '无风险', className: 'bg-emerald-500' };
    if (score >= 15) return { label: '轻度危险', className: 'bg-amber-500' };
    if (score >= 13) return { label: '中度危险', className: 'bg-orange-500' };
    return { label: '高度危险', className: 'bg-red-500' };
  };

  const nrsTotal = nutritionAssess.bmiScore + nutritionAssess.weightScore
    + nutritionAssess.intakeScore + nutritionAssess.diseaseScore + nutritionAssess.ageScore;

  const rassLevels = [
    { score: 4, label: '有攻击性', desc: '明显攻击性或暴力行为' },
    { score: 3, label: '躁动', desc: '拉扯管子、攻击性' },
    { score: 2, label: '焦虑', desc: '焦虑、轻度躁动' },
    { score: 1, label: '不安', desc: '不安但无攻击性' },
    { score: 0, label: '清醒平静', desc: '清醒自然状态' },
    { score: -1, label: '嗜睡', desc: '声音刺激可唤醒≥10秒' },
    { score: -2, label: '轻度镇静', desc: '声音刺激可唤醒＜10秒' },
    { score: -3, label: '中度镇静', desc: '对触摸有反应' },
    { score: -4, label: '深度镇静', desc: '对物理刺激有反应' },
    { score: -5, label: '镇静过度', desc: '对任何刺激无反应' },
  ];

  const handleSave = () => {
    toast.success('已保存');
    setIsEditing(false);
  };

  const getNurseName = (n: { name: string } | null | undefined) => n?.name || '未填写';

  const escapeHtml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const currentDocLabel = DOC_TYPES.find((d) => d.key === selectedDoc)?.label || '护理文书';

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;
    const printDate = new Date().toLocaleString('zh-CN', { hour12: false });
    const dateStr = printDate.split(' ')[0];

    let signName = '';
    let sigUrl = '';
    if (selectedDoc === 'nursing-record') {
      const first = nursingRecords[0];
      signName = first?.nurseName || '';
    } else if (selectedDoc === 'icu-assess') {
      signName = icuAssessNurse.name || '';
    } else if (selectedDoc === 'pain-assess') {
      signName = painAssessNurse.name || '';
    } else if (selectedDoc === 'pressure-assess') {
      signName = pressureAssessNurse.name || '';
    } else if (selectedDoc === 'rass-assess') {
      signName = rassAssessNurse.name || '';
    } else if (selectedDoc === 'nutrition-assess') {
      signName = nutritionAssessNurse.name || '';
    }
    if (signName) sigUrl = getSignatureByName(signName, 'nurse');

    let bodyHtml = '';

    if (selectedDoc === 'nursing-record') {
      const rowsHtml = nursingRecords.length === 0
        ? '<tr><td colspan="5" class="print-empty">暂无护理记录</td></tr>'
        : nursingRecords.map((r) => `
          <tr>
            <td class="text-center" style="width:140px;">${escapeHtml(r.time)}</td>
            <td style="width:100px;">${escapeHtml(r.problem)}</td>
            <td>${r.measure}</td>
            <td>${r.effect || '—'}</td>
            <td class="text-center" style="width:70px;">${escapeHtml(r.nurseName)}</td>
          </tr>
        `).join('');
      bodyHtml = `
        <div class="print-patient">
          <div class="print-patient-item"><span class="print-patient-label">姓名：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.name || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">性别：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.gender || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">年龄：</span><span class="print-patient-value">${selectedPatient?.age ? `${selectedPatient.age}岁` : '—'}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">床号：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.bedNo || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">住院号：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.patientNo || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">科室：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.department || '重症医学科 (ICU)')}</span></div>
        </div>
        <div class="print-section-title">护理记录</div>
        <table class="print-table">
          <thead>
            <tr>
              <th>日期时间</th><th>护理问题</th><th>护理措施</th><th>效果评价</th><th>签名</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      `;
    } else if (selectedDoc === 'icu-assess') {
      const fields = [
        { label: '入科诊断', value: icuAssess.diagnosis },
        { label: '过敏史', value: icuAssess.allergy },
        { label: '既往史', value: icuAssess.pastHistory },
        { label: '意识状态', value: icuAssess.consciousness },
        { label: '气道情况', value: icuAssess.airway },
        { label: '呼吸方式', value: icuAssess.breathing },
        { label: '循环状态', value: icuAssess.circulation },
        { label: '皮肤情况', value: icuAssess.skin },
        { label: '引流管', value: icuAssess.drains },
        { label: '留置尿管', value: icuAssess.catheter },
        { label: '营养方式', value: icuAssess.nutrition },
        { label: '压疮风险(Braden)', value: icuAssess.bradenScore },
      ];
      const rowsHtml = fields.map((f, i) => {
        if (i % 2 === 0) {
          const next = fields[i + 1];
          return `
            <tr>
              <th style="width:15%;">${f.label}</th>
              <td style="width:35%;">${escapeHtml(f.value || '—')}</td>
              <th style="width:15%;">${next ? next.label : ''}</th>
              <td style="width:35%;">${next ? escapeHtml(next.value || '—') : ''}</td>
            </tr>
          `;
        }
        return '';
      }).filter(Boolean).join('');
      bodyHtml = `
        <div class="print-section-title">ICU 入科评估</div>
        <table class="print-table">
          <tbody>${rowsHtml}</tbody>
        </table>
      `;
    } else if (selectedDoc === 'pain-assess') {
      const painLevel = painAssess.score < 4 ? '轻度疼痛' : painAssess.score < 7 ? '中度疼痛' : '重度疼痛';
      const painColor = painAssess.score < 4 ? '#10b981' : painAssess.score < 7 ? '#f59e0b' : '#ef4444';
      const fields = [
        { label: '疼痛部位', value: painAssess.location },
        { label: '疼痛性质', value: painAssess.nature },
        { label: '持续时间', value: painAssess.duration },
        { label: '诱发因素', value: painAssess.trigger },
      ];
      const rowsHtml = fields.map((f, i) => {
        if (i % 2 === 0) {
          const next = fields[i + 1];
          return `
            <tr>
              <th style="width:20%;">${f.label}</th>
              <td style="width:30%;">${escapeHtml(f.value || '—')}</td>
              <th style="width:20%;">${next ? next.label : ''}</th>
              <td style="width:30%;">${next ? escapeHtml(next.value || '—') : ''}</td>
            </tr>
          `;
        }
        return '';
      }).filter(Boolean).join('');
      bodyHtml = `
        <div class="print-patient">
          <div class="print-patient-item"><span class="print-patient-label">姓名：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.name || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">性别：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.gender || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">年龄：</span><span class="print-patient-value">${selectedPatient?.age ? `${selectedPatient.age}岁` : '—'}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">床号：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.bedNo || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">住院号：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.patientNo || '—')}</span></div>
          <div class="print-patient-item"><span class="print-patient-label">科室：</span><span class="print-patient-value">${escapeHtml(selectedPatient?.department || '重症医学科 (ICU)')}</span></div>
        </div>
        <div class="print-result">
            <div class="print-result-score">${painAssess.score} 分</div>
          </div>
          <div class="print-result-label" style="background:${painColor};">${painLevel}</div>
        </div>
        <div class="print-section-title">疼痛评估详情</div>
        <table class="print-table">
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="print-section-title">镇痛方案</div>
        <div style="border:1px solid #cbd5e1;padding:10px;border-radius:4px;min-height:50px;font-size:12px;">
          ${escapeHtml(painAssess.plan || '—')}
        </div>
      `;
    } else if (selectedDoc === 'pressure-assess') {
      const level = getBradenLevel(bradenTotal);
      const levelColor = bradenTotal >= 19 ? '#10b981' : bradenTotal >= 15 ? '#f59e0b' : bradenTotal >= 13 ? '#f97316' : '#ef4444';
      const items = [
        { label: '感知能力', score: pressureAssess.sensory, max: 4 },
        { label: '潮湿程度', score: pressureAssess.moisture, max: 4 },
        { label: '活动能力', score: pressureAssess.activity, max: 4 },
        { label: '移动能力', score: pressureAssess.mobility, max: 4 },
        { label: '营养摄取', score: pressureAssess.nutrition, max: 4 },
        { label: '摩擦力剪切力', score: pressureAssess.friction, max: 3 },
      ];
      const rowsHtml = items.map((item, i) => {
        if (i % 2 === 0) {
          const next = items[i + 1];
          return `
            <tr>
              <th style="width:20%;">${item.label}</th>
              <td style="width:30%;text-align:center;">${item.score} / ${item.max} 分</td>
              ${next ? `<th style="width:20%;">${next.label}</th><td style="width:30%;text-align:center;">${next.score} / ${next.max} 分</td>` : '<th></th><td></td>'}
            </tr>
          `;
        }
        return '';
      }).filter(Boolean).join('');
      bodyHtml = `
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">Braden 压疮风险评分</div>
            <div class="print-result-score">${bradenTotal} 分</div>
          </div>
          <div class="print-result-label" style="background:${levelColor};">${escapeHtml(level.label)}</div>
        </div>
        <div class="print-section-title">各维度评分</div>
        <table class="print-table">
          <tbody>${rowsHtml}</tbody>
        </table>
      `;
    } else if (selectedDoc === 'rass-assess') {
      const level = rassLevels.find((r) => r.score === rassAssess.score);
      const rowsHtml = rassLevels.map((item) => `
        <tr class="${rassAssess.score === item.score ? 'rass-active' : ''}">
          <td class="text-center" style="width:60px;">${item.score > 0 ? '+' : ''}${item.score}</td>
          <td style="width:100px;">${escapeHtml(item.label)}</td>
          <td>${escapeHtml(item.desc)}</td>
        </tr>
      `).join('');
      bodyHtml = `
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">RASS 镇静评分</div>
            <div class="print-result-score">${rassAssess.score > 0 ? '+' : ''}${rassAssess.score} 分</div>
          </div>
          <div class="print-result-label" style="background:#2563eb;">${escapeHtml(level?.label || '')}</div>
        </div>
        <div class="print-section-title">RASS 评分标准</div>
        <table class="print-table">
          <thead><tr><th>分值</th><th>术语</th><th>描述</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="print-section-title">镇静目标与药物</div>
        <table class="print-table">
          <tbody>
            <tr><th style="width:25%;">镇静目标</th><td>${escapeHtml(rassAssess.target || '—')}</td></tr>
            <tr><th>镇静药物</th><td>${escapeHtml(rassAssess.medication || '—')}</td></tr>
          </tbody>
        </table>
      `;
    } else if (selectedDoc === 'nutrition-assess') {
      const riskLabel = nrsTotal >= 3 ? '存在营养风险，需营养支持' : '暂无明显营养风险';
      const riskColor = nrsTotal >= 3 ? '#ef4444' : '#10b981';
      const nutriItems = [
        { label: 'BMI', score: nutritionAssess.bmiScore, max: 3 },
        { label: '近期体重变化', score: nutritionAssess.weightScore, max: 3 },
        { label: '进食量变化', score: nutritionAssess.intakeScore, max: 3 },
        { label: '疾病状态', score: nutritionAssess.diseaseScore, max: 3 },
        { label: '年龄评分', score: nutritionAssess.ageScore, max: 1 },
      ];
      const rowsHtml = nutriItems.map((item, i) => {
        if (i % 2 === 0) {
          const next = nutriItems[i + 1];
          return `
            <tr>
              <th style="width:25%;">${item.label}</th>
              <td style="width:25%;text-align:center;">${item.score} / ${item.max} 分</td>
              ${next ? `<th style="width:25%;">${next.label}</th><td style="width:25%;text-align:center;">${next.score} / ${next.max} 分</td>` : '<th></th><td></td>'}
            </tr>
          `;
        }
        return '';
      }).filter(Boolean).join('');
      bodyHtml = `
        <div class="print-result">
          <div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">NRS2002 营养风险评分</div>
            <div class="print-result-score">${nrsTotal} 分</div>
          </div>
          <div class="print-result-label" style="background:${riskColor};">${escapeHtml(riskLabel)}</div>
        </div>
        <div class="print-section-title">各维度评分</div>
        <table class="print-table">
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="print-section-title">营养支持方案</div>
        <div style="border:1px solid #cbd5e1;padding:10px;border-radius:4px;min-height:60px;font-size:12px;">
          ${nutritionAssess.supportPlan || '—'}
        </div>
      `;
    }

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${escapeHtml(currentDocLabel)}</title>
<style>
  ${PRINT_HEADER_CSS}
  @page {
    size: A4 portrait;
    margin: 0 0 15mm 0;
    @bottom-center {
      content: "第 " counter(page) " 页 / 共 " counter(pages) " 页";
      font-size: 12px;
      color: #64748b;
      font-family: "SimSun", "宋体", serif;
    }
  }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 12px; line-height: 1.6; color: #1a202c; margin: 0; padding: 0; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 20mm; box-sizing: border-box; page-break-after: always; position: relative; background: #fff; border: 1px solid #2563eb; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-patient, .print-result, .print-sign-area { page-break-inside: avoid; }

  .print-patient { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 16px; margin-bottom: 16px; font-size: 12px; }
  .print-patient-item { display: flex; border-bottom: 1px solid #cbd5e1; padding: 4px 0; }
  .print-patient-label { color: #000; flex-shrink: 0; }
  .print-patient-value { flex: 1; text-align: left; color: #000; }
  .print-section-title { font-size: 14px; font-weight: bold; color: #1e293b; margin: 16px 0 8px 0; padding-left: 8px; border-left: 4px solid #dc2626; }
  .print-table { width: 100%; border-collapse: collapse; font-size: 11px; }
  .print-table th, .print-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: middle; }
  .print-table th { background: #f1f5f9; font-weight: bold; color: #334155; text-align: center; }
  .print-table .text-center { text-align: center; }
  .print-result { display: flex; align-items: center; justify-content: center; gap: 24px; margin: 16px 0; padding: 16px; background: #f1f5f9; border-radius: 4px; }
  .print-result-score { font-size: 32px; font-weight: bold; color: #2563eb; }
  .print-result-label { font-size: 14px; padding: 4px 12px; border-radius: 3px; color: #fff; font-weight: bold; }
  .print-empty { text-align: center; color: #94a3b8; padding: 24px 0; }
  .print-sign-area { margin-top: 30px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 40px; color: #000; }
  .print-sign-block { text-align: right; }
  .print-sign-label { font-size: 12px; color: #000; margin-bottom: 4px; }
  .print-sign-name { font-size: 13px; color: #000; margin-bottom: 2px; }
  .print-sign-img { max-width: 180px; max-height: 40px; width: auto; height: auto; object-fit: contain; background: transparent; display: block; }
  .print-sign-date { font-size: 11px; color: #000; margin-top: 2px; }
  .rass-active { background: #dbeafe; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
  ${buildPrintHeaderHtml({
    emblemUrl,
    title: escapeHtml(currentDocLabel),
    showDivider: true,
    dividerWidth: '2px',
    rightContentHtml: `<div>科室：重症医学科 (ICU)</div><div>打印时间：${printDate}</div>`,
  })}
  ${bodyHtml}
  <div class="print-sign-area">
    <div class="print-sign-block">
      <div class="print-sign-label">护士签名</div>
      <div class="print-sign-name">${signName ? escapeHtml(signName) : '&nbsp;'}</div>
      ${sigUrl ? `<img src="${sigUrl}" class="print-sign-img" alt="签名" onerror="this.style.display='none'" />` : ''}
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
          return exportA4PagedImages(body, { fileName: currentDocLabel });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">护理文书</h1>
          <p className="text-sm text-slate-500">ICU护理文书管理 · 评估量表</p>
        </div>
        <div className="ml-auto w-full md:w-auto md:max-w-72">
          <PatientSelect
            value={selectedPatientId}
            onChange={(p) => {
              const patient = p as { id: string; name: string; gender: string; age: number; bedNo: string; patientNo: string; department: string };
              setSelectedPatientId(patient.id);
              setSelectedPatient(patient);
            }}
            placeholder="请选择患者"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 左侧文书类型列表 */}
        <Card className="overflow-hidden lg:col-span-1">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-blue-600" />
              文书类型
            </CardTitle>
          </CardHeader>
          <div className="p-2">
            {DOC_TYPES.map((doc) => (
              <button
                key={doc.key}
                onClick={() => setSelectedDoc(doc.key)}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${selectedDoc === doc.key
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className={selectedDoc === doc.key ? 'text-blue-600' : 'text-slate-400'}>
                  {doc.icon}
                </span>
                {doc.label}
              </button>
            ))}
          </div>
        </Card>

        {/* 右侧文书编辑器 */}
        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-blue-600" />
              {DOC_TYPES.find((d) => d.key === selectedDoc)?.label}
            </CardTitle>
            <div className="ml-auto flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={handleExportImage}>
                <ImageIcon className="w-3.5 h-3.5 mr-1" /> 导出图片
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-3.5 h-3.5 mr-1" /> 打印
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
                <Eye className="w-3.5 h-3.5 mr-1" />查看
              </Button>
              {!isEditing ? (
                <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit3 className="w-3.5 h-3.5 mr-1" />编辑
                </Button>
              ) : (
                <Button size="sm" onClick={handleSave}>
                  <Save className="w-3.5 h-3.5 mr-1" />保存
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">

            {/* ============ 护理记录单 ============ */}
            {selectedDoc === 'nursing-record' && (
              <>
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <div className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-blue-500" />
                    新增护理记录
                  </div>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">护理问题</Label>
                        <Select
                          value={newRecord.problem}
                          onValueChange={(v) => setNewRecord({ ...newRecord, problem: v })}
                        >
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue placeholder="请选择护理问题" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="气体交换受损">气体交换受损</SelectItem>
                            <SelectItem value="心输出量减少">心输出量减少</SelectItem>
                            <SelectItem value="体温过高">体温过高</SelectItem>
                            <SelectItem value="体液不足">体液不足</SelectItem>
                            <SelectItem value="有皮肤完整性受损的危险">有皮肤完整性受损的危险</SelectItem>
                            <SelectItem value="营养失调">营养失调：低于机体需要量</SelectItem>
                            <SelectItem value="焦虑/恐惧">焦虑/恐惧</SelectItem>
                            <SelectItem value="有感染的危险">有感染的危险</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">责任护士</Label>
                        <NurseSelect
                          value={newRecord.nurseId}
                          onChange={(nurse: NurseItem) => {
                            setNewRecord({ ...newRecord, nurseId: nurse.id, nurseName: nurse.name });
                          }}
                          placeholder="请选择责任护士"
                          allowCreate={true}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">护理措施</Label>
                      <RichTextEditor
                        value={newRecord.measure}
                        onChange={(val: string) => setNewRecord({ ...newRecord, measure: val })}
                        minHeight="100px"
                        showTitleBar={false}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">效果评价</Label>
                      <RichTextEditor
                        value={newRecord.effect}
                        onChange={(val: string) => setNewRecord({ ...newRecord, effect: val })}
                        minHeight="80px"
                        showTitleBar={false}
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button size="sm" onClick={handleAddRecord}>
                        添加记录
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-blue-500" />
                    护理记录
                    <Badge variant="secondary" className="ml-auto text-xs">
                      共 {nursingRecords.length} 条
                    </Badge>
                  </div>
                  {nursingRecords.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-lg">
                      <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无护理记录</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 w-40">日期时间</th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 w-36">护理问题</th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">护理措施</th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">效果评价</th>
                            <th className="px-3 py-2 text-center text-xs font-medium text-slate-500 w-20">签名</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {nursingRecords.map((record) => (
                            <tr key={record.id} className="hover:bg-slate-50">
                              <td className="px-3 py-2 text-xs text-slate-500 font-mono">{record.time}</td>
                              <td className="px-3 py-2 text-slate-700">{record.problem}</td>
                              <td className="px-3 py-2 text-slate-600" dangerouslySetInnerHTML={{ __html: record.measure }} />
                              <td className="px-3 py-2 text-slate-600" dangerouslySetInnerHTML={{ __html: record.effect || '—' }} />
                              <td className="px-3 py-2 text-center">
                                <span className="text-xs text-slate-500">{record.nurseName}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* ============ ICU入科评估 ============ */}
            {selectedDoc === 'icu-assess' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { label: '入科诊断', key: 'diagnosis' },
                    { label: '过敏史', key: 'allergy' },
                    { label: '既往史', key: 'pastHistory' },
                    { label: '气道情况', key: 'airway' },
                    { label: '呼吸方式', key: 'breathing' },
                    { label: '循环状态', key: 'circulation' },
                    { label: '皮肤情况', key: 'skin' },
                    { label: '引流管', key: 'drains' },
                    { label: '留置尿管', key: 'catheter' },
                    { label: '营养方式', key: 'nutrition' },
                    { label: '压疮风险(Braden分)', key: 'bradenScore' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center gap-2">
                      <div className="w-28 text-sm text-slate-400 flex-shrink-0">{item.label}：</div>
                      {isEditing ? (
                        <Input
                          className="h-8 text-sm flex-1"
                          value={(icuAssess as unknown as Record<string, string>)[item.key] || ''}
                          onChange={(e) => setIcuAssess({ ...icuAssess, [item.key]: e.target.value })}
                        />
                      ) : (
                        <div className="text-sm text-slate-700 flex-1">
                          {(icuAssess as unknown as Record<string, string>)[item.key] || '—'}
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <div className="w-28 text-sm text-slate-400 flex-shrink-0">意识状态：</div>
                    {isEditing ? (
                      <Select value={icuAssess.consciousness} onValueChange={(v) => setIcuAssess({ ...icuAssess, consciousness: v })}>
                        <SelectTrigger className="h-8 text-sm flex-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="清醒">清醒</SelectItem>
                          <SelectItem value="嗜睡">嗜睡</SelectItem>
                          <SelectItem value="昏睡">昏睡</SelectItem>
                          <SelectItem value="昏迷">昏迷</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="text-sm text-slate-700 flex-1">{icuAssess.consciousness || '—'}</div>
                    )}
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">评估护士</div>
                    {isEditing ? (
                      <div className="w-48">
                        <NurseSelect
                          value={icuAssessNurse.id}
                          onChange={(nurse: NurseItem) => setIcuAssessNurse({ id: nurse.id, name: nurse.name })}
                          placeholder="请选择评估护士"
                          allowCreate={true}
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">
                        {icuAssessNurse.name || '—'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============ 疼痛评估 ============ */}
            {selectedDoc === 'pain-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">疼痛评估（NRS评分）</div>
                <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-slate-600">疼痛评分：</span>
                    <Badge className={`${painAssess.score < 4 ? 'bg-emerald-500' : painAssess.score < 7 ? 'bg-amber-500' : 'bg-red-500'}`}>
                      {painAssess.score} 分
                      （{painAssess.score < 4 ? '轻度疼痛' : painAssess.score < 7 ? '中度疼痛' : '重度疼痛'}）
                    </Badge>
                  </div>
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                      <button
                        key={score}
                        type="button"
                        disabled={!isEditing}
                        onClick={() => setPainAssess({ ...painAssess, score })}
                        className={`flex-1 h-8 rounded flex items-center justify-center text-xs font-medium transition-colors
                          ${score < 4 ? 'bg-emerald-200 text-emerald-800' : score < 7 ? 'bg-amber-200 text-amber-800' : 'bg-red-200 text-red-800'}
                          ${painAssess.score === score ? 'ring-2 ring-slate-700' : ''}
                          ${isEditing ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}
                        `}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>无痛</span>
                    <span>轻度痛</span>
                    <span>中度痛</span>
                    <span>重度痛</span>
                    <span>剧痛</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { label: '疼痛部位', key: 'location' },
                    { label: '疼痛性质', key: 'nature' },
                    { label: '持续时间', key: 'duration' },
                    { label: '诱发因素', key: 'trigger' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center gap-2">
                      <div className="w-24 text-sm text-slate-400 flex-shrink-0">{item.label}：</div>
                      {isEditing ? (
                        <Input
                          className="h-8 text-sm flex-1"
                          value={(painAssess as unknown as Record<string, string>)[item.key] || ''}
                          onChange={(e) => setPainAssess({ ...painAssess, [item.key]: e.target.value })}
                        />
                      ) : (
                        <div className="text-sm text-slate-700 flex-1">
                          {(painAssess as unknown as Record<string, string>)[item.key] || '—'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 text-sm text-slate-400 flex-shrink-0">镇痛方案：</div>
                  {isEditing ? (
                    <Input
                      className="h-8 text-sm flex-1"
                      value={painAssess.plan}
                      onChange={(e) => setPainAssess({ ...painAssess, plan: e.target.value })}
                    />
                  ) : (
                    <div className="text-sm text-slate-700 flex-1">{painAssess.plan || '—'}</div>
                  )}
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">评估护士</div>
                    {isEditing ? (
                      <div className="w-48">
                        <NurseSelect
                          value={painAssessNurse.id}
                          onChange={(nurse: NurseItem) => setPainAssessNurse({ id: nurse.id, name: nurse.name })}
                          placeholder="请选择评估护士"
                          allowCreate={true}
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">
                        {painAssessNurse.name || '—'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============ 压疮评估 ============ */}
            {selectedDoc === 'pressure-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">压疮风险评估（Braden评分）</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { label: '感知能力', key: 'sensory', max: 4 },
                    { label: '潮湿程度', key: 'moisture', max: 4 },
                    { label: '活动能力', key: 'activity', max: 4 },
                    { label: '移动能力', key: 'mobility', max: 4 },
                    { label: '营养摄取', key: 'nutrition', max: 4 },
                    { label: '摩擦力剪切力', key: 'friction', max: 3 },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-sm text-slate-600">{item.label}</span>
                      {isEditing ? (
                        <Select
                          value={String((pressureAssess as unknown as Record<string, number>)[item.key])}
                          onValueChange={(v) => setPressureAssess({ ...pressureAssess, [item.key]: Number(v) })}
                        >
                          <SelectTrigger className="h-7 text-xs w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.from({ length: item.max }, (_, i) => i + 1).map((n) => (
                              <SelectItem key={n} value={String(n)}>{n} 分</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant="outline" className="text-xs">
                          {(pressureAssess as unknown as Record<string, number>)[item.key]} / {item.max} 分
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
                <div className={`rounded-lg p-3 border flex justify-between items-center
                  ${bradenTotal >= 15 ? 'bg-emerald-50 border-emerald-200' :
                    bradenTotal >= 13 ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200'}`}>
                  <span className={`text-sm ${bradenTotal >= 15 ? 'text-emerald-700' : bradenTotal >= 13 ? 'text-amber-700' : 'text-red-700'}`}>
                    总分：{bradenTotal}分 → {getBradenLevel(bradenTotal).label.replace('危险', '风险')}
                  </span>
                  <Badge className={getBradenLevel(bradenTotal).className}>
                    {getBradenLevel(bradenTotal).label}
                  </Badge>
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">评估护士</div>
                    {isEditing ? (
                      <div className="w-48">
                        <NurseSelect
                          value={pressureAssessNurse.id}
                          onChange={(nurse: NurseItem) => setPressureAssessNurse({ id: nurse.id, name: nurse.name })}
                          placeholder="请选择评估护士"
                          allowCreate={true}
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">
                        {pressureAssessNurse.name || '—'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============ 镇静评估 ============ */}
            {selectedDoc === 'rass-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">镇静评估（RASS评分）</div>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-slate-600">当前RASS评分：</span>
                    <Badge className="bg-blue-500">
                      {rassAssess.score > 0 ? '+' : ''}{rassAssess.score} 分（{rassLevels.find((r) => r.score === rassAssess.score)?.label}）
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    {rassLevels.map((item) => (
                      <button
                        key={item.score}
                        type="button"
                        disabled={!isEditing}
                        onClick={() => setRassAssess({ ...rassAssess, score: item.score })}
                        className={`w-full flex items-center gap-2 p-1.5 rounded text-sm text-left transition-colors
                          ${rassAssess.score === item.score ? 'bg-blue-200 font-medium' : 'hover:bg-blue-100/50'}
                          ${isEditing ? 'cursor-pointer' : 'cursor-default'}
                        `}
                      >
                        <span className="w-10 text-center font-mono font-bold text-slate-700">
                          {item.score > 0 ? '+' : ''}{item.score}
                        </span>
                        <span className="w-20 text-slate-700">{item.label}</span>
                        <span className="text-slate-500 text-xs">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-24 text-sm text-slate-400 flex-shrink-0">镇静目标：</div>
                    {isEditing ? (
                      <Input
                        className="h-8 text-sm flex-1"
                        value={rassAssess.target}
                        onChange={(e) => setRassAssess({ ...rassAssess, target: e.target.value })}
                        placeholder="如 RASS -1 ~ -3"
                      />
                    ) : (
                      <div className="text-sm text-slate-700 flex-1">{rassAssess.target || '—'}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 text-sm text-slate-400 flex-shrink-0">镇静药物：</div>
                    {isEditing ? (
                      <Input
                        className="h-8 text-sm flex-1"
                        value={rassAssess.medication}
                        onChange={(e) => setRassAssess({ ...rassAssess, medication: e.target.value })}
                      />
                    ) : (
                      <div className="text-sm text-slate-700 flex-1">{rassAssess.medication || '—'}</div>
                    )}
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">评估护士</div>
                    {isEditing ? (
                      <div className="w-48">
                        <NurseSelect
                          value={rassAssessNurse.id}
                          onChange={(nurse: NurseItem) => setRassAssessNurse({ id: nurse.id, name: nurse.name })}
                          placeholder="请选择评估护士"
                          allowCreate={true}
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">
                        {rassAssessNurse.name || '—'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============ 营养评估 ============ */}
            {selectedDoc === 'nutrition-assess' && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-700">营养评估（NRS2002）</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border border-slate-200">
                    <CardHeader className="py-2 px-3"><CardTitle className="text-sm">营养状态评分</CardTitle></CardHeader>
                    <CardContent className="pt-0 space-y-2">
                      {[
                        { label: 'BMI', key: 'bmiScore', max: 3 },
                        { label: '近期体重变化', key: 'weightScore', max: 3 },
                        { label: '进食量变化', key: 'intakeScore', max: 3 },
                      ].map((item) => (
                        <div key={item.key} className="flex justify-between text-sm items-center">
                          <span className="text-slate-600">{item.label}</span>
                          {isEditing ? (
                            <Select
                              value={String((nutritionAssess as unknown as Record<string, number>)[item.key])}
                              onValueChange={(v) => setNutritionAssess({ ...nutritionAssess, [item.key]: Number(v) })}
                            >
                              <SelectTrigger className="h-7 text-xs w-20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from({ length: item.max + 1 }, (_, i) => i).map((n) => (
                                  <SelectItem key={n} value={String(n)}>{n} 分</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              {(nutritionAssess as unknown as Record<string, number>)[item.key]} 分
                            </Badge>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                  <Card className="border border-slate-200">
                    <CardHeader className="py-2 px-3"><CardTitle className="text-sm">疾病严重程度评分</CardTitle></CardHeader>
                    <CardContent className="pt-0 space-y-2">
                      {[
                        { label: '疾病状态', key: 'diseaseScore', max: 3 },
                        { label: '年龄评分', key: 'ageScore', max: 1 },
                      ].map((item) => (
                        <div key={item.key} className="flex justify-between text-sm items-center">
                          <span className="text-slate-600">{item.label}</span>
                          {isEditing ? (
                            <Select
                              value={String((nutritionAssess as unknown as Record<string, number>)[item.key])}
                              onValueChange={(v) => setNutritionAssess({ ...nutritionAssess, [item.key]: Number(v) })}
                            >
                              <SelectTrigger className="h-7 text-xs w-20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from({ length: item.max + 1 }, (_, i) => i).map((n) => (
                                  <SelectItem key={n} value={String(n)}>{n} 分</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              {(nutritionAssess as unknown as Record<string, number>)[item.key]} 分
                            </Badge>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
                <div className={`rounded-lg p-3 border flex justify-between items-center
                  ${nrsTotal >= 3 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                  <span className={`text-sm ${nrsTotal >= 3 ? 'text-red-700' : 'text-emerald-700'}`}>
                    NRS2002总分：{nrsTotal}分 → {nrsTotal >= 3 ? '存在营养风险，需营养支持' : '暂无明显营养风险'}
                  </span>
                  <Badge className={nrsTotal >= 3 ? 'bg-red-500' : 'bg-emerald-500'}>
                    {nrsTotal >= 3 ? '高风险' : '低风险'}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-700 mb-2">营养支持方案</div>
                  {isEditing ? (
                    <RichTextEditor
                      value={nutritionAssess.supportPlan}
                      onChange={(val: string) => setNutritionAssess({ ...nutritionAssess, supportPlan: val })}
                      minHeight="120px"
                      showTitleBar={false}
                    />
                  ) : (
                    <div className="bg-slate-50 rounded-lg p-3 space-y-2 text-sm text-slate-700 min-h-[60px]" dangerouslySetInnerHTML={{ __html: nutritionAssess.supportPlan || '— 暂无方案 —' }} />
                  )}
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <div className="text-center">
                    <div className="text-xs text-slate-400 mb-1">评估护士</div>
                    {isEditing ? (
                      <div className="w-48">
                        <NurseSelect
                          value={nutritionAssessNurse.id}
                          onChange={(nurse: NurseItem) => setNutritionAssessNurse({ id: nurse.id, name: nurse.name })}
                          placeholder="请选择评估护士"
                          allowCreate={true}
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-8 border-b border-slate-300 text-right text-slate-500 text-sm">
                        {nutritionAssessNurse.name || '—'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 全屏预览 */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-6">
          <div className="relative w-full max-w-[820px] h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white text-sm">A4 文档预览 - {currentDocLabel}</span>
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
                title={`${currentDocLabel}预览`}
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
