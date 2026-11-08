import { useState, useMemo } from 'react';
import {
  Globe,
  Search,
  User,
  Plus,
  Filter,
  FileText,
  MapPin,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { useInsuranceStorage, genId } from './storage';
import type { RemoteRecord } from './storage';

const RECORD_TYPES = ['转诊就医', '异地长期居住', '异地工作', '异地急诊'];
const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  approved: { label: '已通过', className: 'bg-emerald-100 text-emerald-700 border-0' },
  pending: { label: '审核中', className: 'bg-amber-100 text-amber-700 border-0' },
  rejected: { label: '已驳回', className: 'bg-red-100 text-red-700 border-0' },
  settled: { label: '已结算', className: 'bg-blue-100 text-blue-700 border-0' },
};

export default function RemotePage() {
  const [records, setRecords] = useInsuranceStorage<RemoteRecord[]>('remote_records', []);
  const [settlements] = useInsuranceStorage<any[]>('remote_settlements', []);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('records');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    insuredPlace: '',
    medicalPlace: '',
    type: '转诊就医' as (typeof RECORD_TYPES)[number],
    reason: '',
    startDate: '',
    endDate: '',
    operator: '',
    operatorId: '',
  });
  const [selectedPatientId, setSelectedPatientId] = useState('');

  const filteredRecords = useMemo(() => records.filter((r) => {
    const matchKw = !searchKeyword || r.patientName.includes(searchKeyword) || r.id.includes(searchKeyword);
    const matchType = typeFilter === 'all' || r.type === typeFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchType && matchStatus;
  }), [records, searchKeyword, typeFilter, statusFilter]);

  const getStatusBadge = (status: string) => {
    const cfg = STATUS_LABELS[status] || STATUS_LABELS.pending;
    return <Badge variant="outline" className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handlePatientSelect = (p: Patient) => {
    setSelectedPatientId(p.id);
    setFormData((prev) => ({
      ...prev,
      patientName: p.name,
      patientId: p.patientNo || '',
    }));
  };

  const openAddDialog = () => {
    const today = new Date().toISOString().slice(0, 10);
    const end = new Date();
    end.setMonth(end.getMonth() + 6);
    setFormData({
      patientName: '',
      patientId: '',
      insuredPlace: '',
      medicalPlace: '',
      type: '转诊就医' as (typeof RECORD_TYPES)[number],
      reason: '',
      startDate: today,
      endDate: end.toISOString().slice(0, 10),
      operator: '',
      operatorId: '',
    });
    setSelectedPatientId('');
    setShowAddDialog(true);
  };

  const handleSubmit = () => {
    if (!formData.patientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    if (!formData.insuredPlace.trim() || !formData.medicalPlace.trim()) {
      toast.error('请填写参保地和就医地');
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      toast.error('请选择备案起止日期');
      return;
    }

    const newRecord: RemoteRecord = {
      id: genId('YD'),
      patientName: formData.patientName.trim(),
      patientId: formData.patientId.trim() || undefined,
      insuredPlace: formData.insuredPlace.trim(),
      medicalPlace: formData.medicalPlace.trim(),
      type: formData.type,
      reason: formData.reason.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: 'pending',
      operator: formData.operator || '当前用户',
      operatorId: formData.operatorId || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setRecords([newRecord, ...records]);
    setShowAddDialog(false);
    toast.success('备案申请已提交');
  };

  const stats = {
    total: records.length,
    approved: records.filter((r) => r.status === 'approved').length,
    pending: records.filter((r) => r.status === 'pending').length,
    rejected: records.filter((r) => r.status === 'rejected').length,
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">异地结算</h1>
            <p className="text-sm text-slate-500">异地就医备案 · 跨省直接结算</p>
          </div>
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="w-4 h-4 mr-1" />
          新增备案
        </Button>
      </div>

      {/* 统计卡 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">备案总数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">已通过</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">审核中</div>
            <div className="text-2xl font-bold text-amber-500 mt-1">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">已驳回</div>
            <div className="text-2xl font-bold text-red-500 mt-1">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tab切换 */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3">
              <TabsList>
                <TabsTrigger value="records">异地就医备案</TabsTrigger>
                <TabsTrigger value="settlements">异地结算记录</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="records" className="p-0 pt-2">
              {/* 筛选 */}
              <div className="px-4 pb-3 flex items-center gap-3 flex-wrap">
                <div className="relative flex-1 max-w-md min-w-[200px]">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索备案号/患者姓名"
                    className="pl-8 text-sm h-9"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="备案类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    {RECORD_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="pending">审核中</SelectItem>
                    <SelectItem value="approved">已通过</SelectItem>
                    <SelectItem value="rejected">已驳回</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="w-4 h-4 mr-1" />
                  筛选
                </Button>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>备案号</TableHead>
                      <TableHead>患者姓名</TableHead>
                      <TableHead>参保地</TableHead>
                      <TableHead>就医地</TableHead>
                      <TableHead>备案类型</TableHead>
                      <TableHead>备案起止日期</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>经办人</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                          暂无备案记录，点击右上角"新增备案"开始
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((r) => (
                        <TableRow key={r.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-3.5 h-3.5 text-blue-600" />
                              </div>
                              <span className="text-sm text-slate-700">{r.patientName}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 flex items-center gap-1">
                            <MapPin size={12} className="text-slate-400" />
                            {r.insuredPlace}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600 flex items-center gap-1">
                            <MapPin size={12} className="text-blue-400" />
                            {r.medicalPlace}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                              {r.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-slate-500">
                            {r.startDate} ~ {r.endDate}
                          </TableCell>
                          <TableCell>{getStatusBadge(r.status)}</TableCell>
                          <TableCell className="text-sm text-slate-600">{r.operator}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="settlements" className="p-0 pt-2">
              <div className="px-4 pb-3">
                <div className="relative max-w-md">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索单据号/患者姓名"
                    className="pl-8 text-sm h-9"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>结算单据号</TableHead>
                      <TableHead>患者姓名</TableHead>
                      <TableHead>参保地</TableHead>
                      <TableHead>就医地</TableHead>
                      <TableHead className="text-right">总费用</TableHead>
                      <TableHead className="text-right">医保支付</TableHead>
                      <TableHead>结算日期</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {settlements.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                          暂无异地结算记录
                        </TableCell>
                      </TableRow>
                    ) : (
                      settlements.map((s: any) => (
                        <TableRow key={s.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-xs text-slate-600">{s.id}</TableCell>
                          <TableCell className="text-sm text-slate-700">{s.patientName}</TableCell>
                          <TableCell className="text-sm text-slate-600">{s.insuredPlace}</TableCell>
                          <TableCell className="text-sm text-slate-600">{s.medicalPlace}</TableCell>
                          <TableCell className="text-right text-sm text-slate-700">¥{s.amount?.toFixed(2)}</TableCell>
                          <TableCell className="text-right text-sm text-blue-600">¥{s.insurancePay?.toFixed(2)}</TableCell>
                          <TableCell className="text-sm text-slate-500">{s.date}</TableCell>
                          <TableCell>{getStatusBadge(s.status)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 新增备案弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>新增异地就医备案</span>
              <button onClick={() => setShowAddDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
                <Label className="text-xs">患者选择 <span className="text-red-500">*</span></Label>
                <PatientSelect
                  patientType="all"
                  value={selectedPatientId}
                  onChange={(p: Patient) => handlePatientSelect(p)}
                  placeholder="搜索并选择患者"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">患者ID/医保号</Label>
                <Input
                  className="h-9 text-sm bg-slate-50"
                  value={formData.patientId}
                  readOnly
                  placeholder="选中患者后自动回填"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">参保地 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如：北京市"
                  value={formData.insuredPlace}
                  onChange={(e) => setFormData({ ...formData, insuredPlace: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">就医地 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如：上海市"
                  value={formData.medicalPlace}
                  onChange={(e) => setFormData({ ...formData, medicalPlace: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">备案类型 <span className="text-red-500">*</span></Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RECORD_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">备案开始日期 <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">备案结束日期 <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">备案原因</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                placeholder="请填写就医原因"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs">经办人</Label>
              <DoctorSelect
                value={formData.operatorId}
                onChange={(doc) => setFormData({ ...formData, operator: doc.name, operatorId: doc.id })}
                placeholder="选择经办人"
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>提交备案</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
