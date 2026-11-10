import {
  Ambulance,
  Stethoscope,
  Heart,
  ClipboardList,
  Users,
  AlertTriangle,
  ChevronRight,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { useNavigate } from 'react-router-dom';

const emergencyModules = [
  {
    icon: Stethoscope,
    title: '急诊分诊',
    desc: '急诊患者分诊、分级、分诊记录管理',
    path: '/hospital/his/emergency/triage',
    color: 'text-red-600 bg-red-50',
    count: 12,
  },
  {
    icon: Heart,
    title: '急诊留观',
    desc: '急诊留观患者管理、留观记录、病情监测',
    path: '/hospital/his/emergency/observation',
    color: 'text-amber-600 bg-amber-50',
    count: 8,
  },
  {
    icon: ClipboardList,
    title: '抢救记录',
    desc: '抢救记录书写、抢救用药、抢救器械',
    path: '/hospital/his/emergency/resuscitation',
    color: 'text-purple-600 bg-purple-50',
    count: 3,
  },
];

const recentPatients = [
  { name: '张三', level: 'I级 - 危急', chiefComplaint: '胸痛伴呼吸困难', time: '10 分钟前', status: '抢救中' },
  { name: '李四', level: 'II级 - 危重', chiefComplaint: '意识障碍', time: '25 分钟前', status: '检查中' },
  { name: '王五', level: 'III级 - 急症', chiefComplaint: '腹痛', time: '40 分钟前', status: '候诊' },
  { name: '赵六', level: 'IV级 - 非急症', chiefComplaint: '发热', time: '1 小时前', status: '已就诊' },
];

const levelColors: Record<string, string> = {
  'I级 - 危急': 'bg-red-100 text-red-700 border-red-200',
  'II级 - 危重': 'bg-orange-100 text-orange-700 border-orange-200',
  'III级 - 急症': 'bg-amber-100 text-amber-700 border-amber-200',
  'IV级 - 非急症': 'bg-green-100 text-green-700 border-green-200',
};

export default function EmergencyHomePage() {
  const navigate = useNavigate();

  const totalWaiting = emergencyModules.reduce((sum, m) => sum + m.count, 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">急诊管理</h1>
        <p className="text-sm text-slate-500 mt-1">
          急诊分诊、留观、抢救全流程管理
        </p>
      </div>

      {/* 急诊概览 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-red-600">{totalWaiting}</div>
                <div className="text-xs text-slate-600 mt-0.5">候诊患者</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <Ambulance className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">3</div>
                <div className="text-xs text-slate-500 mt-0.5">抢救中</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Heart className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">8</div>
                <div className="text-xs text-slate-500 mt-0.5">留观患者</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <Activity className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">56</div>
                <div className="text-xs text-slate-500 mt-0.5">今日接诊</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 功能入口 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Ambulance className="w-4 h-4 text-red-600" />
            急诊功能模块
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {emergencyModules.map((mod) => (
              <Card
                key={mod.title}
                className="border-slate-200 hover:border-red-300 hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate(mod.path)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${mod.color}`}>
                      <mod.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-800">{mod.title}</h3>
                        <Badge variant="outline" className="text-xs">
                          {mod.count} 人
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{mod.desc}</p>
                      <div className="flex items-center text-sm text-blue-600 mt-3 font-medium">
                        进入模块
                        <ChevronRight className="w-4 h-4 ml-0.5" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 近期急诊患者 */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            近期急诊患者
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/hospital/his/emergency/triage')}>
            查看全部
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {recentPatients.map((p, idx) => (
              <div key={idx} className={`p-3 rounded-lg border ${levelColors[p.level]}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="font-semibold text-slate-800">{p.name}</div>
                    <Badge className={levelColors[p.level]} variant="outline">
                      {p.level}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-500">{p.time}</div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="text-sm text-slate-600">{p.chiefComplaint}</div>
                  <Badge variant="secondary" className="text-xs">{p.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 快速操作 */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate('/hospital/his/emergency/triage')}>
          <Stethoscope className="w-4 h-4 mr-2" />
          急诊分诊
        </Button>
        <Button variant="outline" onClick={() => navigate('/hospital/his/emergency/observation')}>
          <Heart className="w-4 h-4 mr-2" />
          留观记录
        </Button>
        <Button variant="outline" onClick={() => navigate('/hospital/his/emergency/resuscitation')}>
          <ClipboardList className="w-4 h-4 mr-2" />
          抢救记录
        </Button>
      </div>
    </div>
  );
}
