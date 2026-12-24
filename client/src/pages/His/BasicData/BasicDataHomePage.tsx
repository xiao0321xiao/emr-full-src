import { useEffect, useState } from 'react';
import {
  Building2,
  Pill,
  BedDouble,
  Stethoscope,
  ChevronRight,
  Database,
  BookMarked,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { listDepartments, listBeds, listDrugInventory, listDictItems } from '@client/src/api/his';
import { listCustomDiagnoses } from '@client/src/api/clinic-custom-diagnoses';

const dataModules = [
  {
    icon: Building2,
    title: '科室管理',
    desc: '维护医院科室信息、病区设置、科室排序',
    path: '/his/basic/departments',
    color: 'text-blue-600 bg-blue-50',
    statKey: 'depts',
  },
  {
    icon: Pill,
    title: '药品字典',
    desc: '药品基础信息、规格、剂型、价格维护',
    path: '/his/basic/drug-dict',
    color: 'text-green-600 bg-green-50',
    statKey: 'drugs',
  },
  {
    icon: BedDouble,
    title: '床位字典',
    desc: '全院床位信息、床位类型、床位状态管理',
    path: '/his/basic/bed-dict',
    color: 'text-purple-600 bg-purple-50',
    statKey: 'beds',
  },
  {
    icon: Stethoscope,
    title: '诊疗项目',
    desc: '诊疗项目、收费项目、检查检验项目维护',
    path: '/his/basic/treatment',
    color: 'text-amber-600 bg-amber-50',
    statKey: 'treatments',
  },
  {
    icon: BookMarked,
    title: '诊断字典',
    desc: 'ICD-10 / ICD-11 诊断库与自定义诊断编码维护',
    path: '/his/basic/diagnosis-dict',
    color: 'text-rose-600 bg-rose-50',
    statKey: 'diagnoses',
  },
];

export default function BasicDataHomePage() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState<{ depts: number; drugs: number; beds: number; treatments: number; diagnoses: number }>({
    depts: 0,
    drugs: 0,
    beds: 0,
    treatments: 0,
    diagnoses: 0,
  });

  useEffect(() => {
    const loadCounts = async () => {
      try {
        const [depts, drugs, beds, treatments, diagnoses] = await Promise.allSettled([
          listDepartments(),
          listDrugInventory(),
          listBeds({ page: 1, pageSize: 1 }),
          listDictItems('treatment'),
          listCustomDiagnoses(),
        ]);
        setCounts({
          depts: depts.status === 'fulfilled' && Array.isArray(depts.value) ? depts.value.length : 0,
          drugs: drugs.status === 'fulfilled' && Array.isArray(drugs.value) ? drugs.value.length : 0,
          beds: beds.status === 'fulfilled' ? Number(beds.value?.total ?? 0) : 0,
          treatments: treatments.status === 'fulfilled' ? Number(treatments.value?.total ?? 0) : 0,
          diagnoses: diagnoses.status === 'fulfilled' && Array.isArray(diagnoses.value) ? diagnoses.value.length : 0,
        });
      } catch {
        setCounts({ depts: 0, drugs: 0, beds: 0, treatments: 0, diagnoses: 0 });
      }
    };
    void loadCounts();
  }, []);

  const statText: Record<string, string> = {
    depts: `${counts.depts} 个科室`,
    drugs: `${counts.drugs} 种药品`,
    beds: `${counts.beds} 张床位`,
    treatments: counts.treatments > 0 ? `${counts.treatments} 个项目` : '项目字典待维护',
    diagnoses: counts.diagnoses > 0 ? `${counts.diagnoses} 条自定义诊断` : '自定义诊断待维护',
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">基础数据</h1>
        <p className="text-sm text-slate-500 mt-1">
          医院基础数据字典维护与管理
        </p>
      </div>

      {/* 数据概览 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{counts.depts}</div>
                <div className="text-xs text-slate-500 mt-0.5">科室数量</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{counts.drugs.toLocaleString()}</div>
                <div className="text-xs text-slate-500 mt-0.5">药品种类</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Pill className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{counts.beds}</div>
                <div className="text-xs text-slate-500 mt-0.5">床位总数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{counts.treatments || '—'}</div>
                <div className="text-xs text-slate-500 mt-0.5">诊疗项目</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 功能入口卡片 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-600" />
            数据字典管理
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dataModules.map((mod) => (
              <Card
                key={mod.title}
                className="border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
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
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{mod.desc}</p>
                      <div className="text-xs text-slate-400 mt-3">{statText[mod.statKey]}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 快速操作 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">快速操作</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/his/basic/departments')}>
              <Building2 className="w-4 h-4 mr-2" />
              新增科室
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/his/basic/drug-dict')}>
              <Pill className="w-4 h-4 mr-2" />
              新增药品
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/his/basic/bed-dict')}>
              <BedDouble className="w-4 h-4 mr-2" />
              新增床位
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/his/basic/treatment')}>
              <Stethoscope className="w-4 h-4 mr-2" />
              新增诊疗项目
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
