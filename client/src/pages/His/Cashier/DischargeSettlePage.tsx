import { useEffect, useMemo, useState } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as api from '@client/src/api';
import type { HisFeeRecord, HisInpatient, HisDeposit } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@client/src/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import { Search, CalendarDays, Pill, Stethoscope, Microscope, FlaskConical, BedDouble, DollarSign, Wallet, ArrowUpRight, ArrowDownRight, CheckCircle2 } from 'lucide-react';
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

function getTodayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function DischargeSettlePage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [feeRecords, setFeeRecords] = useState<HisFeeRecord[]>([]);
  const [deposits, setDeposits] = useState<HisDeposit[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // 结算表单
  const [settleDate, setSettleDate] = useState(getTodayStr());
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashierName, setCashierName] = useState('收费员');
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [settled, setSettled] = useState(false);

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

  const loadPatientData = async (inpatientId: string) => {
    setLoadingData(true);
    try {
      const [feeData, depositData] = await Promise.all([
        api.his.listFeeRecords({ sourceType: 'inpatient', inpatientId }),
        api.his.listDeposits(inpatientId),
      ]);
      setFeeRecords(feeData);
      setDeposits(depositData);
    } catch (error) {
      logger.error('获取患者费用数据失败', error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadInpatients();
  }, [searchKeyword]);

  const handleSelectPatient = (patient: HisInpatient) => {
    setSelectedId(patient.id);
    setSettled(false);
    loadPatientData(patient.id);
  };

  const selectedPatient = inpatients.find((p) => p.id === selectedId);

  const costSummary = useMemo(() => {
    const summary: { bed: number; drug: number; treatment: number; exam: number; lab: number; other: number } = {
      bed: 0,
      drug: 0,
      treatment: 0,
      exam: 0,
      lab: 0,
      other: 0,
    };
    for (const r of feeRecords) {
      if (summary[r.feeType] !== undefined) {
        summary[r.feeType] += r.amount;
      } else {
        summary.other += r.amount;
      }
    }
    const total = feeRecords.reduce((sum, r) => sum + r.amount, 0);
    const totalDeposit = deposits
      .filter((d) => d.transactionType === 'deposit')
      .reduce((sum, d) => sum + d.amount, 0);
    const totalRefund = deposits
      .filter((d) => d.transactionType === 'refund')
      .reduce((sum, d) => sum + d.amount, 0);
    const depositBalance = totalDeposit - totalRefund;
    const diff = total - depositBalance;

    const admissionDate = selectedPatient?.admissionDate
      ? new Date(selectedPatient.admissionDate)
      : new Date();
    const dischargeDate = new Date(settleDate);
    const days = Math.max(
      1,
      Math.ceil((dischargeDate.getTime() - admissionDate.getTime()) / (1000 * 60 * 60 * 24))
    );

    return {
      ...summary,
      total,
      depositBalance,
      diff,
      days,
    };
  }, [feeRecords, deposits, selectedPatient, settleDate]);

  const handleSettle = async () => {
    if (!selectedId || !selectedPatient) return;
    setSubmitting(true);
    try {
      await api.his.dischargeInpatient(selectedId, {
        dischargeDate: settleDate,
        dischargeDiagnosis: selectedPatient.diagnosis,
      });
      setSettled(true);
      setShowConfirm(false);
      // 重新加载列表，患者已出院
      loadInpatients();
    } catch (error) {
      logger.error('出院结算失败', error);
      toast('结算失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const statCards = [
    { label: '总住院天数', value: `${costSummary.days} 天`, icon: CalendarDays, color: 'text-[#3182ce] bg-blue-50' },
    { label: '床位费合计', value: `¥${formatCurrency(costSummary.bed)}`, icon: BedDouble, color: 'text-[#3182ce] bg-blue-50' },
    { label: '药费合计', value: `¥${formatCurrency(costSummary.drug)}`, icon: Pill, color: 'text-[#38a169] bg-green-50' },
    { label: '治疗费合计', value: `¥${formatCurrency(costSummary.treatment)}`, icon: Stethoscope, color: 'text-[#805ad5] bg-purple-50' },
    { label: '检查费合计', value: `¥${formatCurrency(costSummary.exam)}`, icon: Microscope, color: 'text-[#dd6b20] bg-orange-50' },
    { label: '化验费合计', value: `¥${formatCurrency(costSummary.lab)}`, icon: FlaskConical, color: 'text-[#d69e2e] bg-yellow-50' },
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a8a]">出院结算</h1>
        <p className="text-sm text-slate-500 mt-1">办理患者出院结算，核算费用与押金</p>
      </div>

      {/* 顶部患者选择 */}
      <Card className="rounded-lg shadow-sm mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-[#1e3a8a]">选择患者</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="relative max-w-md">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索在院患者姓名"
              className="pl-8"
            />
          </div>
          {inpatients.length > 0 && (
            <div className="mt-3 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {loading ? (
                <div className="col-span-full text-center py-4 text-sm text-slate-500">搜索中...</div>
              ) : (
                inpatients.slice(0, 12).map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => handleSelectPatient(patient)}
                    className={`p-2.5 rounded-lg cursor-pointer text-sm transition-all border ${
                      selectedId === patient.id
                        ? 'bg-[#ebf4ff] border-[#3182ce] text-[#1e3a8a] font-medium'
                        : 'bg-white border-slate-200 hover:border-[#3182ce] hover:bg-[#f7fafc]'
                    }`}
                  >
                    <div className="truncate">{patient.patientName}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {patient.bedNo || '无床'}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
          {selectedPatient && (
            <div className="mt-3 p-3 bg-[#f0f7ff] rounded-lg flex items-center justify-between">
              <div>
                <span className="font-semibold text-[#1e3a8a] text-base">
                  {selectedPatient.patientName}
                </span>
                <span className="text-sm text-slate-600 ml-3">
                  {selectedPatient.currentDeptName} · {selectedPatient.bedNo}
                </span>
                {selectedPatient.diagnosis && (
                  <span className="text-sm text-slate-500 ml-3">
                    诊断：{selectedPatient.diagnosis}
                  </span>
                )}
              </div>
              {settled && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-green-50 text-[#38a169] font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  已结算出院
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedId && (
        <>
          {/* 费用汇总卡片 */}
          <Card className="rounded-lg shadow-sm mb-6">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-[#1e3a8a]">费用汇总</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingData ? (
                <ListLoader />
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
                    {statCards.map((card) => {
                      const Icon = card.icon;
                      return (
                        <div key={card.label} className="p-4 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`p-1.5 rounded-md ${card.color.split(' ')[1]}`}>
                              <Icon className={`w-4 h-4 ${card.color.split(' ')[0]}`} />
                            </div>
                            <span className="text-xs text-slate-500">{card.label}</span>
                          </div>
                          <div className={`text-lg font-bold ${card.color.split(' ')[0]}`}>
                            {card.value}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-5 bg-[#1e3a8a] text-white rounded-lg">
                      <div className="text-sm opacity-80 mb-1">总费用</div>
                      <div className="text-3xl font-bold tabular-nums whitespace-nowrap amount-nums">¥{formatCurrency(costSummary.total)}</div>
                    </div>
                    <div className="p-5 bg-[#3182ce] text-white rounded-lg">
                      <div className="flex items-center gap-2 text-sm opacity-80 mb-1">
                        <Wallet className="w-4 h-4" />
                        已交押金
                      </div>
                      <div className="text-3xl font-bold amount-nums">
                        ¥{formatCurrency(costSummary.depositBalance)}
                      </div>
                    </div>
                    <div
                      className={`p-5 text-white rounded-lg ${
                        costSummary.diff >= 0 ? 'bg-[#e53e3e]' : 'bg-[#38a169]'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm opacity-80 mb-1">
                        {costSummary.diff >= 0 ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4" />
                        )}
                        {costSummary.diff >= 0 ? '应补金额' : '应退金额'}
                      </div>
                      <div className="text-3xl font-bold amount-nums">
                        ¥{formatCurrency(Math.abs(costSummary.diff))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* 结算表单 */}
          <Card className="rounded-lg shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-[#1e3a8a]">出院结算</CardTitle>
            </CardHeader>
            <CardContent>
              {settled ? (
                <div className="py-12 text-center">
                  <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-[#38a169]" />
                  <div className="text-xl font-semibold text-slate-800 mb-2">结算完成</div>
                  <div className="text-slate-500">
                    患者 {selectedPatient?.patientName} 已办理出院结算
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="settle-date">结算日期</Label>
                      <Input
                        id="settle-date"
                        type="date"
                        value={settleDate}
                        onChange={(e) => setSettleDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="settle-payment">支付方式</Label>
                      <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                        <SelectTrigger id="settle-payment" className="w-full">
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
                      <Label htmlFor="settle-cashier">经办人</Label>
                      <Input
                        id="settle-cashier"
                        value={cashierName}
                        onChange={(e) => setCashierName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-[#f0f7ff] rounded-lg flex items-center justify-between">
                    <div className="text-sm text-slate-600">
                      结算后患者状态将变为<span className="font-medium text-[#1e3a8a]">「已出院」</span>
                      ，此操作不可撤销。
                    </div>
                    <Button
                      className="bg-[#e53e3e] hover:bg-[#c53030] text-white px-8"
                      onClick={() => setShowConfirm(true)}
                      disabled={submitting || !selectedId}
                    >
                      <DollarSign className="w-4 h-4" />
                      确认结算出院
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!selectedId && (
        <Card className="rounded-lg shadow-sm">
          <CardContent className="py-12 text-center text-slate-500">
            请从上方选择患者进行出院结算
          </CardContent>
        </Card>
      )}

      {/* 结算确认弹窗 */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认出院结算</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  确认对患者 <span className="font-semibold text-slate-800">{selectedPatient?.patientName}</span>{' '}
                  执行出院结算吗？
                </p>
                <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">总费用</span>
                    <span className="font-medium tabular-nums whitespace-nowrap">¥{formatCurrency(costSummary.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">已交押金</span>
                    <span className="font-medium">¥{costSummary.depositBalance.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-slate-500">
                      {costSummary.diff >= 0 ? '应补金额' : '应退金额'}
                    </span>
                    <span
                      className={`font-bold ${
                        costSummary.diff >= 0 ? 'text-[#e53e3e]' : 'text-[#38a169]'
                      }`}
                    >
                      ¥{Math.abs(costSummary.diff).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">支付方式</span>
                    <span>{getPaymentLabel(paymentMethod)}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  结算后患者状态将变为「已出院」，此操作不可撤销。
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#e53e3e] hover:bg-[#c53030] text-white"
              onClick={(e) => {
                e.preventDefault();
                handleSettle();
              }}
              disabled={submitting}
            >
              {submitting ? '结算中...' : '确认结算'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
