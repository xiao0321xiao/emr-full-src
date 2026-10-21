import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Search,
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
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

const OUTBREAK_ALERTS = [
  {
    id: 'OB001',
    name: 'ICU鲍曼不动杆菌聚集',
    dept: 'ICU',
    pathogen: '多重耐药鲍曼不动杆菌',
    cases: 5,
    timeframe: '7天内',
    threshold: 3,
    level: 'high',
    status: 'investigating',
    detectedAt: '2024-01-15 08:30',
    investigator: '感染科-李主任',
  },
  {
    id: 'OB002',
    name: '新生儿室念珠菌聚集',
    dept: '新生儿科',
    pathogen: '白色念珠菌',
    cases: 3,
    timeframe: '14天内',
    threshold: 2,
    level: 'medium',
    status: 'investigating',
    detectedAt: '2024-01-14 14:20',
    investigator: '感染科-王医生',
  },
  {
    id: 'OB003',
    name: '普外科手术部位感染聚集',
    dept: '普外科',
    pathogen: '金黄色葡萄球菌(MRSA)',
    cases: 4,
    timeframe: '30天内',
    threshold: 3,
    level: 'medium',
    status: 'controlled',
    detectedAt: '2024-01-10 10:00',
    investigator: '感染科-赵医生',
  },
  {
    id: 'OB004',
    name: '呼吸内科肺炎克雷伯菌聚集',
    dept: '呼吸内科',
    pathogen: '产ESBL肺炎克雷伯菌',
    cases: 2,
    timeframe: '7天内',
    threshold: 3,
    level: 'low',
    status: 'monitoring',
    detectedAt: '2024-01-13 09:15',
    investigator: '感染科-孙医生',
  },
  {
    id: 'OB005',
    name: '血液科CRE聚集',
    dept: '血液科',
    pathogen: '耐碳青霉烯肠杆菌科',
    cases: 6,
    timeframe: '30天内',
    threshold: 2,
    level: 'high',
    status: 'active',
    detectedAt: '2024-01-08 11:30',
    investigator: '感染科-李主任',
  },
];

const levelConfig = {
  high: { label: '高风险', className: 'bg-red-100 text-red-700 border-red-200' },
  medium: { label: '中风险', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  low: { label: '低风险', className: 'bg-blue-100 text-blue-700 border-blue-200' },
};

const statusConfig = {
  active: { label: '暴发中', className: 'bg-red-100 text-red-700', icon: AlertTriangle },
  investigating: { label: '调查中', className: 'bg-amber-100 text-amber-700', icon: Search },
  controlled: { label: '已控制', className: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  monitoring: { label: '监测中', className: 'bg-blue-100 text-blue-700', icon: Bell },
  closed: { label: '已结案', className: 'bg-slate-100 text-slate-600', icon: XCircle },
};

export default function InfectionOutbreakPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterLevel, setFilterLevel] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');

  const filtered = OUTBREAK_ALERTS.filter((a) => {
    if (searchKeyword && !a.name.includes(searchKeyword) && !a.pathogen.includes(searchKeyword)) return false;
    if (filterLevel !== '全部' && a.level !== filterLevel) return false;
    if (filterStatus !== '全部' && a.status !== filterStatus) return false;
    return true;
  });

  const activeAlerts = OUTBREAK_ALERTS.filter((a) => a.status === 'active' || a.status === 'investigating').length;
  const highRisk = OUTBREAK_ALERTS.filter((a) => a.level === 'high').length;
  const controlled = OUTBREAK_ALERTS.filter((a) => a.status === 'controlled').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">暴发预警</h1>
          <p className="text-sm text-slate-500">聚集性感染预警 · 暴发调查追踪 · 风险等级管理</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="destructive">
            <Bell className="w-4 h-4 mr-1" />
            暴发预警 ({activeAlerts})
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              活跃预警
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{activeAlerts}</div>
            <div className="text-xs text-slate-400 mt-1">调查中/暴发中</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              高风险事件
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{highRisk}</div>
            <div className="text-xs text-slate-400 mt-1">需紧急处理</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              已控制
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{controlled}</div>
            <div className="text-xs text-slate-400 mt-1">本月已控制</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <MapPin className="w-4 h-4 text-blue-500" />
              涉及科室
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">5</div>
            <div className="text-xs text-slate-400 mt-1">个科室受影响</div>
          </CardContent>
        </Card>
      </div>

      {/* 高风险预警卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {OUTBREAK_ALERTS.filter((a) => a.level === 'high').map((alert) => {
          const StatusIcon = statusConfig[alert.status as keyof typeof statusConfig].icon;
          return (
            <Card
              key={alert.id}
              className={`overflow-hidden border-l-4 ${alert.status === 'active' ? 'border-l-red-500' : 'border-l-amber-500'}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge className={`text-xs ${levelConfig[alert.level as keyof typeof levelConfig].className}`}>
                        {levelConfig[alert.level as keyof typeof levelConfig].label}
                      </Badge>
                      <Badge className={`text-xs ${statusConfig[alert.status as keyof typeof statusConfig].className}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusConfig[alert.status as keyof typeof statusConfig].label}
                      </Badge>
                    </div>
                    <div className="font-semibold text-slate-800 mt-2">{alert.name}</div>
                    <div className="text-sm text-slate-500 mt-1">病原菌：{alert.pathogen}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100">
                  <div>
                    <div className="text-xs text-slate-400">病例数</div>
                    <div className="text-lg font-bold text-red-600">
                      {alert.cases}/{alert.threshold}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">时间范围</div>
                    <div className="text-sm font-medium text-slate-700">{alert.timeframe}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">科室</div>
                    <div className="text-sm font-medium text-slate-700">{alert.dept}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    发现时间：{alert.detectedAt}
                  </div>
                  <Button size="sm" variant="outline">查看详情</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-56 text-sm"
                placeholder="搜索预警名称/病原菌"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="h-9 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部等级</SelectItem>
                <SelectItem value="high">高风险</SelectItem>
                <SelectItem value="medium">中风险</SelectItem>
                <SelectItem value="low">低风险</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-9 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部状态</SelectItem>
                <SelectItem value="active">暴发中</SelectItem>
                <SelectItem value="investigating">调查中</SelectItem>
                <SelectItem value="controlled">已控制</SelectItem>
                <SelectItem value="monitoring">监测中</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 全部预警列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Bell className="w-4 h-4 text-red-600" />
            全部暴发预警
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            共 {filtered.length} 条
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>预警编号</TableHead>
                <TableHead>预警名称</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>病原菌</TableHead>
                <TableHead className="text-center">病例数/阈值</TableHead>
                <TableHead>风险等级</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>发现时间</TableHead>
                <TableHead>调查负责人</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((alert) => {
                const StatusIcon = statusConfig[alert.status as keyof typeof statusConfig].icon;
                return (
                  <TableRow key={alert.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-500">{alert.id}</TableCell>
                    <TableCell className="font-medium text-slate-800">{alert.name}</TableCell>
                    <TableCell className="text-sm text-slate-600">{alert.dept}</TableCell>
                    <TableCell className="text-sm text-slate-600">{alert.pathogen}</TableCell>
                    <TableCell className="text-center">
                      <span className="font-mono text-sm">
                        <span className="font-bold text-red-600">{alert.cases}</span>
                        <span className="text-slate-400">/{alert.threshold}</span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${levelConfig[alert.level as keyof typeof levelConfig].className}`}>
                        {levelConfig[alert.level as keyof typeof levelConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${statusConfig[alert.status as keyof typeof statusConfig].className}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusConfig[alert.status as keyof typeof statusConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">{alert.detectedAt}</TableCell>
                    <TableCell className="text-sm text-slate-600">{alert.investigator}</TableCell>
                    <TableCell className="text-right">
                      <button className="text-sm text-blue-600 hover:text-blue-700 mr-2">详情</button>
                      <button className="text-sm text-slate-500 hover:text-slate-700">调查记录</button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
