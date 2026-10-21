import { useEffect, useMemo, useState } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Plus, X, Pill, ChevronUp } from 'lucide-react';
import * as hisApi from '@client/src/api/his';
import type {
  HisPharmacyDispense,
  HisDrugInventory,
  CreatePharmacyDispenseRequest,
} from '@shared/api.interface';
import { toast } from 'sonner';

type DateRangeKey = 'today' | '7days' | '30days';

function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const dispenseTypeLabel: Record<string, string> = {
  outpatient: '门诊',
  inpatient: '住院',
};

export default function DispensePage() {
  const [pendingList, setPendingList] = useState<HisPharmacyDispense[]>([]);
  const [historyList, setHistoryList] = useState<HisPharmacyDispense[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [dateRange, setDateRange] = useState<DateRangeKey>('today');
  const [showForm, setShowForm] = useState<boolean>(false);
  const [drugInventory, setDrugInventory] = useState<HisDrugInventory[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // 发药确认弹窗
  const [dispenseDialog, setDispenseDialog] = useState<{
    open: boolean;
    id: string;
    patientName?: string;
    drugName?: string;
    pharmacistName: string;
  }>({ open: false, id: '', pharmacistName: '值班药师' });

  // 快速发药表单
  const [form, setForm] = useState<{
    patientName: string;
    department: string;
    bedNo: string;
    dispenseType: 'outpatient' | 'inpatient';
    drugName: string;
    quantity: number;
    orderingDoctor: string;
  }>({
    patientName: '',
    department: '',
    bedNo: '',
    dispenseType: 'outpatient',
    drugName: '',
    quantity: 1,
    orderingDoctor: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pending, all, drugs] = await Promise.all([
        hisApi.listDispenses('pending'),
        hisApi.listDispenses('dispensed'),
        hisApi.listDrugInventory(),
      ]);
      setPendingList(pending);
      setHistoryList(all);
      setDrugInventory(drugs);
    } catch (error) {
      logger.error('加载发药数据失败', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredHistory = useMemo(() => {
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    let fromTs = today;
    if (dateRange === '7days') fromTs = today - 6 * 86400000;
    if (dateRange === '30days') fromTs = today - 29 * 86400000;

    return historyList.filter((item: HisPharmacyDispense) => {
      const t = item.dispensedAt
        ? new Date(item.dispensedAt).getTime()
        : item.createdAt
          ? new Date(item.createdAt).getTime()
          : 0;
      return t >= fromTs;
    });
  }, [historyList, dateRange]);

  const openDispenseDialog = (item: HisPharmacyDispense) => {
    setDispenseDialog({
      open: true,
      id: item.id,
      patientName: item.patientName,
      drugName: item.drugName,
      pharmacistName: '值班药师',
    });
  };

  const handleConfirmDispense = async () => {
    if (!dispenseDialog.id) return;
    try {
      await hisApi.dispenseDrug(dispenseDialog.id, dispenseDialog.pharmacistName || '值班药师');
      setDispenseDialog({ open: false, id: '', pharmacistName: '值班药师' });
      await loadData();
    } catch (error) {
      logger.error('发药失败', error);
      toast('发药失败，请重试');
    }
  };

  const handleCreateDispense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.drugName.trim() || form.quantity <= 0) {
      toast('请填写完整的发药信息');
      return;
    }
    setSubmitting(true);
    try {
      const data: CreatePharmacyDispenseRequest = {
        dispenseType: form.dispenseType,
        drugName: form.drugName,
        quantity: form.quantity,
        patientName: form.patientName.trim(),
        department: form.department.trim() || undefined,
        bedNo: form.bedNo.trim() || undefined,
        orderingDoctor: form.orderingDoctor.trim() || undefined,
      };
      await hisApi.createDispense(data);
      setShowForm(false);
      setForm({
        patientName: '',
        department: '',
        bedNo: '',
        dispenseType: 'outpatient',
        drugName: '',
        quantity: 1,
        orderingDoctor: '',
      });
      await loadData();
    } catch (error) {
      logger.error('创建发药单失败', error);
      toast('创建发药单失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">处方发药</h1>
          <p className="text-sm text-slate-500 mt-1">
            处理待发药处方，查看发药历史记录
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          data-ai-section-type="button"
        >
          {showForm ? (
            <>
              <ChevronUp size={18} />
              收起表单
            </>
          ) : (
            <>
              <Plus size={18} />
              快速发药
            </>
          )}
        </button>
      </div>

      {/* 快速发药表单 */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-sm p-5 border border-blue-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Pill size={18} className="text-blue-600" />
            新增发药单
          </h3>
          <form
            onSubmit={handleCreateDispense}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                患者姓名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.patientName}
                onChange={(e) =>
                  setForm({ ...form, patientName: e.target.value })
                }
                placeholder="请输入患者姓名"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                科室
              </label>
              <input
                type="text"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                placeholder="请输入科室"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                床号
              </label>
              <input
                type="text"
                value={form.bedNo}
                onChange={(e) => setForm({ ...form, bedNo: e.target.value })}
                placeholder="住院请填写床号"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                发药类型 <span className="text-red-500">*</span>
              </label>
              <select
                value={form.dispenseType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    dispenseType: e.target.value as 'outpatient' | 'inpatient',
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="outpatient">门诊</option>
                <option value="inpatient">住院</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                药品名称 <span className="text-red-500">*</span>
              </label>
              <select
                value={form.drugName}
                onChange={(e) =>
                  setForm({ ...form, drugName: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                required
              >
                <option value="">请选择药品</option>
                {drugInventory.map((drug: HisDrugInventory) => (
                  <option key={drug.id} value={drug.drugName}>
                    {drug.drugName}
                    {drug.specLabel ? ` (${drug.specLabel})` : ''} - 库存:
                    {drug.quantity}
                    {drug.unit}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                数量 <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    quantity: parseInt(e.target.value, 10) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                处方医生
              </label>
              <input
                type="text"
                value={form.orderingDoctor}
                onChange={(e) =>
                  setForm({ ...form, orderingDoctor: e.target.value })
                }
                placeholder="请输入开方医生姓名"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex items-end gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? '提交中...' : '提交发药单'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 待发药列表 */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-semibold text-slate-800">
            待发药列表
            <span className="ml-2 inline-flex items-center justify-center min-w-[24px] h-6 px-2 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
              {pendingList.length}
            </span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药单号
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  患者姓名
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  科室/床号
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  药品明细
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药类型
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  开方时间
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    加载中...
                  </td>
                </tr>
              )}
              {!loading && pendingList.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无待发药处方
                  </td>
                </tr>
              )}
              {!loading &&
                pendingList.map((item: HisPharmacyDispense, index: number) => (
                  <tr
                    key={item.id}
                    className={`border-b border-slate-100 hover:bg-blue-50/40 transition-colors ${index % 2 === 1 ? 'bg-slate-50/40' : ''}`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {item.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {item.patientName || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.department || '-'}
                      {item.bedNo ? ` / ${item.bedNo}` : ''}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="font-medium">{item.drugName}</span>
                      <span className="text-slate-500 ml-2">
                        × {item.quantity}
                        {item.unit || ''}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${item.dispenseType === 'inpatient' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}
                      >
                        {dispenseTypeLabel[item.dispenseType] || item.dispenseType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => openDispenseDialog(item)}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700 transition-colors"
                      >
                        发药
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 发药历史 */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-800">发药历史</h2>
          <div className="flex items-center gap-2">
            {(['today', '7days', '30days'] as DateRangeKey[]).map(
              (key: DateRangeKey) => (
                <button
                  key={key}
                  onClick={() => setDateRange(key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${dateRange === key ? 'bg-blue-600 text-white' : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'}`}
                >
                  {key === 'today' ? '今日' : key === '7days' ? '近7天' : '近30天'}
                </button>
              )
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药单号
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  患者
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  药品
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药时间
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  发药药师
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">
                  状态
                </th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    加载中...
                  </td>
                </tr>
              )}
              {!loading && filteredHistory.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无发药记录
                  </td>
                </tr>
              )}
              {!loading &&
                filteredHistory.map((item: HisPharmacyDispense, index: number) => (
                  <tr
                    key={item.id}
                    className={`border-b border-slate-100 hover:bg-blue-50/40 transition-colors ${index % 2 === 1 ? 'bg-slate-50/40' : ''}`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {item.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {item.patientName || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="font-medium">{item.drugName}</span>
                      <span className="text-slate-500 ml-2">
                        × {item.quantity}
                        {item.unit || ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDateTime(item.dispensedAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.pharmacistName || '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        已发药
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 发药确认弹窗 */}
      {dispenseDialog.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-800">确认发药</h3>
              <button
                onClick={() =>
                  setDispenseDialog({
                    open: false,
                    id: '',
                    pharmacistName: '值班药师',
                  })
                }
                className="text-slate-400 hover:text-slate-600"
                aria-label="关闭"
              >
                <X size={20} />
              </button>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-slate-600">
                  患者：
                  <span className="font-medium text-slate-800">
                    {dispenseDialog.patientName || '未知'}
                  </span>
                </div>
                <div className="text-sm text-slate-600 mt-1">
                  药品：
                  <span className="font-medium text-slate-800">
                    {dispenseDialog.drugName || '-'}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  药师姓名
                </label>
                <input
                  type="text"
                  value={dispenseDialog.pharmacistName}
                  onChange={(e) =>
                    setDispenseDialog({
                      ...dispenseDialog,
                      pharmacistName: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-slate-200 bg-slate-50">
              <button
                onClick={() =>
                  setDispenseDialog({
                    open: false,
                    id: '',
                    pharmacistName: '值班药师',
                  })
                }
                className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleConfirmDispense}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                确认发药
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
