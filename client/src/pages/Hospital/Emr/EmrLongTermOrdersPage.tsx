import { useState, useEffect, useRef } from 'react';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { toast } from 'sonner';
import {
  Pill,
  Plus,
  Trash2,
  Edit3,
  StopCircle,
  Printer,
  Search,
  X,
  Save,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Label } from '@client/src/components/ui/label';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { Image } from '@client/src/components/ui/image';
import { useMixedDrugSearch } from '@client/src/utils/drug-mixed-search';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

interface LongTermOrder {
  id: string;
  content: string;
  usage: string;
  dosage: string;
  frequency: string;
  doctor: string;
  doctorSigned: boolean;
  startDate: string;
  stopDate: string;
  status: 'active' | 'stopped';
  category: string;
  isRefused: boolean;
  refuseType: string;
  refuseReason: string;
  executionTime: string;
}

const STORAGE_KEY = 'emr_longterm_orders';
const USAGE_OPTIONS = ['口服', '静脉滴注', '静脉注射', '肌肉注射', '皮下注射', '外用', '吸入', '舌下含服', '直肠给药'];
const FREQUENCY_OPTIONS = ['每日一次', '每日二次', '每日三次', '每日四次', '每6小时一次', '每8小时一次', '每12小时一次', '隔日一次', '每周一次', '必要时'];
const CATEGORY_OPTIONS = ['护理常规', '饮食', '药物治疗', '检查化验', '手术相关', '其他'];
const REFUSE_TYPES = ['拒绝手术', '拒绝药物', '拒绝治疗', '拒绝检查'];

export default function EmrLongTermOrdersPage() {
  const [orders, setOrders] = useState<LongTermOrder[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'stopped'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editingOrder, setEditingOrder] = useState<LongTermOrder | null>(null);
  const [stopReason, setStopReason] = useState('');
  const [showStop, setShowStop] = useState(false);
  const [stoppingId, setStoppingId] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [form, setForm] = useState({
    content: '',
    usage: '口服',
    dosage: '',
    frequency: '每日一次',
    category: '药物治疗',
    executionTime: '',
    isRefused: false,
    refuseType: '',
    refuseReason: '',
  });
  const [drugSearch, setDrugSearch] = useState('');
  const [showDrugDropdown, setShowDrugDropdown] = useState(false);
  const drugInputRef = useRef<HTMLInputElement>(null);
  const { results: mixedDrugResults, nhsaLoading, search: doMixedDrugSearch } = useMixedDrugSearch({
    commonLimit: 10,
    nhsaLimit: 20,
  });

  // 切换患者时加载对应医嘱
  useEffect(() => {
    if (!patient) {
      setOrders([]);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        setOrders(JSON.parse(saved));
      } else {
        setOrders([]);
      }
    } catch {
      setOrders([]);
    }
  }, [patient]);

  // 医嘱变化时保存到对应患者的 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, patient]);

  // 触发混合搜索
  const handleDrugSearchChange = (value: string) => {
    setDrugSearch(value);
    doMixedDrugSearch(value);
  };

  const filteredDrugs = mixedDrugResults.map((r) => r.drug);

  const filtered = orders.filter((o) => {
    if (filter === 'active' && o.status !== 'active') return false;
    if (filter === 'stopped' && o.status !== 'stopped') return false;
    if (search && !o.content.includes(search) && !o.doctor.includes(search)) return false;
    return true;
  });

  const activeCount = orders.filter((o) => o.status === 'active').length;

  const selectDrug = (drug: typeof DRUG_SPEC_LIST[0]) => {
    const content = `${drug.genericName} ${drug.spec}`;
    setForm((prev) => ({
      ...prev,
      content,
      dosage: drug.spec,
      usage: drug.dosageForm === '注射液' ? '静脉滴注' : '口服',
    }));
    setDrugSearch(`${drug.genericName} ${drug.spec}`);
    setForm((prev) => ({ ...prev, content: `${drug.genericName} ${drug.spec}` }));
    setShowDrugDropdown(false);
  };

  const handleAdd = () => {
    if (!form.content.trim()) {
      toast.error('请输入医嘱内容');
      return;
    }
    const newOrder: LongTermOrder = {
      id: `LT-${Date.now()}`,
      content: form.content,
      usage: form.usage,
      dosage: form.dosage,
      frequency: form.frequency,
      doctor: '乐可',
      doctorSigned: false,
      startDate: new Date().toISOString().split('T')[0],
      stopDate: '',
      status: 'active',
      category: form.category,
      isRefused: form.isRefused,
      refuseType: form.refuseType,
      refuseReason: form.refuseReason,
      executionTime: form.executionTime,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setShowAdd(false);
    setForm({
      content: '', usage: '口服', dosage: '', frequency: '每日一次',
      category: '药物治疗', executionTime: '',
      isRefused: false, refuseType: '', refuseReason: '',
    });
    setDrugSearch('');
    toast.success('长期医嘱已开具');
  };

  const handleEdit = (order: LongTermOrder) => {
    setEditingOrder(order);
    setForm({
      content: order.content, usage: order.usage, dosage: order.dosage,
      frequency: order.frequency, category: order.category,
      executionTime: order.executionTime,
      isRefused: order.isRefused, refuseType: order.refuseType,
      refuseReason: order.refuseReason,
    });
    setDrugSearch(order.content);
  };

  const handleSaveEdit = () => {
    if (!editingOrder || !form.content.trim()) return;
    setOrders((prev) =>
      prev.map((o) => (o.id === editingOrder.id ? {
        ...o,
        content: form.content,
        usage: form.usage,
        dosage: form.dosage,
        frequency: form.frequency,
        category: form.category,
        executionTime: form.executionTime,
        isRefused: form.isRefused,
        refuseType: form.refuseType,
        refuseReason: form.refuseReason,
      } : o))
    );
    setEditingOrder(null);
    toast.success('医嘱已更新');
  };

  const handleStop = (id: string) => {
    setStoppingId(id);
    setStopReason('');
    setShowStop(true);
  };

  const confirmStop = () => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === stoppingId
          ? { ...o, status: 'stopped' as const, stopDate: new Date().toISOString().split('T')[0] }
          : o
      )
    );
    setShowStop(false);
    toast.success('医嘱已停止');
  };

  const handleDelete = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const handleSign = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, doctorSigned: true } : o))
    );
    toast.success('医师已签名');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    setTimeout(() => window.print(), 300);
  };

  const handleExportImage = () => {
    const node = document.querySelector('[data-print-content]');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '长期医嘱单' }).catch(() => {});
      }).catch(() => {});
      return;
    }
    const fallback = document.querySelector('main > div > .space-y-4 > div:nth-child(2), .print-content');
    if (fallback instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(fallback, { fileName: '长期医嘱单' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify(orders));
      toast.success('长期医嘱已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  return (
    <div className="emr-longterm-page space-y-4 pb-8">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">长期医嘱</h2>
            <p className="text-sm text-slate-500 truncate">
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} · 在执行 {activeCount} 条
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />保存
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-1" />新开医嘱
          </Button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden">
        <div className="mb-3">
          <Label className="text-sm text-slate-600 mb-1 block">选择患者</Label>
          <PatientSelect
            value={patient?.id || ''}
            onChange={(p) => setPatient(p)}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 print:hidden">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索医嘱内容..."
            className="pl-9"
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="active">执行中</SelectItem>
            <SelectItem value="stopped">已停止</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="max-w-4xl mx-auto" data-print-content>
        <div className="print-header hidden items-center justify-between mb-4 pb-3 border-b-2 border-slate-700">
          <div className="flex items-center gap-3">
            <Image
              src={nailongEmblem}
              alt="医院院徽"
              className="rounded-full object-cover"
              style={{ height: '52px', width: '52px' }}
            />
            <div>
             <div className="text-3xl font-bold text-slate-800 tracking-wide">
                 奶龙国第一人民医院
               </div>
               <div
                 className="text-xs text-slate-500 mt-0.5"
                 style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify' }}
               >
                 Nailong First People&apos;s Hospital
               </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>长期医嘱单</div>
            <div>病案号：{patient?.patientNo || '-'}</div>
          </div>
        </div>

        {/* 打印时显示患者信息 */}
        <div className="hidden print:block mb-4 p-3 border border-slate-300 bg-slate-50 text-sm">
          <div className="grid grid-cols-4 gap-2">
            <div>姓名：<span className="font-medium">{patient?.name || '-'}</span></div>
            <div>性别：<span className="font-medium">{patient?.gender || '-'}</span></div>
            <div>年龄：<span className="font-medium">{patient?.age || '-'}岁</span></div>
            <div>科室：<span className="font-medium">{patient?.department || '-'}</span></div>
            <div>床号：<span className="font-medium">{patient?.bedNo || '-'}</span></div>
            <div>诊断：<span className="font-medium">{patient?.diagnosis || '-'}</span></div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b bg-slate-50 print:bg-white">
            <CardTitle className="text-base">
              <FileText className="w-4 h-4 inline mr-2" />
              长期医嘱单（共 {orders.length} 条，执行中 {activeCount} 条）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <Pill className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>暂无医嘱记录</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 print:bg-white border-b">
                    <tr>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">序号</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600">医嘱内容</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">用法</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">频次</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">开始日期</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-24">停止日期</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-20">医师</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-600 w-16">状态</th>
                      <th className="py-2 px-3 w-20 print:hidden"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((order, idx) => (
                      <tr
                        key={order.id}
                        className={`border-t border-slate-100 ${order.status === 'stopped' ? 'bg-slate-50/50 text-slate-500' : ''} ${order.isRefused ? 'bg-red-50/30' : ''}`}
                      >
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <div className="font-medium">{order.content}</div>
                          {order.dosage && (
                            <div className="text-xs text-slate-500">剂量：{order.dosage}</div>
                          )}
                          {order.isRefused && (
                            <Badge variant="destructive" className="mt-1 text-xs">
                              患者拒绝{order.refuseType}
                            </Badge>
                          )}
                          {order.isRefused && order.refuseReason && (
                            <div className="text-xs text-red-500 mt-1">
                              原因：{order.refuseReason}
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-3">{order.usage}</td>
                        <td className="py-2 px-3">{order.frequency}</td>
                        <td className="py-2 px-3 text-slate-500">{order.startDate}</td>
                        <td className="py-2 px-3 text-slate-500">{order.stopDate || '-'}</td>
                        <td className="py-2 px-3">
                          {order.doctorSigned ? (
                            <div className="font-serif italic text-blue-700">{order.doctor}</div>
                          ) : (
                            <span className="text-slate-400">{order.doctor}</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          {order.status === 'active' ? (
                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">执行中</Badge>
                          ) : (
                            <Badge variant="secondary">已停止</Badge>
                          )}
                        </td>
                        <td className="py-2 px-3 print:hidden">
                          <div className="flex items-center gap-1">
                            {order.status === 'active' && !order.doctorSigned && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleSign(order.id)}
                                className="h-7 text-blue-600 text-xs px-2"
                              >
                                签名
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(order)}
                              className="h-7 w-7 p-0"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Button>
                            {order.status === 'active' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleStop(order.id)}
                                className="h-7 w-7 p-0 text-amber-600"
                              >
                                <StopCircle className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(order.id)}
                              className="h-7 w-7 p-0 text-red-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 打印时显示医师签名 */}
        {orders.some((o) => o.doctorSigned) && (
          <div className="hidden print:flex justify-end mt-6">
            <div className="text-right">
              <div className="text-sm text-slate-600 mb-1">医师签名：</div>
               <div style={{ height: '40px', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', overflow: 'hidden' }}>
                 <Image
                   src={getDoctorSignature('乐可')}
                   alt="医师签名"
                   style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                 />
               </div>
              <div className="text-xs text-slate-500 mt-1">
                {new Date().toLocaleDateString('zh-CN')}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 新增/编辑医嘱弹窗 */}
      <Dialog open={showAdd || !!editingOrder} onOpenChange={(open) => {
        if (!open) {
          setShowAdd(false);
          setEditingOrder(null);
          setDrugSearch('');
        }
      }}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingOrder ? '编辑医嘱' : '新开长期医嘱'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="relative">
              <Label className="text-sm text-slate-700 mb-1 block">
                医嘱内容（输入药品名可搜索）
              </Label>
              <Input
                ref={drugInputRef}
                value={drugSearch}
                onChange={(e) => {
                  handleDrugSearchChange(e.target.value);
                  setForm((prev) => ({ ...prev, content: e.target.value }));
                  setShowDrugDropdown(true);
                }}
                onFocus={() => setShowDrugDropdown(true)}
                onBlur={() => setTimeout(() => setShowDrugDropdown(false), 200)}
                placeholder="输入药品名/商品名/医保编码搜索，或直接输入医嘱内容"
              />
              {showDrugDropdown && (mixedDrugResults.length > 0 || nhsaLoading) && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg max-h-60 overflow-y-auto shadow-lg">
                  {nhsaLoading && mixedDrugResults.length === 0 && (
                    <div className="px-3 py-2 text-xs text-slate-400">正在加载医保目录...</div>
                  )}
                  {mixedDrugResults.map((r) => {
                    const drug = r.drug;
                    return (
                      <div
                        key={drug.id}
                        className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectDrug(drug)}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-slate-700">{drug.genericName}</span>
                          {r.source === 'nhsa' && (
                            <Badge className="text-[10px] h-4 px-1 bg-emerald-100 text-emerald-700 border-0">医保</Badge>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {drug.brandName} · {drug.spec} · {drug.manufacturer}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">用法</Label>
                <Select value={form.usage} onValueChange={(v) => setForm((p) => ({ ...p, usage: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {USAGE_OPTIONS.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">剂量</Label>
                <Input
                  value={form.dosage}
                  onChange={(e) => setForm((p) => ({ ...p, dosage: e.target.value }))}
                  placeholder="如 100mg"
                />
              </div>
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">频次</Label>
                <Select value={form.frequency} onValueChange={(v) => setForm((p) => ({ ...p, frequency: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FREQUENCY_OPTIONS.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">类别</Label>
                <Select value={form.category} onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-slate-700 mb-1 block">执行时间</Label>
                <Input
                  value={form.executionTime}
                  onChange={(e) => setForm((p) => ({ ...p, executionTime: e.target.value }))}
                  placeholder="如 8:00 / 餐后"
                />
              </div>
            </div>
            <div className="p-3 border border-red-200 rounded-lg bg-red-50/30">
              <div className="flex items-center gap-2 mb-2">
                <Checkbox
                  id="refuse-check"
                  checked={form.isRefused}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({ ...p, isRefused: !!checked }))
                  }
                />
                <Label htmlFor="refuse-check" className="text-sm font-medium text-red-700">
                  患者拒绝该医嘱
                </Label>
              </div>
              {form.isRefused && (
                <div className="space-y-2">
                  <div>
                    <Label className="text-xs text-slate-600 mb-1 block">拒绝类型</Label>
                    <Select
                      value={form.refuseType}
                      onValueChange={(v) => setForm((p) => ({ ...p, refuseType: v }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {REFUSE_TYPES.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-slate-600 mb-1 block">拒绝原因</Label>
                    <Textarea
                      value={form.refuseReason}
                      onChange={(e) => setForm((p) => ({ ...p, refuseReason: e.target.value }))}
                      className="min-h-[50px] text-sm"
                      placeholder="请记录患者拒绝原因..."
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowAdd(false);
              setEditingOrder(null);
            }}>
              取消
            </Button>
            <Button onClick={editingOrder ? handleSaveEdit : handleAdd}>
              {editingOrder ? '保存修改' : '确认开具'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 停止医嘱弹窗 */}
      <Dialog open={showStop} onOpenChange={setShowStop}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>停止医嘱</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Label className="text-sm text-slate-700 mb-1 block">停止原因</Label>
            <Textarea
              value={stopReason}
              onChange={(e) => setStopReason(e.target.value)}
              className="min-h-[80px] text-sm"
              placeholder="请输入停止原因..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStop(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmStop}>确认停止</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .emr-longterm-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
          }
          [data-print-content] .rounded-lg,
          [data-print-content] .rounded-md {
            border-radius: 0 !important;
          }
          [data-print-content] table {
            border-collapse: collapse !important;
            width: 100% !important;
          }
          [data-print-content] table th,
          [data-print-content] table td {
            border: 1px solid #cbd5e1 !important;
          }
          [data-print-content] input,
          [data-print-content] textarea {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
          }
          .print-header {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 12mm 10mm;
          }
        }
      `}</style>
    </div>
  );
}
