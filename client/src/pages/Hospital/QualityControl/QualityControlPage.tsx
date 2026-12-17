import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Gauge,
  ClipboardCheck,
  AlertTriangle,
  FileCheck,
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Lightbulb,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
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
  DialogDescription,
} from '@client/src/components/ui/dialog';

interface StatCard {
  label: string;
  value: string;
  unit: string;
  trend?: string;
  trendUp?: boolean;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}

interface FeatureCard {
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  iconBg: string;
  path?: string;
}

const stats: StatCard[] = [
  { label: '质控指标达标率', value: '0', unit: '%', icon: Gauge, color: 'bg-purple-500' },
  { label: '病历合格率', value: '0', unit: '%', icon: ClipboardCheck, color: 'bg-blue-500' },
  { label: '不良事件数', value: '0', unit: '件', icon: AlertTriangle, color: 'bg-amber-500' },
  { label: '本月质控检查', value: '0', unit: '次', icon: FileCheck, color: 'bg-indigo-500' },
];

const features: FeatureCard[] = [
  { name: '质控指标看板', description: '全院医疗质量核心指标监测与分析', icon: Gauge, color: 'text-purple-600', iconBg: 'bg-purple-50', path: '/hospital/emr/quality/list' },
  { name: '病历质控抽查', description: '在架/终末病历质量检查与评分', icon: ClipboardCheck, color: 'text-blue-600', iconBg: 'bg-blue-50', path: '/his/qc/clinic-records' },
  { name: '不良事件上报', description: '医疗不良事件上报、分析与追踪', icon: AlertTriangle, color: 'text-amber-600', iconBg: 'bg-amber-50' },
  { name: '质量考核', description: '科室与个人医疗质量考核管理', icon: ShieldCheck, color: 'text-indigo-600', iconBg: 'bg-indigo-50', path: '/hospital/nis/quality' },
  { name: '持续改进', description: 'PDCA 质量持续改进项目管理', icon: TrendingUp, color: 'text-emerald-600', iconBg: 'bg-emerald-50', path: '/hospital/emr/quality/defect' },
  { name: '质控报表', description: '质量统计报表、分析报告导出', icon: BarChart3, color: 'text-rose-600', iconBg: 'bg-rose-50', path: '/hospital/emr/quality/archive' },
];

interface AdverseEvent {
  id: string;
  type: string;
  dept: string;
  patientName: string;
  severity: string;
  detail: string;
  reporter: string;
  time: string;
}

const ADVERSE_STORAGE_KEY = 'qc_adverse_events_v1';

interface QualityGoal {
  name: string;
  current: number;
  target: number;
  unit: string;
  reverse?: boolean;
}

const qualityGoals: QualityGoal[] = [
  { name: '病历甲级率', current: 0, target: 95, unit: '%' },
  { name: '三日确诊率', current: 0, target: 95, unit: '%' },
  { name: '院内感染率', current: 0, target: 8, unit: '%', reverse: true },
  { name: '不良事件上报率', current: 0, target: 100, unit: '%' },
];

export default function QualityControlPage() {
  const navigate = useNavigate();
  const [adverseEvents, setAdverseEvents] = useState<AdverseEvent[]>(() => {
    try {
      const raw = localStorage.getItem(ADVERSE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AdverseEvent[]) : [];
    } catch {
      return [];
    }
  });
  const [adverseOpen, setAdverseOpen] = useState(false);
  const [adverseForm, setAdverseForm] = useState({
    type: '跌倒坠床',
    dept: '',
    patientName: '',
    severity: '一般',
    detail: '',
    reporter: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(ADVERSE_STORAGE_KEY, JSON.stringify(adverseEvents));
    } catch {
      // 忽略存储失败
    }
  }, [adverseEvents]);

  const handleFeatureClick = (feature: FeatureCard) => {
    if (feature.path) {
      navigate(feature.path);
      return;
    }
    setAdverseForm({
      type: '跌倒坠床',
      dept: '',
      patientName: '',
      severity: '一般',
      detail: '',
      reporter: '',
    });
    setAdverseOpen(true);
  };

  const submitAdverse = () => {
    if (!adverseForm.dept.trim()) {
      toast.error('请填写发生科室');
      return;
    }
    if (!adverseForm.detail.trim()) {
      toast.error('请填写事件经过');
      return;
    }
    const record: AdverseEvent = {
      id: `AE${Date.now().toString().slice(-8)}`,
      type: adverseForm.type,
      dept: adverseForm.dept.trim(),
      patientName: adverseForm.patientName.trim(),
      severity: adverseForm.severity,
      detail: adverseForm.detail.trim(),
      reporter: adverseForm.reporter.trim() || '未署名',
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
    };
    setAdverseEvents((prev) => [record, ...prev]);
    setAdverseOpen(false);
    toast.success('不良事件已上报并记录');
  };

  return (
    <div className="space-y-5">
      {/* 页面标题 */}
      <div className="bg-gradient-to-r from-purple-700 to-blue-700 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center">
            <Gauge size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">医疗质量管理系统</h1>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4" data-ai-section-type="card-stat">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">
                      {stat.label === '不良事件数' ? adverseEvents.length : stat.value}
                      <span className="text-sm font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                    {stat.trend && (
                      <p className={`text-xs mt-1 ${stat.trendUp ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {stat.trend}
                      </p>
                    )}
                  </div>
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <Icon size={20} className="text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 功能入口卡片 */}
      <div>
        <h2 className="text-base font-semibold text-slate-800 mb-3">功能入口</h2>
        <div className="grid grid-cols-3 gap-4" data-ai-section-type="card-menu">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.name}
                className="cursor-pointer hover:shadow-md transition-shadow border border-slate-200"
                onClick={() => handleFeatureClick(feature)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-11 h-11 rounded-lg ${feature.iconBg} flex items-center justify-center flex-shrink-0`}>
                      <Icon size={22} className={feature.color} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{feature.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 说明 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <Lightbulb size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-slate-500">
            医疗质量管理系统围绕医院质量与安全管理核心，实现质控指标监测、病历质量控制、不良事件管理及持续改进的全流程闭环。
          </p>
        </div>
      </div>

      {/* 质量目标进度条 */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <FileText size={16} className="text-purple-500" />
              年度质量目标完成情况
            </h3>
            <span className="text-sm text-slate-500">2024 年度</span>
          </div>
          <div className="space-y-3">
            {qualityGoals.map((item) => {
              const pct = item.reverse
                ? Math.max(0, ((item.target - item.current) / item.target) * 100 + 50)
                : (item.current / item.target) * 100;
              const isGood = item.reverse ? item.current <= item.target : item.current >= item.target;
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">{item.name}</span>
                    <span className="text-slate-800 font-medium">
                      {item.current}{item.unit} <span className="text-slate-400">/ 目标 {item.target}{item.unit}</span>
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isGood ? 'bg-gradient-to-r from-purple-500 to-blue-500' : 'bg-amber-400'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 不良事件上报弹窗 */}
      <Dialog open={adverseOpen} onOpenChange={setAdverseOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>医疗不良事件上报</DialogTitle>
            <DialogDescription>上报后将记录在本机质控台账，并计入不良事件数。</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">事件类型</Label>
              <Select value={adverseForm.type} onValueChange={(v) => setAdverseForm({ ...adverseForm, type: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['跌倒坠床', '给药差错', '输血反应', '管路滑脱', '压力性损伤', '院内感染', '其他'].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">严重程度</Label>
              <Select value={adverseForm.severity} onValueChange={(v) => setAdverseForm({ ...adverseForm, severity: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['一般', '严重', '警告事件', '隐患事件'].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">发生科室 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                value={adverseForm.dept}
                onChange={(e) => setAdverseForm({ ...adverseForm, dept: e.target.value })}
                placeholder="如 心内科病区"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">涉及患者</Label>
              <Input
                className="h-9 text-sm"
                value={adverseForm.patientName}
                onChange={(e) => setAdverseForm({ ...adverseForm, patientName: e.target.value })}
                placeholder="患者姓名"
              />
            </div>
            <div className="space-y-1 col-span-2">
              <Label className="text-xs">事件经过 <span className="text-red-500">*</span></Label>
              <Textarea
                className="text-sm min-h-[90px]"
                value={adverseForm.detail}
                onChange={(e) => setAdverseForm({ ...adverseForm, detail: e.target.value })}
                placeholder="时间、地点、经过、已采取措施"
              />
            </div>
            <div className="space-y-1 col-span-2">
              <Label className="text-xs">上报人</Label>
              <Input
                className="h-9 text-sm"
                value={adverseForm.reporter}
                onChange={(e) => setAdverseForm({ ...adverseForm, reporter: e.target.value })}
                placeholder="上报人姓名"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdverseOpen(false)}>取消</Button>
            <Button onClick={submitAdverse}>提交上报</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
