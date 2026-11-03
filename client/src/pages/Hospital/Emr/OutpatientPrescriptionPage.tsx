import { useState, useMemo } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Pill,
  Plus,
  Trash2,
  Send,
  Save,
  Search,
  User,
  X,
  AlertCircle,
  PlusCircle,
  MinusCircle,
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
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import { Label } from '@client/src/components/ui/label';
import {
  listPrescriptions,
  createPrescription,
  updatePrescription,
  deletePrescription,
  sendPrescriptionsToPayment,
  getPrescription,
} from '@client/src/api/his';
import type {
  HisPrescription,
  HisPrescriptionStatus,
  CreateHisPrescriptionRequest,
  HisPrescriptionItem,
} from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

const STATUS_TABS: { key: 'all' | HisPrescriptionStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'draft', label: '草稿' },
  { key: 'pending_payment', label: '待收费' },
  { key: 'paid', label: '已收费' },
  { key: 'pending_dispense', label: '待发药' },
  { key: 'dispensed', label: '已发药' },
];

const STATUS_COLORS: Record<HisPrescriptionStatus, string> = {
  draft: 'bg-slate-100 text-slate-700',
  pending_payment: 'bg-orange-100 text-orange-700',
  paid: 'bg-blue-100 text-blue-700',
  pending_dispense: 'bg-purple-100 text-purple-700',
  dispensed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<HisPrescriptionStatus, string> = {
  draft: '草稿',
  pending_payment: '待收费',
  paid: '已收费',
  pending_dispense: '待发药',
  dispensed: '已发药',
  cancelled: '已作废',
};

type DraftItem = Omit<HisPrescriptionItem, 'id' | 'prescriptionId'> & {
  _key: string;
};

function emptyDraft(): {
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  diagnosis: string;
  prescribingDoctor: string;
  items: DraftItem[];
  remark: string;
} {
  return {
    patientName: '',
    patientGender: '男',
    patientAge: '',
    department: '',
    diagnosis: '',
    prescribingDoctor: '',
    items: [
      {
        _key: crypto.randomUUID(),
        drugName: '',
        specLabel: '',
        dosage: '',
        frequency: '',
        route: '口服',
        quantity: 1,
        unit: '盒',
        unitPrice: 0,
        subtotal: 0,
        durationDays: 7,
        sortOrder: 1,
      },
    ],
    remark: '',
  };
}

export default function OutpatientPrescriptionPage() {
  const queryClient = useQueryClient();
  const [statusTab, setStatusTab] = useState<'all' | HisPrescriptionStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null);
  const [sendDialogId, setSendDialogId] = useState<string | null>(null);

  const [draft, setDraft] = useState(emptyDraft());

  const { data, isLoading } = useQuery({
    queryKey: ['his-prescriptions', statusTab, search],
    queryFn: () =>
      listPrescriptions({
        page: 1,
        pageSize: 50,
        status: statusTab === 'all' ? undefined : statusTab,
        keyword: search || undefined,
        prescriptionType: 'outpatient',
      }),
  });

  const { data: detail } = useQuery({
    queryKey: ['his-prescription-detail', selectedId],
    queryFn: () => getPrescription(selectedId!),
    enabled: !!selectedId && !isCreating,
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateHisPrescriptionRequest) => createPrescription(data),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      toast.success('处方已保存');
      setIsCreating(false);
      setDraft(emptyDraft());
    },
    onError: (err) => {
      logger.error('创建处方失败', err);
      toast.error('创建处方失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Parameters<typeof updatePrescription>[1];
    }) => updatePrescription(id, data),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      queryClient.invalidateQueries({ queryKey: ['his-prescription-detail'] });
      toast.success('处方已更新');
    },
    onError: (err) => {
      logger.error('更新处方失败', err);
      toast.error('更新处方失败');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePrescription(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      toast.success('处方已删除');
      if (selectedId === deleteDialogId) setSelectedId(null);
      setDeleteDialogId(null);
    },
    onError: (err) => {
      logger.error('删除处方失败', err);
      toast.error('删除处方失败');
    },
  });

  const sendMutation = useMutation({
    mutationFn: (ids: string[]) => sendPrescriptionsToPayment(ids),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['his-prescriptions'] });
      toast.success('已发送至收费处');
      setSendDialogId(null);
    },
    onError: (err) => {
      logger.error('发送收费失败', err);
      toast.error('发送收费失败');
    },
  });

  const items = data?.items ?? [];

  const totalAmount = useMemo(() => {
    return draft.items.reduce((sum, it) => {
      const qty = Number(it.quantity) || 0;
      const price = Number(it.unitPrice) || 0;
      return sum + qty * price;
    }, 0);
  }, [draft.items]);

  const handleNew = () => {
    setIsCreating(true);
    setSelectedId(null);
    setDraft(emptyDraft());
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setIsCreating(false);
  };

  const handleAddItem = () => {
    setDraft((d) => ({
      ...d,
      items: [
        ...d.items,
        {
          _key: crypto.randomUUID(),
          drugName: '',
          specLabel: '',
          dosage: '',
          frequency: '',
          route: '口服',
          quantity: 1,
          unit: '盒',
          unitPrice: 0,
          subtotal: 0,
          durationDays: 7,
          sortOrder: d.items.length + 1,
        },
      ],
    }));
  };

  const handleRemoveItem = (key: string) => {
    if (draft.items.length <= 1) return;
    setDraft((d) => ({
      ...d,
      items: d.items.filter((it) => it._key !== key),
    }));
  };

  const handleItemChange = (key: string, field: keyof DraftItem, value: string | number) => {
    setDraft((d) => ({
      ...d,
      items: d.items.map((it) => {
        if (it._key !== key) return it;
        const updated = { ...it, [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
          updated.subtotal =
            (Number(updated.quantity) || 0) * (Number(updated.unitPrice) || 0);
        }
        return updated;
      }),
    }));
  };

  const handleSaveDraft = () => {
    if (!draft.patientName.trim()) {
      toast.error('请填写患者姓名');
      return;
    }
    if (draft.items.length === 0 || !draft.items[0]?.drugName.trim()) {
      toast.error('请至少添加一种药品');
      return;
    }
    createMutation.mutate({
      prescriptionType: 'outpatient',
      patientName: draft.patientName,
      patientGender: draft.patientGender,
      patientAge: draft.patientAge,
      department: draft.department,
      diagnosis: draft.diagnosis,
      prescribingDoctor: draft.prescribingDoctor || '乐可',
      remark: draft.remark,
      items: draft.items.map(({ _key, ...rest }) => ({
        ...rest,
        subtotal: (Number(rest.quantity) || 0) * (Number(rest.unitPrice) || 0),
      })),
    });
  };

  const handleSendToPayment = (id: string) => {
    sendMutation.mutate([id]);
  };

  const handleSendDraftToPayment = () => {
    if (!draft.patientName.trim()) {
      toast.error('请填写患者姓名');
      return;
    }
    if (draft.items.length === 0 || !draft.items[0]?.drugName.trim()) {
      toast.error('请至少添加一种药品');
      return;
    }
    createMutation.mutate(
      {
        prescriptionType: 'outpatient',
        patientName: draft.patientName,
        patientGender: draft.patientGender,
        patientAge: draft.patientAge,
        department: draft.department,
        diagnosis: draft.diagnosis,
        prescribingDoctor: draft.prescribingDoctor || '乐可',
        remark: draft.remark,
        autoSendToPayment: true,
        items: draft.items.map(({ _key, ...rest }) => ({
          ...rest,
          subtotal: (Number(rest.quantity) || 0) * (Number(rest.unitPrice) || 0),
        })),
      },
      {
        onSuccess: (prescription) => {
          // autoSend 可能服务端直接置为待收费，无需再调一次
          if (prescription.status === 'draft') {
            sendPrescriptionsToPayment([prescription.id]).catch((err) =>
              logger.error('自动发送收费失败', err),
            );
          }
        },
      },
    );
  };

  const isDetailDraft = detail?.status === 'draft';

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col">
      {/* 顶部栏 */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2b6cb0] flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">门诊处方管理</h1>
            <p className="text-sm text-slate-500">医生开方 · 发送收费</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleNew}>
            <Plus className="w-4 h-4 mr-1" /> 新建处方
          </Button>
        </div>
      </div>

      {/* 患者信息搜索条 */}
      <Card className="rounded-lg shadow-sm">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者姓名 / 处方号 / 诊断"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>共 {items.length} 张处方</span>
          </div>
        </CardContent>
      </Card>

      {/* 主体：左列表 + 右编辑 */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0">
        {/* 左侧：处方列表 */}
        <Card className="w-full md:w-96 flex-shrink-0 flex flex-col rounded-lg shadow-sm overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex-shrink-0">
            <CardTitle className="text-base font-medium">处方列表</CardTitle>
          </CardHeader>
          {/* 状态 Tab */}
          <div className="flex gap-1 px-3 py-2 border-b border-slate-100 flex-shrink-0 flex-wrap">
            {STATUS_TABS.map((tab) => (
              <Button
                key={tab.key}
                size="sm"
                variant={statusTab === tab.key ? 'default' : 'ghost'}
                className="h-7 text-xs px-2"
                style={
                  statusTab === tab.key
                    ? { backgroundColor: '#2b6cb0' }
                    : undefined
                }
                onClick={() => setStatusTab(tab.key)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto">
            {isLoading && (
              <ListLoader />
            )}
            {!isLoading && items.length === 0 && (
              <div className="p-6 text-center text-sm text-slate-400">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                暂无处方数据
              </div>
            )}
            {items.map((p: HisPrescription) => (
              <button
                key={p.id}
                onClick={() => handleSelect(p.id)}
                className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors ${
                  selectedId === p.id && !isCreating
                    ? 'bg-blue-50 border-l-4 border-l-[#2b6cb0]'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-slate-500">
                    {p.prescriptionNo}
                  </span>
                  <Badge
                    className={`text-xs ${STATUS_COLORS[p.status]}`}
                    variant="secondary"
                  >
                    {STATUS_LABELS[p.status]}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 text-sm font-medium text-slate-800">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  {p.patientName}
                  <span className="text-slate-400 font-normal text-xs ml-1">
                    {p.department || ''}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1.5 text-xs text-slate-500">
                  <span>
                    药品 {p.items?.length ?? 0} 种
                  </span>
                  <span className="font-medium text-[#2b6cb0]">
                    ¥{p.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {new Date(p.createdAt).toLocaleString('zh-CN')}
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* 右侧：处方详情/编辑 */}
        <Card className="flex-1 flex flex-col rounded-lg shadow-sm overflow-hidden min-h-0">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex-shrink-0">
            <CardTitle className="text-base font-medium flex items-center justify-between">
              <span>{isCreating ? '新建门诊处方' : selectedId ? '处方详情' : '请选择处方或新建'}</span>
              {(isCreating || isDetailDraft) && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleSaveDraft}
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-1" />
                    保存草稿
                  </Button>
                  <Button
                    size="sm"
                    className="bg-[#2b6cb0] hover:bg-[#2c5282]"
                    onClick={() => {
                      if (isCreating) {
                        handleSendDraftToPayment();
                      } else if (selectedId) {
                        setSendDialogId(selectedId);
                      }
                    }}
                    disabled={createMutation.isPending || sendMutation.isPending}
                  >
                    <Send className="w-4 h-4 mr-1" />
                    发送至收费处
                  </Button>
                </div>
              )}
              {detail && !isDetailDraft && !isCreating && (
                <Badge className={`text-xs ${STATUS_COLORS[detail.status]}`}>
                  {STATUS_LABELS[detail.status]}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>

          <div className="flex-1 overflow-y-auto p-4">
            {!isCreating && !selectedId && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Pill className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-sm">请在左侧选择一张处方，或点击右上角「新建处方」</p>
              </div>
            )}

            {(isCreating || (detail && isDetailDraft) || (detail && !isDetailDraft)) && (
              <div className="space-y-4">
                {/* 患者信息 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">患者姓名</Label>
                    <Input
                      size={14 as any}
                      value={isCreating ? draft.patientName : detail?.patientName || ''}
                      onChange={(e) =>
                        isCreating && setDraft((d) => ({ ...d, patientName: e.target.value }))
                      }
                      readOnly={!isCreating && !isDetailDraft}
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">性别</Label>
                    {isCreating || isDetailDraft ? (
                      <Select
                        value={isCreating ? draft.patientGender : detail?.patientGender || '男'}
                        onValueChange={(v) =>
                          isCreating && setDraft((d) => ({ ...d, patientGender: v }))
                        }
                      >
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="男">男</SelectItem>
                          <SelectItem value="女">女</SelectItem>
                          <SelectItem value="未知">未知</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input value={detail?.patientGender || ''} readOnly className="h-9" />
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">年龄</Label>
                    <Input
                      value={isCreating ? draft.patientAge : detail?.patientAge || ''}
                      onChange={(e) =>
                        isCreating && setDraft((d) => ({ ...d, patientAge: e.target.value }))
                      }
                      readOnly={!isCreating && !isDetailDraft}
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500 mb-1 block">科室</Label>
                    <Input
                      value={isCreating ? draft.department : detail?.department || ''}
                      onChange={(e) =>
                        isCreating && setDraft((d) => ({ ...d, department: e.target.value }))
                      }
                      readOnly={!isCreating && !isDetailDraft}
                      className="h-9"
                    />
                  </div>
                </div>

                {/* 诊断 */}
                <div>
                  <Label className="text-xs text-slate-500 mb-1 block">诊断</Label>
                  {!isCreating && !isDetailDraft ? (
                    <div className="min-h-[5rem] text-sm text-slate-700 whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                      {detail?.diagnosis || '-'}
                    </div>
                  ) : (
                    <IcdSearchInput
                      value={isCreating ? draft.diagnosis : detail?.diagnosis || ''}
                      onChange={(v) =>
                        isCreating && setDraft((d) => ({ ...d, diagnosis: v }))
                      }
                      placeholder="搜索诊断名称或ICD编码"
                      rows={2}
                      enableNumbering
                    />
                  )}
                </div>

                {/* 药品明细 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm font-medium text-slate-700">
                      药品明细
                    </Label>
                    {(isCreating || isDetailDraft) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={handleAddItem}
                      >
                        <PlusCircle className="w-3.5 h-3.5 mr-1" /> 添加药品
                      </Button>
                    )}
                  </div>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-slate-50">
                            <TableHead className="text-xs">药品名称</TableHead>
                            <TableHead className="text-xs">规格</TableHead>
                            <TableHead className="text-xs">剂量</TableHead>
                            <TableHead className="text-xs">频次</TableHead>
                            <TableHead className="text-xs">用法</TableHead>
                            <TableHead className="text-xs text-right">数量</TableHead>
                            <TableHead className="text-xs text-right">单价</TableHead>
                            <TableHead className="text-xs text-right">小计</TableHead>
                            {(isCreating || isDetailDraft) && (
                              <TableHead className="text-xs text-center w-10">操作</TableHead>
                            )}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(isCreating
                            ? draft.items
                            : detail?.items || []
                          ).map((it, idx) => {
                            const item = it as DraftItem;
                            const key = item._key || String(idx);
                            const editable = isCreating || isDetailDraft;
                            return (
                              <TableRow key={key}>
                                <TableCell className="p-1">
                                  <Input
                                    value={item.drugName}
                                    onChange={(e) =>
                                      editable && handleItemChange(key, 'drugName', e.target.value)
                                    }
                                    readOnly={!editable}
                                    className="h-8 text-xs"
                                    placeholder="药品名"
                                  />
                                </TableCell>
                                <TableCell className="p-1">
                                  <Input
                                    value={item.specLabel || ''}
                                    onChange={(e) =>
                                      editable && handleItemChange(key, 'specLabel', e.target.value)
                                    }
                                    readOnly={!editable}
                                    className="h-8 text-xs w-20"
                                    placeholder="规格"
                                  />
                                </TableCell>
                                <TableCell className="p-1">
                                  <Input
                                    value={item.dosage || ''}
                                    onChange={(e) =>
                                      editable && handleItemChange(key, 'dosage', e.target.value)
                                    }
                                    readOnly={!editable}
                                    className="h-8 text-xs w-20"
                                    placeholder="剂量"
                                  />
                                </TableCell>
                                <TableCell className="p-1">
                                  <Input
                                    value={item.frequency || ''}
                                    onChange={(e) =>
                                      editable && handleItemChange(key, 'frequency', e.target.value)
                                    }
                                    readOnly={!editable}
                                    className="h-8 text-xs w-20"
                                    placeholder="频次"
                                  />
                                </TableCell>
                                <TableCell className="p-1">
                                  <Input
                                    value={item.route || ''}
                                    onChange={(e) =>
                                      editable && handleItemChange(key, 'route', e.target.value)
                                    }
                                    readOnly={!editable}
                                    className="h-8 text-xs w-20"
                                    placeholder="用法"
                                  />
                                </TableCell>
                                <TableCell className="p-1 text-right">
                                  <Input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) =>
                                      editable &&
                                      handleItemChange(key, 'quantity', Number(e.target.value))
                                    }
                                    readOnly={!editable}
                                    className="h-8 text-xs text-right w-16"
                                  />
                                </TableCell>
                                <TableCell className="p-1 text-right">
                                  <Input
                                    type="number"
                                    value={item.unitPrice || 0}
                                    onChange={(e) =>
                                      editable &&
                                      handleItemChange(key, 'unitPrice', Number(e.target.value))
                                    }
                                    readOnly={!editable}
                                    className="h-8 text-xs text-right w-20"
                                  />
                                </TableCell>
                                <TableCell className="text-right text-sm font-medium text-slate-700 w-20">
                                  ¥
                                  {(
                                    (Number(item.quantity) || 0) *
                                    (Number(item.unitPrice) || 0)
                                  ).toFixed(2)}
                                </TableCell>
                                {editable && (
                                  <TableCell className="text-center">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                                      onClick={() => handleRemoveItem(key)}
                                      disabled={
                                        (isCreating ? draft.items.length : detail?.items?.length ?? 1) <= 1
                                      }
                                      aria-label="删除药品"
                                    >
                                      <MinusCircle className="w-4 h-4" />
                                    </Button>
                                  </TableCell>
                                )}
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                  {/* 合计 */}
                  <div className="flex justify-end mt-3">
                    <div className="text-sm text-slate-600 flex items-center gap-3">
                      <span>合计：</span>
                      <span className="text-xl font-bold text-[#2b6cb0]">
                        ¥{isCreating ? totalAmount.toFixed(2) : (detail?.totalAmount ?? 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 底部操作区 */}
                {isDetailDraft && detail && (
                  <div className="pt-4 border-t border-slate-100 flex justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => setDeleteDialogId(detail.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> 删除处方
                    </Button>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleSaveDraft}
                        disabled={updateMutation.isPending}
                      >
                        <Save className="w-4 h-4 mr-1" /> 保存草稿
                      </Button>
                      <Button
                        size="sm"
                        className="bg-[#2b6cb0] hover:bg-[#2c5282]"
                        onClick={() => setSendDialogId(detail.id)}
                        disabled={sendMutation.isPending}
                      >
                        <Send className="w-4 h-4 mr-1" /> 发送至收费处
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* 删除确认对话框 */}
      <Dialog open={!!deleteDialogId} onOpenChange={(o) => !o && setDeleteDialogId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除处方</DialogTitle>
            <DialogDescription>
              删除后不可恢复，确定要删除这张草稿处方吗？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogId(null)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteDialogId && deleteMutation.mutate(deleteDialogId)}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="w-4 h-4 mr-1" /> 确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 发送收费确认对话框 */}
      <Dialog open={!!sendDialogId} onOpenChange={(o) => !o && setSendDialogId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>发送至收费处</DialogTitle>
            <DialogDescription>
              发送后处方状态变为「待收费」，确认发送吗？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendDialogId(null)}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={() => sendDialogId && handleSendToPayment(sendDialogId)}
              disabled={sendMutation.isPending}
            >
              <Send className="w-4 h-4 mr-1" /> 确认发送
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
