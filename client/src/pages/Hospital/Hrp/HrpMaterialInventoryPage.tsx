import { useState, useMemo } from 'react';
import { Package, Search, AlertTriangle, Filter, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { useHrpStorage, purgeHrpSeedData } from './storage';
import type { InventoryItem } from './storage';

const CATEGORIES = ['药品类', '耗材类', '试剂类', '器械类', '办公用品', '后勤物资'];

const getStockStatus = (item: InventoryItem): { label: string; variant: string } => {
  if (item.stock < item.safety) {
    return { label: '不足', variant: 'bg-red-100 text-red-700' };
  }
  if (item.stock > item.safety * 3) {
    return { label: '超限', variant: 'bg-amber-100 text-amber-700' };
  }
  return { label: '正常', variant: 'bg-emerald-100 text-emerald-700' };
};

purgeHrpSeedData();

export default function HrpMaterialInventoryPage() {
  const [inventory, setInventory] = useHrpStorage<InventoryItem[]>('inventory', []);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;
    setInventory((prev) => prev.filter((i) => i.id !== deleteConfirm));
    setDeleteConfirm(null);
    toast.success('物资已删除');
  };

  const totalItems = inventory.length;
  const lowStockCount = inventory.filter((i) => i.stock < i.safety).length;
  const overStockCount = inventory.filter((i) => i.stock > i.safety * 3).length;

  const filteredItems = useMemo(
    () =>
      inventory.filter((item) => {
        if (searchKeyword && !item.name.includes(searchKeyword) && !item.code.includes(searchKeyword))
          return false;
        if (categoryFilter !== '全部' && item.category !== categoryFilter) return false;
        if (statusFilter !== '全部') {
          const status = getStockStatus(item);
          if (status.label !== statusFilter) return false;
        }
        return true;
      }),
    [inventory, searchKeyword, categoryFilter, statusFilter],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">物资库存</h1>
            <p className="text-sm text-slate-500">库存总览 · 库存预警 · 状态监控</p>
          </div>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">物资总数</div>
              <div className="text-2xl font-bold text-slate-800 mt-1">{totalItems}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">库存不足</div>
              <div className="text-2xl font-bold text-red-600 mt-1">{lowStockCount}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">库存超限</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">{overStockCount}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索物资名称/编号"
                className="pl-9"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部分类</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部状态</SelectItem>
                  <SelectItem value="正常">正常</SelectItem>
                  <SelectItem value="不足">不足</SelectItem>
                  <SelectItem value="超限">超限</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 库存列表 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">库存列表</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                 <TableRow className="bg-slate-50">
                   <TableHead>物资名称</TableHead>
                   <TableHead>规格</TableHead>
                   <TableHead>单位</TableHead>
                   <TableHead className="text-right">当前库存</TableHead>
                   <TableHead className="text-right">安全库存</TableHead>
                   <TableHead className="text-right">单价</TableHead>
                   <TableHead className="text-right">金额</TableHead>
                   <TableHead>状态</TableHead>
                   <TableHead className="text-right">操作</TableHead>
                 </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                     <TableCell
                       colSpan={9}
                       className="text-center py-12 text-slate-400 text-sm"
                     >
                       暂无符合条件的库存数据
                     </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((item) => {
                    const status = getStockStatus(item);
                    return (
                      <TableRow key={item.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium text-slate-800">
                          {item.name}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">
                          {item.spec}
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">
                          {item.unit}
                        </TableCell>
                        <TableCell
                          className={`text-right font-mono text-sm ${
                            item.stock < item.safety
                              ? 'text-red-600 font-medium'
                              : 'text-slate-700'
                          }`}
                        >
                          {item.stock}
                        </TableCell>
                        <TableCell className="text-right text-sm text-slate-500">
                          {item.safety}
                        </TableCell>
                         <TableCell className="text-right text-sm text-slate-600 font-mono">
                           ¥{item.price.toFixed(2)}
                         </TableCell>
                         <TableCell className="text-right text-sm font-medium text-slate-800 font-mono">
                           ¥{(item.stock * item.price).toLocaleString()}
                         </TableCell>
                         <TableCell>
                           <Badge className={`text-xs ${status.variant}`}>
                             {status.label}
                           </Badge>
                         </TableCell>
                         <TableCell className="text-right">
                           <Button
                             variant="ghost"
                             size="sm"
                             className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                             onClick={() => handleDelete(item.id)}
                             aria-label={`删除 ${item.name}`}
                           >
                             <Trash2 className="w-4 h-4" />
                           </Button>
                         </TableCell>
                       </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {/* 删除确认弹窗 */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(v) => !v && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除该物资吗？删除后无法恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
