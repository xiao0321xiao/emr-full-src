import {
  TrendingUp,
  TrendingDown,
  PieChart,
  DollarSign,
  FileText,
  ChevronRight,
  BarChart3,
  Users,
  Stethoscope,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { useThrottledNavigate } from '@client/src/hooks/useThrottledNavigate';
import { toast } from 'sonner';

const financeModules = [
  {
    icon: TrendingUp,
    title: '收入统计',
    desc: '门诊收入、住院收入、检查收入、药品收入统计分析',
    path: '/his/finance/dashboard',
    color: 'text-green-600 bg-green-50',
  },
  {
    icon: TrendingDown,
    title: '支出统计',
    desc: '药品采购、设备采购、人员成本、运营支出统计',
    path: '/his/finance/dashboard',
    color: 'text-red-600 bg-red-50',
    wip: true,
  },
  {
    icon: FileText,
    title: '财务报表',
    desc: '日报表、月报表、季报表、年报表生成与导出',
    path: '/his/finance/dashboard',
    color: 'text-blue-600 bg-blue-50',
    wip: true,
  },
];

const incomeCategories = [
  { name: '门诊收入', amount: 128560, percent: 35, trend: '+12%' },
  { name: '住院收入', amount: 156800, percent: 42, trend: '+8%' },
  { name: '检查收入', amount: 48600, percent: 13, trend: '+15%' },
  { name: '药品收入', amount: 36500, percent: 10, trend: '+5%' },
];

export default function FinanceHomePage() {
  const navigate = useThrottledNavigate(300);

  const totalIncome = incomeCategories.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">财务管理</h1>
        <p className="text-sm text-slate-500 mt-1">
          医院财务数据统计、分析与报表管理
        </p>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">¥{(totalIncome / 10000).toFixed(1)}万</div>
                <div className="text-xs text-slate-600 mt-0.5">今日总收入</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <div className="text-xs text-green-600 mt-2">↑ 较昨日 +8.5%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">¥6.8万</div>
                <div className="text-xs text-slate-500 mt-0.5">今日支出</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-500" />
              </div>
            </div>
            <div className="text-xs text-red-500 mt-2">↑ 较昨日 +3.2%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">256</div>
                <div className="text-xs text-slate-500 mt-0.5">今日门诊人次</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="text-xs text-blue-600 mt-2">↑ 较昨日 +12%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">8</div>
                <div className="text-xs text-slate-500 mt-0.5">今日手术</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <div className="text-xs text-purple-600 mt-2">↑ 较昨日 +1</div>
          </CardContent>
        </Card>
      </div>

      {/* 功能入口 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            财务功能
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {financeModules.map((mod) => (
              <Card
                key={mod.title}
                className="border-slate-200 hover:border-green-300 hover:shadow-md transition-all cursor-pointer"
                onClick={() => {
                  if ((mod as { wip?: boolean }).wip) {
                    toast.info('该功能开发中');
                  }
                  navigate(mod.path);
                }}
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
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 收入构成 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-600" />
              今日收入构成
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {incomeCategories.map((cat) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-slate-700">{cat.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">¥{cat.amount.toLocaleString()}</span>
                    <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">
                      {cat.trend}
                    </Badge>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-blue-500"
                    style={{ width: `${cat.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-green-600" />
              近 7 日收入趋势
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-end justify-between h-40 gap-2">
              {[65, 72, 58, 80, 75, 90, totalIncome / 10000].map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-md"
                    style={{ height: `${(val / 40) * 100}%`, minHeight: '4px' }}
                  />
                  <span className="text-xs text-slate-500">
                    {['周一', '周二', '周三', '周四', '周五', '周六', '今日'][idx]}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 快速操作 */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate('/his/finance/dashboard')}>
          <TrendingUp className="w-4 h-4 mr-2" />
          收入报表
        </Button>
        <Button variant="outline" onClick={() => { toast.info('该功能开发中'); navigate('/his/finance/dashboard'); }}>
          <FileText className="w-4 h-4 mr-2" />
          财务报表
        </Button>
      </div>
    </div>
  );
}
