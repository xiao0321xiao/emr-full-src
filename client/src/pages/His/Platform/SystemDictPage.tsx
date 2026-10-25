import { useState, useEffect, useCallback } from 'react';
import { BookOpen, Plus, Settings, Edit2, Trash2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';
import {
  listDictItems,
  createDictItem,
  updateDictItem,
  deleteDictItem,
} from '@client/src/api/his';
import type { HisDictItem } from '@shared/api.interface';

const dictCategories = [
  { key: 'title', name: '职称' },
  { key: 'level', name: '护理级别' },
  { key: 'role', name: '角色' },
  { key: 'dept_type', name: '科室类型' },
];

export default function SystemDictPage() {
  const [activeTab, setActiveTab] = useState('title');
  const [items, setItems] = useState<HisDictItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);

  const fetchItems = useCallback(async (category: string) => {
    setLoading(true);
    try {
      const res = await listDictItems(category);
      setItems(res.items);
    } catch (err) {
      toast.error('加载字典项失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchItems(activeTab);
  }, [activeTab, fetchItems]);

  const sortedItems = [...items].sort((a, b) => a.sortOrder - b.sortOrder);

  const openCreate = () => {
    setEditingId(null);
    setCode('');
    setName('');
    setSortOrder(String(items.length + 1));
    setIsActive(true);
    setDialogOpen(true);
  };

  const openEdit = (item: HisDictItem) => {
    setEditingId(item.id);
    setCode(item.code);
    setName(item.name);
    setSortOrder(String(item.sortOrder));
    setIsActive(item.isActive);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      toast.error('请输入字典编码');
      return;
    }
    if (!name.trim()) {
      toast.error('请输入字典名称');
      return;
    }

    try {
      if (editingId) {
        await updateDictItem(editingId, {
          name: name.trim(),
          sortOrder: Number(sortOrder) || 1,
          isActive,
        });
        toast.success('字典项已更新');
      } else {
        await createDictItem({
          category: activeTab,
          code: code.trim(),
          name: name.trim(),
          sortOrder: Number(sortOrder) || items.length + 1,
        });
        toast.success('字典项已添加');
      }
      setDialogOpen(false);
      void fetchItems(activeTab);
    } catch (err) {
      toast.error(editingId ? '更新失败' : '添加失败');
    }
  };

  const confirmDelete = (itemId: string) => {
    setDeleteTarget(itemId);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDictItem(deleteTarget);
      toast.success('字典项已删除');
      setDeleteOpen(false);
      setDeleteTarget(null);
      void fetchItems(activeTab);
    } catch (err) {
      toast.error('删除失败');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">系统字典</h1>
          <p className="text-sm text-slate-500 mt-1">管理系统各类基础字典与参数配置</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Settings className="w-4 h-4 text-blue-600" />
            字典分类
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              {dictCategories.map((cat) => (
                <TabsTrigger key={cat.key} value={cat.key}>{cat.name}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1" />
            <Button size="sm" onClick={openCreate}>
              <Plus className="w-4 h-4 mr-1.5" />
              添加字典项
            </Button>
          </div>

          <div className="rounded-md border max-h-[600px] overflow-y-auto">
             <Table>
               <TableHeader className="sticky top-0 bg-slate-50 z-10">
                <TableRow>
                  <TableHead className="w-24">排序</TableHead>
                  <TableHead className="w-48">编码</TableHead>
                  <TableHead>名称</TableHead>
                  <TableHead className="w-24">状态</TableHead>
                  <TableHead className="w-40 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-400 py-12 text-sm">
                      <Loader2 className="w-5 h-5 mx-auto animate-spin" />
                      <div className="mt-2">加载中...</div>
                    </TableCell>
                  </TableRow>
                ) : sortedItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-400 py-12 text-sm">
                      暂无字典项
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-slate-500">{item.sortOrder}</TableCell>
                      <TableCell>
                        <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">
                          {item.code}
                        </code>
                      </TableCell>
                      <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                      <TableCell>
                         <Badge className={item.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                           {item.isActive ? '启用' : '停用'}
                         </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                           onClick={() => confirmDelete(item.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          删除
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑字典项' : '添加字典项'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dict-code">编码 <span className="text-red-500">*</span></Label>
                <Input
                  id="dict-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="如：resident"
                  disabled={!!editingId}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dict-sort">排序</Label>
                <Input
                  id="dict-sort"
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  min={1}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dict-name">名称 <span className="text-red-500">*</span></Label>
              <Input
                id="dict-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入字典名称"
              />
            </div>
            <div className="flex items-center gap-2">
               <Checkbox
                 id="dict-active"
                 checked={isActive}
                 onCheckedChange={(v) => setIsActive(!!v)}
               />
               <label htmlFor="dict-active" className="text-sm text-slate-700 cursor-pointer">
                 启用该字典项
               </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? '保存修改' : '添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            确定要删除该字典项吗？删除后不可恢复。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
