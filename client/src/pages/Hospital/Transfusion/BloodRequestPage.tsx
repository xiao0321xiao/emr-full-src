import { useState, useMemo } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Droplets,
  Plus,
  Search,
  Eye,
  X,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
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
  listBloodRequests,
  createBloodRequest,
  submitBloodRequest,
  auditBloodRequest,
  issueBloodRequest,
  transfuseBloodRequest,
  cancelBloodRequest,
} from '@client/src/api/his';
import type {
  HisBloodRequest,
  HisBloodRequestStatus,
  HisBloodComponentType,
} from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

type BloodTab = 'mine' | 'pending_audit' | 'pending_issue' | 'completed' | 'all';

const STATUS_LABELS: Record<HisBloodRequestStatus, string> = {
  draft: '草稿',
  pending_audit: '待审核',
  approved: '已审核',
  rejected: '已拒绝',
  issued: '已发血',
  transfused: '已输血',
  cancelled: '已取消',
};

const STATUS_COLORS: Record<HisBloodRequestStatus, string> = {
  draft: 'bg-slate-100 text-slate-600',
  pending_audit: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
  issued: 'bg-purple-100 text-purple-700',
  transfused: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const BLOOD_COMPONENTS: { value: HisBloodComponentType; label: string }[] = [
  { value: 'whole_blood', label: '全血' },
  { value: 'rbc', label: '红细胞' },
  { value: 'platelet', label: '血小板' },
  { value: 'plasma', label: '血浆' },
  { value: 'cryoprecipitate', label: '冷沉淀' },
];

const BLOOD_TYPES = ['A', 'B', 'AB', 'O'];
const RH_TYPES = ['RhD阳性', 'RhD阴性'];

export default function BloodRequestPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<BloodTab>('mine');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HisBloodRequest | null>(null);
  const [actionDialog, setActionDialog] = useState<{ type: string; open: boolean }>({ type: '', open: false });
  const [actionForm, setActionForm] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    patientName: '',
    patientGender: 'male',
    patientAge: '',
    department: '',
    ward: '',
    bedNo: '',
    bloodType: 'A',
    rhType: 'RhD阳性',
    bloodComponent: 'rbc' as HisBloodComponentType,
    quantity: 2,
    unit: '单位(U)',
    indication: '',
    hemoglobin: '',
    requestingDoctor: '',
  });

  const tabStatusFilter = useMemo(() => {
    switch (activeTab) {
      case 'pending_audit':
        return ['pending_audit'];
      case 'pending_issue':
        return ['approved'];
      case 'completed':
        return ['transfused'];
      default:
        return undefined;
    }
  }, [activeTab]);

  const { data, isLoading } = useQuery({
    queryKey: ['blood-requests', activeTab, search],
    queryFn: () =>
      listBloodRequests({
        page: 1,
        pageSize: 50,
        keyword: search || undefined,
      }),
  });

  const filteredItems = useMemo(() => {
    let items = data?.items ?? [];
    if (tabStatusFilter) {
      items = items.filter((i) => tabStatusFilter.includes(i.status));
    }
    if (activeTab === 'mine') {
      items = items.filter((i) => i.status === 'draft' || i.status === 'pending_audit');
    }
    return items;
  }, [data, tabStatusFilter, activeTab]);

  const createMutation = useMutation({
    mutationFn: () => createBloodRequest(form),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('输血申请创建成功');
      setCreateOpen(false);
      resetForm();
    },
    onError: (err) => {
      logger.error('创建输血申请失败', err);
      toast.error('创建失败');
    },
  });

  const submitMutation = useMutation({
    mutationFn: (id: string) => submitBloodRequest(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('已提交审核');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('提交失败', err);
      toast.error('提交失败');
    },
  });

  const auditMutation = useMutation({
    mutationFn: (id: string) =>
      auditBloodRequest(id, {
        auditDoctor: actionForm.auditDoctor || '输血科医师',
        auditOpinion: actionForm.auditOpinion,
        approved: actionForm.approved === 'true',
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('审核完成');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('审核失败', err);
      toast.error('审核失败');
    },
  });

  const issueMutation = useMutation({
    mutationFn: (id: string) =>
      issueBloodRequest(id, {
        issuedBy: actionForm.issuedBy || '发血人',
        bloodBagNo: actionForm.bloodBagNo,
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('已发血');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('发血失败', err);
      toast.error('发血失败');
    },
  });

  const transfuseMutation = useMutation({
    mutationFn: (id: string) =>
      transfuseBloodRequest(id, {
        transfusedBy: actionForm.transfusedBy || '执行人',
        transfusionReaction: actionForm.transfusionReaction,
      }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('输血完成');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('输血执行失败', err);
      toast.error('操作失败');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelBloodRequest(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blood-requests'] });
      toast.success('已取消申请');
      setActionDialog({ type: '', open: false });
      setDetailOpen(false);
    },
    onError: (err) => {
      logger.error('取消失败', err);
      toast.error('取消失败');
    },
  });

  const resetForm = () => {
    setForm({
      patientName: '',
      patientGender: 'male',
      patientAge: '',
      department: '',
      ward: '',
      bedNo: '',
      bloodType: 'A',
      rhType: 'RhD阳性',
      bloodComponent: 'rbc',
      quantity: 2,
      unit: '单位(U)',
      indication: '',
      hemoglobin: '',
      requestingDoctor: '',
    });
  };

  const openDetail = (record: HisBloodRequest) => {
    setSelectedRecord(record);
    setDetailOpen(true);
  };

  const handleAction = (type: string, record: HisBloodRequest) => {
    setSelectedRecord(record);
    setActionForm({});
    setActionDialog({ type, open: true });
  };

  const confirmAction = () => {
    if (!selectedRecord) return;
    switch (actionDialog.type) {
      case 'submit':
        submitMutation.mutate(selectedRecord.id);
        break;
      case 'audit_approve':
        setActionForm((f) => ({ ...f, approved: 'true' }));
        setTimeout(() => auditMutation.mutate(selectedRecord.id), 0);
        break;
      case 'audit_reject':
        setActionForm((f) => ({ ...f, approved: 'false' }));
        setTimeout(() => auditMutation.mutate(selectedRecord.id), 0);
        break;
      case 'issue':
        issueMutation.mutate(selectedRecord.id);
        break;
      case 'transfuse':
        transfuseMutation.mutate(selectedRecord.id);
        break;
      case 'cancel':
        cancelMutation.mutate(selectedRecord.id);
        break;
    }
  };

  const isActionPending =
    submitMutation.isPending ||
    auditMutation.isPending ||
    issueMutation.isPending ||
    transfuseMutation.isPending ||
    cancelMutation.isPending;

  const tabs: { key: BloodTab; label: string }[] = [
    { key: 'mine', label: '我的申请' },
    { key: 'pending_audit', label: '待审核' },
    { key: 'pending_issue', label: '待发血' },
    { key: 'completed', label: '已完成' },
    { key: 'all', label: '全部' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2b6cb0] flex items-center justify-center">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">输血申请</h1>
            <p className="text-sm text-slate-500">输血申请、审核与发血管理</p>
          </div>
        </div>
        <Button
          className="bg-[#2b6cb0] hover:bg-[#2c5282]"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="w-4 h-4 mr-1" /> 新建申请
        </Button>
      </div>

      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="flex gap-1">
            {tabs.map((t) => (
              <Button
                key={t.key}
                size="sm"
                variant={activeTab === t.key ? 'default' : 'ghost'}
                className="h-8 text-xs"
                style={activeTab === t.key ? { backgroundColor: '#2b6cb0' } : undefined}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </Button>
            ))}
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div className="relative flex-1 min-w-[200px] max-w-md ml-auto">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索申请单号 / 患者 / 血液成分"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            申请列表
            <Badge variant="secondary" className="text-xs">
              共 {filteredItems.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>申请单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>血液成分</TableHead>
                <TableHead>数量/单位</TableHead>
                <TableHead>血型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>申请医生</TableHead>
                <TableHead>申请时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-400 text-sm">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
              {filteredItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">
                    {item.requestNo}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">
                    {item.patientName}
                  </TableCell>
                  <TableCell className="text-sm text-slate-700">
                    {BLOOD_COMPONENTS.find((c) => c.value === item.bloodComponent)?.label}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.quantity} {item.unit}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.bloodType || '-'} {item.rhType ? `(${item.rhType})` : ''}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${STATUS_COLORS[item.status]}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.requestingDoctor || '-'}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString('zh-CN')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => openDetail(item)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" /> 查看
                      </Button>
                      {item.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() => handleAction('submit', item)}
                        >
                          提交
                        </Button>
                      )}
                      {item.status === 'pending_audit' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-amber-600 border-amber-200"
                          onClick={() => handleAction('audit_approve', item)}
                        >
                          审核
                        </Button>
                      )}
                      {item.status === 'approved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-purple-600 border-purple-200"
                          onClick={() => handleAction('issue', item)}
                        >
                          发血
                        </Button>
                      )}
                      {item.status === 'issued' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs text-emerald-600 border-emerald-200"
                          onClick={() => handleAction('transfuse', item)}
                        >
                          执行输血
                        </Button>
                      )}
                      {item.status !== 'transfused' && item.status !== 'cancelled' && item.status !== 'rejected' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-red-500"
                          onClick={() => handleAction('cancel', item)}
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新建申请 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新建输血申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">患者姓名 *</Label>
                <Input
                  value={form.patientName}
                  onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                  placeholder="请输入患者姓名"
                  className="h-9"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">性别</Label>
                  <Select
                    value={form.patientGender}
                    onValueChange={(v) => setForm({ ...form, patientGender: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">男</SelectItem>
                      <SelectItem value="female">女</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">年龄</Label>
                  <Input
                    value={form.patientAge}
                    onChange={(e) => setForm({ ...form, patientAge: e.target.value })}
                    placeholder="岁"
                    className="h-9"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">科室</Label>
                <Input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">病房</Label>
                <Input
                  value={form.ward}
                  onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  className="h-9"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">床号</Label>
                <Input
                  value={form.bedNo}
                  onChange={(e) => setForm({ ...form, bedNo: e.target.value })}
                  className="h-9"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="text-sm font-medium text-slate-700 mb-3">血液信息</div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">ABO血型</Label>
                  <Select
                    value={form.bloodType}
                    onValueChange={(v) => setForm({ ...form, bloodType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_TYPES.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}型
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">Rh血型</Label>
                  <Select
                    value={form.rhType}
                    onValueChange={(v) => setForm({ ...form, rhType: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RH_TYPES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血液成分</Label>
                  <Select
                    value={form.bloodComponent}
                    onValueChange={(v) =>
                      setForm({ ...form, bloodComponent: v as HisBloodComponentType })
                    }
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_COMPONENTS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">数量</Label>
                  <Input
                    type="number"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">单位</Label>
                  <Input
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="h-9"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血红蛋白 (g/L)</Label>
                  <Input
                    value={form.hemoglobin}
                    onChange={(e) => setForm({ ...form, hemoglobin: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">申请医生</Label>
                  <Input
                    value={form.requestingDoctor}
                    onChange={(e) => setForm({ ...form, requestingDoctor: e.target.value })}
                    className="h-9"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm text-slate-600 mb-1 block">输血指征</Label>
                <Textarea
                  value={form.indication}
                  onChange={(e) => setForm({ ...form, indication: e.target.value })}
                  rows={3}
                  placeholder="请描述输血指征"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending || !form.patientName}
            >
              {createMutation.isPending ? '创建中...' : '创建申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>输血申请详情</span>
              {selectedRecord && (
                <Badge
                  variant="secondary"
                  className={`text-xs ${STATUS_COLORS[selectedRecord.status]}`}
                >
                  {STATUS_LABELS[selectedRecord.status]}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-slate-500 text-xs mb-1">申请单号</div>
                  <div className="font-mono text-slate-800">{selectedRecord.requestNo}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">申请时间</div>
                  <div className="text-slate-800">
                    {new Date(selectedRecord.createdAt).toLocaleString('zh-CN')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-1">申请医生</div>
                  <div className="text-slate-800">{selectedRecord.requestingDoctor || '-'}</div>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <div className="text-sm font-medium text-slate-700 mb-2">患者信息</div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-slate-500 text-xs mb-1">姓名</div>
                    <div className="text-slate-800">{selectedRecord.patientName}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">性别</div>
                    <div className="text-slate-800">
                      {selectedRecord.patientGender === 'male' ? '男' : '女'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">年龄</div>
                    <div className="text-slate-800">{selectedRecord.patientAge || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">科室</div>
                    <div className="text-slate-800">{selectedRecord.department || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">病房</div>
                    <div className="text-slate-800">{selectedRecord.ward || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">床号</div>
                    <div className="text-slate-800">{selectedRecord.bedNo || '-'}</div>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <div className="text-sm font-medium text-slate-700 mb-2">血液信息</div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血型</div>
                    <div className="text-slate-800">{selectedRecord.bloodType || '-'}型</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">Rh</div>
                    <div className="text-slate-800">{selectedRecord.rhType || '-'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血红蛋白</div>
                    <div className="text-slate-800">{selectedRecord.hemoglobin || '-'} g/L</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血液成分</div>
                    <div className="text-slate-800">
                      {BLOOD_COMPONENTS.find((c) => c.value === selectedRecord.bloodComponent)?.label}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">数量</div>
                    <div className="text-slate-800">
                      {selectedRecord.quantity} {selectedRecord.unit}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs mb-1">血袋号</div>
                    <div className="text-slate-800">{selectedRecord.bloodBagNo || '-'}</div>
                  </div>
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-xs mb-1">输血指征</div>
                <div className="text-slate-800">{selectedRecord.indication || '-'}</div>
              </div>
              {selectedRecord.auditOpinion && (
                <div className="border-t border-slate-200 pt-3">
                  <div className="text-slate-500 text-xs mb-1">
                    审核意见（{selectedRecord.auditDoctor}）
                  </div>
                  <div className="text-slate-800">{selectedRecord.auditOpinion}</div>
                </div>
              )}
              {selectedRecord.transfusionReaction && (
                <div className="border-t border-slate-200 pt-3">
                  <div className="text-slate-500 text-xs mb-1">输血反应</div>
                  <div className="text-slate-800">{selectedRecord.transfusionReaction}</div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 操作对话框 */}
      <Dialog open={actionDialog.open} onOpenChange={(o) => !o && setActionDialog({ type: '', open: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog.type === 'submit' && '提交审核'}
              {actionDialog.type === 'audit_approve' && '输血科审核（通过）'}
              {actionDialog.type === 'audit_reject' && '输血科审核（拒绝）'}
              {actionDialog.type === 'issue' && '发血确认'}
              {actionDialog.type === 'transfuse' && '执行输血'}
              {actionDialog.type === 'cancel' && '取消申请'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {(actionDialog.type === 'audit_approve' || actionDialog.type === 'audit_reject') && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">审核医师</Label>
                  <Input
                    value={actionForm.auditDoctor || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, auditDoctor: e.target.value })
                    }
                    placeholder="请输入审核医师姓名"
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">审核意见</Label>
                  <Textarea
                    value={actionForm.auditOpinion || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, auditOpinion: e.target.value })
                    }
                    rows={3}
                    placeholder="请输入审核意见"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'issue' && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">发血人</Label>
                  <Input
                    value={actionForm.issuedBy || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, issuedBy: e.target.value })
                    }
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">血袋号</Label>
                  <Input
                    value={actionForm.bloodBagNo || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, bloodBagNo: e.target.value })
                    }
                    placeholder="请输入血袋编号"
                    className="h-9"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'transfuse' && (
              <>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">执行人</Label>
                  <Input
                    value={actionForm.transfusedBy || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, transfusedBy: e.target.value })
                    }
                    className="h-9"
                  />
                </div>
                <div>
                  <Label className="text-sm text-slate-600 mb-1 block">输血反应</Label>
                  <Textarea
                    value={actionForm.transfusionReaction || ''}
                    onChange={(e) =>
                      setActionForm({ ...actionForm, transfusionReaction: e.target.value })
                    }
                    rows={3}
                    placeholder="如有输血反应请填写，无则留空"
                  />
                </div>
              </>
            )}
            {actionDialog.type === 'submit' && (
              <p className="text-sm text-slate-600">确定提交输血申请？提交后将进入输血科审核。</p>
            )}
            {actionDialog.type === 'cancel' && (
              <p className="text-sm text-slate-600">确定取消该输血申请？取消后不可恢复。</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog({ type: '', open: false })}>
              取消
            </Button>
            <Button
              className={
                actionDialog.type === 'cancel'
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-[#2b6cb0] hover:bg-[#2c5282]'
              }
              onClick={confirmAction}
              disabled={isActionPending}
            >
              <Check className="w-4 h-4 mr-1" /> 确认
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
