import { useState } from 'react';
import { ShieldCheck, Calculator, Search, CreditCard, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { Badge } from '@client/src/components/ui/badge';
import { Label } from '@client/src/components/ui/label';
import { toast } from 'sonner';

export default function InsuranceSettlePage() {
  const [tab, setTab] = useState('simulate');
  const [patientId, setPatientId] = useState('');
  const [totalAmount, setTotalAmount] = useState('1280.50');
  const [insuranceType, setInsuranceType] = useState('urban');
  const [result, setResult] = useState<{
    total: number;
    insurancePay: number;
    selfPay: number;
    detail: { name: string; amount: number; ratio: number; pay: number }[];
  } | null>(null);

  const handleSimulate = () => {
    const total = parseFloat(totalAmount) || 0;
    const detail = [
      { name: '药品费用', amount: total * 0.35, ratio: 0.75, pay: total * 0.35 * 0.75 },
      { name: '检查费用', amount: total * 0.3, ratio: 0.7, pay: total * 0.3 * 0.7 },
      { name: '治疗费用', amount: total * 0.25, ratio: 0.8, pay: total * 0.25 * 0.8 },
      { name: '床位费用', amount: total * 0.1, ratio: 0.9, pay: total * 0.1 * 0.9 },
    ];
    const insurancePay = detail.reduce((sum, d) => sum + d.pay, 0);
    setResult({
      total,
      insurancePay: Math.round(insurancePay * 100) / 100,
      selfPay: Math.round((total - insurancePay) * 100) / 100,
      detail: detail.map((d) => ({
        ...d,
        amount: Math.round(d.amount * 100) / 100,
        pay: Math.round(d.pay * 100) / 100,
      })),
    });
    toast.success('医保结算模拟完成');
  };

  const recentSettlements = [
    { id: '1', no: 'YB20261021001', patientName: '张大爷', type: '职工医保', total: 2580.00, insurancePay: 1935.00, selfPay: 645.00, status: 'success', time: '2026-10-21 10:30' },
    { id: '2', no: 'YB20261021002', patientName: '李阿姨', type: '居民医保', total: 890.50, insurancePay: 534.30, selfPay: 356.20, status: 'success', time: '2026-10-21 09:45' },
    { id: '3', no: 'YB20261021003', patientName: '王师傅', type: '职工医保', total: 5600.00, insurancePay: 4200.00, selfPay: 1400.00, status: 'pending', time: '2026-10-21 09:20' },
    { id: '4', no: 'YB20261020001', patientName: '赵女士', type: '新农合', total: 1250.00, insurancePay: 750.00, selfPay: 500.00, status: 'success', time: '2026-10-20 16:30' },
    { id: '5', no: 'YB20261020002', patientName: '陈先生', type: '职工医保', total: 3200.00, insurancePay: 2400.00, selfPay: 800.00, status: 'failed', time: '2026-10-20 14:15' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">医保结算</h1>
          <p className="text-sm text-slate-500 mt-1">医保费用模拟结算与接口对接</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="simulate">模拟结算</TabsTrigger>
              <TabsTrigger value="records">结算记录</TabsTrigger>
              <TabsTrigger value="catalog">医保目录</TabsTrigger>
              <TabsTrigger value="policy">政策配置</TabsTrigger>
            </TabsList>

            <TabsContent value="simulate">
              <div className="grid grid-cols-2 gap-6">
                <Card className="border-0 shadow-none bg-slate-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-blue-600" />
                      结算参数
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="patient-id">患者ID/身份证号</Label>
                      <Input
                        id="patient-id"
                        placeholder="请输入患者ID或身份证号"
                        value={patientId}
                        onChange={(e) => setPatientId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="insurance-type">医保类型</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: 'urban', label: '职工医保' },
                          { value: 'resident', label: '居民医保' },
                          { value: 'rural', label: '新农合' },
                        ].map((t) => (
                          <button
                            key={t.value}
                            className={`p-2 rounded-md text-sm border transition-colors ${
                              insuranceType === t.value
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                            }`}
                            onClick={() => setInsuranceType(t.value)}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="total-amount">医疗总费用（元）</Label>
                      <Input
                        id="total-amount"
                        type="number"
                        value={totalAmount}
                        onChange={(e) => setTotalAmount(e.target.value)}
                      />
                    </div>
                    <Button className="w-full" onClick={handleSimulate}>
                      <CreditCard className="w-4 h-4 mr-2" />
                      开始模拟结算
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-none bg-slate-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-green-600" />
                      结算结果
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {result ? (
                      <div className="space-y-4">
                        <div className="bg-white rounded-lg p-4 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">医疗总费用</span>
                            <span className="text-lg font-bold text-slate-800">¥{result.total.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">医保支付</span>
                            <span className="text-lg font-bold text-green-600">¥{result.insurancePay.toFixed(2)}</span>
                          </div>
                          <div className="border-t pt-2 flex justify-between items-center">
                            <span className="text-slate-600 font-medium">个人自付</span>
                            <span className="text-xl font-bold text-red-500">¥{result.selfPay.toFixed(2)}</span>
                          </div>
                          <div className="text-xs text-slate-400 text-center">
                            报销比例：{((result.insurancePay / result.total) * 100).toFixed(1)}%
                          </div>
                        </div>

                        <div className="bg-white rounded-lg p-4">
                          <h4 className="text-sm font-medium text-slate-700 mb-3">费用明细</h4>
                          <div className="space-y-2">
                            {result.detail.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm">
                                <span className="text-slate-600">{item.name}</span>
                                <div className="flex items-center gap-3 text-right">
                                  <span className="text-slate-500 w-20">¥{item.amount.toFixed(2)}</span>
                                  <span className="text-slate-400 w-16">报销{(item.ratio * 100).toFixed(0)}%</span>
                                  <span className="text-green-600 font-medium w-20">¥{item.pay.toFixed(2)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 text-slate-400">
                        <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>输入费用后点击模拟结算</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="records">
              <div className="space-y-3">
                {recentSettlements.map((item) => (
                  <div key={item.id} className="flex items-center p-3 rounded-lg border hover:bg-slate-50">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-700">{item.patientName}</span>
                        <Badge className="bg-blue-50 text-blue-600 text-xs">{item.type}</Badge>
                        <code className="text-xs text-slate-400">{item.no}</code>
                      </div>
                      <div className="text-sm text-slate-500 mt-1">
                        总费用 ¥{item.total.toFixed(2)} · 医保支付 ¥{item.insurancePay.toFixed(2)} · 自付 ¥{item.selfPay.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right mr-4">
                      <Badge className={
                        item.status === 'success' ? 'bg-green-100 text-green-700' :
                        item.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }>
                        {item.status === 'success' ? '结算成功' : item.status === 'pending' ? '处理中' : '结算失败'}
                      </Badge>
                      <div className="text-xs text-slate-400 mt-1">{item.time}</div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <FileText className="w-4 h-4 mr-1" />
                      详情
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="catalog">
              <div className="text-center py-12 text-slate-500">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>医保目录 - 功能建设中</p>
              </div>
            </TabsContent>

            <TabsContent value="policy">
              <div className="text-center py-12 text-slate-500">
                <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>政策配置 - 功能建设中</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
