import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import * as api from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisInpatient, HisOrder } from '@shared/api.interface';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { DrugSelect, ExamItemSelect } from '@client/src/components/selectors';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import {
  extractDoseUnit,
  findDrugsByGenericName,
  DOSAGE_UNIT_OPTIONS,
  TIMING_OPTIONS,
  type DrugItem,
} from '@client/src/data/drug-database';
import type { ExamItem } from '@client/src/data/exam-items';
import { Pill, Stethoscope, Heart, Sparkles, X, Syringe, Search } from 'lucide-react';
import { SURGERY_CATALOG, searchSurgeries, type SurgeryItem } from '@client/src/data/surgery-catalog';

const INPATIENT_ORDERS_STORAGE_KEY = 'his_inpatient_orders';

const ORDER_CATEGORIES = [
  { value: 'drug', label: '药品医嘱', icon: Pill },
  { value: 'examination', label: '检查医嘱', icon: Stethoscope },
  { value: 'surgery', label: '手术医嘱', icon: Syringe },
  { value: 'treatment', label: '治疗医嘱', icon: Heart },
  { value: 'nursing', label: '护理医嘱', icon: Sparkles },
] as const;

const TREATMENT_ITEMS = [
  '理疗（红外线照射）',
  '理疗（超短波）',
  '理疗（中频电疗）',
  '理疗（磁疗）',
  '康复训练（运动疗法）',
  '康复训练（作业疗法）',
  '康复训练（言语训练）',
  '氧疗（鼻导管吸氧）',
  '氧疗（面罩吸氧）',
  '雾化吸入',
  '拍背排痰',
  '体位引流',
  '穴位贴敷',
  '艾灸治疗',
  '拔罐治疗',
  '中药熏洗',
  '伤口换药',
  '拆线',
  '导尿',
  '灌肠',
  '胃肠减压',
  '留置胃管',
  '心电监测',
  '血氧饱和度监测',
  '血糖监测',
  '血压监测',
  '持续低流量吸氧',
  '高压氧治疗',
] as const;

const NURSING_ITEMS = [
  '测血压',
  '测体温',
  '测脉搏',
  '测呼吸',
  '测血氧饱和度',
  '测血糖',
  '口腔护理',
  '翻身拍背',
  '压疮护理',
  '会阴擦洗',
  '尿道口护理',
  '留置尿管护理',
  '胃肠减压护理',
  '鼻腔护理',
  '眼部护理',
  '雾化吸入护理',
  '吸氧护理',
  '引流管护理',
  '伤口护理',
  '静脉输液护理',
  '肌肉注射护理',
  '皮下注射护理',
  '皮试观察',
  '记录出入量',
  '协助进食',
  '协助翻身',
  '协助排便',
  '气垫床护理',
  '晨晚间护理',
] as const;

const ANESTHESIA_TYPES = [
  '局部麻醉',
  '椎管内麻醉',
  '全身麻醉',
  '神经阻滞麻醉',
  '硬膜外麻醉',
  '腰麻',
  '腰硬联合麻醉',
  '静脉麻醉',
  '吸入麻醉',
  '表面麻醉',
] as const;

const ROUTES = [
  '口服',
  '舌下含服',
  '皮下注射',
  '肌内注射',
  '静脉注射',
  '静脉滴注',
  '外用',
  '雾化吸入',
  '直肠给药',
  '阴道给药',
  '眼用',
  '鼻用',
] as const;

const FREQUENCIES = [
  '每日1次',
  '每日2次',
  '每日3次',
  '每日4次',
  '每6小时',
  '每8小时',
  '每12小时',
  '每周1次',
  '每周2次',
  '每月1次',
  '必要时',
  '隔日1次',
  '立即',
  '睡前',
  'qd',
  'bid',
  'tid',
  'qid',
  'qn',
  'qod',
  'q6h',
  'q8h',
  'q12h',
] as const;

const NURSING_LEVELS = ['特级护理', '一级护理', '二级护理', '三级护理'] as const;

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending: { label: '待执行', className: 'bg-gray-100 text-gray-600' },
  active: { label: '执行中', className: 'bg-blue-100 text-blue-700' },
  executed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  stopped: { label: '已停止', className: 'bg-red-100 text-red-700' },
  cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-600' },
};

export default function OrdersPage() {
  const [patients, setPatients] = useState<HisInpatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<HisInpatient | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'long_term' | 'temporary'>('long_term');
  const [submitting, setSubmitting] = useState(false);

  // 医嘱类别切换
  const [orderCategory, setOrderCategory] = useState<string>('drug');

  // 药品医嘱状态
  const [selectedDrug, setSelectedDrug] = useState<DrugItem | null>(null);
  const [dosage, setDosage] = useState('');
  const [dosageUnit, setDosageUnit] = useState('');
  const [route, setRoute] = useState('口服');
  const [timing, setTiming] = useState('');
  const [days, setDays] = useState(3);

  // 规格/厂家选择弹窗状态
  const [specDialogOpen, setSpecDialogOpen] = useState(false);
  const [genericDrugGroup, setGenericDrugGroup] = useState<DrugItem[]>([]);
  const [selectedMfr, setSelectedMfr] = useState('');
  const [selectedSpecDrug, setSelectedSpecDrug] = useState<DrugItem | null>(null);

  // 检查医嘱状态
  const [selectedExamItems, setSelectedExamItems] = useState<ExamItem[]>([]);

  // 治疗医嘱状态
  const [selectedTreatment, setSelectedTreatment] = useState('');

  // 手术医嘱状态
  const [selectedSurgery, setSelectedSurgery] = useState<SurgeryItem | null>(null);
  const [surgeryDate, setSurgeryDate] = useState('');
  const [anesthesiaType, setAnesthesiaType] = useState('全身麻醉');
  const [surgeryGrade, setSurgeryGrade] = useState('');
  const [surgeryQuery, setSurgeryQuery] = useState('');
  const [surgeryDropdownOpen, setSurgeryDropdownOpen] = useState(false);

  const surgerySearchResults = useMemo(() => {
    if (!surgeryQuery.trim()) return [];
    return searchSurgeries(surgeryQuery.trim()).slice(0, 30);
  }, [surgeryQuery]);

  const gradeBadgeClass = (grade: string): string => {
    switch (grade) {
      case '一级': return 'bg-slate-100 text-slate-600';
      case '二级': return 'bg-green-100 text-green-700';
      case '三级': return 'bg-blue-100 text-blue-700';
      case '四级': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  // 护理医嘱状态
  const [nursingLevel, setNursingLevel] = useState('一级护理');
  const [selectedNursingItems, setSelectedNursingItems] = useState<string[]>([]);

  // 通用状态
  const [frequency, setFrequency] = useState('每日1次');
  const [executeTime, setExecuteTime] = useState('');
  const [remark, setRemark] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [showSignature, setShowSignature] = useState(false);

  // 加载患者列表
  useEffect(() => {
    let cancelled = false;
    async function loadPatients() {
      try {
        const res = await api.his.listInpatients({
          page: 1,
          pageSize: 50,
          status: 'admitted',
        });
        if (cancelled) return;
        setPatients(res.items);
        if (res.items.length > 0) {
          setSelectedPatient(res.items[0]);
        }
      } catch (err) {
        logger.error('加载患者列表失败', err);
      } finally {
        if (!cancelled) setPatientsLoading(false);
      }
    }
    loadPatients();
    return () => {
      cancelled = true;
    };
  }, []);

  // 加载医嘱列表
  useEffect(() => {
    if (!selectedPatient) return;
    let cancelled = false;
    async function loadOrders() {
      setOrdersLoading(true);
      try {
        const data = await api.his.listOrders({
          inpatientId: selectedPatient.id,
          orderType: activeTab,
        });
        if (!cancelled) setOrders(data);
      } catch (err) {
        logger.error('加载医嘱列表失败', err);
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    }
    loadOrders();
    return () => {
      cancelled = true;
    };
  }, [selectedPatient, activeTab]);

  const filteredOrders = orders.filter((o) => o.orderType === activeTab);

  // 选药后：同一通用名只有一条时直接选中，多条时弹出厂家/规格选择窗
  const handleDrugSelect = (drug: DrugItem) => {
    const sameGeneric = findDrugsByGenericName(drug.genericName);
    if (sameGeneric.length <= 1) {
      applySelectedDrug(drug);
      return;
    }
    // 多条：打开选择窗
    setGenericDrugGroup(sameGeneric);
    setSelectedMfr(sameGeneric[0].manufacturer);
    setSelectedSpecDrug(null);
    setSpecDialogOpen(true);
  };

  const applySelectedDrug = (drug: DrugItem) => {
    setSelectedDrug(drug);
    setDosage(drug.defaultDosage);
    setDosageUnit(extractDoseUnit(drug.spec));
    setRoute(
      drug.defaultUsage &&
        (ROUTES as readonly string[]).includes(drug.defaultUsage)
        ? drug.defaultUsage
        : '口服'
    );
    setFrequency(
      drug.defaultFrequency
        ? drug.defaultFrequency.replace(/\(.*?\)/, '')
        : '每日1次'
    );
    setTiming('');
  };

  const handleConfirmSpec = () => {
    if (selectedSpecDrug) {
      applySelectedDrug(selectedSpecDrug);
    }
    setSpecDialogOpen(false);
  };

  const handleMfrClick = (mfr: string) => {
    setSelectedMfr(mfr);
    setSelectedSpecDrug(null);
  };

  // 同步住院药品医嘱到 localStorage（供药房发药页读取）
  // 注意：合并方式：以当前 tab 的订单更新/覆盖已有同 ID 记录，保留另一 tab 的订单
  const syncOrdersToStorage = (orderList: HisOrder[]) => {
    try {
      const drugOrders = orderList.filter((o) => o.orderCategory === 'drug');
      // 读取已有数据
      let existing: HisOrder[] = [];
      const raw = localStorage.getItem(INPATIENT_ORDERS_STORAGE_KEY);
      if (raw) {
        try {
          existing = JSON.parse(raw);
        } catch {
          existing = [];
        }
      }
      // 以 id 去重合并：新的覆盖旧的，保留不在新列表里的
      const map = new Map<string, HisOrder>();
      for (const o of existing) {
        map.set(o.id, o);
      }
      for (const o of drugOrders) {
        map.set(o.id, o);
      }
      const merged = Array.from(map.values());
      localStorage.setItem(INPATIENT_ORDERS_STORAGE_KEY, JSON.stringify(merged));
    } catch (err) {
      logger.error('同步医嘱到localStorage失败', err);
    }
  };

  // 重置表单
  const resetForm = () => {
    setSelectedDrug(null);
    setDosage('');
    setDosageUnit('');
    setRoute('口服');
    setTiming('');
    setDays(3);
    setSelectedExamItems([]);
    setSelectedTreatment('');
    setSelectedSurgery(null);
    setSurgeryDate('');
    setAnesthesiaType('全身麻醉');
    setSurgeryGrade('');
    setNursingLevel('一级护理');
    setSelectedNursingItems([]);
    setFrequency('每日1次');
    setExecuteTime('');
    setRemark('');
  };

  // 选择手术时自动带出等级
  const handleSurgeryItemSelect = (item: SurgeryItem | null) => {
    if (!item) {
      setSelectedSurgery(null);
      setSurgeryGrade('');
      setSurgeryQuery('');
      return;
    }
    setSelectedSurgery(item);
    setSurgeryGrade(item.grade);
    setSurgeryQuery(item.name);
    setSurgeryDropdownOpen(false);
  };

  // 切换护理项目多选
  const toggleNursingItem = (item: string) => {
    setSelectedNursingItems((prev) =>
      prev.includes(item)
        ? prev.filter((i) => i !== item)
        : [...prev, item]
    );
  };

  const handleSubmit = async () => {
    if (!selectedPatient) return;

    // 验证
    if (orderCategory === 'drug' && !selectedDrug) {
      toast('请选择药品');
      return;
    }
    if (orderCategory === 'examination' && selectedExamItems.length === 0) {
      toast('请选择检查项目');
      return;
    }
    if (orderCategory === 'surgery' && !selectedSurgery) {
      toast('请选择手术名称');
      return;
    }
    if (orderCategory === 'treatment' && !selectedTreatment) {
      toast('请选择治疗项目');
      return;
    }
    if (orderCategory === 'nursing' && selectedNursingItems.length === 0 && !nursingLevel) {
      toast('请选择护理内容');
      return;
    }

    setSubmitting(true);
    try {
      if (orderCategory === 'examination') {
        // 检查医嘱：每个项目生成一条
        for (const item of selectedExamItems) {
          await api.his.createOrder({
            inpatientId: selectedPatient.id,
            orderType: activeTab,
            orderCategory: 'examination',
            content: item.name,
            frequency: activeTab === 'long_term' ? frequency : undefined,
            remark: remark.trim() || undefined,
            doctorName: doctorName || undefined,
          });
        }
       } else if (orderCategory === 'drug' && selectedDrug) {
         const content = `${selectedDrug.genericName} ${selectedDrug.spec}`;
         const dosageStr = dosage + (dosageUnit || '');
         const routeStr = route + (timing ? `（${timing}）` : '');
         await api.his.createOrder({
           inpatientId: selectedPatient.id,
           orderType: activeTab,
           orderCategory: 'drug',
           content,
           dosage: dosageStr,
           frequency: activeTab === 'long_term' ? frequency : undefined,
           route: routeStr,
           remark: remark.trim() || undefined,
           doctorName: doctorName || undefined,
         });
      } else if (orderCategory === 'surgery' && selectedSurgery) {
        const content = `${selectedSurgery.name}（${selectedSurgery.grade}）`;
        await api.his.createOrder({
          inpatientId: selectedPatient.id,
          orderType: activeTab,
          orderCategory: 'examination',
          content,
          route: `麻醉方式：${anesthesiaType}${surgeryDate ? `；手术时间：${surgeryDate}` : ''}`,
          remark: remark.trim() || undefined,
          doctorName: doctorName || undefined,
        });
      } else if (orderCategory === 'treatment') {
        await api.his.createOrder({
          inpatientId: selectedPatient.id,
          orderType: activeTab,
          orderCategory: 'treatment',
          content: selectedTreatment,
          frequency: activeTab === 'long_term' ? frequency : undefined,
          remark: remark.trim() || undefined,
          doctorName: doctorName || undefined,
        });
      } else if (orderCategory === 'nursing') {
        const nursingDetail = selectedNursingItems.length > 0
          ? `；护理内容：${selectedNursingItems.join('、')}`
          : '';
        const content = nursingLevel + nursingDetail;
        await api.his.createOrder({
          inpatientId: selectedPatient.id,
          orderType: activeTab,
          orderCategory: 'nursing',
          content,
          remark: remark.trim() || undefined,
          doctorName: doctorName || undefined,
        });
      }

      // 刷新列表
      const data = await api.his.listOrders({
        inpatientId: selectedPatient.id,
        orderType: activeTab,
      });
      setOrders(data);
      // 同步到 localStorage
      syncOrdersToStorage(data);

      setShowSignature(true);
      toast('医嘱开具成功');
      resetForm();
    } catch (err) {
      logger.error('开医嘱失败', err);
      toast('开医嘱失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStopOrder = async (id: string) => {
    try {
      await api.his.stopOrder(id);
      if (selectedPatient) {
        const data = await api.his.listOrders({
          inpatientId: selectedPatient.id,
          orderType: activeTab,
        });
        setOrders(data);
        syncOrdersToStorage(data);
      }
      toast('医嘱已停止');
    } catch (err) {
      logger.error('停止医嘱失败', err);
      toast('停止医嘱失败');
    }
  };

  const handleCancelOrder = async (id: string) => {
    if (!await showConfirm('确定要作废这条医嘱吗？')) return;
    const updated = orders.map((o) =>
      o.id === id ? { ...o, status: 'cancelled' as const } : o
    );
    setOrders(updated);
    syncOrdersToStorage(updated);
    toast('医嘱已作废');
  };

  if (patientsLoading) {
    return (
      <div className="p-6 text-slate-500">加载中...</div>
    );
  }

  return (
    <div className="flex gap-4 p-4 h-[calc(100vh-120px)] min-h-[600px]">
      {/* 左侧患者列表 */}
      <div className="w-64 flex-shrink-0 bg-white rounded-lg shadow-sm overflow-hidden flex flex-col">
        <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm">
          在院患者
        </div>
        <div className="flex-1 overflow-y-auto">
          {patients.length === 0 && (
            <div className="p-4 text-sm text-slate-500 text-center">暂无在院患者</div>
          )}
          {patients.map((patient) => {
            const isSelected = selectedPatient?.id === patient.id;
            return (
              <div
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`px-4 py-3 border-b border-slate-100 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-50 border-l-4 border-l-[#3182ce] pl-3'
                    : 'border-l-4 border-l-transparent hover:bg-slate-50'
                }`}
              >
                <div className="font-medium text-slate-800 text-sm">{patient.patientName}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {patient.currentDeptName || '—'} · {patient.bedNo ? `${patient.bedNo}床` : '未分床'}
                </div>
                {patient.diagnosis && (
                  <div className="text-xs text-slate-400 mt-1 truncate">{patient.diagnosis}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧医嘱区 */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 医嘱列表卡片 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">
              <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm flex items-center justify-between">
                <span>
                  医嘱信息 - {selectedPatient.patientName} ({selectedPatient.bedNo || '未分床'})
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setActiveTab('long_term')}
                    className={`px-3 py-1 text-xs rounded transition-colors ${
                      activeTab === 'long_term'
                        ? 'bg-white text-slate-800 font-bold'
                        : 'bg-slate-600 text-slate-200 hover:bg-slate-500'
                    }`}
                  >
                    长期医嘱
                  </button>
                  <button
                    onClick={() => setActiveTab('temporary')}
                    className={`px-3 py-1 text-xs rounded transition-colors ${
                      activeTab === 'temporary'
                        ? 'bg-white text-slate-800 font-bold'
                        : 'bg-slate-600 text-slate-200 hover:bg-slate-500'
                    }`}
                  >
                    临时医嘱
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto">
                {ordersLoading ? (
                  <div className="p-6 text-slate-500 text-center">加载中...</div>
                ) : filteredOrders.length === 0 ? (
                  <div className="p-6 text-slate-400 text-center text-sm">暂无{activeTab === 'long_term' ? '长期' : '临时'}医嘱</div>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-10">序号</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-40">开嘱时间</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200">医嘱内容</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">剂量/频次</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">用法</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-16">医生</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">状态</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-24">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order, index) => {
                        const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.pending;
                        const canStop = activeTab === 'long_term' && order.status !== 'stopped' && order.status !== 'cancelled' && order.status !== 'executed';
                        const canCancel = order.status === 'pending';
                        return (
                          <tr
                            key={order.id}
                            className={`border-b border-slate-100 hover:bg-slate-50 ${
                              index % 2 === 1 ? 'bg-slate-50/50' : ''
                            }`}
                          >
                            <td className="px-3 py-2 text-slate-500 text-xs">{index + 1}</td>
                            <td className="px-3 py-2 text-slate-600 text-xs whitespace-nowrap">
                              {order.startTime ? order.startTime.slice(0, 16).replace('T', ' ') : '—'}
                            </td>
                            <td className="px-3 py-2 text-slate-800">
                              <div className="font-medium">{order.content}</div>
                              {order.remark && (
                                <div className="text-xs text-slate-400 mt-0.5">备注：{order.remark}</div>
                              )}
                            </td>
                            <td className="px-3 py-2 text-slate-600 text-xs">
                              {order.dosage || '—'}
                              {order.frequency ? ` / ${order.frequency}` : ''}
                            </td>
                            <td className="px-3 py-2 text-slate-600 text-xs">{order.route || '—'}</td>
                            <td className="px-3 py-2 text-slate-600 text-xs">{order.doctorName || '—'}</td>
                            <td className="px-3 py-2">
                              <span className={`inline-block px-2 py-0.5 text-xs rounded-full font-medium ${statusInfo.className}`}>
                                {statusInfo.label}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-1">
                                {canStop && (
                                  <button
                                    onClick={() => handleStopOrder(order.id)}
                                    className="text-amber-600 hover:text-amber-700 text-xs font-medium"
                                  >
                                    停止
                                  </button>
                                )}
                                {canCancel && (
                                  <button
                                    onClick={() => handleCancelOrder(order.id)}
                                    className="text-red-600 hover:text-red-700 text-xs font-medium"
                                  >
                                    作废
                                  </button>
                                )}
                                {order.status === 'executed' && (
                                  <span className="text-slate-300 text-xs">—</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* 开医嘱表单卡片 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm">
                开医嘱
              </div>
              <div className="p-4">
                {/* 长期/临时 + 医嘱类别 */}
                <div className="flex items-center gap-6 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-700">医嘱类型：</span>
                    <div className="flex gap-2">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="orderType"
                          checked={activeTab === 'long_term'}
                          onChange={() => setActiveTab('long_term')}
                          className="text-[#3182ce]"
                        />
                        <span className="text-sm text-slate-700">长期</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="orderType"
                          checked={activeTab === 'temporary'}
                          onChange={() => setActiveTab('temporary')}
                          className="text-[#3182ce]"
                        />
                        <span className="text-sm text-slate-700">临时</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* 医嘱类别切换 - 按钮组 */}
                <div className="flex gap-2 mb-4">
                  {ORDER_CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const active = orderCategory === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => setOrderCategory(cat.value)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors border ${
                          active
                            ? 'bg-[#3182ce] text-white border-[#3182ce]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-[#3182ce] hover:text-[#3182ce]'
                        }`}
                      >
                        <Icon size={16} />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {/* 药品医嘱 */}
                {orderCategory === 'drug' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          药品选择 <span className="text-red-500">*</span>
                        </label>
                        <DrugSelect
                          value={selectedDrug?.id || ''}
                          onChange={handleDrugSelect}
                          placeholder="搜索药品名称/厂家..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          规格 / 厂家
                        </label>
                        <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-600 h-9 flex items-center">
                          {selectedDrug ? (
                            <>
                              <span className="text-slate-700">{selectedDrug.spec}</span>
                              <span className="mx-2 text-slate-300">|</span>
                              <span className="text-slate-500">{selectedDrug.manufacturer}</span>
                            </>
                          ) : (
                            <span className="text-slate-400">选择药品后自动显示</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          剂量
                        </label>
                         <div className="flex items-center gap-1">
                           <input
                             type="text"
                             value={dosage}
                             onChange={(e) => setDosage(e.target.value)}
                             placeholder="剂量"
                             className="flex-1 px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                           />
                           <select
                             value={dosageUnit}
                             onChange={(e) => setDosageUnit(e.target.value)}
                             className="px-2 py-2 border border-slate-200 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] w-16"
                           >
                             {DOSAGE_UNIT_OPTIONS.map((u) => (
                               <option key={u} value={u}>{u}</option>
                             ))}
                           </select>
                         </div>
                       </div>
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           用法
                         </label>
                         <select
                           value={route}
                           onChange={(e) => setRoute(e.target.value)}
                           className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                         >
                           {ROUTES.map((r) => (
                             <option key={r} value={r}>{r}</option>
                           ))}
                         </select>
                       </div>
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           时间
                         </label>
                         <select
                           value={timing}
                           onChange={(e) => setTiming(e.target.value)}
                           className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                         >
                           {TIMING_OPTIONS.map((t) => (
                             <option key={t} value={t}>{t || '— 请选择 —'}</option>
                           ))}
                         </select>
                       </div>
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           频次
                         </label>
                         <select
                           value={frequency}
                           onChange={(e) => setFrequency(e.target.value)}
                           className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                         >
                           {FREQUENCIES.map((f) => (
                             <option key={f} value={f}>{f}</option>
                           ))}
                         </select>
                       </div>
                     </div>
                     <div className="grid grid-cols-4 gap-4">
                       <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1.5">
                           天数
                         </label>
                         <input
                           type="number"
                           value={days}
                           onChange={(e) => setDays(parseInt(e.target.value) || 1)}
                           min={1}
                           className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                         />
                       </div>
                     </div>

                     {/* 规格/厂家选择弹窗 */}
                     {specDialogOpen && (
                       <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                         <div className="bg-white rounded-lg shadow-xl w-[640px] max-h-[80vh] flex flex-col">
                           <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                             <span className="font-medium text-slate-800">
                               选择规格 / 厂家 — {genericDrugGroup[0]?.genericName || ''}
                             </span>
                             <button
                               type="button"
                               onClick={() => setSpecDialogOpen(false)}
                               className="text-slate-400 hover:text-slate-600"
                               aria-label="关闭"
                             >
                               <X size={18} />
                             </button>
                           </div>
                           <div className="flex flex-1 min-h-0">
                             {/* 左侧厂家列表 */}
                             <div className="w-48 border-r border-slate-200 overflow-y-auto">
                               {Array.from(new Set(genericDrugGroup.map((d) => d.manufacturer))).map(
                                 (mfr) => (
                                   <div
                                     key={mfr}
                                     onClick={() => handleMfrClick(mfr)}
                                     className={`px-3 py-2 text-sm cursor-pointer border-b border-slate-100 ${selectedMfr === mfr ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700 hover:bg-slate-50'}`}
                                   >
                                     {mfr}
                                   </div>
                                 )
                               )}
                             </div>
                             {/* 右侧规格列表 */}
                             <div className="flex-1 overflow-y-auto p-2">
                               {genericDrugGroup
                                 .filter((d) => d.manufacturer === selectedMfr)
                                 .map((drug) => (
                                   <div
                                     key={drug.id}
                                     onClick={() => setSelectedSpecDrug(drug)}
                                     className={`px-3 py-2 text-sm rounded-md cursor-pointer mb-1 border ${selectedSpecDrug?.id === drug.id ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-transparent hover:bg-slate-50 text-slate-700'}`}
                                   >
                                     <div className="font-medium">{drug.spec}</div>
                                     <div className="text-xs text-slate-500 mt-0.5">
                                       {drug.brandName} · ¥{drug.price}/{drug.unit}
                                     </div>
                                   </div>
                                 ))}
                             </div>
                           </div>
                           <div className="px-4 py-3 border-t border-slate-200 flex justify-end gap-2">
                             <button
                               type="button"
                               onClick={() => setSpecDialogOpen(false)}
                               className="px-4 py-2 border border-slate-200 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors"
                             >
                               取消
                             </button>
                             <button
                               type="button"
                               onClick={handleConfirmSpec}
                               disabled={!selectedSpecDrug}
                               className="px-6 py-2 bg-[#3182ce] hover:bg-[#2c72b0] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md transition-colors"
                             >
                               确认
                             </button>
                           </div>
                         </div>
                       </div>
                     )}
                   </div>
                 )}

                {/* 检查医嘱 */}
                {orderCategory === 'examination' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        检查项目 <span className="text-red-500">*</span>
                      </label>
                      <ExamItemSelect
                        value={selectedExamItems.map((i) => i.id)}
                        onChange={setSelectedExamItems}
                        placeholder="搜索并选择检查/检验项目（可多选）"
                      />
                    </div>
                    {selectedExamItems.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {selectedExamItems.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-md"
                          >
                            {item.name}
                            <button
                              type="button"
                              onClick={() => setSelectedExamItems((prev) => prev.filter((i) => i.id !== item.id))}
                              className="text-blue-500 hover:text-blue-700"
                              aria-label={`移除${item.name}`}
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                    {activeTab === 'long_term' && (
                      <div className="w-48">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          频次
                        </label>
                        <select
                          value={frequency}
                          onChange={(e) => setFrequency(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                        >
                          {FREQUENCIES.map((f) => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {/* 手术医嘱 */}
                {orderCategory === 'surgery' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          手术名称 <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            value={surgeryQuery}
                            onChange={(e) => {
                              setSurgeryQuery(e.target.value);
                              setSurgeryDropdownOpen(true);
                            }}
                            onFocus={() => setSurgeryDropdownOpen(true)}
                            onBlur={() => setTimeout(() => setSurgeryDropdownOpen(false), 200)}
                            placeholder="搜索手术名称/ICD编码/章节，如：阑尾切除、胆囊、47.09..."
                            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                          />
                        </div>
                        {surgeryDropdownOpen && surgerySearchResults.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                            {surgerySearchResults.map((surgery) => (
                              <button
                                key={surgery.id}
                                type="button"
                                onMouseDown={() => handleSurgeryItemSelect(surgery)}
                                className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 border-b border-slate-100 last:border-b-0"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium text-slate-800 truncate">{surgery.name}</span>
                                  <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${gradeBadgeClass(surgery.grade)}`}>
                                      {surgery.grade}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                                  <span className="font-mono">{surgery.icd9Code}</span>
                                  <span>·</span>
                                  <span className="truncate">{surgery.chapter}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          手术等级
                        </label>
                        <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-600 h-9 flex items-center">
                          {surgeryGrade || '选择手术后自动带出'}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          手术日期
                        </label>
                        <input
                          type="date"
                          value={surgeryDate}
                          onChange={(e) => setSurgeryDate(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          麻醉方式
                        </label>
                        <select
                          value={anesthesiaType}
                          onChange={(e) => setAnesthesiaType(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                        >
                          {ANESTHESIA_TYPES.map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* 治疗医嘱 */}
                {orderCategory === 'treatment' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        治疗项目 <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={selectedTreatment}
                        onChange={(e) => setSelectedTreatment(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                      >
                        <option value="">请选择治疗项目</option>
                        {TREATMENT_ITEMS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    {activeTab === 'long_term' && (
                      <div className="w-48">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          频次
                        </label>
                        <select
                          value={frequency}
                          onChange={(e) => setFrequency(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                        >
                          {FREQUENCIES.map((f) => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {/* 护理医嘱 */}
                {orderCategory === 'nursing' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                          护理级别
                        </label>
                        <select
                          value={nursingLevel}
                          onChange={(e) => setNursingLevel(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] bg-white"
                        >
                          {NURSING_LEVELS.map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        护理内容（可多选）
                      </label>
                      <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-md p-3 grid grid-cols-3 gap-2">
                        {NURSING_ITEMS.map((item) => (
                          <label
                            key={item}
                            className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 hover:text-blue-600"
                          >
                            <input
                              type="checkbox"
                              checked={selectedNursingItems.includes(item)}
                              onChange={() => toggleNursingItem(item)}
                              className="text-blue-600 rounded"
                            />
                            <span className="truncate">{item}</span>
                          </label>
                        ))}
                      </div>
                      {selectedNursingItems.length > 0 && (
                        <div className="mt-2 text-xs text-slate-500">
                          已选 {selectedNursingItems.length} 项
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 备注 & 医生签名 */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      备注
                    </label>
                    <textarea
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      placeholder="其他需要说明的内容"
                      rows={2}
                      className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      医师签名
                    </label>
                    <div className="px-3 py-2 border border-slate-200 rounded-md h-[42px] flex items-center">
                      <DoctorSignature
                        doctorName={doctorName || undefined}
                        showImage={showSignature}
                        label="医师"
                        editable
                        onSelect={(name) => {
                          setDoctorName(name);
                          setShowSignature(true);
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* 提交按钮 */}
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={resetForm}
                    className="px-4 py-2 border border-slate-200 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-50 transition-colors"
                  >
                    重置
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-6 py-2 bg-[#3182ce] hover:bg-[#2c72b0] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md transition-colors"
                  >
                    {submitting ? '提交中...' : '开具医嘱'}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-400">
            请选择患者
          </div>
        )}
      </div>
    </div>
  );
}
