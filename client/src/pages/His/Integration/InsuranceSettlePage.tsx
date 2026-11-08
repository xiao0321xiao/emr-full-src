import { useState, useEffect, useMemo } from 'react';
import { ShieldCheck, Calculator, CreditCard, FileText, Plus, Trash2, Edit, Eye, X, Check, Settings, Pill, Stethoscope } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@client/src/components/ui/table';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';

const SETTLEMENTS_KEY = 'his_insurance_settlements';
const CATALOG_KEY = 'his_insurance_catalog';
const POLICY_KEY = 'his_insurance_policy';

interface SettlementDetail {
  name: string;
  amount: number;
  ratio: number;
  pay: number;
}

interface SettlementRecord {
  id: string;
  no: string;
  patientName: string;
  insuranceType: string;
  insuranceTypeLabel: string;
  totalAmount: number;
  insurancePay: number;
  selfPay: number;
  status: 'success' | 'pending' | 'failed';
  settleTime: string;
  details: SettlementDetail[];
}

interface CatalogItem {
  id: string;
  name: string;
  type: 'drug' | 'treatment';  // 药品/诊疗
  insuranceType: '甲类' | '乙类' | '丙类';
  ratio: number;
  unit?: string;
  price?: number;
}

interface InsurancePolicy {
  deductible: number;       // 起付线
  ceiling: number;          // 封顶线
  urbanRatio: number;       // 职工医保报销比例
  residentRatio: number;    // 居民医保报销比例
  ruralRatio: number;       // 新农合报销比例
  drugRatioA: number;       // 甲类药报销比例
  drugRatioB: number;       // 乙类药报销比例
  drugRatioC: number;       // 丙类药报销比例
}

const DEFAULT_POLICY: InsurancePolicy = {
  deductible: 500,
  ceiling: 200000,
  urbanRatio: 0.75,
  residentRatio: 0.6,
  ruralRatio: 0.5,
  drugRatioA: 1,
  drugRatioB: 0.8,
  drugRatioC: 0,
};

const DEFAULT_CATALOG: CatalogItem[] = [
  { id: 'c1', name: '阿莫西林胶囊', type: 'drug', insuranceType: '甲类', ratio: 1, unit: '盒', price: 15.8 },
  { id: 'c2', name: '头孢呋辛酯片', type: 'drug', insuranceType: '乙类', ratio: 0.8, unit: '盒', price: 45.0 },
  { id: 'c3', name: '布洛芬缓释胶囊', type: 'drug', insuranceType: '甲类', ratio: 1, unit: '盒', price: 28.5 },
  { id: 'c4', name: '血常规', type: 'treatment', insuranceType: '甲类', ratio: 1, unit: '项', price: 25 },
  { id: 'c5', name: '肝功能全套', type: 'treatment', insuranceType: '乙类', ratio: 0.8, unit: '项', price: 120 },
  { id: 'c6', name: '心电图', type: 'treatment', insuranceType: '甲类', ratio: 1, unit: '次', price: 30 },
  { id: 'c7', name: 'CT检查', type: 'treatment', insuranceType: '乙类', ratio: 0.7, unit: '部位', price: 380 },
  { id: 'c8', name: '奥美拉唑注射液', type: 'drug', insuranceType: '乙类', ratio: 0.85, unit: '支', price: 35.6 },
  { id: 'c9', name: '人血白蛋白', type: 'drug', insuranceType: '丙类', ratio: 0, unit: '瓶', price: 580 },
  { id: 'c10', name: '手术-阑尾炎切除术', type: 'treatment', insuranceType: '甲类', ratio: 0.85, unit: '次', price: 2800 },
];

const INSURANCE_TYPES = [
  { value: 'urban', label: '职工医保' },
  { value: 'resident', label: '居民医保' },
  { value: 'rural', label: '新农合' },
];

function loadSettlements(): SettlementRecord[] {
  try {
    const raw = localStorage.getItem(SETTLEMENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function saveSettlements(list: SettlementRecord[]) {
  localStorage.setItem(SETTLEMENTS_KEY, JSON.stringify(list));
}

function loadCatalog(): CatalogItem[] {
  try {
    const raw = localStorage.getItem(CATALOG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_CATALOG;
}

function saveCatalog(list: CatalogItem[]) {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(list));
}

function loadPolicy(): InsurancePolicy {
  try {
    const raw = localStorage.getItem(POLICY_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return DEFAULT_POLICY;
}

function savePolicy(policy: InsurancePolicy) {
  localStorage.setItem(POLICY_KEY, JSON.stringify(policy));
}

function genSettleNo(): string {
  const d = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `YB${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
}

export default function InsuranceSettlePage() {
  const [tab, setTab] = useState('simulate');
  const [patientId, setPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [totalAmount, setTotalAmount] = useState('');
  const [insuranceType, setInsuranceType] = useState('urban');
  const [result, setResult] = useState<{
    total: number;
    insurancePay: number;
    selfPay: number;
    detail: SettlementDetail[];
  } | null>(null);

  // 结算记录
  const [settlements, setSettlements] = useState<SettlementRecord[]>([]);
  const [detailDialog, setDetailDialog] = useState<{ open: boolean; record: SettlementRecord | null }>({ open: false, record: null });

  // 医保目录
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [catalogTab, setCatalogTab] = useState<'all' | 'drug' | 'treatment'>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogEditDialog, setCatalogEditDialog] = useState<{
    open: boolean;
    item: CatalogItem | null;
    isNew: boolean;
  }>({ open: false, item: null, isNew: false });
  const [catalogForm, setCatalogForm] = useState({
    name: '',
    type: 'drug' as CatalogItem['type'],
    insuranceType: '甲类' as CatalogItem['insuranceType'],
    ratio: 0,
    unit: '',
    price: '',
  });

  // 政策配置
  const [policy, setPolicy] = useState<InsurancePolicy>(DEFAULT_POLICY);
  const [policyEditing, setPolicyEditing] = useState(false);

  useEffect(() => {
    setSettlements(loadSettlements());
    setCatalog(loadCatalog());
    setPolicy(loadPolicy());
  }, []);

  const handlePatientSelect = (p: Patient) => {
    setPatientId(p.id);
    setSelectedPatient(p);
  };

  const handleSimulate = () => {
    const total = parseFloat(totalAmount) || 0;
    if (total <= 0) {
      toast('请输入有效费用金额');
      return;
    }

    // 按比例分类模拟（实际应按明细计算）
    const baseRatio = insuranceType === 'urban' ? policy.urbanRatio :
      insuranceType === 'resident' ? policy.residentRatio : policy.ruralRatio;

    // 扣除起付线
    const deductible = policy.deductible;
    const eligible = Math.max(0, total - deductible);
    // 封顶限制
    const capped = Math.min(eligible, policy.ceiling);

    const detail: SettlementDetail[] = [
      { name: '药品费用（甲类）', amount: total * 0.2, ratio: policy.drugRatioA * baseRatio, pay: total * 0.2 * policy.drugRatioA * baseRatio },
      { name: '药品费用（乙类）', amount: total * 0.2, ratio: policy.drugRatioB * baseRatio, pay: total * 0.2 * policy.drugRatioB * baseRatio },
      { name: '检查费用', amount: total * 0.3, ratio: baseRatio * 0.9, pay: total * 0.3 * baseRatio * 0.9 },
      { name: '治疗费用', amount: total * 0.2, ratio: baseRatio * 0.85, pay: total * 0.2 * baseRatio * 0.85 },
      { name: '床位费用', amount: total * 0.1, ratio: baseRatio * 0.95, pay: total * 0.1 * baseRatio * 0.95 },
    ].map((d) => ({
      ...d,
      amount: Math.round(d.amount * 100) / 100,
      pay: Math.round(d.pay * 100) / 100,
      ratio: Math.round(d.ratio * 1000) / 1000,
    }));

    const insurancePay = Math.min(
      capped,
      detail.reduce((sum, d) => sum + d.pay, 0)
    );
    const finalPay = Math.round(insurancePay * 100) / 100;

    setResult({
      total,
      insurancePay: finalPay,
      selfPay: Math.round((total - finalPay) * 100) / 100,
      detail,
    });
    toast('医保结算模拟完成');
  };

  const handleSettle = () => {
    if (!result) return;
    const record: SettlementRecord = {
      id: `set_${Date.now()}`,
      no: genSettleNo(),
      patientName: selectedPatient?.name || '未命名患者',
      insuranceType,
      insuranceTypeLabel: INSURANCE_TYPES.find((t) => t.value === insuranceType)?.label || '',
      totalAmount: result.total,
      insurancePay: result.insurancePay,
      selfPay: result.selfPay,
      status: 'success',
      settleTime: new Date().toISOString(),
      details: result.detail,
    };
    const updated = [record, ...settlements];
    setSettlements(updated);
    saveSettlements(updated);
    toast('结算成功，已保存记录');
    setResult(null);
  };

  const handleDeleteSettlement = async (record: SettlementRecord) => {
    if (!(await showConfirm(`确定要删除结算记录「${record.no}」吗？此操作不可撤销。`))) return;
    const updated = settlements.filter((s) => s.id !== record.id);
    setSettlements(updated);
    saveSettlements(updated);
    toast('已删除');
  };

  // 目录相关
  const filteredCatalog = useMemo(() => {
    let list = catalog;
    if (catalogTab !== 'all') {
      list = list.filter((c) => c.type === catalogTab);
    }
    if (catalogSearch.trim()) {
      const kw = catalogSearch.toLowerCase().trim();
      list = list.filter((c) => c.name.toLowerCase().includes(kw));
    }
    return list;
  }, [catalog, catalogTab, catalogSearch]);

  const openCatalogEdit = (item: CatalogItem | null) => {
    setCatalogEditDialog({
      open: true,
      item,
      isNew: !item,
    });
    if (item) {
      setCatalogForm({
        name: item.name,
        type: item.type,
        insuranceType: item.insuranceType,
        ratio: item.ratio,
        unit: item.unit || '',
        price: item.price?.toString() || '',
      });
    } else {
      setCatalogForm({
        name: '',
        type: 'drug',
        insuranceType: '甲类',
        ratio: 1,
        unit: '',
        price: '',
      });
    }
  };

  const handleCatalogSave = () => {
    if (!catalogForm.name.trim()) {
      toast('请输入名称');
      return;
    }
    const ratio = catalogForm.ratio;
    if (ratio < 0 || ratio > 1) {
      toast('报销比例必须在 0-1 之间');
      return;
    }

    if (catalogEditDialog.isNew) {
      const newItem: CatalogItem = {
        id: `cat_${Date.now()}`,
        name: catalogForm.name.trim(),
        type: catalogForm.type,
        insuranceType: catalogForm.insuranceType,
        ratio,
        unit: catalogForm.unit.trim() || undefined,
        price: catalogForm.price ? parseFloat(catalogForm.price) : undefined,
      };
      const updated = [...catalog, newItem];
      setCatalog(updated);
      saveCatalog(updated);
      toast('已添加');
    } else if (catalogEditDialog.item) {
      const updated = catalog.map((c) =>
        c.id === catalogEditDialog.item!.id
          ? {
              ...c,
              name: catalogForm.name.trim(),
              type: catalogForm.type,
              insuranceType: catalogForm.insuranceType,
              ratio,
              unit: catalogForm.unit.trim() || undefined,
              price: catalogForm.price ? parseFloat(catalogForm.price) : undefined,
            }
          : c
      );
      setCatalog(updated);
      saveCatalog(updated);
      toast('已更新');
    }
    setCatalogEditDialog({ open: false, item: null, isNew: false });
  };

  const handleCatalogDelete = async (item: CatalogItem) => {
    if (!(await showConfirm(`确定要删除「${item.name}」吗？`))) return;
    const updated = catalog.filter((c) => c.id !== item.id);
    setCatalog(updated);
    saveCatalog(updated);
    toast('已删除');
  };

  // 政策相关
  const handlePolicySave = () => {
    savePolicy(policy);
    setPolicyEditing(false);
    toast('政策配置已保存');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">医保结算</h1>
          <p className="text-sm text-slate-500 mt-1">医保费用模拟结算、目录管理与政策配置</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="simulate">模拟结算</TabsTrigger>
              <TabsTrigger value="records">
                结算记录
                <Badge variant="secondary" className="ml-2">{settlements.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="catalog">医保目录</TabsTrigger>
              <TabsTrigger value="policy">政策配置</TabsTrigger>
            </TabsList>

            <TabsContent value="simulate">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-0 shadow-none bg-slate-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-blue-600" />
                      结算参数
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="patient-id">患者</Label>
                      <PatientSelect
                        patientType="all"
                        value={patientId}
                        onChange={handlePatientSelect}
                        placeholder="搜索患者姓名/住院号/门诊号"
                      />
                      {selectedPatient && (
                        <div className="text-xs text-slate-500 mt-1">
                          {selectedPatient.gender} · {selectedPatient.age}岁 · {selectedPatient.department || '-'}
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label>医保类型</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {INSURANCE_TYPES.map((t) => (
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
                        placeholder="请输入总费用"
                      />
                    </div>
                    <div className="text-xs text-slate-500 bg-blue-50 rounded p-2 space-y-1">
                      <div>起付线：¥{policy.deductible.toLocaleString()} · 封顶线：¥{policy.ceiling.toLocaleString()}</div>
                      <div>报销比例：{((insuranceType === 'urban' ? policy.urbanRatio :
                        insuranceType === 'resident' ? policy.residentRatio : policy.ruralRatio) * 100).toFixed(0)}%</div>
                    </div>
                    <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleSimulate}>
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
                            <span className="text-lg font-bold text-slate-800 amount-nums">¥{result.total.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">起付线扣除</span>
                            <span className="text-slate-500">¥{policy.deductible.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">医保支付</span>
                            <span className="text-lg font-bold text-green-600 amount-nums">¥{result.insurancePay.toFixed(2)}</span>
                          </div>
                          <div className="border-t pt-2 flex justify-between items-center">
                            <span className="text-slate-600 font-medium">个人自付</span>
                            <span className="text-xl font-bold text-red-500 amount-nums">¥{result.selfPay.toFixed(2)}</span>
                          </div>
                          <div className="text-xs text-slate-400 text-center">
                            实际报销比例：{((result.insurancePay / result.total) * 100).toFixed(1)}%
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

                        <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleSettle}>
                          <Check className="w-4 h-4 mr-2" />
                          确认结算并保存
                        </Button>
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
              {settlements.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">暂无结算记录</p>
                  <p className="text-xs text-slate-400 mt-1">模拟结算后可保存到记录</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {settlements.map((item) => (
                    <div key={item.id} className="flex items-center p-3 rounded-lg border hover:bg-slate-50">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-700">{item.patientName}</span>
                          <Badge className="bg-blue-50 text-blue-600 text-xs">{item.insuranceTypeLabel}</Badge>
                          <code className="text-xs text-slate-400">{item.no}</code>
                        </div>
                        <div className="text-sm text-slate-500 mt-1">
                          总费用 ¥{item.totalAmount.toFixed(2)} · 医保支付 ¥{item.insurancePay.toFixed(2)} · 自付 ¥{item.selfPay.toFixed(2)}
                        </div>
                      </div>
                      <div className="text-right mr-3">
                        <Badge className={
                          item.status === 'success' ? 'bg-green-100 text-green-700' :
                          item.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }>
                          {item.status === 'success' ? '结算成功' : item.status === 'pending' ? '处理中' : '结算失败'}
                        </Badge>
                        <div className="text-xs text-slate-400 mt-1">
                          {item.settleTime.slice(0, 16).replace('T', ' ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setDetailDialog({ open: true, record: item })}>
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          详情
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSettlement(item)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="catalog">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-1 max-w-md">
                    <Input
                      placeholder="搜索目录名称..."
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Tabs value={catalogTab} onValueChange={(v) => setCatalogTab(v as 'all' | 'drug' | 'treatment')}>
                      <TabsList>
                        <TabsTrigger value="all">全部</TabsTrigger>
                        <TabsTrigger value="drug">
                          <Pill className="w-3.5 h-3.5 mr-1" />
                          药品
                        </TabsTrigger>
                        <TabsTrigger value="treatment">
                          <Stethoscope className="w-3.5 h-3.5 mr-1" />
                          诊疗
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                    <Button size="sm" onClick={() => openCatalogEdit(null)} className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4 mr-1" />
                      添加
                    </Button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>名称</TableHead>
                        <TableHead>类型</TableHead>
                        <TableHead>医保分类</TableHead>
                        <TableHead className="text-center">报销比例</TableHead>
                        <TableHead className="text-right">参考价</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCatalog.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                            暂无数据
                          </TableCell>
                        </TableRow>
                      )}
                      {filteredCatalog.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {item.type === 'drug' ? '药品' : '诊疗'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={
                              item.insuranceType === '甲类' ? 'bg-green-100 text-green-700' :
                              item.insuranceType === '乙类' ? 'bg-amber-100 text-amber-700' :
                              'bg-red-100 text-red-700'
                            }>
                              {item.insuranceType}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            {(item.ratio * 100).toFixed(0)}%
                          </TableCell>
                          <TableCell className="text-right">
                            {item.price ? `¥${item.price.toFixed(2)}` : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="sm" onClick={() => openCatalogEdit(item)}>
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCatalogDelete(item)}
                                className="text-red-500 hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="policy">
              <div className="max-w-2xl mx-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-medium text-slate-700 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-blue-600" />
                    医保政策参数配置
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => policyEditing ? handlePolicySave() : setPolicyEditing(true)}
                  >
                    {policyEditing ? <><Check className="w-4 h-4 mr-1" />保存</> : <><Edit className="w-4 h-4 mr-1" />编辑</>}
                  </Button>
                </div>
                <Card className="border border-slate-200 shadow-sm">
                  <CardContent className="pt-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>起付线（元）</Label>
                        <Input
                          type="number"
                          value={policy.deductible}
                          onChange={(e) => setPolicy({ ...policy, deductible: Number(e.target.value) || 0 })}
                          disabled={!policyEditing}
                          className={!policyEditing ? 'bg-slate-50' : ''}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>封顶线（元/年）</Label>
                        <Input
                          type="number"
                          value={policy.ceiling}
                          onChange={(e) => setPolicy({ ...policy, ceiling: Number(e.target.value) || 0 })}
                          disabled={!policyEditing}
                          className={!policyEditing ? 'bg-slate-50' : ''}
                        />
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="text-sm font-medium text-slate-700 mb-3">人群报销比例</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <Label>职工医保</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={policy.urbanRatio}
                            onChange={(e) => setPolicy({ ...policy, urbanRatio: parseFloat(e.target.value) || 0 })}
                            disabled={!policyEditing}
                            className={!policyEditing ? 'bg-slate-50' : ''}
                          />
                          <div className="text-xs text-slate-400 text-right">{(policy.urbanRatio * 100).toFixed(0)}%</div>
                        </div>
                        <div className="space-y-1.5">
                          <Label>居民医保</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={policy.residentRatio}
                            onChange={(e) => setPolicy({ ...policy, residentRatio: parseFloat(e.target.value) || 0 })}
                            disabled={!policyEditing}
                            className={!policyEditing ? 'bg-slate-50' : ''}
                          />
                          <div className="text-xs text-slate-400 text-right">{(policy.residentRatio * 100).toFixed(0)}%</div>
                        </div>
                        <div className="space-y-1.5">
                          <Label>新农合</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={policy.ruralRatio}
                            onChange={(e) => setPolicy({ ...policy, ruralRatio: parseFloat(e.target.value) || 0 })}
                            disabled={!policyEditing}
                            className={!policyEditing ? 'bg-slate-50' : ''}
                          />
                          <div className="text-xs text-slate-400 text-right">{(policy.ruralRatio * 100).toFixed(0)}%</div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="text-sm font-medium text-slate-700 mb-3">药品分类报销比例</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-green-700">甲类药</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={policy.drugRatioA}
                            onChange={(e) => setPolicy({ ...policy, drugRatioA: parseFloat(e.target.value) || 0 })}
                            disabled={!policyEditing}
                            className={!policyEditing ? 'bg-slate-50' : ''}
                          />
                          <div className="text-xs text-slate-400 text-right">{(policy.drugRatioA * 100).toFixed(0)}%</div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-amber-700">乙类药</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={policy.drugRatioB}
                            onChange={(e) => setPolicy({ ...policy, drugRatioB: parseFloat(e.target.value) || 0 })}
                            disabled={!policyEditing}
                            className={!policyEditing ? 'bg-slate-50' : ''}
                          />
                          <div className="text-xs text-slate-400 text-right">{(policy.drugRatioB * 100).toFixed(0)}%</div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-red-700">丙类药</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={policy.drugRatioC}
                            onChange={(e) => setPolicy({ ...policy, drugRatioC: parseFloat(e.target.value) || 0 })}
                            disabled={!policyEditing}
                            className={!policyEditing ? 'bg-slate-50' : ''}
                          />
                          <div className="text-xs text-slate-400 text-right">{(policy.drugRatioC * 100).toFixed(0)}%</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 结算详情弹窗 */}
      <Dialog open={detailDialog.open} onOpenChange={(o) => setDetailDialog({ open: o, record: null })}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>结算明细</DialogTitle>
          </DialogHeader>
          {detailDialog.record && (
            <div className="space-y-4">
              <div className="bg-blue-50/50 rounded-lg p-3 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">结算单号</span>
                  <span className="font-mono text-slate-700">{detailDialog.record.no}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">患者姓名</span>
                  <span className="font-medium text-slate-700">{detailDialog.record.patientName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">医保类型</span>
                  <Badge className="bg-blue-50 text-blue-600 text-xs">{detailDialog.record.insuranceTypeLabel}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">结算时间</span>
                  <span className="text-slate-700">
                    {detailDialog.record.settleTime.slice(0, 16).replace('T', ' ')}
                  </span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="text-xs font-medium">费用项目</TableHead>
                      <TableHead className="text-xs font-medium text-right">金额</TableHead>
                      <TableHead className="text-xs font-medium text-center">报销比例</TableHead>
                      <TableHead className="text-xs font-medium text-right">报销金额</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detailDialog.record.details.map((d, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="text-sm">{d.name}</TableCell>
                        <TableCell className="text-sm text-right">¥{d.amount.toFixed(2)}</TableCell>
                        <TableCell className="text-sm text-center">{(d.ratio * 100).toFixed(0)}%</TableCell>
                        <TableCell className="text-sm text-right text-green-600 font-medium">¥{d.pay.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="px-4 py-3 bg-slate-50 border-t space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">总费用</span>
                    <span className="font-medium text-slate-800">¥{detailDialog.record.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">医保支付</span>
                    <span className="font-medium text-green-600">¥{detailDialog.record.insurancePay.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base border-t pt-1 mt-1">
                    <span className="font-medium text-slate-700">个人自付</span>
                    <span className="font-bold text-red-500">¥{detailDialog.record.selfPay.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialog({ open: false, record: null })}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 目录编辑弹窗 */}
      <Dialog open={catalogEditDialog.open} onOpenChange={(o) => setCatalogEditDialog({ open: o, item: null, isNew: false })}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{catalogEditDialog.isNew ? '添加目录项目' : '编辑目录项目'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>项目名称 <span className="text-red-500">*</span></Label>
              <Input
                value={catalogForm.name}
                onChange={(e) => setCatalogForm({ ...catalogForm, name: e.target.value })}
                placeholder="请输入名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>类型</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={`flex-1 py-2 px-3 rounded-md text-sm border transition-colors ${
                      catalogForm.type === 'drug'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => setCatalogForm({ ...catalogForm, type: 'drug' })}
                  >
                    药品
                  </button>
                  <button
                    type="button"
                    className={`flex-1 py-2 px-3 rounded-md text-sm border transition-colors ${
                      catalogForm.type === 'treatment'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => setCatalogForm({ ...catalogForm, type: 'treatment' })}
                  >
                    诊疗
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>医保分类</Label>
                <div className="flex gap-2">
                  {(['甲类', '乙类', '丙类'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`flex-1 py-2 px-2 rounded-md text-xs border transition-colors ${
                        catalogForm.insuranceType === c
                          ? c === '甲类' ? 'border-green-500 bg-green-50 text-green-700' :
                            c === '乙类' ? 'border-amber-500 bg-amber-50 text-amber-700' :
                            'border-red-500 bg-red-50 text-red-700'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      onClick={() => setCatalogForm({ ...catalogForm, insuranceType: c })}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>报销比例（0-1）</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={catalogForm.ratio}
                  onChange={(e) => setCatalogForm({ ...catalogForm, ratio: parseFloat(e.target.value) || 0 })}
                />
                <div className="text-xs text-slate-400 text-right">{(catalogForm.ratio * 100).toFixed(0)}%</div>
              </div>
              <div className="space-y-1.5">
                <Label>单位</Label>
                <Input
                  value={catalogForm.unit}
                  onChange={(e) => setCatalogForm({ ...catalogForm, unit: e.target.value })}
                  placeholder="盒/次/项..."
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>参考价格（元）</Label>
              <Input
                type="number"
                value={catalogForm.price}
                onChange={(e) => setCatalogForm({ ...catalogForm, price: e.target.value })}
                placeholder="可选"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCatalogEditDialog({ open: false, item: null, isNew: false })}>
              取消
            </Button>
            <Button onClick={handleCatalogSave} className="bg-blue-600 hover:bg-blue-700">
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
