import {
  Building2,
  Pill,
  BedDouble,
  Stethoscope,
  ChevronRight,
  Database,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { useThrottledNavigate } from '@client/src/hooks/useThrottledNavigate';

const dataModules = [
  {
    icon: Building2,
    title: '科室管理',
    desc: '维护医院科室信息、病区设置、科室排序',
    path: '/hospital/his/basic-data/department',
    color: 'text-blue-600 bg-blue-50',
    stats: '24 个科室',
  },
  {
    icon: Pill,
    title: '药品字典',
    desc: '药品基础信息、规格、剂型、价格维护',
    path: '/hospital/his/basic-data/drug-dict',
    color: 'text-green-600 bg-green-50',
    stats: '1,286 种药品',
  },
  {
    icon: BedDouble,
    title: '床位字典',
    desc: '全院床位信息、床位类型、床位状态管理',
    path: '/hospital/his/basic-data/bed-dict',
    color: 'text-purple-600 bg-purple-50',
    stats: '520 张床位',
  },
  {
    icon: Stethoscope,
    title: '诊疗项目',
    desc: '诊疗项目、收费项目、检查检验项目维护',
    path: '/hospital/his/basic-data/treatment',
    color: 'text-amber-600 bg-amber-50',
    stats: '892 个项目',
  },
];

export default function BasicDataHomePage() {
  const navigate = useThrottledNavigate(300);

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
                <div className="text-2xl font-bold text-slate-800">24</div>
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
                <div className="text-2xl font-bold text-slate-800">1,286</div>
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
                <div className="text-2xl font-bold text-slate-800">520</div>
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
                <div className="text-2xl font-bold text-slate-800">892</div>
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
                      <div className="text-xs text-slate-400 mt-3">{mod.stats}</div>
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
            <Button variant="outline" size="sm" onClick={() => navigate('/hospital/his/basic-data/department')}>
              <Building2 className="w-4 h-4 mr-2" />
              新增科室
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/hospital/his/basic-data/drug-dict')}>
              <Pill className="w-4 h-4 mr-2" />
              新增药品
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/hospital/his/basic-data/bed-dict')}>
              <BedDouble className="w-4 h-4 mr-2" />
              新增床位
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/hospital/his/basic-data/treatment')}>
              <Stethoscope className="w-4 h-4 mr-2" />
              新增诊疗项目
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
