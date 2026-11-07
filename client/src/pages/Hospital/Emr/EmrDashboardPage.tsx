import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Bell,
  User,
  Calendar,
  Stethoscope,
  Pill,
  Printer,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  change?: number;
  iconBg: string;
  iconColor: string;
}

function StatCard({ icon, value, label, change, iconBg, iconColor }: StatCardProps) {
  const changePositive = (change ?? 0) >= 0;
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <span className={iconColor}>{icon}</span>
          </div>
          {change !== undefined && (
            <span
              className={`flex items-center gap-0.5 text-xs font-medium ${
                changePositive ? 'text-emerald-600' : 'text-red-500'
              }`}
            >
              {changePositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(change).toFixed(1)}%
            </span>
          )}
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

const MOCK_PENDING_EMR: {
  id: string;
  patientName: string;
  patientId: string;
  dept: string;
  type: string;
  deadline: string;
  status: string;
  ward: string;
}[] = [];

const MOCK_QUALITY_STATS: { category: string; count: number; percent: number; color: string }[] = [];

const MOCK_REMINDERS: {
  id: number;
  type: string;
  title: string;
  time: string;
  desc: string;
}[] = [];

export default function EmrDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pending' | 'quality' | 'reminder'>('pending');
  const [patient] = useEmrPatientSafe();

  const handleWriteEmr = (type: string) => {
    if (type.includes('住院')) {
      if (patient) {
        // 首次病程记录模板 id = 16
        navigate('/hospital/emr/inpatient-docs/16/new');
      } else {
        toast.info('请先选择患者');
        navigate('/hospital/emr/inpatient');
      }
    } else {
      navigate('/hospital/emr/outpatient/new');
    }
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">EMR 工作台</h1>
            <p className="text-sm text-slate-500">待办病历 · 质控统计 · 今日提醒</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-1" />
            2024-01-15
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<FileText className="w-5 h-5" />}
          value={0}
          label="待完成病历"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value={0}
          label="本月已完成"
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={0}
          label="超期预警"
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<BarChart3 className="w-5 h-5" />}
          value="0%"
          label="质控合格率"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 左侧：待办病历列表 */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              待办病历列表
            </CardTitle>
            <div className="flex gap-1 flex-wrap w-full sm:w-auto">
              <Button
                variant={activeTab === 'pending' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('pending')}
                className="text-xs"
              >
                 待完成 (0)
              </Button>
              <Button
                variant={activeTab === 'quality' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('quality')}
                className="text-xs"
              >
                质控统计
              </Button>
              <Button
                variant={activeTab === 'reminder' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('reminder')}
                className="text-xs"
              >
                今日提醒
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {activeTab === 'pending' && (
              MOCK_PENDING_EMR.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead>病历号</TableHead>
                        <TableHead>患者姓名</TableHead>
                        <TableHead>科室/病区</TableHead>
                        <TableHead>病历类型</TableHead>
                        <TableHead>截止时间</TableHead>
                        <TableHead>状态</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {MOCK_PENDING_EMR.map((item) => (
                        <TableRow key={item.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-sm text-slate-600">{item.id}</TableCell>
                          <TableCell className="font-medium text-slate-800">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              {item.patientName}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">
                            <div>{item.dept}</div>
                            <div className="text-xs text-slate-400">{item.ward}</div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{item.type}</TableCell>
                          <TableCell className="text-sm text-slate-600">{item.deadline}</TableCell>
                          <TableCell>
                            {item.status === 'urgent' ? (
                              <Badge variant="destructive" className="text-xs">紧急</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">待完成</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="default"
                              className="text-xs"
                              onClick={() => handleWriteEmr(item.type)}
                            >
                              立即书写
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-slate-400">
                  <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无待完成病历
                </div>
              )
            )}

            {activeTab === 'quality' && (
              MOCK_QUALITY_STATS.length > 0 ? (
                <div className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    {MOCK_QUALITY_STATS.map((item) => (
                      <div key={item.category} className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-3xl font-bold text-slate-800">{item.count}</div>
                        <div className="text-sm text-slate-500 mt-1">{item.category}</div>
                        <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${item.color} rounded-full`}
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                        <div className="text-xs text-slate-400 mt-1">{item.percent}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-slate-400">
                  <BarChart3 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无质控数据
                </div>
              )
            )}

            {activeTab === 'reminder' && (
              MOCK_REMINDERS.length > 0 ? (
                <div className="p-4 space-y-3">
                  {MOCK_REMINDERS.map((reminder) => (
                    <div
                      key={reminder.id}
                      className="flex gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          reminder.type === 'warning'
                            ? 'bg-amber-100 text-amber-600'
                            : reminder.type === 'success'
                            ? 'bg-emerald-100 text-emerald-600'
                            : 'bg-blue-100 text-blue-600'
                        }`}
                      >
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-800">{reminder.title}</span>
                          <span className="text-xs text-slate-400">{reminder.time}</span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">{reminder.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-slate-400">
                  <Bell className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无今日提醒
                </div>
              )
            )}
          </CardContent>
        </Card>

        {/* 右侧：快捷操作 + 今日排班 */}
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium">快捷操作</CardTitle>
            </CardHeader>
            <CardContent className="p-3 grid grid-cols-2 gap-2">
              {[
                { label: '新建门诊病历', icon: <FileText className="w-5 h-5" />, color: 'bg-blue-100 text-blue-600', action: () => navigate('/hospital/emr/outpatient/new') },
                { label: '新建住院病历', icon: <Stethoscope className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600', action: () => { if (patient) { navigate('/hospital/emr/inpatient-docs/16/new'); } else { toast.info('请先选择患者'); navigate('/hospital/emr/inpatient'); } } },
                { label: '医嘱录入', icon: <Pill className="w-5 h-5" />, color: 'bg-amber-100 text-amber-600', action: () => navigate('/hospital/emr/orders') },
                { label: '病历质控', icon: <CheckCircle className="w-5 h-5" />, color: 'bg-purple-100 text-purple-600', action: () => setActiveTab('quality') },
                { label: '住院病历打印', icon: <Printer className="w-5 h-5" />, color: 'bg-rose-100 text-rose-600', action: () => navigate('/hospital/emr/inpatient/print') },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={action.action}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-blue-300 transition-colors"
                >
                  <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}>
                    {action.icon}
                  </div>
                  <span className="text-xs text-slate-600">{action.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                今日排班
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="py-8 text-center text-sm text-slate-400">
                <User className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                暂无排班
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
