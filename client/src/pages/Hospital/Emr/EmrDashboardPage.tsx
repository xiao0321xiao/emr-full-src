import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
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

const MOCK_PENDING_EMR = [
  { id: 'EMR202401001', patientName: '王建国', patientId: 'P001', dept: '心内科', type: '入院记录', deadline: '今日 16:00', status: 'pending', ward: '3楼-302' },
  { id: 'EMR202401002', patientName: '李秀英', patientId: 'P002', dept: '呼吸内科', type: '首次病程', deadline: '今日 14:00', status: 'urgent', ward: '2楼-205' },
  { id: 'EMR202401003', patientName: '张志远', patientId: 'P003', dept: '神经内科', type: '病程记录', deadline: '今日 18:00', status: 'pending', ward: '5楼-508' },
  { id: 'EMR202401004', patientName: '刘芳', patientId: 'P004', dept: '消化内科', type: '出院小结', deadline: '明日 10:00', status: 'pending', ward: '4楼-401' },
  { id: 'EMR202401005', patientName: '陈大海', patientId: 'P005', dept: '心内科', type: '手术记录', deadline: '今日 20:00', status: 'urgent', ward: 'ICU-03' },
];

const MOCK_QUALITY_STATS = [
  { category: '甲级病历', count: 128, percent: 76.2, color: 'bg-emerald-500' },
  { category: '乙级病历', count: 32, percent: 19.0, color: 'bg-amber-500' },
  { category: '丙级病历', count: 8, percent: 4.8, color: 'bg-red-500' },
];

const MOCK_REMINDERS = [
  { id: 1, type: 'warning', title: '王建国 - 入院记录超时未完成', time: '10分钟前', desc: '应于今日16:00前完成，剩余2小时' },
  { id: 2, type: 'info', title: '李秀英 - 首次病程记录待书写', time: '30分钟前', desc: '入院8小时内需完成首次病程记录' },
  { id: 3, type: 'success', title: '本月病历质控评分：92.5分', time: '1小时前', desc: '较上月提升3.2分，排名全院第3' },
  { id: 4, type: 'warning', title: '陈大海 - 手术记录待完成', time: '2小时前', desc: '术后24小时内需完成手术记录' },
];

export default function EmrDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pending' | 'quality' | 'reminder'>('pending');

  const handleWriteEmr = (type: string) => {
    if (type.includes('住院')) {
      navigate('/hospital/emr/inpatient');
    } else {
      navigate('/hospital/emr/outpatient');
    }
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon={<FileText className="w-5 h-5" />}
          value={28}
          label="待完成病历"
          change={-5.2}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          value={156}
          label="本月已完成"
          change={12.8}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5" />}
          value={5}
          label="超期预警"
          change={-2.1}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
        />
        <StatCard
          icon={<BarChart3 className="w-5 h-5" />}
          value="92.5%"
          label="质控合格率"
          change={3.2}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
      </div>

      {/* 主内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 左侧：待办病历列表 */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              待办病历列表
            </CardTitle>
            <div className="flex gap-1">
              <Button
                variant={activeTab === 'pending' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('pending')}
                className="text-xs"
              >
                待完成 (5)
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
            )}

            {activeTab === 'quality' && (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-slate-700">常见缺陷类型 TOP5</h4>
                  {[
                    { name: '主诉描述不规范', count: 18, percent: 60 },
                    { name: '现病史记录不完整', count: 15, percent: 50 },
                    { name: '诊断依据不充分', count: 12, percent: 40 },
                    { name: '签名不及时', count: 10, percent: 33 },
                    { name: '时间逻辑错误', count: 7, percent: 23 },
                  ].map((defect, index) => (
                    <div key={defect.name} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-slate-700">{defect.name}</span>
                          <span className="text-slate-500">{defect.count}例</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${defect.percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'reminder' && (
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
                { label: '新建门诊病历', icon: <FileText className="w-5 h-5" />, color: 'bg-blue-100 text-blue-600', action: () => navigate('/hospital/emr/outpatient') },
                { label: '新建住院病历', icon: <Stethoscope className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600', action: () => navigate('/hospital/emr/inpatient') },
                { label: '医嘱录入', icon: <Pill className="w-5 h-5" />, color: 'bg-amber-100 text-amber-600', action: () => navigate('/hospital/emr/orders') },
                { label: '病历质控', icon: <CheckCircle className="w-5 h-5" />, color: 'bg-purple-100 text-purple-600', action: () => setActiveTab('quality') },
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
              {[
                { doctor: '张明华', role: '主任医师', time: '08:00-12:00', dept: '心内科' },
                { doctor: '李婷婷', role: '副主任医师', time: '14:00-17:30', dept: '呼吸内科' },
                { doctor: '王建国', role: '主治医师', time: '全天', dept: '神经内科' },
              ].map((item) => (
                <div key={item.doctor} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-800">
                      {item.doctor} <span className="text-xs font-normal text-slate-500">· {item.role}</span>
                    </div>
                    <div className="text-xs text-slate-400">{item.dept} · {item.time}</div>
                  </div>
                  <Badge variant="outline" className="text-xs">在岗</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
