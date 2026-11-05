import { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  FileCheck,
  PlayCircle,
  Clock,
  Users,
  ChevronRight,
  Award,
  Calendar,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface TrainingPlan {
  id: string;
  title: string;
  category: string;
  lecturer: string;
  date: string;
  duration: string;
  participants: number;
  status: '未开始' | '进行中' | '已完成';
}

interface ExamRecord {
  id: string;
  title: string;
  score: number;
  pass: boolean;
  date: string;
  duration: string;
}

interface Courseware {
  id: string;
  title: string;
  category: string;
  size: string;
  downloads: number;
  date: string;
}

const trainingPlans: TrainingPlan[] = [
  { id: 'TP202401001', title: '院感防控基础知识培训', category: '基础培训', lecturer: '乐康主任', date: '2024-01-15 14:00', duration: '2小时', participants: 86, status: '已完成' },
  { id: 'TP202401002', title: '手卫生规范与依从性管理', category: '专项培训', lecturer: '乐怡医师', date: '2024-01-22 09:00', duration: '1.5小时', participants: 120, status: '已完成' },
  { id: 'TP202402001', title: '多重耐药菌感染防控', category: '专项培训', lecturer: '乐安教授', date: '2024-02-05 14:00', duration: '2小时', participants: 95, status: '进行中' },
  { id: 'TP202402002', title: '医疗废物分类与处置', category: '基础培训', lecturer: '乐清护师', date: '2024-02-20 10:00', duration: '1小时', participants: 68, status: '未开始' },
  { id: 'TP202403001', title: '手术部位感染预防', category: '专项培训', lecturer: '乐季主任', date: '2024-03-10 14:00', duration: '2.5小时', participants: 72, status: '未开始' },
];

const examRecords: ExamRecord[] = [
  { id: 'EX20240115001', title: '院感防控基础知识考核', score: 92, pass: true, date: '2024-01-15', duration: '35分钟' },
  { id: 'EX20240122001', title: '手卫生规范考核', score: 88, pass: true, date: '2024-01-22', duration: '25分钟' },
  { id: 'EX20240201001', title: '抗菌药物合理使用考核', score: 76, pass: true, date: '2024-02-01', duration: '40分钟' },
  { id: 'EX20240210001', title: '传染病上报流程考核', score: 95, pass: true, date: '2024-02-10', duration: '30分钟' },
];

const coursewares: Courseware[] = [
  { id: 'CW001', title: '医院感染管理办法解读', category: '法规解读', size: '2.4MB', downloads: 328, date: '2024-01-10' },
  { id: 'CW002', title: '手卫生操作指南', category: '操作规范', size: '5.8MB', downloads: 512, date: '2024-01-12' },
  { id: 'CW003', title: '标准预防与个人防护', category: '基础理论', size: '3.1MB', downloads: 415, date: '2024-01-18' },
  { id: 'CW004', title: '多重耐药菌防控手册', category: '专项指南', size: '4.6MB', downloads: 287, date: '2024-02-05' },
];

const statusConfig: Record<string, { className: string }> = {
  未开始: { className: 'bg-slate-100 text-slate-600' },
  进行中: { className: 'bg-blue-100 text-blue-700' },
  已完成: { className: 'bg-emerald-100 text-emerald-700' },
};

export default function TrainingPage() {
  const [activeTab, setActiveTab] = useState<'plans' | 'exams' | 'coursewares'>('plans');

  const handleJoin = (title: string) => {
    toast.info(`即将参加：${title}`);
  };

  const handleDownload = (title: string) => {
    toast.success(`课件《${title}》开始下载`);
  };

  const stats = [
    { label: '已完成培训', value: '0', unit: '次', icon: BookOpen, color: 'bg-emerald-500' },
    { label: '已通过考核', value: '0', unit: '次', icon: FileCheck, color: 'bg-blue-500' },
    { label: '培训学时', value: '0', unit: '小时', icon: Clock, color: 'bg-purple-500' },
    { label: '待完成', value: '0', unit: '项', icon: Award, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 rounded-lg p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold">院感培训考核</h1>
            <p className="text-sm text-white/70 mt-0.5">培训计划 · 考核记录 · 培训课件</p>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="text-xl font-bold text-slate-800 mt-1">
                      {stat.value}
                      <span className="text-xs font-normal text-slate-500 ml-1">{stat.unit}</span>
                    </p>
                  </div>
                  <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <Icon size={18} className="text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tab 切换 */}
      <div className="bg-white rounded-lg border border-slate-200">
        <div className="flex border-b border-slate-200">
          {[
            { key: 'plans', label: '培训计划', icon: Calendar },
            { key: 'exams', label: '考核记录', icon: FileCheck },
            { key: 'coursewares', label: '培训课件', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                  isActive
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 培训计划 */}
        {activeTab === 'plans' && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>培训编号</TableHead>
                <TableHead>培训主题</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>讲师</TableHead>
                <TableHead>时间</TableHead>
                <TableHead>时长</TableHead>
                <TableHead>参与人数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trainingPlans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell className="font-mono text-xs text-slate-500">{plan.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{plan.title}</TableCell>
                  <TableCell>{plan.category}</TableCell>
                  <TableCell>{plan.lecturer}</TableCell>
                  <TableCell className="text-slate-600">{plan.date}</TableCell>
                  <TableCell>{plan.duration}</TableCell>
                  <TableCell className="text-slate-600">{plan.participants} 人</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={statusConfig[plan.status].className}>
                      {plan.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {plan.status === '已完成' ? (
                      <Button size="sm" variant="ghost" className="text-emerald-600 hover:text-emerald-700 h-7">
                        查看证书 <ChevronRight size={14} />
                      </Button>
                    ) : plan.status === '进行中' ? (
                      <Button
                        size="sm"
                        className="h-7 bg-emerald-500 hover:bg-emerald-600"
                        onClick={() => handleJoin(plan.title)}
                      >
                        <PlayCircle size={14} className="mr-1" />
                        加入培训
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" className="h-7" onClick={() => toast.info('培训尚未开始')}>
                        预约提醒
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* 考核记录 */}
        {activeTab === 'exams' && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>考核编号</TableHead>
                <TableHead>考核名称</TableHead>
                <TableHead>得分</TableHead>
                <TableHead>结果</TableHead>
                <TableHead>考试时长</TableHead>
                <TableHead>考试日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {examRecords.map((exam) => (
                <TableRow key={exam.id}>
                  <TableCell className="font-mono text-xs text-slate-500">{exam.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{exam.title}</TableCell>
                  <TableCell>
                    <span className={`text-lg font-bold ${exam.score >= 90 ? 'text-emerald-600' : exam.score >= 80 ? 'text-blue-600' : 'text-amber-600'}`}>
                      {exam.score}
                    </span>
                    <span className="text-slate-400 text-sm ml-0.5">分</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={exam.pass ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                      {exam.pass ? '已通过' : '未通过'}
                    </Badge>
                  </TableCell>
                  <TableCell>{exam.duration}</TableCell>
                  <TableCell className="text-slate-600">{exam.date}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" className="h-7 text-slate-600">
                      查看详情 <ChevronRight size={14} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* 培训课件 */}
        {activeTab === 'coursewares' && (
          <div className="p-4 grid grid-cols-2 gap-3">
            {coursewares.map((cw) => (
              <Card key={cw.id} className="border border-slate-200 hover:border-emerald-300 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
                      <BookOpen size={20} className="text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-slate-800 truncate">{cw.title}</h4>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span>{cw.category}</span>
                        <span>{cw.size}</span>
                        <span className="flex items-center gap-1">
                          <Users size={12} />
                          {cw.downloads} 次下载
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs text-slate-400">{cw.date}</span>
                        <Button size="sm" variant="outline" className="h-7" onClick={() => handleDownload(cw.title)}>
                          下载课件
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
