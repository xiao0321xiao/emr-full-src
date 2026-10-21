import { useState } from 'react';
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
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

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

interface Bed {
  no: string;
  name: string;
  age: number;
  gender: string;
  diagnosis: string;
  level: 'critical' | 'serious' | 'stable';
  devices: string[];
  doctor: string;
  days: number;
  admitTime: string;
}

const BEDS: Bed[] = [
  { no: 'ICU-01', name: '张大爷', age: 72, gender: '男', diagnosis: '冠心病 心功能不全', level: 'critical', devices: ['呼吸机', '心电监护', 'IABP', 'CVP监测'], doctor: '陈主任', days: 5, admitTime: '01-10 14:30' },
  { no: 'ICU-02', name: '李阿姨', age: 65, gender: '女', diagnosis: '重症肺炎 呼吸衰竭', level: 'critical', devices: ['呼吸机', '心电监护', 'CRRT'], doctor: '陈主任', days: 3, admitTime: '01-12 09:00' },
  { no: 'ICU-03', name: '王大爷', age: 78, gender: '男', diagnosis: '脑梗塞 昏迷', level: 'serious', devices: ['呼吸机', '心电监护', '营养管'], doctor: '刘医生', days: 7, admitTime: '01-08 16:20' },
  { no: 'ICU-04', name: '赵阿姨', age: 58, gender: '女', diagnosis: '感染性休克', level: 'critical', devices: ['呼吸机', '心电监护', '血管活性药', 'CRRT'], doctor: '陈主任', days: 2, admitTime: '01-13 11:15' },
  { no: 'ICU-05', name: '刘大爷', age: 68, gender: '男', diagnosis: '心梗术后 心功能II级', level: 'serious', devices: ['心电监护', '氧疗'], doctor: '刘医生', days: 4, admitTime: '01-11 08:45' },
  { no: 'ICU-06', name: '陈先生', age: 45, gender: '男', diagnosis: '多发伤 术后观察', level: 'serious', devices: ['心电监护', '引流管', '镇痛泵'], doctor: '王医生', days: 1, admitTime: '01-14 20:30' },
  { no: 'ICU-07', name: '孙大爷', age: 70, gender: '男', diagnosis: 'COPD急性加重', level: 'serious', devices: ['无创通气', '心电监护'], doctor: '刘医生', days: 6, admitTime: '01-09 10:00' },
  { no: 'ICU-08', name: '周阿姨', age: 62, gender: '女', diagnosis: '糖尿病酮症酸中毒', level: 'stable', devices: ['心电监护', '胰岛素泵'], doctor: '王医生', days: 2, admitTime: '01-13 15:00' },
  { no: 'ICU-09', name: '吴先生', age: 55, gender: '男', diagnosis: '急性胰腺炎', level: 'critical', devices: ['呼吸机', '心电监护', 'CRRT', '营养管'], doctor: '陈主任', days: 4, admitTime: '01-11 22:00' },
  { no: 'ICU-10', name: '郑阿姨', age: 75, gender: '女', diagnosis: '心衰 肾功能不全', level: 'serious', devices: ['心电监护', '利尿剂', 'CVP监测'], doctor: '王医生', days: 3, admitTime: '01-12 14:20' },
  { no: 'ICU-11', name: '冯先生', age: 50, gender: '男', diagnosis: '消化道大出血', level: 'critical', devices: ['呼吸机', '心电监护', '输血', '生长抑素'], doctor: '陈主任', days: 1, admitTime: '01-14 18:00' },
  { no: 'ICU-12', name: '许阿姨', age: 68, gender: '女', diagnosis: '术后复苏观察', level: 'stable', devices: ['心电监护', '氧疗'], doctor: '刘医生', days: 0, admitTime: '今天 11:30' },
  { no: 'ICU-13', name: '何大爷', age: 82, gender: '男', diagnosis: '呼吸衰竭 肺心病', level: 'critical', devices: ['呼吸机', '心电监护', '血管活性药'], doctor: '陈主任', days: 10, admitTime: '01-05 08:00' },
  { no: 'ICU-14', name: '吕女士', age: 35, gender: '女', diagnosis: '重症胰腺炎恢复期', level: 'stable', devices: ['心电监护', '营养管'], doctor: '王医生', days: 12, admitTime: '01-03 16:00' },
  { no: 'ICU-15', name: '施先生', age: 60, gender: '男', diagnosis: '心肺复苏术后', level: 'critical', devices: ['呼吸机', '心电监护', '亚低温治疗', 'CRRT'], doctor: '陈主任', days: 2, admitTime: '01-13 03:30' },
  { no: 'ICU-16', name: '华阿姨', age: 70, gender: '女', diagnosis: '脓毒症恢复期', level: 'serious', devices: ['心电监护', '抗生素'], doctor: '刘医生', days: 5, admitTime: '01-10 09:30' },
];

export default function IcuDashboardPage() {
  const [selectedBed, setSelectedBed] = useState<string | null>(null);

  const criticalCount = BEDS.filter((b) => b.level === 'critical').length;
  const seriousCount = BEDS.filter((b) => b.level === 'serious').length;
  const stableCount = BEDS.filter((b) => b.level === 'stable').length;
  const admittedToday = 2;
  const dischargedToday = 1;
  const mortality = '3.2%';

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'critical':
        return <Badge className="text-xs bg-red-500">危重</Badge>;
      case 'serious':
        return <Badge className="text-xs bg-orange-500">病重</Badge>;
      case 'stable':
        return <Badge className="text-xs bg-emerald-500">平稳</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">未知</Badge>;
    }
  };

  const getLevelBorder = (level: string, selected: boolean) => {
    const base = selected ? 'ring-2 ring-blue-500 ' : '';
    switch (level) {
      case 'critical':
        return base + 'border-red-300 bg-red-50';
      case 'serious':
        return base + 'border-orange-300 bg-orange-50';
      case 'stable':
        return base + 'border-emerald-300 bg-emerald-50';
      default:
        return base + 'border-slate-200 bg-white';
    }
  };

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
          value={`${BEDS.length}/16`}
          label="开放床位"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value={BEDS.length}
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
          icon={<ArrowRight className="w-5 h-5" />}
          value={admittedToday}
          label="今日新入"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          icon={<ArrowLeft className="w-5 h-5" />}
          value={dischargedToday}
          label="今日转出"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<Heart className="w-5 h-5" />}
          value={mortality}
          label="本月死亡率"
          iconBg="bg-slate-100"
          iconColor="text-slate-600"
        />
      </div>

      {/* 病情分布图例 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-6 justify-center flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-sm text-slate-600">危重 <span className="font-bold text-slate-800">{criticalCount}</span>人</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-sm text-slate-600">病重 <span className="font-bold text-slate-800">{seriousCount}</span>人</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-sm text-slate-600">平稳 <span className="font-bold text-slate-800">{stableCount}</span>人</span>
          </div>
        </CardContent>
      </Card>

      {/* 床位卡片网格 4x4 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-blue-600" />
            ICU床位一览
            <Badge variant="secondary" className="ml-auto text-xs">
              点击床位查看详情
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {BEDS.map((bed) => (
              <div
                key={bed.no}
                onClick={() => setSelectedBed(selectedBed === bed.no ? null : bed.no)}
                className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${getLevelBorder(bed.level, selectedBed === bed.no)}`}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-slate-700">{bed.no}</span>
                  {getLevelBadge(bed.level)}
                </div>
                <div className="font-medium text-slate-800 text-sm">{bed.name}</div>
                <div className="text-xs text-slate-500">{bed.gender} · {bed.age}岁 · 入ICU {bed.days}天</div>
                <div className="text-xs text-slate-600 mt-1 line-clamp-1" title={bed.diagnosis}>
                  {bed.diagnosis}
                </div>
                <div className="mt-2 flex flex-wrap gap-0.5">
                  {bed.devices.slice(0, 3).map((dev) => (
                    <Badge key={dev} variant="outline" className="text-[10px] font-normal py-0 px-1">
                      {dev}
                    </Badge>
                  ))}
                  {bed.devices.length > 3 && (
                    <Badge variant="outline" className="text-[10px] font-normal py-0 px-1">
                      +{bed.devices.length - 3}
                    </Badge>
                  )}
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200/50 flex justify-between items-center">
                  <span className="text-[11px] text-slate-400">主管：{bed.doctor}</span>
                  <span className="text-[11px] text-slate-400">{bed.admitTime}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 床位详情展开 */}
      {selectedBed && (
        <Card className="overflow-hidden border-blue-300">
          <CardHeader className="py-3 px-4 border-b border-slate-200 bg-blue-50/50">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              患者详情 - {BEDS.find((b) => b.no === selectedBed)?.name}
              <Badge variant="secondary" className="ml-auto text-xs">
                {selectedBed}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {(() => {
              const bed = BEDS.find((b) => b.no === selectedBed);
              if (!bed) return null;
              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-slate-700 mb-2">基本信息</div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">姓名</span>
                      <span className="text-slate-800">{bed.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">性别/年龄</span>
                      <span className="text-slate-800">{bed.gender} / {bed.age}岁</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">诊断</span>
                      <span className="text-slate-800 text-right">{bed.diagnosis}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">病情等级</span>
                      {getLevelBadge(bed.level)}
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">主管医生</span>
                      <span className="text-slate-800">{bed.doctor}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">入ICU时间</span>
                      <span className="text-slate-800">{bed.admitTime}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-slate-700 mb-2">监护设备</div>
                    <div className="flex flex-wrap gap-1.5">
                      {bed.devices.map((dev) => (
                        <Badge key={dev} variant="outline" className="text-xs">
                          <Activity className="w-3 h-3 mr-1" />
                          {dev}
                        </Badge>
                      ))}
                    </div>
                    <div className="mt-4 text-sm font-medium text-slate-700 mb-2">当前生命体征</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-red-50 rounded p-2 text-center">
                        <Heart className="w-4 h-4 text-red-500 mx-auto mb-1" />
                        <div className="text-xs text-slate-400">心率</div>
                        <div className="text-sm font-bold text-red-600">98 bpm</div>
                      </div>
                      <div className="bg-blue-50 rounded p-2 text-center">
                        <Activity className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                        <div className="text-xs text-slate-400">血压</div>
                        <div className="text-sm font-bold text-blue-600">135/85</div>
                      </div>
                      <div className="bg-emerald-50 rounded p-2 text-center">
                        <Droplets className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
                        <div className="text-xs text-slate-400">血氧</div>
                        <div className="text-sm font-bold text-emerald-600">98%</div>
                      </div>
                      <div className="bg-amber-50 rounded p-2 text-center">
                        <Thermometer className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                        <div className="text-xs text-slate-400">体温</div>
                        <div className="text-sm font-bold text-amber-600">37.5°C</div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-slate-700 mb-2">今日治疗方案</div>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-start gap-2">
                        <Pill className="w-3.5 h-3.5 text-purple-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-700">抗感染：美罗培南 1g q8h</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Pill className="w-3.5 h-3.5 text-red-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-700">血管活性：去甲肾上腺素 0.05μg/kg/min</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Droplets className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-700">液体管理：限制性补液策略</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Activity className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-700">呼吸支持：SIMV模式 PEEP 5cmH2O</span>
                      </div>
                    </div>
                    <div className="pt-3 mt-3 border-t border-slate-200 flex gap-2">
                      <button className="flex-1 text-xs text-blue-600 hover:text-blue-700 py-1.5 border border-blue-200 rounded text-center">
                        查看监护记录
                      </button>
                      <button className="flex-1 text-xs text-blue-600 hover:text-blue-700 py-1.5 border border-blue-200 rounded text-center">
                        查看医嘱
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
