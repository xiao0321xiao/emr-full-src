import { useState } from 'react';
import { toast } from 'sonner';
import {
  Pill,
  Plus,
  Trash2,
  Search,
  X,
  Calculator,
  Printer,
  Send,
  Minus,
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
import { DoctorSignature } from '@client/src/components/DoctorSignature';

interface PrescriptionDrug {
  id: string;
  name: string;
  spec: string;
  dosage: string;
  usage: string;
  frequency: string;
  days: number;
  quantity: number;
  unit: string;
  price: number;
}

const DRUG_DATABASE = [
  { name: '阿司匹林肠溶片', spec: '100mg*30片', price: 18.5, unit: '盒' },
  { name: '阿托伐他汀钙片', spec: '40mg*7片', price: 56.0, unit: '盒' },
  { name: '硝苯地平控释片', spec: '30mg*7片', price: 32.8, unit: '盒' },
  { name: '二甲双胍缓释片', spec: '0.5g*60片', price: 28.6, unit: '盒' },
  { name: '替格瑞洛片', spec: '90mg*14片', price: 128.0, unit: '盒' },
  { name: '单硝酸异山梨酯缓释片', spec: '60mg*14片', price: 45.0, unit: '盒' },
  { name: '格列美脲片', spec: '2mg*30片', price: 22.5, unit: '盒' },
  { name: '贝那普利片', spec: '10mg*14片', price: 38.0, unit: '盒' },
  { name: '美托洛尔缓释片', spec: '47.5mg*7片', price: 18.8, unit: '盒' },
  { name: '氢氯吡格雷片', spec: '75mg*7片', price: 68.0, unit: '盒' },
  { name: '奥美拉唑肠溶胶囊', spec: '20mg*14粒', price: 25.6, unit: '盒' },
  { name: '氨溴索口服溶液', spec: '100ml', price: 19.9, unit: '瓶' },
];

export default function EmrPrescriptionPage() {
  const [search, setSearch] = useState('');
  const [drugs, setDrugs] = useState<PrescriptionDrug[]>([
    { id: '1', name: '阿司匹林肠溶片', spec: '100mg*30片', dosage: '100mg', usage: '口服', frequency: '每日一次', days: 30, quantity: 1, unit: '盒', price: 18.5 },
    { id: '2', name: '阿托伐他汀钙片', spec: '40mg*7片', dosage: '40mg', usage: '口服', frequency: '每晚一次', days: 14, quantity: 2, unit: '盒', price: 56.0 },
    { id: '3', name: '硝苯地平控释片', spec: '30mg*7片', dosage: '30mg', usage: '口服', frequency: '每日一次', days: 14, quantity: 2, unit: '盒', price: 32.8 },
  ]);
  const [showResults, setShowResults] = useState(false);

  const filteredDrugs = DRUG_DATABASE.filter(
    (d) => d.name.includes(search) && search.length > 0
  );

  const totalPrice = drugs.reduce((sum, d) => sum + d.price * d.quantity, 0);

  const addDrug = (drug: typeof DRUG_DATABASE[0]) => {
    const newDrug: PrescriptionDrug = {
      id: `d-${Date.now()}`,
      name: drug.name,
      spec: drug.spec,
      dosage: '',
      usage: '口服',
      frequency: '每日一次',
      days: 7,
      quantity: 1,
      unit: drug.unit,
      price: drug.price,
    };
    setDrugs((prev) => [...prev, newDrug]);
    setSearch('');
    setShowResults(false);
    toast.success(`已添加 ${drug.name}`);
  };

  const removeDrug = (id: string) => {
    setDrugs((prev) => prev.filter((d) => d.id !== id));
  };

  const updateDrug = (id: string, field: keyof PrescriptionDrug, value: string | number) => {
    setDrugs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const handleSubmit = () => {
    if (drugs.length === 0) {
      toast.error('请先添加药品');
      return;
    }
    toast.success('处方已开具并发送到药房');
  };

  const handlePrint = () => {
    toast.info('正在准备打印处方...');
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">处方开具</h2>
            <p className="text-sm text-slate-500">
              王建国 · 男 · 62岁 · 心内科 · 门诊处方
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印处方
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" />
            开具处方
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 左侧：药品搜索 + 处方列表 */}
        <div className="lg:col-span-2 space-y-4">
          {/* 药品搜索 */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">添加药品</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowResults(e.target.value.length > 0);
                  }}
                  onFocus={() => search && setShowResults(true)}
                  className="pl-9"
                  placeholder="搜索药品名称..."
                />
              </div>
              {showResults && (
                <div className="mt-2 border border-slate-200 rounded-lg max-h-60 overflow-y-auto">
                  {filteredDrugs.length > 0 ? (
                    filteredDrugs.map((drug, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between px-3 py-2 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                        onClick={() => addDrug(drug)}
                      >
                        <div>
                          <div className="text-sm font-medium text-slate-800">{drug.name}</div>
                          <div className="text-xs text-slate-500">{drug.spec}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-emerald-600 font-medium">¥{drug.price.toFixed(2)}/{drug.unit}</span>
                          <Button size="sm" variant="default" className="h-7 text-xs">
                            <Plus className="w-3.5 h-3.5 mr-0.5" />添加
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-6 text-center text-slate-400 text-sm">未找到匹配药品</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 处方列表 */}
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base">处方明细（{drugs.length}）</CardTitle>
              {drugs.length > 0 && (
                <Button size="sm" variant="ghost" onClick={() => setDrugs([])} className="text-red-500 h-7">
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  清空
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {drugs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  <Pill className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  暂无药品，请从上方搜索添加
                </div>
              ) : (
                <div className="space-y-3 p-4">
                  {drugs.map((drug, idx) => (
                    <Card key={drug.id} className="border-slate-200">
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="bg-blue-50 text-blue-600 border-0 text-xs">
                              {idx + 1}
                            </Badge>
                            <span className="font-medium text-slate-800">{drug.name}</span>
                            <span className="text-xs text-slate-500">{drug.spec}</span>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeDrug(drug.id)}
                            className="h-6 w-6 p-0 text-slate-400 hover:text-red-500"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-xs">
                          <div>
                            <label className="text-slate-400">剂量</label>
                            <Input
                              value={drug.dosage}
                              onChange={(e) => updateDrug(drug.id, 'dosage', e.target.value)}
                              className="h-7 text-xs"
                              placeholder="如 100mg"
                            />
                          </div>
                          <div>
                            <label className="text-slate-400">用法</label>
                            <Select value={drug.usage} onValueChange={(v) => updateDrug(drug.id, 'usage', v)}>
                              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="口服">口服</SelectItem>
                                <SelectItem value="舌下含服">舌下含服</SelectItem>
                                <SelectItem value="皮下注射">皮下注射</SelectItem>
                                <SelectItem value="肌内注射">肌内注射</SelectItem>
                                <SelectItem value="静脉滴注">静脉滴注</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="text-slate-400">频次</label>
                            <Select value={drug.frequency} onValueChange={(v) => updateDrug(drug.id, 'frequency', v)}>
                              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="每日一次">每日一次</SelectItem>
                                <SelectItem value="每日两次">每日两次</SelectItem>
                                <SelectItem value="每日三次">每日三次</SelectItem>
                                <SelectItem value="每晚一次">每晚一次</SelectItem>
                                <SelectItem value="必要时">必要时</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className="text-slate-400">天数</label>
                            <Input
                              type="number"
                              value={drug.days}
                              onChange={(e) => updateDrug(drug.id, 'days', parseInt(e.target.value) || 1)}
                              className="h-7 text-xs"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">数量：</span>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 w-6 p-0"
                              onClick={() => updateDrug(drug.id, 'quantity', Math.max(1, drug.quantity - 1))}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="text-sm font-medium w-8 text-center">{drug.quantity}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 w-6 p-0"
                              onClick={() => updateDrug(drug.id, 'quantity', drug.quantity + 1)}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                            <span className="text-xs text-slate-500">{drug.unit}</span>
                          </div>
                          <span className="text-sm font-medium text-emerald-600">
                            ¥{(drug.price * drug.quantity).toFixed(2)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 右侧：处方信息 + 合计 */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">处方信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">处方类型</span>
                <span className="text-slate-800">门诊处方</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">处方编号</span>
                <span className="text-slate-800">RX{Date.now().toString().slice(-8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">开具日期</span>
                <span className="text-slate-800">{new Date().toLocaleDateString('zh-CN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">药品总数</span>
                <span className="text-slate-800">{drugs.length} 种</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-emerald-200 bg-emerald-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="w-4 h-4 text-emerald-600" />
                费用合计
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">药品费用</span>
                  <span className="text-slate-700">¥{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">诊疗费</span>
                  <span className="text-slate-700">¥0.00</span>
                </div>
                <div className="border-t border-emerald-200 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-700">合计金额</span>
                    <span className="text-xl font-bold text-emerald-600">¥{totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-3 px-4 flex justify-end">
              <DoctorSignature doctorName="乐可" showImage />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
