import { useEffect, useState, useMemo } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as api from '@client/src/api';
import type { HisFeeRecord } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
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
  Trash2,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { FEE_ITEMS, FEE_CATEGORIES, type FeeItem } from '@client/src/data/fee-items';
import { showConfirm } from '@lark-apaas/client-toolkit';

interface PatientOption {
  id: string;
  name: string;
  gender: 'male' | 'female';
  age: string;
  department: string;
  medicalRecordNo: string;
  patientType: 'outpatient' | 'inpatient';
  visitNo: string;
}

interface FeeLineItem {
  id: string;
  itemKey: string;
  itemName: string;
  category: string;
  categoryLabel: string;
  price: number;
  unit: string;
  quantity: number;
  subtotal: number;
}

const MOCK_PATIENTS: PatientOption[] = [
  { id: 'p1', name: '张伟', gender: 'male', age: '45', department: '内科', medicalRecordNo: 'MR20240001', patientType: 'outpatient', visitNo: 'MZ0001' },
  { id: 'p2', name: '李娜', gender: 'female', age: '32', department: '妇产科', medicalRecordNo: 'MR20240002', patientType: 'outpatient', visitNo: 'MZ0002' },
  { id: 'p3', name: '王强', gender: 'male', age: '58', department: '心血管内科', medicalRecordNo: 'MR20240003', patientType: 'inpatient', visitNo: 'ZY0001' },
  { id: 'p4', name: '刘芳', gender: 'female', age: '28', department: '皮肤科', medicalRecordNo: 'MR20240004', patientType: 'outpatient', visitNo: 'MZ0004' },
  { id: 'p5', name: '陈明', gender: 'male', age: '36', department: '骨科', medicalRecordNo: 'MR20240005', patientType: 'inpatient', visitNo: 'ZY0002' },
  { id: 'p6', name: '赵丽', gender: 'female', age: '42', department: '内分泌科', medicalRecordNo: 'MR20240006', patientType: 'outpatient', visitNo: 'MZ0006' },
  { id: 'p7', name: '孙浩', gender: 'male', age: '50', department: '消化内科', medicalRecordNo: 'MR20240007', patientType: 'inpatient', visitNo: 'ZY0003' },
  { id: 'p8', name: '周洁', gender: 'female', age: '38', department: '呼吸内科', medicalRecordNo: 'MR20240008', patientType: 'outpatient', visitNo: 'MZ0008' },
  { id: 'p9', name: '吴敏', gender: 'female', age: '29', department: '儿科', medicalRecordNo: 'MR20240009', patientType: 'outpatient', visitNo: 'MZ0009' },
  { id: 'p10', name: '郑涛', gender: 'male', age: '47', department: '神经内科', medicalRecordNo: 'MR20240010', patientType: 'inpatient', visitNo: 'ZY0004' },
  { id: 'p11', name: '黄秀英', gender: 'female', age: '63', department: '心内科', medicalRecordNo: 'MR20240011', patientType: 'inpatient', visitNo: 'ZY0005' },
  { id: 'p12', name: '林建国', gender: 'male', age: '55', department: '普外科', medicalRecordNo: 'MR20240012', patientType: 'inpatient', visitNo: 'ZY0006' },
  { id: 'p13', name: '何美玲', gender: 'female', age: '41', department: '眼科', medicalRecordNo: 'MR20240013', patientType: 'outpatient', visitNo: 'MZ0013' },
  { id: 'p14', name: '罗大伟', gender: 'male', age: '33', department: '耳鼻喉科', medicalRecordNo: 'MR20240014', patientType: 'outpatient', visitNo: 'MZ0014' },
  { id: 'p15', name: '谢红梅', gender: 'female', age: '37', department: '口腔科', medicalRecordNo: 'MR20240015', patientType: 'outpatient', visitNo: 'MZ0015' },
  { id: 'p16', name: '韩志强', gender: 'male', age: '60', department: '肿瘤科', medicalRecordNo: 'MR20240016', patientType: 'inpatient', visitNo: 'ZY0007' },
  { id: 'p17', name: '冯晓燕', gender: 'female', age: '26', department: '妇科', medicalRecordNo: 'MR20240017', patientType: 'outpatient', visitNo: 'MZ0017' },
  { id: 'p18', name: '于志刚', gender: 'male', age: '49', department: '泌尿外科', medicalRecordNo: 'MR20240018', patientType: 'inpatient', visitNo: 'ZY0008' },
  { id: 'p19', name: '董丽娟', gender: 'female', age: '52', department: '风湿免疫科', medicalRecordNo: 'MR20240019', patientType: 'outpatient', visitNo: 'MZ0019' },
  { id: 'p20', name: '梁建华', gender: 'male', age: '44', department: '胸外科', medicalRecordNo: 'MR20240020', patientType: 'inpatient', visitNo: 'ZY0009' },
];

const PAYMENT_METHODS = [
  { value: 'cash', label: '现金' },
  { value: 'wechat', label: '微信' },
  { value: 'alipay', label: '支付宝' },
  { value: 'insurance', label: '医保卡' },
];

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

function getCategoryLabel(category: string): string {
  const found = FEE_CATEGORIES.find((c) => c.value === category);
  return found ? found.label : category;
}

export default function OutpatientPage() {
  // 患者搜索
  const [patientQuery, setPatientQuery] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);

  // 收费项目搜索
  const [itemQuery, setItemQuery] = useState('');
  const [showItemDropdown, setShowItemDropdown] = useState(false);
  const [selectedItem, setSelectedItem] = useState<FeeItem | null>(null);
  const [quantity, setQuantity] = useState(1);

  // 收费明细
  const [feeItems, setFeeItems] = useState<FeeLineItem[]>([]);

  // 支付方式
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashierName, setCashierName] = useState('收费员');

  // 记录
  const [records, setRecords] = useState<HisFeeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 过滤患者
  const filteredPatients = useMemo(() => {
    if (!patientQuery.trim()) return MOCK_PATIENTS.slice(0, 8);
    const kw = patientQuery.toLowerCase().trim();
    return MOCK_PATIENTS.filter((p) =>
      p.name.toLowerCase().includes(kw) ||
      p.medicalRecordNo.toLowerCase().includes(kw) ||
      p.visitNo.toLowerCase().includes(kw) ||
      p.department.toLowerCase().includes(kw)
    ).slice(0, 10);
  }, [patientQuery]);

  // 过滤收费项目
  const filteredItems = useMemo(() => {
    if (!itemQuery.trim()) return FEE_ITEMS.slice(0, 10);
    const kw = itemQuery.toLowerCase().trim();
    return FEE_ITEMS.filter((item) =>
      item.name.toLowerCase().includes(kw) ||
      item.pinyin.toLowerCase().includes(kw) ||
      item.categoryLabel.toLowerCase().includes(kw)
    ).slice(0, 15);
  }, [itemQuery]);

  // 合计金额
  const totalAmount = useMemo(() => {
    return feeItems.reduce((sum, item) => sum + item.subtotal, 0);
  }, [feeItems]);

  const selectPatient = (patient: PatientOption) => {
    setSelectedPatient(patient);
    setPatientQuery(patient.name);
    setShowPatientDropdown(false);
  };

  const selectFeeItem = (item: FeeItem) => {
    setSelectedItem(item);
    setItemQuery(item.name);
    setQuantity(1);
    setShowItemDropdown(false);
  };

  const addFeeItem = () => {
    if (!selectedItem) {
      toast('请选择收费项目');
      return;
    }
    if (quantity <= 0) {
      toast('数量必须大于0');
      return;
    }
    const newItem: FeeLineItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      itemKey: selectedItem.key,
      itemName: selectedItem.name,
      category: selectedItem.category,
      categoryLabel: selectedItem.categoryLabel,
      price: selectedItem.price,
      unit: selectedItem.unit,
      quantity,
      subtotal: Number((selectedItem.price * quantity).toFixed(2)),
    };
    setFeeItems((prev) => [...prev, newItem]);
    setSelectedItem(null);
    setItemQuery('');
    setQuantity(1);
  };

  const removeFeeItem = (id: string) => {
    setFeeItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, qty: number) => {
    if (qty <= 0) return;
    setFeeItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: qty, subtotal: Number((item.price * qty).toFixed(2)) }
          : item
      )
    );
  };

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
    void loadRecords();
  }, []);

  const handleSubmit = async () => {
    if (!selectedPatient) {
      toast('请选择患者');
      return;
    }
    if (feeItems.length === 0) {
      toast('请添加收费项目');
      return;
    }
    setSubmitting(true);
    try {
      // 逐条创建收费记录（简化处理）
      for (const item of feeItems) {
        await api.his.createFeeRecord({
          sourceType: 'outpatient',
          feeType: item.category,
          itemName: `${item.categoryLabel}-${item.itemName}`,
          amount: item.subtotal,
          paymentMethod,
          cashierName: cashierName.trim(),
          remark: `${selectedPatient.name}(${selectedPatient.visitNo})`,
        });
      }
      toast(`收费成功！合计 ¥${totalAmount.toFixed(2)}`);
      // 清空表单
      setSelectedPatient(null);
      setPatientQuery('');
      setFeeItems([]);
      setItemQuery('');
      setSelectedItem(null);
      setQuantity(1);
      await loadRecords();
    } catch (error) {
      logger.error('门诊收费录入失败', error);
      toast('收费录入失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const totalCount = records.length;
  const totalRecordAmount = records.reduce((sum, r) => sum + r.amount, 0);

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
        <CardContent className="space-y-6">
          {/* 患者信息区域 */}
          <div className="bg-blue-50/50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-[#1e3a8a] mb-3">患者信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2 relative md:col-span-1">
                <Label htmlFor="patientName">患者姓名 <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  <Input
                    id="patientName"
                    value={patientQuery}
                    onChange={(e) => {
                      setPatientQuery(e.target.value);
                      setShowPatientDropdown(true);
                      if (selectedPatient && e.target.value !== selectedPatient.name) {
                        setSelectedPatient(null);
                      }
                    }}
                    onFocus={() => setShowPatientDropdown(true)}
                    onBlur={() => setTimeout(() => setShowPatientDropdown(false), 150)}
                    placeholder="搜索姓名/住院号/门诊号"
                    autoComplete="off"
                    className="pl-9"
                  />
                  {patientQuery && (
                    <button
                      type="button"
                      onClick={() => { setPatientQuery(''); setSelectedPatient(null); }}
                      className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
                      aria-label="清除"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {showPatientDropdown && filteredPatients.length > 0 && (
                  <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-72 overflow-y-auto">
                    {filteredPatients.map((p) => (
                      <div
                        key={p.id}
                        className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          selectPatient(p);
                        }}
                      >
                        <div className="font-medium text-slate-800">
                          {p.name}
                          <span className="ml-2 text-xs text-slate-500">
                            {p.gender === 'male' ? '男' : '女'}，{p.age}岁
                          </span>
                          <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded ${
                            p.patientType === 'inpatient' ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600'
                          }`}>
                            {p.patientType === 'inpatient' ? '住院' : '门诊'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {p.department} · {p.patientType === 'inpatient' ? '住院号' : '门诊号'}：{p.visitNo}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label>性别 / 年龄</Label>
                <div className="h-10 px-3 flex items-center text-sm text-slate-700 bg-white border border-slate-200 rounded-md">
                  {selectedPatient
                    ? `${selectedPatient.gender === 'male' ? '男' : '女'} / ${selectedPatient.age}岁`
                    : <span className="text-slate-400">选择患者后自动带出</span>}
                </div>
              </div>
              <div>
                <Label>科室 / 病历号</Label>
                <div className="h-10 px-3 flex items-center text-sm text-slate-700 bg-white border border-slate-200 rounded-md">
                  {selectedPatient ? (
                    <span>
                      {selectedPatient.department}
                      <span className="mx-1 text-slate-300">|</span>
                      <span className="font-mono text-xs">{selectedPatient.medicalRecordNo}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400">选择患者后自动带出</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 收费项目区域 */}
          <div>
            <h3 className="text-sm font-semibold text-[#1e3a8a] mb-3">收费项目</h3>
            <div className="grid grid-cols-12 gap-3 items-end">
              <div className="relative col-span-5">
                <Label htmlFor="feeItem">项目名称</Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  <Input
                    id="feeItem"
                    value={itemQuery}
                    onChange={(e) => {
                      setItemQuery(e.target.value);
                      setShowItemDropdown(true);
                      if (selectedItem && e.target.value !== selectedItem.name) {
                        setSelectedItem(null);
                      }
                    }}
                    onFocus={() => setShowItemDropdown(true)}
                    onBlur={() => setTimeout(() => setShowItemDropdown(false), 150)}
                    placeholder="搜索项目名/拼音/分类"
                    autoComplete="off"
                    className="pl-9"
                  />
                  {itemQuery && (
                    <button
                      type="button"
                      onClick={() => { setItemQuery(''); setSelectedItem(null); }}
                      className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
                      aria-label="清除"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {showItemDropdown && filteredItems.length > 0 && (
                  <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-72 overflow-y-auto">
                    {filteredItems.map((item) => (
                      <div
                        key={item.key}
                        className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm flex justify-between items-center"
                    onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          selectFeeItem(item);
                        }}
                      >
                        <div>
                          <span className="font-medium text-slate-800">{item.name}</span>
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                            {item.categoryLabel}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm text-blue-600 font-semibold">¥{item.price.toFixed(2)}</span>
                          <span className="text-xs text-slate-400 ml-1">/{item.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="col-span-2">
                <Label htmlFor="itemPrice">单价（元）</Label>
                <Input
                  id="itemPrice"
                  type="text"
                  value={selectedItem ? selectedItem.price.toFixed(2) : ''}
                  readOnly
                  placeholder="选择项目后带出"
                  className="bg-slate-50"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="quantity">数量</Label>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
              <div className="col-span-2">
                <Label>小计（元）</Label>
                <div className="h-10 px-3 flex items-center text-sm font-semibold text-[#e53e3e] bg-slate-50 border border-slate-200 rounded-md">
                  ¥{selectedItem ? (selectedItem.price * quantity).toFixed(2) : '0.00'}
                </div>
              </div>
              <div className="col-span-1">
                <Button
                  type="button"
                  onClick={addFeeItem}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  添加
                </Button>
              </div>
            </div>
          </div>

          {/* 收费明细表格 */}
          {feeItems.length > 0 && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">收费明细（{feeItems.length}项）</span>
              </div>
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50">
                    <TableHead className="font-medium text-slate-600 text-xs">分类</TableHead>
                    <TableHead className="font-medium text-slate-600 text-xs">项目名称</TableHead>
                    <TableHead className="font-medium text-slate-600 text-xs text-right">单价</TableHead>
                    <TableHead className="font-medium text-slate-600 text-xs text-center">单位</TableHead>
                    <TableHead className="font-medium text-slate-600 text-xs text-center w-24">数量</TableHead>
                    <TableHead className="font-medium text-slate-600 text-xs text-right">小计</TableHead>
                    <TableHead className="font-medium text-slate-600 text-xs text-center w-16">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feeItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-sm">
                        <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-600">
                          {item.categoryLabel}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm font-medium text-slate-800">{item.itemName}</TableCell>
                      <TableCell className="text-sm text-right">¥{item.price.toFixed(2)}</TableCell>
                      <TableCell className="text-sm text-center text-slate-500">{item.unit}</TableCell>
                      <TableCell className="text-center">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, Math.max(1, Number(e.target.value) || 1))}
                          className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </TableCell>
                      <TableCell className="text-sm text-right font-semibold text-[#e53e3e]">
                        ¥{item.subtotal.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-center">
                        <button
                          type="button"
                          onClick={() => removeFeeItem(item.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors"
                          aria-label="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
                <span className="text-sm text-slate-600">合计金额：</span>
                <span className="text-xl font-bold text-[#e53e3e] ml-2">¥{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* 支付方式和收费员 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>支付方式</Label>
              <div className="flex gap-4 flex-wrap">
                {PAYMENT_METHODS.map((m) => (
                  <label
                    key={m.value}
                    className={`flex items-center gap-2 px-4 py-2 border rounded-md cursor-pointer text-sm transition-colors ${
                      paymentMethod === m.value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.value}
                      checked={paymentMethod === m.value}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="text-blue-600"
                    />
                    {m.label}
                  </label>
                ))}
              </div>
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

          {/* 确认收费按钮 */}
          <div className="flex justify-end pt-2">
            <Button
              className="bg-[#3182ce] hover:bg-[#2b6cb0] text-white px-8"
              onClick={() => void handleSubmit()}
              disabled={submitting || feeItems.length === 0}
            >
              <DollarSign className="w-4 h-4 mr-2" />
              {submitting ? '提交中...' : `确认收费（¥${totalAmount.toFixed(2)}）`}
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
                  ¥{totalRecordAmount.toFixed(2)}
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
                   <TableHead className="font-medium text-[#1e3a8a] text-center w-28">操作</TableHead>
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
                        {getCategoryLabel(record.feeType)}
                      </span>
                    </TableCell>
                    <TableCell>{record.itemName}</TableCell>
                    <TableCell className="text-right font-semibold text-[#e53e3e]">
                      ¥{record.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>{getPaymentLabel(record.paymentMethod)}</TableCell>
                     <TableCell>{record.cashierName || '-'}</TableCell>
                     <TableCell className="text-center">
                       <div className="flex items-center justify-center gap-2">
                         <button
                           type="button"
                           className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                           onClick={() => toast('查看详情功能待实现')}
                         >
                           查看
                         </button>
                         <button
                           type="button"
                           className="text-red-600 hover:text-red-700 text-xs font-medium"
                           onClick={async () => {
                             if (await showConfirm(`确定要作废这笔收费记录吗？此操作不可撤销。`)) {
                               setRecords((prev) => prev.filter((r) => r.id !== record.id));
                               toast('已作废');
                             }
                           }}
                         >
                           作废
                         </button>
                       </div>
                     </TableCell>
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
