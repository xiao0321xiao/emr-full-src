import { useState, useMemo, useEffect } from 'react';
import { Stethoscope, Plus, Search, Clock, Edit2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { EXAM_ITEMS, type ExamItem } from '@client/src/data/exam-items';
import { getTreatmentItems, saveTreatmentItems } from '@client/src/api/his';
import { toast } from 'sonner';

interface TreatmentRow {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  duration: string;
  department: string;
  status: 'on' | 'off';
}

function buildInitialItems(): TreatmentRow[] {
  return EXAM_ITEMS.map((e: ExamItem) => ({
    id: e.id,
    code: e.code,
    name: e.name,
    category: e.category,
    unit: e.unit || '次',
    price: e.price,
    duration: e.type === 'lab' ? '10分钟' : '15分钟',
    department: e.category,
    status: 'on' as const,
  }));
}

export default function TreatmentPage() {
  const [searchText, setSearchText] = useState('');
  const [items, setItems] = useState<TreatmentRow[]>(() => buildInitialItems());
  const [saving, setSaving] = useState(false);

  // 新增/编辑弹窗
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    category: '',
    price: '',
    unit: '次',
  });

  // 从服务端加载诊疗项目字典（为空时使用内置标准目录）
  useEffect(() => {
    let cancelled = false;
    getTreatmentItems()
      .then((saved) => {
        if (!cancelled && Array.isArray(saved) && saved.length > 0) {
          setItems(saved as TreatmentRow[]);
        }
      })
      .catch(() => {
        // 服务端不可用时展示内置目录
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 保存到服务端
  const persistItems = async (next: TreatmentRow[]): Promise<boolean> => {
    setSaving(true);
    try {
      await saveTreatmentItems(next);
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '诊疗项目保存失败');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    if (!searchText.trim()) return items;
    const kw = searchText.toLowerCase().trim();
    return items.filter(
      (t) =>
        t.name.toLowerCase().includes(kw) ||
        t.code.toLowerCase().includes(kw) ||
        t.category.toLowerCase().includes(kw),
    );
  }, [items, searchText]);

  const handleAdd = async () => {
    if (!form.name.trim()) {
      toast.error('请输入项目名称');
      return;
    }
    const priceNum = Number(form.price);
    if (isNaN(priceNum) || priceNum < 0) {
      toast.error('请输入正确的单价');
      return;
    }
    const newItem: TreatmentRow = {
      id: `custom_${Date.now()}`,
      code: form.code.trim() || `ZL${String(items.length + 1).padStart(5, '0')}`,
      name: form.name.trim(),
      category: form.category.trim() || '其他',
      unit: form.unit.trim() || '次',
      price: priceNum,
      duration: '-',
      department: form.category.trim() || '其他',
      status: 'on',
    };
    const next = [newItem, ...items];
    if (!(await persistItems(next))) return;
    setItems(next);
    setDialogOpen(false);
    setForm({ name: '', code: '', category: '', price: '', unit: '次' });
    setEditingId(null);
    toast.success(`已添加项目：${newItem.name}`);
  };

  const openEdit = (item: TreatmentRow) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      code: item.code,
      category: item.category,
      price: String(item.price),
      unit: item.unit || '次',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (editingId) {
      if (!form.name.trim()) {
        toast.error('请输入项目名称');
        return;
      }
      const priceNum = Number(form.price);
      if (isNaN(priceNum) || priceNum < 0) {
        toast.error('请输入正确的单价');
        return;
      }
      const next = items.map((t) =>
        t.id === editingId
          ? {
              ...t,
              name: form.name.trim(),
              code: form.code.trim() || t.code,
              category: form.category.trim() || t.category,
              unit: form.unit.trim() || t.unit,
              price: priceNum,
              department: form.category.trim() || t.department,
            }
          : t
      );
      if (!(await persistItems(next))) return;
      setItems(next);
      setDialogOpen(false);
      setEditingId(null);
      setForm({ name: '', code: '', category: '', price: '', unit: '次' });
      toast.success('已更新项目');
    } else {
      await handleAdd();
    }
  };

  const handleDelete = async (id: string) => {
    const next = items.filter((t) => t.id !== id);
    if (!(await persistItems(next))) return;
    setItems(next);
    toast.success('已删除项目');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">诊疗项目字典</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理所有诊疗项目与收费标准，共 {items.length} 项
          </p>
        </div>
        <Button onClick={() => { setEditingId(null); setForm({ name: '', code: '', category: '', price: '', unit: '次' }); setDialogOpen(true); }} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          新增项目
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索项目名称/编码/分类..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-blue-600" />
            项目列表
            <Badge variant="secondary" className="ml-1">
              显示 {filtered.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-slate-50 z-10">
                <TableRow>
                  <TableHead>项目编码</TableHead>
                  <TableHead>项目名称</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>计价单位</TableHead>
                  <TableHead>价格</TableHead>
                  <TableHead>预计时长</TableHead>
                  <TableHead>执行科室</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-center w-28">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">
                        {item.code}
                      </code>
                    </TableCell>
                    <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-50 text-blue-600">{item.category}</Badge>
                    </TableCell>
                    <TableCell className="text-slate-600">{item.unit}</TableCell>
                    <TableCell className="text-slate-700 font-medium">
                      ¥{item.price.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {item.duration}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">{item.department}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          item.status === 'on'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-500'
                        }
                      >
                        {item.status === 'on' ? '启用' : '停用'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(item)}
                          className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          编辑
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(item.id)}
                          className="h-7 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filtered.length > 0 && (
              <div className="text-center text-xs text-slate-400 py-2 border-t border-slate-100">
                共 {filtered.length} 条诊疗项目，滚动查看全部
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 新增/编辑项目弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg">{editingId ? '编辑诊疗项目' : '新增诊疗项目'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">项目名称 *</Label>
              <Input
                placeholder="请输入项目名称"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">项目编码</Label>
                <Input
                  placeholder="如：ZL00001"
                  value={form.code}
                  onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">所属分类</Label>
                <Input
                  placeholder="如：检验科、放射科"
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">单价（元）*</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={form.price}
                  onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">单位</Label>
                <Input
                  placeholder="如：次、项、部位"
                  value={form.unit}
                  onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
              {saving ? '保存中…' : editingId ? '保存修改' : '确认添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
