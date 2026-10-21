import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  Pill,
  AlertTriangle,
  TrendingDown,
  DollarSign,
  Search,
} from 'lucide-react';
import * as hisApi from '@client/src/api/his';
import type { HisDrugInventory } from '@shared/api.interface';
import { showConfirm } from '@lark-apaas/client-toolkit';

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
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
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
        item.drugName.toLowerCase().includes(kw)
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

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药品库存</h1>
          <p className="text-sm text-slate-500 mt-1">
            实时监控药品库存状态与近效期情况
          </p>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" data-ai-section-type="card-stat">
        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
            <Pill size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">
              {stats.total}
            </div>
            <div className="text-sm text-slate-500">药品总数（品种）</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
            <DollarSign size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">
              ¥{formatCurrency(stats.totalValue)}
            </div>
            <div className="text-sm text-slate-500">库存总金额</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center text-red-600">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">
              {stats.lowStockCount}
            </div>
            <div className="text-sm text-slate-500">低库存品种数</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
            <TrendingDown size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">
              {stats.nearExpiryCount}
            </div>
            <div className="text-sm text-slate-500">近效期品种数</div>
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
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  规格
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  单位
                </th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">
                  库存数量
                </th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">
                  单价(元)
                </th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">
                  库存金额
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  批号
                </th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">
                  有效期
                </th>
                <th className="px-4 py-3 text-center font-semibold text-slate-700">
                  库存状态
                </th>
                 <th className="px-4 py-3 text-right font-semibold text-slate-700">
                   低库存阈值
                 </th>
                 <th className="px-4 py-3 text-center font-semibold text-slate-700 w-24">
                   操作
                 </th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    加载中...
                  </td>
                </tr>
              )}
              {!loading && filteredItems.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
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
                      <td className="px-4 py-3 text-slate-600">
                        {item.specLabel || '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.unit}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        {item.quantity.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {item.unitPrice.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        {formatCurrency(item.quantity * item.unitPrice)}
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
                       <td className="px-4 py-3 text-right text-slate-600">
                         {item.lowStockThreshold.toLocaleString()}
                       </td>
                       <td className="px-4 py-3 text-center">
                         <div className="flex items-center justify-center gap-2">
                           <button
                             type="button"
                             className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                             onClick={() => toast('编辑功能待实现')}
                           >
                             编辑
                           </button>
                           <button
                             type="button"
                             className="text-red-600 hover:text-red-700 text-xs font-medium"
                             onClick={async () => {
                               if (await showConfirm(`确定要删除药品「${item.drugName}」吗？此操作不可撤销。`)) {
                                 setItems((prev) => prev.filter((i) => i.id !== item.id));
                                 toast('已删除');
                               }
                             }}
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
    </div>
  );
}
