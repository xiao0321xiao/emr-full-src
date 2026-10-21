import { useState } from 'react';
import { toast } from 'sonner';
import {
  ClipboardCheck,
  Search,
  Printer,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

interface ExecutionRecord {
  id: string;
  patientName: string;
  orderContent: string;
  orderType: '长期' | '临时';
  doctor: string;
  orderedAt: string;
  executedBy: string;
  executedAt: string;
  status: '已执行' | '待执行' | '已作废';
  ward: string;
}

const INITIAL_RECORDS: ExecutionRecord[] = [
  { id: 'E001', patientName: '王建国', orderContent: '阿司匹林肠溶片 100mg 口服 每日一次', orderType: '长期', doctor: '乐可', orderedAt: '2024-01-10 08:00', executedBy: '张护士', executedAt: '2024-01-10 08:30', status: '已执行', ward: '心内科' },
  { id: 'E002', patientName: '王建国', orderContent: '替格瑞洛片 90mg 口服 每日两次', orderType: '长期', doctor: '乐可', orderedAt: '2024-01-10 08:00', executedBy: '张护士', executedAt: '2024-01-10 08:30', status: '已执行', ward: '心内科' },
  { id: 'E003', patientName: '王建国', orderContent: '血常规+CRP', orderType: '临时', doctor: '乐可', orderedAt: '2024-01-10 09:00', executedBy: '李护士', executedAt: '2024-01-10 09:20', status: '已执行', ward: '心内科' },
  { id: 'E004', patientName: '李秀英', orderContent: '头孢曲松钠 2g 静脉滴注 每日一次', orderType: '长期', doctor: '赵医生', orderedAt: '2024-01-15 08:00', executedBy: '王护士', executedAt: '2024-01-15 09:00', status: '已执行', ward: '呼吸内科' },
  { id: 'E005', patientName: '张志远', orderContent: '阿司匹林肠溶片 100mg 口服 每日一次', orderType: '长期', doctor: '陈医生', orderedAt: '2024-01-15 08:00', executedBy: '', executedAt: '', status: '待执行', ward: '神经内科' },
  { id: 'E006', patientName: '刘芳', orderContent: '奥美拉唑 40mg 静脉推注 每日两次', orderType: '长期', doctor: '王医生', orderedAt: '2024-01-12 10:00', executedBy: '陈护士', executedAt: '2024-01-12 10:30', status: '已执行', ward: '消化内科' },
  { id: 'E007', patientName: '陈大海', orderContent: '多巴胺 200mg 静脉泵入 持续', orderType: '长期', doctor: 'ICU医生', orderedAt: '2024-01-15 02:00', executedBy: 'ICU护士', executedAt: '2024-01-15 02:15', status: '已执行', ward: 'ICU' },
  { id: 'E008', patientName: '王建国', orderContent: '冠脉CTA', orderType: '临时', doctor: '张明华', orderedAt: '2024-01-15 08:00', executedBy: '', executedAt: '', status: '待执行', ward: '心内科' },
];

export default function EmrOrderExecutionPage() {
  const [records] = useState<ExecutionRecord[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '已执行' | '待执行' | '已作废'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | '长期' | '临时'>('all');
  const [wardFilter, setWardFilter] = useState('all');

  const filtered = records.filter((r) => {
    if (search && !r.patientName.includes(search) && !r.orderContent.includes(search)) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (typeFilter !== 'all' && r.orderType !== typeFilter) return false;
    if (wardFilter !== 'all' && r.ward !== wardFilter) return false;
    return true;
  });

  const executedCount = records.filter((r) => r.status === '已执行').length;
  const pendingCount = records.filter((r) => r.status === '待执行').length;

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const statusConfig = {
    '已执行': { className: 'bg-emerald-100 text-emerald-700 border-0', icon: CheckCircle2 },
    '待执行': { className: 'bg-amber-100 text-amber-700 border-0', icon: Clock },
    '已作废': { className: 'bg-slate-200 text-slate-600 border-0', icon: AlertCircle },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">医嘱执行查询</h2>
            <p className="text-sm text-slate-500">
              共 {records.length} 条 · 已执行 {executedCount} · 待执行 {pendingCount}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="w-4 h-4 mr-1" />
          打印
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">总医嘱数</div>
                <div className="text-2xl font-bold text-blue-600">{records.length}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">已执行</div>
                <div className="text-2xl font-bold text-emerald-600">{executedCount}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">待执行</div>
                <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选 */}
      <Card>
        <CardContent className="py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              placeholder="搜索患者姓名/医嘱内容..."
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="已执行">已执行</SelectItem>
                <SelectItem value="待执行">待执行</SelectItem>
                <SelectItem value="已作废">已作废</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}>
              <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="长期">长期</SelectItem>
                <SelectItem value="临时">临时</SelectItem>
              </SelectContent>
            </Select>
            <Select value={wardFilter} onValueChange={setWardFilter}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部科室</SelectItem>
                <SelectItem value="心内科">心内科</SelectItem>
                <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                <SelectItem value="神经内科">神经内科</SelectItem>
                <SelectItem value="消化内科">消化内科</SelectItem>
                <SelectItem value="ICU">ICU</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="text-left py-2.5 px-4 font-medium">患者</th>
                <th className="text-left py-2.5 px-4 font-medium">医嘱内容</th>
                <th className="text-left py-2.5 px-4 font-medium w-16">类型</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">科室</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">开嘱医生</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">开嘱时间</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">执行人</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">执行时间</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">状态</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => {
                const StatusIcon = statusConfig[record.status as keyof typeof statusConfig].icon;
                return (
                  <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="py-2.5 px-4">
                      <span className="font-medium text-slate-800">{record.patientName}</span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{record.orderContent}</td>
                    <td className="py-2.5 px-4">
                      <Badge variant={record.orderType === '长期' ? 'default' : 'secondary'} className="text-xs">
                        {record.orderType}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{record.ward}</td>
                    <td className="py-2.5 px-4 text-slate-600">{record.doctor}</td>
                    <td className="py-2.5 px-4 text-slate-500 text-xs">{record.orderedAt}</td>
                    <td className="py-2.5 px-4 text-slate-600">{record.executedBy || '-'}</td>
                    <td className="py-2.5 px-4 text-slate-500 text-xs">{record.executedAt || '-'}</td>
                    <td className="py-2.5 px-4">
                      <Badge variant="outline" className={statusConfig[record.status as keyof typeof statusConfig].className}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {record.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">暂无符合条件的记录</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
