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
} from 'lucide-react';
import { toast } from 'sonner';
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
  const [activeScore, setActiveScore] = useState('apache');
  const [showCalcDialog, setShowCalcDialog] = useState(false);
  const [records, setRecords] = useIcuStorage<ScoreRecord[]>('icu_score_records', []);
  const [evaluatorType, setEvaluatorType] = useState<'doctor' | 'nurse'>('doctor');
  const [evaluatorId, setEvaluatorId] = useState('');
  const [evaluatorName, setEvaluatorName] = useState('');
  const [patientName, setPatientName] = useState('');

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
        <div className="ml-auto flex gap-2">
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
                <Input
                  className="h-8 text-sm"
                  placeholder="请输入患者姓名"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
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
    </div>
  );
}
