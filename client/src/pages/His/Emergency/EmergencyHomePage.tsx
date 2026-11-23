import { useEffect, useMemo, useState } from 'react';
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
    path: '/his/emergency/triage',
    color: 'text-red-600 bg-red-50',
  },
  {
    icon: Heart,
    title: '急诊留观',
    desc: '急诊留观患者管理、留观记录、病情监测',
    path: '/hospital/emr/center/5',
    color: 'text-amber-600 bg-amber-50',
  },
  {
    icon: ClipboardList,
    title: '抢救记录',
    desc: '抢救记录书写、抢救用药、抢救器械',
    path: '/hospital/emr/center/6',
    color: 'text-purple-600 bg-purple-50',
  },
];

interface EmergencyPatientLite {
  id: string;
  name: string;
  triageLevel: 1 | 2 | 3 | 4;
  chiefComplaint: string;
  arrivalTime: string;
  status: string;
  isObservation: boolean;
}

const EMERGENCY_STORAGE_KEY = 'his_emergency_patients';

const levelLabels: Record<number, string> = {
  1: 'I级 - 危急',
  2: 'II级 - 危重',
  3: 'III级 - 急症',
  4: 'IV级 - 非急症',
};

const levelColors: Record<string, string> = {
  'I级 - 危急': 'bg-red-100 text-red-700 border-red-200',
  'II级 - 危重': 'bg-orange-100 text-orange-700 border-orange-200',
  'III级 - 急症': 'bg-amber-100 text-amber-700 border-amber-200',
  'IV级 - 非急症': 'bg-green-100 text-green-700 border-green-200',
};

const statusLabels: Record<string, string> = {
  triage: '分诊中',
  waiting: '候诊中',
  treating: '救治中',
  admitted: '收住院',
  observation: '留观中',
  transferred: '转院',
  discharged: '离院',
};

function loadEmergencyPatients(): EmergencyPatientLite[] {
  try {
    const raw = localStorage.getItem(EMERGENCY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function EmergencyHomePage() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<EmergencyPatientLite[]>([]);

  useEffect(() => {
    const load = () => setPatients(loadEmergencyPatients());
    load();
    const onStorage = (e: StorageEvent) => {
      if (e.key === EMERGENCY_STORAGE_KEY) load();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const stats = useMemo(() => {
    const waiting = patients.filter((p) => p.status === 'triage' || p.status === 'waiting').length;
    const treating = patients.filter((p) => p.status === 'treating').length;
    const observation = patients.filter((p) => p.status === 'observation' || p.isObservation).length;
    return { waiting, treating, observation, total: patients.length };
  }, [patients]);

  const moduleCounts: Record<string, number> = {
    急诊分诊: stats.waiting,
    急诊留观: stats.observation,
    抢救记录: stats.treating,
  };

  const recentPatients = patients.slice(0, 5);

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
                <div className="text-2xl font-bold text-red-600">{stats.waiting}</div>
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
                <div className="text-2xl font-bold text-slate-800">{stats.treating}</div>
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
                <div className="text-2xl font-bold text-slate-800">{stats.observation}</div>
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
                <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
                <div className="text-xs text-slate-500 mt-0.5">在册患者</div>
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
                          {moduleCounts[mod.title] || 0} 人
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
          <Button variant="ghost" size="sm" onClick={() => navigate('/his/emergency/triage')}>
            查看全部
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {recentPatients.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                暂无急诊患者，前往「急诊分诊」登记后在此显示
              </div>
            ) : (
              recentPatients.map((p) => {
                const levelLabel = levelLabels[p.triageLevel] || '未分级';
                return (
                  <div key={p.id} className={`p-3 rounded-lg border ${levelColors[levelLabel] || 'border-slate-200'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="font-semibold text-slate-800">{p.name}</div>
                        <Badge className={levelColors[levelLabel] || ''} variant="outline">
                          {levelLabel}
                        </Badge>
                      </div>
                      <div className="text-xs text-slate-500">{p.arrivalTime || '—'}</div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="text-sm text-slate-600">{p.chiefComplaint || '—'}</div>
                      <Badge variant="secondary" className="text-xs">{statusLabels[p.status] || p.status}</Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* 快速操作 */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate('/his/emergency/triage')}>
          <Stethoscope className="w-4 h-4 mr-2" />
          急诊分诊
        </Button>
        <Button variant="outline" onClick={() => navigate('/hospital/emr/center/5')}>
          <Heart className="w-4 h-4 mr-2" />
          留观记录
        </Button>
        <Button variant="outline" onClick={() => navigate('/hospital/emr/center/6')}>
          <ClipboardList className="w-4 h-4 mr-2" />
          抢救记录
        </Button>
      </div>
    </div>
  );
}
