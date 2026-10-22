import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Bell,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Plus,
  Eye,
  X,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { DoctorSelect } from '@client/src/components/selectors';
import { DepartmentSelect } from '@client/src/components/selectors';
import type { Doctor } from '@client/src/data/doctors';
import type { HisDepartment } from '@shared/api.interface';

interface OutbreakAlert {
  id: string;
  name: string;
  deptId: string;
  dept: string;
  pathogen: string;
  cases: number;
  threshold: number;
  timeframe: string;
  level: 'high' | 'medium' | 'low';
  status: 'active' | 'investigating' | 'controlled' | 'monitoring' | 'closed';
  detectedAt: string;
  investigatorId: string;
  investigatorName: string;
  description: string;
  measures: string;
  createdAt: string;
}

const STORAGE_KEY = 'infection_outbreak_alerts';

function generateId(): string {
  return `OB${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

const levelConfig: Record<string, { label: string; className: string }> = {
  high: { label: '高风险', className: 'bg-red-100 text-red-700 border-red-200' },
  medium: { label: '中风险', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  low: { label: '低风险', className: 'bg-blue-100 text-blue-700 border-blue-200' },
};

const statusConfig: Record<string, { label: string; className: string; icon: typeof AlertTriangle }> = {
  active: { label: '暴发中', className: 'bg-red-100 text-red-700', icon: AlertTriangle },
  investigating: { label: '调查中', className: 'bg-amber-100 text-amber-700', icon: Search },
  controlled: { label: '已控制', className: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  monitoring: { label: '监测中', className: 'bg-blue-100 text-blue-700', icon: Bell },
  closed: { label: '已结案', className: 'bg-slate-100 text-slate-600', icon: XCircle },
};

export default function InfectionOutbreakPage() {
  const [alerts, setAlerts] = useState<OutbreakAlert[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterLevel, setFilterLevel] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentAlert, setCurrentAlert] = useState<OutbreakAlert | null>(null);

  // 表单
  const [formName, setFormName] = useState('');
  const [formPathogen, setFormPathogen] = useState('');
  const [formCases, setFormCases] = useState('');
  const [formThreshold, setFormThreshold] = useState('3');
  const [formTimeframe, setFormTimeframe] = useState('7天内');
  const [formLevel, setFormLevel] = useState<'high' | 'medium' | 'low'>('medium');
  const [formStatus, setFormStatus] = useState<'active' | 'investigating' | 'controlled' | 'monitoring' | 'closed'>('investigating');
  const [selectedDept, setSelectedDept] = useState<HisDepartment | null>(null);
  const [selectedInvestigator, setSelectedInvestigator] = useState<Doctor | null>(null);
  const [formDesc, setFormDesc] = useState('');
  const [formMeasures, setFormMeasures] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setAlerts(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  const saveAlerts = (data: OutbreakAlert[]) => {
    setAlerts(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const filtered = alerts.filter((a) => {
    if (searchKeyword && !a.name.includes(searchKeyword) && !a.pathogen.includes(searchKeyword)) return false;
    if (filterLevel !== '全部' && a.level !== filterLevel) return false;
    if (filterStatus !== '全部' && a.status !== filterStatus) return false;
    return true;
  });

  const activeAlerts = alerts.filter((a) => a.status === 'active' || a.status === 'investigating').length;
  const highRisk = alerts.filter((a) => a.level === 'high').length;
  const controlled = alerts.filter((a) => a.status === 'controlled').length;
  const affectedDepts = new Set(alerts.map((a) => a.dept).filter(Boolean)).size;

  const highRiskAlerts = alerts.filter((a) => a.level === 'high');

  const resetForm = () => {
    setFormName('');
    setFormPathogen('');
    setFormCases('');
    setFormThreshold('3');
    setFormTimeframe('7天内');
    setFormLevel('medium');
    setFormStatus('investigating');
    setSelectedDept(null);
    setSelectedInvestigator(null);
    setFormDesc('');
    setFormMeasures('');
  };

  const handleSubmit = () => {
    if (!formName || !formPathogen || !formCases) return;
    const newAlert: OutbreakAlert = {
      id: generateId(),
      name: formName,
      deptId: selectedDept?.id || '',
      dept: selectedDept?.name || '',
      pathogen: formPathogen,
      cases: Number(formCases) || 0,
      threshold: Number(formThreshold) || 3,
      timeframe: formTimeframe,
      level: formLevel,
      status: formStatus,
      detectedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      investigatorId: selectedInvestigator?.id || '',
      investigatorName: selectedInvestigator?.name || '',
      description: formDesc,
      measures: formMeasures,
      createdAt: new Date().toISOString(),
    };
    saveAlerts([newAlert, ...alerts]);
    setShowAdd(false);
    resetForm();
  };

  const handleViewDetail = (alert: OutbreakAlert) => {
    setCurrentAlert(alert);
    setShowDetail(true);
  };

  const updateStatus = (id: string, status: OutbreakAlert['status']) => {
    saveAlerts(alerts.map((a) => a.id === id ? { ...a, status } : a));
    if (currentAlert?.id === id) {
      setCurrentAlert({ ...currentAlert, status });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">暴发预警</h1>
            <p className="text-sm text-slate-500">聚集性感染预警 · 暴发调查追踪 · 风险等级管理</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增预警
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
            <div className="text-xs text-slate-400 mt-1">已控制事件</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <MapPin className="w-4 h-4 text-blue-500" />
              涉及科室
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{affectedDepts}</div>
            <div className="text-xs text-slate-400 mt-1">个科室受影响</div>
          </CardContent>
        </Card>
      </div>

      {/* 高风险预警卡片 */}
      {highRiskAlerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {highRiskAlerts.map((alert) => {
            const StatusIcon = statusConfig[alert.status]?.icon || AlertTriangle;
            return (
              <Card
                key={alert.id}
                className={`overflow-hidden border-l-4 ${alert.status === 'active' ? 'border-l-red-500' : 'border-l-amber-500'}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${levelConfig[alert.level]?.className}`}>
                          {levelConfig[alert.level]?.label}
                        </Badge>
                        <Badge className={`text-xs ${statusConfig[alert.status]?.className}`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig[alert.status]?.label}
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
                      <div className="text-sm font-medium text-slate-700">{alert.dept || '-'}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      发现时间：{alert.detectedAt}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleViewDetail(alert)}>查看详情</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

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
                <SelectItem value="closed">已结案</SelectItem>
              </SelectContent>
            </Select>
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
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-sm text-slate-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    暂无暴发预警，点击"新增预警"添加
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((alert) => {
                  const StatusIcon = statusConfig[alert.status]?.icon || AlertTriangle;
                  return (
                    <TableRow key={alert.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{alert.id}</TableCell>
                      <TableCell className="font-medium text-slate-800">{alert.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{alert.dept || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-600">{alert.pathogen}</TableCell>
                      <TableCell className="text-center">
                        <span className="font-mono text-sm">
                          <span className="font-bold text-red-600">{alert.cases}</span>
                          <span className="text-slate-400">/{alert.threshold}</span>
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${levelConfig[alert.level]?.className}`}>
                          {levelConfig[alert.level]?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${statusConfig[alert.status]?.className}`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig[alert.status]?.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">{alert.detectedAt}</TableCell>
                      <TableCell className="text-sm text-slate-600">{alert.investigatorName || '-'}</TableCell>
                      <TableCell className="text-right">
                        <button
                          onClick={() => handleViewDetail(alert)}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          详情
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增预警弹窗 */}
      <Dialog open={showAdd} onOpenChange={(o) => { setShowAdd(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增暴发预警</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">预警名称 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="如：ICU鲍曼不动杆菌聚集"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">涉及科室</Label>
                <DepartmentSelect
                  value={selectedDept?.id || ''}
                  onChange={setSelectedDept}
                  allowCreate
                  placeholder="选择科室"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">病原菌 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formPathogen}
                  onChange={(e) => setFormPathogen(e.target.value)}
                  placeholder="如：多重耐药鲍曼不动杆菌"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">病例数 <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formCases}
                  onChange={(e) => setFormCases(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">预警阈值</Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formThreshold}
                  onChange={(e) => setFormThreshold(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">时间范围</Label>
                <Select value={formTimeframe} onValueChange={setFormTimeframe}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3天内">3天内</SelectItem>
                    <SelectItem value="7天内">7天内</SelectItem>
                    <SelectItem value="14天内">14天内</SelectItem>
                    <SelectItem value="30天内">30天内</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">风险等级</Label>
                <Select value={formLevel} onValueChange={(v: 'high' | 'medium' | 'low') => setFormLevel(v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">高风险</SelectItem>
                    <SelectItem value="medium">中风险</SelectItem>
                    <SelectItem value="low">低风险</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">当前状态</Label>
                <Select value={formStatus} onValueChange={(v: any) => setFormStatus(v)}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">暴发中</SelectItem>
                    <SelectItem value="investigating">调查中</SelectItem>
                    <SelectItem value="controlled">已控制</SelectItem>
                    <SelectItem value="monitoring">监测中</SelectItem>
                    <SelectItem value="closed">已结案</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">调查负责人</Label>
                <DoctorSelect
                  value={selectedInvestigator?.id || ''}
                  onChange={setSelectedInvestigator}
                  allowCreate
                  placeholder="选择调查医生"
                />
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">聚集性病例分析/描述</Label>
                <Textarea
                  className="text-sm min-h-[60px]"
                  placeholder="描述聚集性病例的情况..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </div>
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">防控措施</Label>
                <Textarea
                  className="text-sm min-h-[60px]"
                  placeholder="已采取或计划采取的防控措施..."
                  value={formMeasures}
                  onChange={(e) => setFormMeasures(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowAdd(false); resetForm(); }}>取消</Button>
            <Button size="sm" onClick={handleSubmit} disabled={!formName || !formPathogen || !formCases}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>暴发预警详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-red-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                {currentAlert && (
                  <Badge className={`text-xs ${levelConfig[currentAlert.level]?.className}`}>
                    {levelConfig[currentAlert.level]?.label}
                  </Badge>
                )}
                {currentAlert && (
                  <Badge className={`text-xs ${statusConfig[currentAlert.status]?.className}`}>
                    {statusConfig[currentAlert.status]?.label}
                  </Badge>
                )}
              </div>
              <div className="text-lg font-semibold text-slate-800">{currentAlert?.name}</div>
              <div className="text-sm text-slate-500 mt-1">病原菌：{currentAlert?.pathogen}</div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">基本信息</h3>
              <div className="border border-slate-200 rounded-lg p-4 grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">涉及科室：</span><span className="text-slate-800">{currentAlert?.dept || '-'}</span></div>
                <div><span className="text-slate-500">调查负责人：</span><span className="text-slate-800">{currentAlert?.investigatorName || '-'}</span></div>
                <div><span className="text-slate-500">病例数：</span><span className="text-slate-800 font-bold text-red-600">{currentAlert?.cases}/{currentAlert?.threshold}</span></div>
                <div><span className="text-slate-500">时间范围：</span><span className="text-slate-800">{currentAlert?.timeframe}</span></div>
                <div className="col-span-2"><span className="text-slate-500">发现时间：</span><span className="text-slate-800">{currentAlert?.detectedAt}</span></div>
              </div>
            </div>

            {currentAlert?.description && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">聚集性病例分析</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap">
                  {currentAlert.description}
                </div>
              </div>
            )}

            {currentAlert?.measures && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">防控措施</h3>
                <div className="border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap">
                  {currentAlert.measures}
                </div>
              </div>
            )}

            {currentAlert && currentAlert.status !== 'closed' && (
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                {currentAlert.status !== 'monitoring' && (
                  <Button variant="outline" size="sm" onClick={() => updateStatus(currentAlert.id, 'monitoring')}>
                    转监测
                  </Button>
                )}
                {currentAlert.status !== 'controlled' && (
                  <Button variant="outline" size="sm" onClick={() => updateStatus(currentAlert.id, 'controlled')}>
                    标记已控制
                  </Button>
                )}
                <Button size="sm" variant="destructive" onClick={() => updateStatus(currentAlert.id, 'closed')}>
                  结案
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
