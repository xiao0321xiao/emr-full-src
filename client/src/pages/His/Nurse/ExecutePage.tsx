import { useEffect, useState } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import * as api from '@client/src/api';
import type { HisDepartment, HisOrder } from '@shared/api.interface';
import { NurseSelect } from '@client/src/components/selectors';
import type { NurseItem } from '@client/src/components/selectors';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { ChevronsUpDown, Check } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@client/src/components/ui/command';
import { cn } from '@client/src/lib/utils';

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: '待执行', className: 'bg-amber-100 text-amber-700 border border-amber-200' },
  active: { label: '执行中', className: 'bg-blue-100 text-blue-700 border border-blue-200' },
  executed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700 border border-emerald-200' },
  stopped: { label: '已停止', className: 'bg-slate-100 text-slate-600 border border-slate-200' },
  cancelled: { label: '已取消', className: 'bg-slate-100 text-slate-600 border border-slate-200' },
};

const orderTypeMap: Record<string, string> = {
  long_term: '长期',
  temporary: '临时',
};

const statusFilterOptions = [
  { value: '', label: '全部' },
  { value: 'pending', label: '待执行' },
  { value: 'active', label: '执行中' },
  { value: 'executed', label: '已完成' },
];

const typeFilterOptions = [
  { value: '', label: '全部' },
  { value: 'long_term', label: '长期' },
  { value: 'temporary', label: '临时' },
];

export default function ExecutePage() {
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [orders, setOrders] = useState<HisOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [deptId, setDeptId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<HisOrder | null>(null);
  const [selectedNurse, setSelectedNurse] = useState<NurseItem | null>(null);
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await api.his.listDepartments();
        if (mounted) {
          setDepartments(list);
          // 优先默认首个临床科室，避免落到药剂科/医技等科室
          const firstClinical = list.find((d) => d.deptType === 'clinical') || list[0];
          if (firstClinical) setDeptId(firstClinical.id);
        }
      } catch (error) {
        logger.error('获取科室列表失败', error);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!deptId) return;
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        const params: { status?: string; orderType?: string } = {};
        if (statusFilter) params.status = statusFilter;
        if (typeFilter) params.orderType = typeFilter;
        // listOrders doesn't take deptId directly; we filter by pulling all and matching
        const allOrders = await api.his.listOrders(params);
        // fetch inpatients of this dept to know which orders belong
        const inpatientRes = await api.his.listInpatients({
          page: 1,
          pageSize: 200,
          deptId,
          status: 'admitted',
        });
        const inpatientIds = new Set(inpatientRes.items.map((item) => item.id));
        const filtered = allOrders.filter((o) => inpatientIds.has(o.inpatientId));
        if (mounted) setOrders(filtered);
      } catch (error) {
        logger.error('获取医嘱列表失败', error);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [deptId, statusFilter, typeFilter]);

  const handleOpenExecute = (order: HisOrder) => {
    setSelectedOrder(order);
    setSelectedNurse(null);
    setConfirmOpen(true);
  };

  const handleExecute = async () => {
    if (!selectedOrder) return;
    setExecuting(true);
    try {
      const nurseName = selectedNurse?.name || '';
      const nurseSignatureUrl = nurseName ? getSignatureByName(nurseName, 'nurse') : '';
      await api.his.executeOrder(selectedOrder.id, nurseName, nurseSignatureUrl);
      toast.success('医嘱执行成功');
      setConfirmOpen(false);
      setSelectedOrder(null);
      // refresh
      const params: { status?: string; orderType?: string } = {};
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.orderType = typeFilter;
      const allOrders = await api.his.listOrders(params);
      const inpatientRes = await api.his.listInpatients({
        page: 1,
        pageSize: 200,
        deptId,
        status: 'admitted',
      });
      const inpatientIds = new Set(inpatientRes.items.map((item) => item.id));
      setOrders(allOrders.filter((o) => inpatientIds.has(o.inpatientId)));
    } catch (error) {
      logger.error('执行医嘱失败', error);
      toast.error('执行失败，请重试');
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-3 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-4 md:mb-6">
          <h1 className="text-xl md:text-2xl font-bold text-[#1e3a8a]">医嘱执行</h1>
          <p className="text-slate-500 mt-1 text-sm">护士工作站 · 医嘱执行管理</p>
        </div>

        {/* 筛选栏 */}
        <div className="bg-white rounded-lg shadow-sm p-3 md:p-4 mb-4 flex flex-wrap gap-3 md:gap-4 items-center">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label className="text-sm text-slate-600 w-14 md:w-16 shrink-0">科室</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full md:w-48 justify-between text-sm font-normal"
                >
                  {deptId
                    ? departments.find((d) => d.id === deptId)?.name ?? '选择科室'
                    : '选择科室'}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 md:w-48 p-0" align="start">
                <Command>
                  <CommandInput placeholder="搜索科室..." />
                  <CommandList>
                    <CommandEmpty>未找到</CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {departments.map((dept) => (
                        <CommandItem
                          key={dept.id}
                          value={dept.name}
                          onSelect={() => {
                            setDeptId(dept.id);
                          }}
                        >
                          <Check
                            className={cn(
                              'mr-2 h-4 w-4',
                              deptId === dept.id ? 'opacity-100' : 'opacity-0'
                            )}
                          />
                          {dept.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label className="text-sm text-slate-600 w-14 md:w-16 shrink-0">状态</label>
            <ComboboxSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={statusFilterOptions}
              placeholder="全部"
              searchPlaceholder="搜索状态..."
              allowCustom={false}
              className="w-full md:w-32"
              size="sm"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label className="text-sm text-slate-600 w-14 md:w-16 shrink-0">类型</label>
            <ComboboxSelect
              value={typeFilter}
              onChange={setTypeFilter}
              options={typeFilterOptions}
              placeholder="全部"
              searchPlaceholder="搜索类型..."
              allowCustom={false}
              className="w-full md:w-32"
              size="sm"
            />
          </div>
        </div>

        {/* 医嘱列表 */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#1e3a8a] text-white">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">执行时间</th>
                  <th className="px-4 py-3 text-left font-medium">患者姓名</th>
                  <th className="px-4 py-3 text-left font-medium">床号</th>
                  <th className="px-4 py-3 text-left font-medium">医嘱内容</th>
                  <th className="px-4 py-3 text-left font-medium">用法</th>
                  <th className="px-4 py-3 text-left font-medium">频次</th>
                  <th className="px-4 py-3 text-left font-medium">开嘱医生</th>
                  <th className="px-4 py-3 text-left font-medium">状态</th>
                  <th className="px-4 py-3 text-left font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                      <div className="flex items-center justify-center gap-2">
                        <Spinner className="w-4 h-4" />
                        加载中...
                      </div>
                    </td>
                  </tr>
                )}
                {!loading && orders.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                      暂无医嘱
                    </td>
                  </tr>
                )}
                {!loading &&
                  orders.map((order, idx) => {
                    const statusInfo = statusMap[order.status] ?? {
                      label: order.status,
                      className: 'bg-slate-100 text-slate-600',
                    };
                    return (
                      <tr
                        key={order.id}
                        className={`border-t border-slate-100 hover:bg-blue-50 transition-colors ${
                          idx % 2 === 1 ? 'bg-slate-50/50' : ''
                        }`}
                      >
                        <td className="px-4 py-3 text-slate-700">
                          {order.executedAt
                            ? new Date(order.executedAt).toLocaleString('zh-CN')
                            : order.startTime
                              ? new Date(order.startTime).toLocaleString('zh-CN')
                              : '-'}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {order.patientName || '-'}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{order.bedNo || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">
                          <div>{order.content}</div>
                          {order.dosage && (
                            <div className="text-xs text-slate-500">{order.dosage}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{order.route || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">
                          <span className="inline-flex items-center gap-1">
                            {order.frequency || '-'}
                            <span className="text-xs text-slate-400">
                              {orderTypeMap[order.orderType] || ''}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{order.doctorName || '-'}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block px-2 py-0.5 text-xs rounded-full ${statusInfo.className}`}
                          >
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {order.status === 'pending' && (
                            <button
                              onClick={() => handleOpenExecute(order)}
                              className="px-3 py-1 text-xs bg-[#3182ce] text-white rounded-md hover:bg-[#2c5282] transition-colors"
                            >
                              执行
                            </button>
                          )}
                          {order.status !== 'pending' && (
                            <span className="text-slate-400 text-xs">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 执行确认弹窗 */}
      {confirmOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-[calc(100vw-2rem)] md:w-96 max-w-md p-4 md:p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">执行医嘱确认</h3>
            <div className="space-y-3 text-sm">
              <div className="flex">
                <span className="text-slate-500 w-20">患者：</span>
                <span className="text-slate-800 font-medium">
                  {selectedOrder.patientName || '-'}
                </span>
              </div>
              <div className="flex">
                <span className="text-slate-500 w-20">床号：</span>
                <span className="text-slate-800">{selectedOrder.bedNo || '-'}</span>
              </div>
              <div className="flex">
                <span className="text-slate-500 w-20">医嘱内容：</span>
                <span className="text-slate-800">{selectedOrder.content}</span>
              </div>
               <div className="flex items-center">
                 <label className="text-slate-500 w-20">执行护士：</label>
                 <div className="flex-1">
                   <NurseSelect
                     value={selectedNurse?.id || ''}
                     onChange={setSelectedNurse}
                     placeholder="选择执行护士"
                     allowCreate
                   />
                 </div>
               </div>
             </div>
             <div className="flex justify-end gap-2 mt-6">
               <button
                 onClick={() => setConfirmOpen(false)}
                 disabled={executing}
                 className="px-4 py-1.5 text-sm border border-slate-300 rounded-md text-slate-600 hover:bg-slate-50 transition-colors"
               >
                 取消
               </button>
               <button
                 onClick={handleExecute}
                 disabled={executing || !selectedNurse}
                 className="px-4 py-1.5 text-sm bg-[#3182ce] text-white rounded-md hover:bg-[#2c5282] transition-colors disabled:opacity-50"
               >
                  {executing ? '执行中...' : '确认执行'}
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
