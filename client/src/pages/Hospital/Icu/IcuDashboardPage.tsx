import { useState } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  LayoutDashboard,
  BedDouble,
  Users,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Activity,
  Heart,
  Thermometer,
  Droplets,
  Pill,
  UserCheck,
  Inbox,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import { useIcuStorage } from './hooks/useIcuStorage';

interface IcuPatient {
  id: string;
  name: string;
  gender: string;
  age: number;
  bed: string;
  diagnosis: string;
  severity: string;
  vent: boolean;
  days: number;
  doctorId: string;
  doctorName: string;
  sofaScore: number;
  status: string;
  admitTime: string;
}

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  iconBg: string;
  iconColor: string;
}

function StatCard({ icon, value, label, iconBg, iconColor }: StatCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <span className={iconColor}>{icon}</span>
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

const TOTAL_BEDS = 16;

export default function IcuDashboardPage() {
  const [selectedBed, setSelectedBed] = useState<string | null>(null);
  const [patients] = useIcuStorage<IcuPatient[]>('icu_patients', []);

  const criticalCount = patients.filter((p) => p.severity === '危重').length;
  const seriousCount = patients.filter((p) => p.severity === '病重').length;
  const stableCount = patients.filter((p) => p.severity === '平稳').length;
  const ventCount = patients.filter((p) => p.vent).length;
  const admittedToday = patients.filter((p) => p.days <= 1).length;

  const getLevelBadge = (severity: string) => {
    switch (severity) {
      case '危重':
        return <Badge className="text-xs bg-red-500">危重</Badge>;
      case '病重':
        return <Badge className="text-xs bg-orange-500">病重</Badge>;
      case '平稳':
        return <Badge className="text-xs bg-emerald-500">平稳</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">未知</Badge>;
    }
  };

  const getLevelBorder = (severity: string, selected: boolean) => {
    const base = selected ? 'ring-2 ring-blue-500 ' : '';
    switch (severity) {
      case '危重':
        return base + 'border-red-300 bg-red-50';
      case '病重':
        return base + 'border-orange-300 bg-orange-50';
      case '平稳':
        return base + 'border-emerald-300 bg-emerald-50';
      default:
        return base + 'border-slate-200 bg-white';
    }
  };

  const selectedPatient = patients.find((p) => p.bed === selectedBed) || null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <LayoutDashboard className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">ICU 重症监护系统</h1>
          <p className="text-sm text-slate-500">床位一览 · 患者概览</p>
        </div>
      </div>

      {/* 顶部统计 */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <StatCard
          icon={<BedDouble className="w-5 h-5" />}
          value={`${patients.length}/${TOTAL_BEDS}`}
          label="开放床位"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={patients.length}
          label="在室患者"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={criticalCount}
          label="危重患者"
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          value={ventCount}
          label="机械通气"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          icon={<ArrowRight className="w-5 h-5" />}
          value={admittedToday}
          label="新入科"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<Heart className="w-5 h-5" />}
          value={`${Math.round((criticalCount / Math.max(patients.length, 1)) * 100)}%`}
          label="危重率"
          iconBg="bg-slate-100"
          iconColor="text-slate-600"
        />
      </div>

      {/* 病情分布图例 */}
      <div className="flex items-center gap-6 px-1 text-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-slate-600">危重 ({criticalCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-slate-600">病重 ({seriousCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-slate-600">平稳 ({stableCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-slate-200" />
          <span className="text-slate-600">空床 ({Math.max(TOTAL_BEDS - patients.length, 0)})</span>
        </div>
      </div>

      {/* 床位图 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">床位总览</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {patients.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>暂无床位患者信息</p>
              <p className="text-xs mt-1">在"患者一览"中入科登记后，床位信息将自动显示</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {patients.map((p) => (
                <div
                  key={p.id}
                  className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${getLevelBorder(p.severity, selectedBed === p.bed)}`}
                  onClick={() => setSelectedBed(selectedBed === p.bed ? null : p.bed)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-800">{p.bed}</span>
                    {p.vent && (
                      <Activity className="w-3.5 h-3.5 text-purple-500" />
                    )}
                  </div>
                  <div className="text-sm font-medium text-slate-700 truncate">{p.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{p.gender} {formatAge(p.age)}</div>
                  <div className="mt-2">{getLevelBadge(p.severity)}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 选中床位详情 */}
      {selectedPatient && (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              {selectedPatient.bed} 床患者详情
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <div className="text-xs text-slate-400 mb-0.5">姓名</div>
                <div className="text-sm font-medium text-slate-800">{selectedPatient.name}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-0.5">性别/年龄</div>
                <div className="text-sm text-slate-700">{selectedPatient.gender} / {formatAge(selectedPatient.age)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-0.5">主管医生</div>
                <div className="text-sm text-slate-700">{selectedPatient.doctorName || '未分配'}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-0.5">入科天数</div>
                <div className="text-sm text-slate-700">{selectedPatient.days}天</div>
              </div>
            </div>
            <div className="mb-4">
              <div className="text-xs text-slate-400 mb-1">诊断</div>
              <div className="text-sm text-slate-700">{selectedPatient.diagnosis}</div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button variant="outline" size="sm" className="h-8 text-xs">
                <Thermometer className="w-3.5 h-3.5 mr-1" /> 生命体征
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs">
                <Droplets className="w-3.5 h-3.5 mr-1" /> 出入量
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs">
                <Pill className="w-3.5 h-3.5 mr-1" /> 医嘱
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs">
                <UserCheck className="w-3.5 h-3.5 mr-1" /> 护理记录
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
