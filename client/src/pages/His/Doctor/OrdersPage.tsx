import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import * as api from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisInpatient, HisOrder } from '@shared/api.interface';
import { showConfirm } from '@lark-apaas/client-toolkit';

const ORDER_CATEGORIES = [
  { value: 'drug', label: '药品' },
  { value: 'nursing', label: '护理级别' },
  { value: 'diet', label: '饮食' },
  { value: 'monitor', label: '监护' },
  { value: 'examination', label: '检查' },
  { value: 'treatment', label: '治疗' },
] as const;

const ROUTES = ['口服', '肌注', '静滴', '静推', '皮下'] as const;

const FREQUENCIES = [
  '每日1次',
  '每日2次',
  '每日3次',
  '每8小时',
  '每12小时',
  '立即',
  '睡前',
] as const;

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending: { label: '待执行', className: 'bg-gray-100 text-gray-600' },
  active: { label: '执行中', className: 'bg-blue-100 text-blue-700' },
  executed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  stopped: { label: '已停止', className: 'bg-red-100 text-red-700' },
  cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-600' },
};

const CATEGORY_PLACEHOLDER: Record<string, string> = {
  drug: '请输入药品名称，如：阿莫西林胶囊',
  nursing: '请输入护理级别，如：一级护理',
  diet: '请输入饮食医嘱，如：低盐低脂饮食',
  monitor: '请输入监护内容，如：心电监护、血氧监测',
  examination: '请输入检查项目，如：血常规、胸片',
  treatment: '请输入治疗内容，如：雾化吸入',
};

export default function OrdersPage() {
  const [patients, setPatients] = useState<HisInpatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<HisInpatient | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'long_term' | 'temporary'>('long_term');
  const [submitting, setSubmitting] = useState(false);

  // 表单状态
  const [orderType, setOrderType] = useState<'long_term' | 'temporary'>('long_term');
  const [orderCategory, setOrderCategory] = useState<string>('drug');
  const [content, setContent] = useState('');
  const [dosage, setDosage] = useState('');
  const [route, setRoute] = useState('口服');
  const [frequency, setFrequency] = useState('每日1次');
  const [executeTime, setExecuteTime] = useState('');
  const [remark, setRemark] = useState('');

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

  const filteredOrders = orders.filter(o => o.orderType === activeTab);

  const handleSubmit = async () => {
    if (!selectedPatient) return;
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await api.his.createOrder({
        inpatientId: selectedPatient.id,
        orderType,
        orderCategory: orderCategory as HisOrder['orderCategory'],
        content: content.trim(),
        dosage: orderCategory === 'drug' ? dosage || undefined : undefined,
        frequency: orderType === 'long_term' ? frequency : undefined,
        route: orderCategory === 'drug' ? route : undefined,
        remark: remark.trim() || undefined,
      });
      // 刷新
      const data = await api.his.listOrders({
        inpatientId: selectedPatient.id,
        orderType: activeTab,
      });
      setOrders(data);
      // 重置表单
      setContent('');
      setDosage('');
      setRemark('');
      setExecuteTime('');
    } catch (err) {
      logger.error('开医嘱失败', err);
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
       }
       toast('医嘱已停止');
     } catch (err) {
       logger.error('停止医嘱失败', err);
       toast('停止医嘱失败');
     }
   };

   // 删除医嘱（仅从本地列表移除，无后端API）
   const handleDeleteOrder = async (id: string) => {
     if (!await showConfirm('确定要删除这条医嘱吗？此操作不可撤销。')) return;
     setOrders((prev) => prev.filter((o) => o.id !== id));
     toast('医嘱已删除');
   };

   // 编辑医嘱（预填到表单）
   const [editingOrderId, setEditingOrderId] = useState<string | null>(null);

   const handleEditOrder = (order: HisOrder) => {
     setEditingOrderId(order.id);
     setOrderType(order.orderType);
     setOrderCategory(order.orderCategory);
     setContent(order.content);
     setDosage(order.dosage || '');
     setRoute(order.route || '口服');
     if (order.frequency) {
       setFrequency(order.frequency);
     }
     setRemark(order.remark || '');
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
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-40">开嘱时间</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200">医嘱内容</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-28">剂量/频次</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">用法</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">状态</th>
                        <th className="px-3 py-2 text-left font-medium text-slate-600 border-b border-slate-200 w-20">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order, index) => {
                        const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.pending;
                        const canStop = activeTab === 'long_term' && order.status !== 'stopped' && order.status !== 'cancelled' && order.status !== 'executed';
                        return (
                          <tr
                            key={order.id}
                            className={`border-b border-slate-100 hover:bg-slate-50 ${
                              index % 2 === 1 ? 'bg-slate-50/50' : ''
                            }`}
                          >
                            <td className="px-3 py-2 text-slate-600 text-xs whitespace-nowrap">
                              {order.startTime ? order.startTime.slice(0, 16).replace('T', ' ') : '—'}
                            </td>
                            <td className="px-3 py-2 text-slate-800">{order.content}</td>
                            <td className="px-3 py-2 text-slate-600 text-xs">
                              {order.dosage || '—'}
                              {order.frequency ? ` / ${order.frequency}` : ''}
                            </td>
                            <td className="px-3 py-2 text-slate-600 text-xs">{order.route || '—'}</td>
                            <td className="px-3 py-2">
                              <span className={`inline-block px-2 py-0.5 text-xs rounded-full font-medium ${statusInfo.className}`}>
                                {statusInfo.label}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-1">
                                {order.status === 'pending' && (
                                  <button
                                    onClick={() => handleEditOrder(order)}
                                    className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                                  >
                                    编辑
                                  </button>
                                )}
                                {canStop && (
                                  <button
                                    onClick={() => handleStopOrder(order.id)}
                                    className="text-amber-600 hover:text-amber-700 text-xs font-medium"
                                  >
                                    停止
                                  </button>
                                )}
                                {order.status !== 'executed' && (
                                  <button
                                    onClick={() => handleDeleteOrder(order.id)}
                                    className="text-red-600 hover:text-red-700 text-xs font-medium"
                                  >
                                    删除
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
                <div className="grid grid-cols-2 gap-4">
                  {/* 医嘱类型 */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      医嘱类型
                    </label>
                    <div className="flex gap-4">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="orderType"
                          checked={orderType === 'long_term'}
                          onChange={() => setOrderType('long_term')}
                          className="text-[#3182ce]"
                        />
                        <span className="text-sm text-slate-700">长期</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="orderType"
                          checked={orderType === 'temporary'}
                          onChange={() => setOrderType('temporary')}
                          className="text-[#3182ce]"
                        />
                        <span className="text-sm text-slate-700">临时</span>
                      </label>
                    </div>
                  </div>

                  {/* 医嘱类别 */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      医嘱类别
                    </label>
                    <select
                      value={orderCategory}
                      onChange={(e) => {
                        setOrderCategory(e.target.value);
                        setContent('');
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                    >
                      {ORDER_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 医嘱内容 */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    医嘱内容 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={CATEGORY_PLACEHOLDER[orderCategory] || '请输入医嘱内容'}
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] resize-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4">
                  {/* 剂量规格 */}
                  {orderCategory === 'drug' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        剂量规格
                      </label>
                      <input
                        type="text"
                        value={dosage}
                        onChange={(e) => setDosage(e.target.value)}
                        placeholder="如：0.5g"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                      />
                    </div>
                  )}

                  {/* 用法 */}
                  {orderCategory === 'drug' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        用法
                      </label>
                      <select
                        value={route}
                        onChange={(e) => setRoute(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                      >
                        {ROUTES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* 频次 - 长期医嘱用 */}
                  {orderType === 'long_term' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        频次
                      </label>
                      <select
                        value={frequency}
                        onChange={(e) => setFrequency(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                      >
                        {FREQUENCIES.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* 执行时间 - 临时医嘱用 */}
                  {orderType === 'temporary' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        执行时间
                      </label>
                      <input
                        type="datetime-local"
                        value={executeTime}
                        onChange={(e) => setExecuteTime(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                      />
                    </div>
                  )}
                </div>

                {/* 备注 */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    备注
                  </label>
                  <textarea
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder="其他需要说明的内容"
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] resize-none"
                  />
                </div>

                {/* 提交按钮 */}
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={handleSubmit}
                    disabled={submitting || !content.trim()}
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
