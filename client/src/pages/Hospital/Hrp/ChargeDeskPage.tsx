import { useState } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  Wallet,
  Search,
  User,
  CheckCircle,
  Clock,
  Pill,
  Stethoscope,
  CreditCard,
  Receipt,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Checkbox } from '@client/src/components/ui/checkbox';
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
import { Label } from '@client/src/components/ui/label';
import {
  listPrescriptions,
  confirmPrescriptionPayment,
  listExamRequests,
  confirmExamPayment,
} from '@client/src/api/his';
import type { HisPrescription, HisExamRequest } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

type ChargeType = 'prescription' | 'exam' | 'all';
type ChargeTab = 'pending' | 'paid';

interface ChargeItem {
  id: string;
  no: string;
  type: 'prescription' | 'exam';
  patientName: string;
  department: string;
  itemName: string;
  itemCount: number;
  amount: number;
  doctor: string;
  createdAt: string;
}

export default function ChargeDeskPage() {
  const queryClient = useQueryClient();
  const [chargeType, setChargeType] = useState<ChargeType>('prescription');
  const [chargeTab, setChargeTab] = useState<ChargeTab>('pending');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('wechat');
  const [confirmOpen, setConfirmOpen] = useState(false);

  // 处方列表（待收费 / 已收费）
  const { data: rxData, isLoading: rxLoading } = useQuery({
    queryKey: ['charge-prescriptions', chargeTab, search],
    queryFn: () =>
      listPrescriptions({
        page: 1,
        pageSize: 100,
        status: chargeTab === 'pending' ? 'pending_payment' : 'paid',
        keyword: search || undefined,
        prescriptionType: 'outpatient',
      }),
    enabled: chargeType !== 'exam',
  });

  // 检查申请列表（待收费 / 已收费）
  const { data: examData, isLoading: examLoading } = useQuery({
    queryKey: ['charge-exams', chargeTab, search],
    queryFn: () =>
      listExamRequests({
        status: chargeTab === 'pending' ? 'pending' : 'paid',
      }),
    enabled: chargeType !== 'prescription',
  });

  // 构造收费条目
  const items: ChargeItem[] = chargeType === 'exam'
    ? (examData ?? []).map((e: HisExamRequest) => ({
        id: e.id,
        no: e.id.slice(0, 12),
        type: 'exam' as const,
        patientName: e.patientName || '未知患者',
        department: e.department || '',
        itemName: e.examItem,
        itemCount: 1,
        amount: e.amount ?? 0,
        doctor: e.orderingDoctor || '',
        createdAt: e.id,
      }))
    : (rxData?.items ?? []).map((p: HisPrescription) => ({
        id: p.id,
        no: p.prescriptionNo,
        type: 'prescription' as const,
        patientName: p.patientName,
        department: p.department || '',
        itemName: p.diagnosis || '门诊处方',
        itemCount: p.items?.length ?? 0,
        amount: p.totalAmount,
        doctor: p.prescribingDoctor || '',
        createdAt: p.createdAt,
      }));

  const isListLoading = chargeType === 'exam' ? examLoading : rxLoading;
  const isPending = chargeTab === 'pending';
  const totalAmount = items
    .filter((i) => selectedIds.includes(i.id))
    .reduce((sum, i) => sum + i.amount, 0);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === items.length && items.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i.id));
    }
  };

  const confirmMutation = useMutation({
    mutationFn: (ids: string[]) =>
      chargeType === 'exam'
        ? confirmExamPayment(ids, paymentMethod, '收费员')
        : confirmPrescriptionPayment({
            prescriptionIds: ids,
            paymentMethod,
            cashierName: '收费员',
            autoSendToPharmacy: true,
          }),
    retry: false,
    onSuccess: (res) => {
      if (chargeType === 'exam') {
        queryClient.invalidateQueries({ queryKey: ['charge-exams'] });
        toast.success(`已确认收费：${res.updatedCount ?? 0} 项检查`);
      } else {
        queryClient.invalidateQueries({ queryKey: ['charge-prescriptions'] });
        toast.success(`已确认收费：${res.updatedCount ?? 0} 张处方`);
      }
      setConfirmOpen(false);
      setSelectedIds([]);
    },
    onError: (err) => {
      logger.error('确认收费失败', err);
      toast.error('确认收费失败');
    },
  });

  const handleConfirmCharge = () => {
    if (selectedIds.length === 0) {
      toast.error('请先选择要收费的单据');
      return;
    }
    setConfirmOpen(true);
  };

  const handleSubmitCharge = () => {
    confirmMutation.mutate(selectedIds);
  };

  return (
    <div className="space-y-4">
      {/* 顶部标题 */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2b6cb0] flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">收费处</h1>
            <p className="text-sm text-slate-500">门诊收费 · 确认支付</p>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500 rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Receipt className="w-4 h-4 text-blue-500" />
              今日待收费
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {items.filter((i) => i.type === 'prescription').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">张处方</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500 rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="w-4 h-4 text-amber-500" />
              待收金额
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              ¥{items.reduce((s, i) => s + i.amount, 0).toFixed(2)}
            </div>
            <div className="text-xs text-slate-400 mt-1">合计</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500 rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              已选
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {selectedIds.length}
            </div>
            <div className="text-xs text-slate-400 mt-1">张单据</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500 rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CreditCard className="w-4 h-4 text-purple-500" />
              已选金额
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              ¥{totalAmount.toFixed(2)}
            </div>
            <div className="text-xs text-slate-400 mt-1">应收</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          {/* 类型 Tab */}
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={chargeType === 'prescription' ? 'default' : 'ghost'}
              className="h-8 text-xs"
              style={chargeType === 'prescription' ? { backgroundColor: '#2b6cb0' } : undefined}
              onClick={() => {
                setChargeType('prescription');
                setSelectedIds([]);
              }}
            >
              <Pill className="w-3.5 h-3.5 mr-1" /> 处方收费
            </Button>
            <Button
              size="sm"
              variant={chargeType === 'exam' ? 'default' : 'ghost'}
              className="h-8 text-xs"
              style={chargeType === 'exam' ? { backgroundColor: '#2b6cb0' } : undefined}
              onClick={() => {
                setChargeType('exam');
                setSelectedIds([]);
              }}
            >
              <Stethoscope className="w-3.5 h-3.5 mr-1" /> 检查收费
            </Button>
            <Button
              size="sm"
              variant={chargeType === 'all' ? 'default' : 'ghost'}
              className="h-8 text-xs"
              style={chargeType === 'all' ? { backgroundColor: '#2b6cb0' } : undefined}
              onClick={() => {
                setChargeType('all');
                setSelectedIds([]);
              }}
            >
              全部
            </Button>
          </div>

          <div className="h-6 w-px bg-slate-200" />

          {/* 待收费/已收费 Tab */}
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={chargeTab === 'pending' ? 'default' : 'ghost'}
              className="h-8 text-xs"
              style={chargeTab === 'pending' ? { backgroundColor: '#dd6b20' } : undefined}
              onClick={() => {
                setChargeTab('pending');
                setSelectedIds([]);
              }}
            >
              待收费
            </Button>
            <Button
              size="sm"
              variant={chargeTab === 'paid' ? 'default' : 'ghost'}
              className="h-8 text-xs"
              style={chargeTab === 'paid' ? { backgroundColor: '#38a169' } : undefined}
              onClick={() => {
                setChargeTab('paid');
                setSelectedIds([]);
              }}
            >
              已收费
            </Button>
          </div>

          <div className="h-6 w-px bg-slate-200" />

          <div className="relative flex-1 min-w-[200px] max-w-md ml-auto">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者 / 处方号 / 检查项目"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden rounded-lg shadow-sm">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            {isPending ? '待收费单据' : '已收费历史'}
            <Badge variant="secondary" className="text-xs">
              共 {items.length} 条
            </Badge>
          </CardTitle>
          {isPending && (
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              size="sm"
              onClick={handleConfirmCharge}
              disabled={selectedIds.length === 0 || confirmMutation.isPending}
            >
              <CreditCard className="w-4 h-4 mr-1" />
              确认收费 ({selectedIds.length})
            </Button>
          )}
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                {isPending && (
                  <TableHead className="w-10">
                    <Checkbox
                      checked={
                        items.length > 0 && selectedIds.length === items.length
                      }
                      onCheckedChange={toggleSelectAll}
                      aria-label="全选"
                    />
                  </TableHead>
                )}
                <TableHead>单据号</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>项目</TableHead>
                <TableHead className="text-center">数量</TableHead>
                <TableHead>医生</TableHead>
                <TableHead className="text-right">金额</TableHead>
                <TableHead>开单时间</TableHead>
                {!isPending && <TableHead>支付方式</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isListLoading && (
                <TableRow>
                  <TableCell
                    colSpan={isPending ? 10 : 10}
                    className="text-center py-8 text-slate-400 text-sm"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!rxLoading && !examLoading && items.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={isPending ? 10 : 10}
                    className="text-center py-8 text-slate-400 text-sm"
                  >
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
              {items.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50">
                  {isPending && (
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={() => toggleSelect(item.id)}
                        aria-label={`选择 ${item.no}`}
                      />
                    </TableCell>
                  )}
                  <TableCell className="font-mono text-xs text-slate-600">
                    {item.no}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${
                        item.type === 'prescription'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {item.type === 'prescription' ? '处方' : '检查'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {item.patientName}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.department}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[200px]">
                    <div className="truncate" title={item.itemName}>
                      {item.itemName}
                    </div>
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-700">
                    {item.itemCount}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{item.doctor}</TableCell>
                  <TableCell className="text-right text-sm font-medium text-slate-800">
                    ¥{item.amount.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString('zh-CN')}
                  </TableCell>
                  {!isPending && (
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        微信支付
                      </Badge>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {isPending && items.length > 0 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <div className="text-sm text-slate-600">
              已选择 <span className="font-medium text-[#2b6cb0]">{selectedIds.length}</span> 条，
              合计 <span className="font-bold text-[#2b6cb0]">¥{totalAmount.toFixed(2)}</span>
            </div>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              size="sm"
              onClick={handleConfirmCharge}
              disabled={selectedIds.length === 0 || confirmMutation.isPending}
            >
              <CreditCard className="w-4 h-4 mr-1" />
              确认收费
            </Button>
          </div>
        )}
      </Card>

      {/* 收费确认对话框 */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认收费</DialogTitle>
            <DialogDescription>
              共 {selectedIds.length} 张单据，合计 ¥{totalAmount.toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-sm text-slate-600 mb-2 block">支付方式</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="w-full h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wechat">微信支付</SelectItem>
                  <SelectItem value="alipay">支付宝</SelectItem>
                  <SelectItem value="cash">现金</SelectItem>
                  <SelectItem value="card">银行卡</SelectItem>
                  <SelectItem value="medical_insurance">医保支付</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
              <p>收费后将自动发送至下游：</p>
              <p className="mt-1 text-xs text-blue-600">
                • 处方 → 药房（待发药）<br />
                • 检查 → 对应检查科室
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              取消
            </Button>
            <Button
              className="bg-[#2b6cb0] hover:bg-[#2c5282]"
              onClick={handleSubmitCharge}
              disabled={confirmMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              确认收费 ¥{totalAmount.toFixed(2)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
