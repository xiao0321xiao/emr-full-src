import { useEffect, useState } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as api from '@client/src/api';
import type { HisDeposit, HisInpatient } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@client/src/components/ui/radio-group';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@client/src/components/ui/table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@client/src/components/ui/card';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Search } from 'lucide-react';
import { toast } from 'sonner';

function formatCurrency(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0.00';
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const PAYMENT_METHODS = [
  { value: 'cash', label: '现金' },
  { value: 'insurance', label: '医保' },
  { value: 'wechat', label: '微信' },
  { value: 'alipay', label: '支付宝' },
];

function getPaymentLabel(method?: string): string {
  if (!method) return '-';
  const found = PAYMENT_METHODS.find((p) => p.value === method);
  return found ? found.label : method;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function DepositPage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deposits, setDeposits] = useState<HisDeposit[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingDeposits, setLoadingDeposits] = useState(false);

  // 表单
  const [transactionType, setTransactionType] = useState<'deposit' | 'refund'>('deposit');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashierName, setCashierName] = useState('收费员');
  const [remark, setRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadInpatients = async () => {
    setLoading(true);
    try {
      const res = await api.his.listInpatients({
        page: 1,
        pageSize: 100,
        status: 'admitted',
        patientName: searchKeyword || undefined,
      });
      setInpatients(res.items);
    } catch (error) {
      logger.error('获取在院患者列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDeposits = async (inpatientId: string) => {
    setLoadingDeposits(true);
    try {
      const data = await api.his.listDeposits(inpatientId);
      setDeposits(
        data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      );
    } catch (error) {
      logger.error('获取押金记录失败', error);
    } finally {
      setLoadingDeposits(false);
    }
  };

  useEffect(() => {
    loadInpatients();
  }, [searchKeyword]);

  const handleSelectPatient = (patient: HisInpatient) => {
    setSelectedId(patient.id);
    loadDeposits(patient.id);
  };

  const handleSubmit = async () => {
    if (!selectedId) {
      toast('请先选择患者');
      return;
    }
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      toast('请输入有效金额');
      return;
    }
    setSubmitting(true);
    try {
      await api.his.createDeposit({
        inpatientId: selectedId,
        amount: amt,
        paymentMethod,
        transactionType,
        cashierName: cashierName.trim(),
        remark: remark.trim() || undefined,
      });
      setAmount('');
      setRemark('');
      await loadDeposits(selectedId);
    } catch (error) {
      logger.error('押金操作失败', error);
      toast('操作失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const totalDeposit = deposits
    .filter((d) => d.transactionType === 'deposit')
    .reduce((sum, d) => sum + d.amount, 0);
  const totalRefund = deposits
    .filter((d) => d.transactionType === 'refund')
    .reduce((sum, d) => sum + d.amount, 0);
  const balance = totalDeposit - totalRefund;

  const selectedPatient = inpatients.find((p) => p.id === selectedId);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a8a]">住院押金</h1>
        <p className="text-sm text-slate-500 mt-1">管理住院患者押金缴纳与退还</p>
      </div>

      <div className="flex gap-6">
        {/* 左侧患者列表 */}
        <div className="w-72 shrink-0">
          <Card className="rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-[#1e3a8a]">在院患者</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="relative mb-3">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="搜索患者姓名"
                  className="pl-8"
                />
              </div>
              <div className="space-y-1 max-h-[600px] overflow-y-auto">
                {loading ? (
                  <div className="text-center py-6 text-slate-500 text-sm">加载中...</div>
                ) : inpatients.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-sm">暂无患者</div>
                ) : (
                  inpatients.map((patient) => (
                    <div
                      key={patient.id}
                      onClick={() => handleSelectPatient(patient)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedId === patient.id
                          ? 'bg-[#ebf4ff] border-l-4 border-[#3182ce]'
                          : 'hover:bg-slate-50 border-l-4 border-transparent'
                      }`}
                    >
                      <div className="font-medium text-slate-800">{patient.patientName}</div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
                        <span>{patient.currentDeptName || '-'}</span>
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded">
                          {patient.bedNo || '无床'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 右侧 */}
        <div className="flex-1 space-y-6">
          {/* 押金记录 */}
          <Card className="rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-[#1e3a8a]">
                  押金记录
                  {selectedPatient && (
                    <span className="ml-3 text-sm font-normal text-slate-500">
                      {selectedPatient.patientName} · {selectedPatient.bedNo || '无床'}
                    </span>
                  )}
                </CardTitle>
                <div className="flex items-center gap-6 text-sm">
                  <div>
                    <span className="text-slate-500">累计缴纳：</span>
                    <span className="text-lg font-bold text-[#38a169] amount-nums">
                      ¥{formatCurrency(totalDeposit)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">累计退还：</span>
                    <span className="text-lg font-bold text-[#e53e3e] amount-nums">
                      ¥{formatCurrency(totalRefund)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">押金余额：</span>
                    <span
                      className={`text-lg font-bold amount-nums ${balance >= 0 ? 'text-[#3182ce]' : 'text-[#e53e3e]'}`}
                    >
                      ¥{formatCurrency(balance)}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {!selectedId ? (
                <div className="text-center py-12 text-slate-500">
                  <Wallet className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  请从左侧选择患者查看押金记录
                </div>
              ) : loadingDeposits ? (
                <div className="text-center py-8 text-slate-500">加载中...</div>
              ) : deposits.length === 0 ? (
                <div className="text-center py-8 text-slate-500">暂无押金记录</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-[#f0f7ff]">
                      <TableHead className="font-medium text-[#1e3a8a]">时间</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a]">类型</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a] text-right">金额</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a]">支付方式</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a]">经办人</TableHead>
                      <TableHead className="font-medium text-[#1e3a8a]">备注</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deposits.map((d, index) => (
                      <TableRow
                        key={d.id}
                        className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                      >
                        <TableCell>{formatTime(d.createdAt)}</TableCell>
                        <TableCell>
                          {d.transactionType === 'deposit' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-[#38a169]">
                              <ArrowDownCircle className="w-3 h-3" />
                              缴纳
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-[#e53e3e]">
                              <ArrowUpCircle className="w-3 h-3" />
                              退还
                            </span>
                          )}
                        </TableCell>
                        <TableCell
                          className={`text-right font-semibold ${
                            d.transactionType === 'deposit' ? 'text-[#38a169]' : 'text-[#e53e3e]'
                          }`}
                        >
                          {d.transactionType === 'deposit' ? '+' : '-'}¥{formatCurrency(d.amount)}
                        </TableCell>
                        <TableCell>{getPaymentLabel(d.paymentMethod)}</TableCell>
                        <TableCell>{d.cashierName || '-'}</TableCell>
                        <TableCell className="text-slate-500 max-w-[200px] truncate">
                          {d.remark || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* 押金操作表单 */}
          <Card className="rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-[#1e3a8a]">押金操作</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label>操作类型</Label>
                  <RadioGroup
                    value={transactionType}
                    onValueChange={(v) => setTransactionType(v as 'deposit' | 'refund')}
                    className="flex flex-row gap-6"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="deposit" id="type-deposit" />
                      <Label htmlFor="type-deposit" className="cursor-pointer mb-0">
                        缴纳押金
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="refund" id="type-refund" />
                      <Label htmlFor="type-refund" className="cursor-pointer mb-0">
                        退还押金
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dep-amount">金额（元）</Label>
                  <Input
                    id="dep-amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dep-payment">支付方式</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger id="dep-payment" className="w-full">
                      <SelectValue placeholder="请选择支付方式" />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_METHODS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dep-cashier">经办人</Label>
                  <Input
                    id="dep-cashier"
                    value={cashierName}
                    onChange={(e) => setCashierName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dep-remark">备注</Label>
                  <Textarea
                    id="dep-remark"
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder="请输入备注信息"
                    className="min-h-[42px]"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button
                  className={
                    transactionType === 'deposit'
                      ? 'bg-[#38a169] hover:bg-[#2f855a] text-white px-8'
                      : 'bg-[#e53e3e] hover:bg-[#c53030] text-white px-8'
                  }
                  onClick={handleSubmit}
                  disabled={submitting || !selectedId}
                >
                  {submitting ? '提交中...' : transactionType === 'deposit' ? '确认缴纳' : '确认退还'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
