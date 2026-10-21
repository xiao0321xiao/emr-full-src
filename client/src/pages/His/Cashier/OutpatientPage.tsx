import { useEffect, useState } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as api from '@client/src/api';
import type { HisFeeRecord } from '@shared/api.interface';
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
import {
  DollarSign,
  Receipt,
  Stethoscope,
  Pill,
  Microscope,
  FlaskConical,
  MoreHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';

const FEE_TYPES = [
  { value: 'registration', label: '挂号费', icon: Stethoscope },
  { value: 'consultation', label: '诊查费', icon: Stethoscope },
  { value: 'treatment', label: '治疗费', icon: Receipt },
  { value: 'drug', label: '药费', icon: Pill },
  { value: 'exam', label: '检查费', icon: Microscope },
  { value: 'lab', label: '化验费', icon: FlaskConical },
  { value: 'other', label: '其他', icon: MoreHorizontal },
];

const PAYMENT_METHODS = [
  { value: 'cash', label: '现金' },
  { value: 'insurance', label: '医保' },
  { value: 'wechat', label: '微信' },
  { value: 'alipay', label: '支付宝' },
];

function getFeeTypeLabel(feeType: string): string {
  const found = FEE_TYPES.find((f) => f.value === feeType);
  return found ? found.label : feeType;
}

function getPaymentLabel(method?: string): string {
  if (!method) return '-';
  const found = PAYMENT_METHODS.find((p) => p.value === method);
  return found ? found.label : method;
}

function formatTime(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function OutpatientPage() {
  const [patientName, setPatientName] = useState('');
  const [feeType, setFeeType] = useState('registration');
  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashierName, setCashierName] = useState('收费员');
  const [records, setRecords] = useState<HisFeeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const data: HisFeeRecord[] = await api.his.listFeeRecords({
        sourceType: 'outpatient',
      });
      const today = new Date();
      const todayStr = today.toDateString();
      const todayRecords = data.filter((r) => {
        const d = r.paidAt || r.id ? new Date(r.paidAt || Date.now()) : new Date();
        return d.toDateString() === todayStr;
      });
      setRecords(todayRecords.sort((a, b) => {
        const ta = a.paidAt ? new Date(a.paidAt).getTime() : 0;
        const tb = b.paidAt ? new Date(b.paidAt).getTime() : 0;
        return tb - ta;
      }));
    } catch (error) {
      logger.error('获取门诊收费记录失败', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleSubmit = async () => {
    if (!patientName.trim()) {
      toast('请输入患者姓名');
      return;
    }
    if (!itemName.trim()) {
      toast('请输入收费项目名称');
      return;
    }
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      toast('请输入有效金额');
      return;
    }
    setSubmitting(true);
    try {
      await api.his.createFeeRecord({
        sourceType: 'outpatient',
        feeType,
        itemName: itemName.trim(),
        amount: amt,
        paymentMethod,
        cashierName: cashierName.trim(),
        remark: patientName.trim(),
      });
      setPatientName('');
      setItemName('');
      setAmount('');
      await loadRecords();
    } catch (error) {
      logger.error('门诊收费录入失败', error);
      toast('收费录入失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const totalCount = records.length;
  const totalAmount = records.reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1e3a8a]">门诊收费</h1>
        <p className="text-sm text-slate-500 mt-1">录入门诊收费项目，查看今日收费流水</p>
      </div>

      {/* 收费录入表单 */}
      <Card className="rounded-lg shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-[#1e3a8a]">收费录入</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="patientName">患者姓名</Label>
              <Input
                id="patientName"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="请输入患者姓名"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feeType">收费类型</Label>
              <Select value={feeType} onValueChange={setFeeType}>
                <SelectTrigger id="feeType" className="w-full">
                  <SelectValue placeholder="请选择收费类型" />
                </SelectTrigger>
                <SelectContent>
                  {FEE_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="itemName">收费项目名称</Label>
              <Input
                id="itemName"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="如：普通门诊挂号、血常规"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">金额（元）</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">支付方式</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger id="paymentMethod" className="w-full">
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
              <Label htmlFor="cashierName">收费员</Label>
              <Input
                id="cashierName"
                value={cashierName}
                onChange={(e) => setCashierName(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <Button
              className="bg-[#3182ce] hover:bg-[#2b6cb0] text-white px-8"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <DollarSign className="w-4 h-4" />
              {submitting ? '提交中...' : '确认收费'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 今日收费流水 */}
      <Card className="rounded-lg shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-[#1e3a8a]">今日收费流水</CardTitle>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">今日总笔数：</span>
                <span className="text-xl font-bold text-[#3182ce]">{totalCount}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">今日总金额：</span>
                <span className="text-xl font-bold text-[#e53e3e]">
                  ¥{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-slate-500">加载中...</div>
          ) : records.length === 0 ? (
            <div className="text-center py-8 text-slate-500">今日暂无收费记录</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-[#f0f7ff]">
                  <TableHead className="font-medium text-[#1e3a8a]">时间</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">患者</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">收费类型</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">项目</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a] text-right">金额</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">支付方式</TableHead>
                  <TableHead className="font-medium text-[#1e3a8a]">收费员</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record, index) => (
                  <TableRow
                    key={record.id}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                  >
                    <TableCell>{formatTime(record.paidAt)}</TableCell>
                    <TableCell className="font-medium">{record.remark || '-'}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-[#3182ce]">
                        {getFeeTypeLabel(record.feeType)}
                      </span>
                    </TableCell>
                    <TableCell>{record.itemName}</TableCell>
                    <TableCell className="text-right font-semibold text-[#e53e3e]">
                      ¥{record.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>{getPaymentLabel(record.paymentMethod)}</TableCell>
                    <TableCell>{record.cashierName || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
