import { useState, useEffect, useMemo } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  Pill,
  AlertTriangle,
  TrendingDown,
  DollarSign,
  Search,
  Edit,
  Plus,
  Minus,
  Save,
  X,
} from 'lucide-react';
import * as hisApi from '@client/src/api/his';
import type { HisDrugInventory } from '@shared/api.interface';
import { showConfirm } from '@lark-apaas/client-toolkit';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';

type StockStatus = 'normal' | 'low' | 'critical';

function getStockStatus(item: HisDrugInventory): StockStatus {
  if (item.quantity <= item.lowStockThreshold) return 'critical';
  if (item.quantity <= item.lowStockThreshold * 2) return 'low';
  return 'normal';
}

const statusLabel: Record<StockStatus, string> = {
  normal: '正常',
  low: '偏低',
  critical: '不足',
};

const statusClass: Record<StockStatus, string> = {
  normal: 'bg-green-100 text-green-700',
  low: 'bg-yellow-100 text-yellow-700',
  critical: 'bg-red-100 text-red-700',
};

function formatCurrency(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0.00';
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatQuantity(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0';
  if (Number.isInteger(value)) return value.toLocaleString('zh-CN');
  return value.toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}

function isNearExpiry(expiryDate?: string): boolean {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate).getTime();
  const now = Date.now();
  const sixMonthsMs = 180 * 24 * 60 * 60 * 1000;
  return expiry - now <= sixMonthsMs && expiry > now;
}

export default function InventoryPage() {
  const [items, setItems] = useState<HisDrugInventory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [keyword, setKeyword] = useState<string>('');
  const [lowStockOnly, setLowStockOnly] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState<string>('');

  // 编辑弹窗
  const [editDialog, setEditDialog] = useState<{ open: boolean; item: HisDrugInventory | null }>({ open: false, item: null });
  const [editForm, setEditForm] = useState({
    quantity: 0,
    unitPrice: 0,
    lowStockThreshold: 0,
    batchNo: '',
    expiryDate: '',
  });
  const [saving, setSaving] = useState(false);

  const loadData = async (kw?: string, lowOnly?: boolean) => {
    setLoading(true);
    try {
      const data = await hisApi.listDrugInventory(kw || undefined, lowOnly || undefined);
      setItems(data);
    } catch (error) {
      logger.error('加载药品库存失败', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    let result = items;
    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      result = result.filter((item: HisDrugInventory) =>
        item.drugName.toLowerCase().includes(kw) ||
        item.manufacturer?.toLowerCase().includes(kw) ||
        item.specLabel?.toLowerCase().includes(kw) ||
        item.category?.toLowerCase().includes(kw)
      );
    }
    if (lowStockOnly) {
      result = result.filter(
        (item: HisDrugInventory) => item.quantity <= item.lowStockThreshold
      );
    }
    return result;
  }, [items, keyword, lowStockOnly]);

  const stats = useMemo(() => {
    const total = items.length;
    const totalValue = items.reduce(
      (sum: number, item: HisDrugInventory) =>
        sum + item.quantity * item.unitPrice,
      0
    );
    const lowStockCount = items.filter(
      (item: HisDrugInventory) => item.quantity <= item.lowStockThreshold
    ).length;
    const nearExpiryCount = items.filter((item: HisDrugInventory) =>
      isNearExpiry(item.expiryDate)
    ).length;
    return { total, totalValue, lowStockCount, nearExpiryCount };
  }, [items]);

  const handleSearch = () => {
    setKeyword(searchInput);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleReset = () => {
    setSearchInput('');
    setKeyword('');
    setLowStockOnly(false);
  };

  const openEditDialog = (item: HisDrugInventory) => {
    setEditDialog({ open: true, item });
    setEditForm({
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lowStockThreshold: item.lowStockThreshold,
      batchNo: item.batchNo || '',
      expiryDate: item.expiryDate || '',
    });
  };

  const handleEditSave = async () => {
    if (!editDialog.item) return;
    setSaving(true);
    try {
      await hisApi.updateDrugInventory(editDialog.item.id, {
        quantity: editForm.quantity,
        unitPrice: editForm.unitPrice,
        lowStockThreshold: editForm.lowStockThreshold,
        batchNo: editForm.batchNo.trim() || undefined,
        expiryDate: editForm.expiryDate || undefined,
      });
      setItems((prev) =>
        prev.map((it) =>
          it.id === editDialog.item!.id
            ? {
                ...it,
                quantity: editForm.quantity,
                unitPrice: editForm.unitPrice,
                lowStockThreshold: editForm.lowStockThreshold,
                batchNo: editForm.batchNo.trim() || undefined,
                expiryDate: editForm.expiryDate || undefined,
              }
            : it
        )
      );
      toast('保存成功');
      setEditDialog({ open: false, item: null });
    } catch (error) {
      logger.error('保存库存信息失败', error);
      toast('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAdjust = (item: HisDrugInventory, delta: number) => {
    const newQty = Math.max(0, item.quantity + delta);
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, quantity: newQty } : it))
    );
  };

  const handleDelete = async (item: HisDrugInventory) => {
    if (!(await showConfirm(`确定要删除药品「${item.drugName}」吗？此操作不可撤销。`))) return;
    try {
      await hisApi.deleteDrugInventory(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success('已删除');
    } catch (error) {
      logger.error('删除药品库存失败', error);
      const message = (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      toast.error(message || '删除失败，请重试');
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">药品库存</h1>
          <p className="text-sm text-slate-500 mt-1">
            实时监控药品库存状态与近效期情况
          </p>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4" data-ai-section-type="card-stat">
        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Pill size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg md:text-xl lg:text-2xl font-bold text-slate-800 whitespace-nowrap">
              {formatQuantity(stats.total)}
            </div>
            <div className="text-sm text-slate-500 truncate">药品总数（品种）</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <DollarSign size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg md:text-xl lg:text-2xl font-bold text-slate-800 whitespace-nowrap amount-nums">
              ¥{formatCurrency(stats.totalValue)}
            </div>
            <div className="text-sm text-slate-500 truncate">库存总金额</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0">
            <AlertTriangle size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg md:text-xl lg:text-2xl font-bold text-slate-800 whitespace-nowrap">
              {formatQuantity(stats.lowStockCount)}
            </div>
            <div className="text-sm text-slate-500 truncate">低库存品种数</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <TrendingDown size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg md:text-xl lg:text-2xl font-bold text-slate-800 whitespace-nowrap">
              {formatQuantity(stats.nearExpiryCount)}
            </div>
            <div className="text-sm text-slate-500 truncate">近效期品种数</div>
          </div>
        </div>
      </div>

      {/* 工具栏 */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="搜索药品名称..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            搜索
          </button>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-600">仅显示库存不足</span>
          </label>
          <button
            onClick={handleReset}
            className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            重置
          </button>
          <div className="ml-auto text-sm text-slate-500">
            共 <span className="font-medium text-slate-700">{filteredItems.length}</span> 条记录
          </div>
        </div>
      </div>

      {/* 库存表格 */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">
                    药品名称
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 whitespace-nowrap">
                    分类
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">
                    规格
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 whitespace-nowrap">
                    单位
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700 whitespace-nowrap min-w-[110px]">
                    库存数量
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700 whitespace-nowrap min-w-[110px]">
                    单价(元)
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700 whitespace-nowrap min-w-[130px]">
                    库存金额
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">
                    批号
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 whitespace-nowrap">
                    有效期
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700 whitespace-nowrap">
                    库存状态
                  </th>
                   <th className="px-4 py-3 text-right font-semibold text-slate-700 whitespace-nowrap min-w-[110px]">
                     低库存阈值
                   </th>
                   <th className="px-4 py-3 text-center font-semibold text-slate-700 w-28 whitespace-nowrap">
                     操作
                   </th>
                </tr>
              </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Spinner className="w-4 h-4" />
                      加载中...
                    </div>
                  </td>
                </tr>
              )}
              {!loading && filteredItems.length === 0 && (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    暂无数据
                  </td>
                </tr>
              )}
              {!loading &&
                filteredItems.map((item: HisDrugInventory, index: number) => {
                  const status = getStockStatus(item);
                  const isCritical = status === 'critical';
                  return (
                    <tr
                      key={item.id}
                      className={`border-b border-slate-100 hover:bg-blue-50/40 transition-colors ${
                        isCritical ? 'bg-red-50/60' : ''
                      } ${index % 2 === 1 && !isCritical ? 'bg-slate-50/40' : ''}`}
                    >
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {item.drugName}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded text-xs bg-blue-50 text-blue-700">
                          {item.category || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.specLabel || '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {item.unit}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800 tabular-nums whitespace-nowrap">
                        {formatQuantity(item.quantity)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800 tabular-nums whitespace-nowrap">
                        ¥{formatCurrency(item.quantity * item.unitPrice)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.batchNo || '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.expiryDate || '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${statusClass[status]}`}
                        >
                          {statusLabel[status]}
                        </span>
                      </td>
                        <td className="px-4 py-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                         {formatQuantity(item.lowStockThreshold)}
                       </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1"
                              onClick={() => openEditDialog(item)}
                            >
                              <Edit className="w-3.5 h-3.5" />
                              编辑
                            </button>
                            <button
                              type="button"
                              className="text-red-600 hover:text-red-700 text-xs font-medium"
                              onClick={() => handleDelete(item)}
                            >
                              删除
                            </button>
                          </div>
                        </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
       </div>

      {/* 编辑弹窗 */}
      <Dialog
        open={editDialog.open}
        onOpenChange={(o) => setEditDialog({ open: o, item: null })}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              编辑库存 - {editDialog.item?.drugName}
            </DialogTitle>
          </DialogHeader>
          {editDialog.item && (
            <div className="space-y-4">
              <div className="bg-blue-50/50 rounded-lg p-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-500">规格：</span>
                  <span className="text-slate-700">{editDialog.item.specLabel || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500">单位：</span>
                  <span className="text-slate-700">{editDialog.item.unit}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>库存数量</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setEditForm({
                        ...editForm,
                        quantity: Math.max(0, editForm.quantity - 1),
                      })
                    }
                    type="button"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Input
                    type="number"
                    min={0}
                    value={editForm.quantity}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        quantity: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="text-center"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setEditForm({
                        ...editForm,
                        quantity: editForm.quantity + 1,
                      })
                    }
                    type="button"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>单价（元）</Label>
                  <Input
                    type="number"
                    min={0}
                    step={0.01}
                    value={editForm.unitPrice}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        unitPrice: Math.max(0, parseFloat(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>低库存阈值</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editForm.lowStockThreshold}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        lowStockThreshold: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>批号</Label>
                <Input
                  value={editForm.batchNo}
                  onChange={(e) =>
                    setEditForm({ ...editForm, batchNo: e.target.value })
                  }
                  placeholder="可选"
                />
              </div>
              <div className="space-y-2">
                <Label>有效期</Label>
                <Input
                  type="date"
                  value={editForm.expiryDate}
                  onChange={(e) =>
                    setEditForm({ ...editForm, expiryDate: e.target.value })
                  }
                />
              </div>

              <div className="text-sm text-slate-500 bg-amber-50 rounded-lg p-3">
                当前库存金额：
                <span className="font-semibold text-amber-700">
                  ¥{(editForm.quantity * editForm.unitPrice).toFixed(2)}
                </span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialog({ open: false, item: null })}
            >
              取消
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => void handleEditSave()}
              disabled={saving}
            >
              <Save className="w-4 h-4 mr-1.5" />
              {saving ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
