import {
  Microscope,
  ScanLine,
  Waves,
  HeartPulse,
  Stethoscope,
  FlaskConical,
  ChevronRight,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { useThrottledNavigate } from '@client/src/hooks/useThrottledNavigate';

const examModules = [
  {
    icon: FlaskConical,
    title: '检验',
    desc: '临床检验、生化检验、免疫检验、微生物检验',
    path: '/hospital/his/exam/lab',
    color: 'text-blue-600 bg-blue-50',
    count: 128,
  },
  {
    icon: ScanLine,
    title: '放射',
    desc: 'X线、CT、MRI、DR 等放射影像检查',
    path: '/hospital/his/exam/radiology',
    color: 'text-purple-600 bg-purple-50',
    count: 56,
  },
  {
    icon: Waves,
    title: '超声',
    desc: '腹部超声、心脏彩超、血管彩超等',
    path: '/hospital/his/exam/ultrasound',
    color: 'text-green-600 bg-green-50',
    count: 89,
  },
  {
    icon: HeartPulse,
    title: '心电',
    desc: '常规心电图、动态心电图、运动平板等',
    path: '/hospital/his/exam/ecg',
    color: 'text-red-600 bg-red-50',
    count: 45,
  },
  {
    icon: Stethoscope,
    title: '内镜',
    desc: '胃镜、肠镜、支气管镜等内镜检查',
    path: '/hospital/his/exam/endoscopy',
    color: 'text-amber-600 bg-amber-50',
    count: 23,
  },
  {
    icon: Microscope,
    title: '病理',
    desc: '组织病理、细胞病理、分子病理等',
    path: '/hospital/his/exam/pathology',
    color: 'text-pink-600 bg-pink-50',
    count: 34,
  },
];

export default function ExamHomePage() {
  const navigate = useThrottledNavigate(300);

  const todayTotal = examModules.reduce((sum, m) => sum + m.count, 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">医技检查</h1>
        <p className="text-sm text-slate-500 mt-1">
          医院各医技科室检查管理入口
        </p>
      </div>

      {/* 今日概览 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{todayTotal}</div>
                <div className="text-xs text-slate-500 mt-0.5">今日检查总数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">6</div>
                <div className="text-xs text-slate-500 mt-0.5">检查科室</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Microscope className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">87%</div>
                <div className="text-xs text-slate-500 mt-0.5">当日完成率</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <HeartPulse className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">24</div>
                <div className="text-xs text-slate-500 mt-0.5">待报告</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <ScanLine className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 检查科室入口 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Microscope className="w-4 h-4 text-blue-600" />
            检查科室
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {examModules.map((mod) => (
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
                        <Badge variant="outline" className="text-xs">
                          {mod.count} 项
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{mod.desc}</p>
                      <div className="flex items-center text-sm text-blue-600 mt-3 font-medium">
                        进入科室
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

      {/* 快速操作 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">快捷入口</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => navigate('/hospital/his/exam/lab')}>
              <FlaskConical className="w-4 h-4 mr-2" />
              检验报告单
            </Button>
            <Button variant="outline" onClick={() => navigate('/hospital/his/exam/radiology')}>
              <ScanLine className="w-4 h-4 mr-2" />
              影像阅片
            </Button>
            <Button variant="outline" onClick={() => navigate('/hospital/his/exam/ultrasound')}>
              <Waves className="w-4 h-4 mr-2" />
              超声检查
            </Button>
            <Button variant="outline" onClick={() => navigate('/hospital/his/exam/ecg')}>
              <HeartPulse className="w-4 h-4 mr-2" />
              心电图
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
