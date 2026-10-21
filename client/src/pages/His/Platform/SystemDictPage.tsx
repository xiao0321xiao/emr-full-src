import { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, Settings, Edit2, Trash2 } from 'lucide-react';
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
  TabsContent,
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

interface DictItem {
  id: string;
  code: string;
  name: string;
  sort: number;
  enabled: boolean;
  remark?: string;
}

type DictData = Record<string, DictItem[]>;

const STORAGE_KEY = 'his_system_dict';

let _idSeq = 1000;
const mk = (code: string, name: string, sort: number, enabled = true, remark?: string): DictItem => ({
  id: `dict_${++_idSeq}`,
  code,
  name,
  sort,
  enabled,
  remark,
});

const DEFAULT_DICT: DictData = {
  gender: [
    mk('male', '男', 1, true, '男性'),
    mk('female', '女', 2, true, '女性'),
    mk('unknown', '未知', 3, true, '性别不明'),
  ],
  title: [
    mk('resident', '住院医师', 1),
    mk('attending', '主治医师', 2),
    mk('associate', '副主任医师', 3),
    mk('chief', '主任医师', 4),
  ],
  deptType: [
    mk('clinical', '临床科室', 1),
    mk('medical_tech', '医技科室', 2),
    mk('admin', '行政科室', 3),
  ],
  feeType: [
    mk('registration', '挂号费', 1),
    mk('examination', '检查费', 2),
    mk('laboratory', '化验费', 3),
    mk('medicine', '药品费', 4),
    mk('treatment', '治疗费', 5),
    mk('surgery', '手术费', 6),
    mk('nursing', '护理费', 7),
    mk('bed', '床位费', 8),
  ],
  orderType: [
    mk('long-term', '长期医嘱', 1),
    mk('temporary', '临时医嘱', 2),
    mk('emergency', '紧急医嘱', 3),
  ],
  drugCategory: [
    mk('western', '西药', 1),
    mk('chinese', '中成药', 2),
    mk('herb', '中草药', 3),
    mk('antibiotic', '抗生素', 4),
    mk('narcotic', '麻醉药品', 5),
    mk('psychotropic', '精神药品', 6),
  ],
  examType: [
    mk('radiology', '放射检查', 1),
    mk('ultrasound', '超声检查', 2),
    mk('ct', 'CT检查', 3),
    mk('mri', 'MRI检查', 4),
    mk('ecg', '心电图', 5),
    mk('lab', '化验检查', 6),
    mk('pathology', '病理检查', 7),
  ],
  bloodType: [
    mk('A', 'A型', 1),
    mk('B', 'B型', 2),
    mk('AB', 'AB型', 3),
    mk('O', 'O型', 4),
    mk('unknown', '未知', 5),
  ],
  frequency: [
    mk('qd', '每日一次', 1),
    mk('bid', '每日两次', 2),
    mk('tid', '每日三次', 3),
    mk('qn', '每晚一次', 4),
    mk('prn', '必要时', 5),
    mk('st', '立即', 6),
  ],
  drugRoute: [
    mk('po', '口服', 1),
    mk('ivgtt', '静脉滴注', 2),
    mk('iv', '静脉注射', 3),
    mk('im', '肌肉注射', 4),
    mk('ih', '皮下注射', 5),
    mk('topical', '外用', 6),
  ],
};

const dictCategories = [
  { key: 'gender', name: '性别' },
  { key: 'title', name: '职称' },
  { key: 'deptType', name: '科室类型' },
  { key: 'feeType', name: '费用类型' },
  { key: 'orderType', name: '医嘱类型' },
  { key: 'drugCategory', name: '药品分类' },
  { key: 'examType', name: '检查类型' },
  { key: 'bloodType', name: '血型' },
  { key: 'frequency', name: '用药频次' },
  { key: 'drugRoute', name: '用药途径' },
];

function loadDict(): DictData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as DictData;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return JSON.parse(JSON.stringify(DEFAULT_DICT));
}

export default function SystemDictPage() {
  const [activeTab, setActiveTab] = useState('gender');
  const [searchText, setSearchText] = useState('');
  const [dictData, setDictData] = useState<DictData>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [sort, setSort] = useState('1');
  const [enabled, setEnabled] = useState(true);
  const [remark, setRemark] = useState('');

  useEffect(() => {
    setDictData(loadDict());
  }, []);

  const saveDict = (data: DictData) => {
    setDictData(data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  const items = dictData[activeTab] || [];
  const filtered = items
    .filter(
      (item) =>
        item.name.includes(searchText) ||
        item.code.includes(searchText),
    )
    .sort((a, b) => a.sort - b.sort);

  const openCreate = () => {
    setEditingCode(null);
    setCode('');
    setName('');
    setSort(String(items.length + 1));
    setEnabled(true);
    setRemark('');
    setDialogOpen(true);
  };

  const openEdit = (item: DictItem) => {
    setEditingCode(item.code);
    setCode(item.code);
    setName(item.name);
    setSort(String(item.sort));
    setEnabled(item.enabled);
    setRemark(item.remark || '');
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!code.trim()) {
      toast.error('请输入字典编码');
      return;
    }
    if (!name.trim()) {
      toast.error('请输入字典名称');
      return;
    }

    const currentItems = dictData[activeTab] || [];

    if (editingCode) {
      // 编辑
      if (code !== editingCode && currentItems.some((i) => i.code === code.trim())) {
        toast.error('字典编码已存在');
        return;
      }
      const updated = currentItems.map((item) =>
        item.code === editingCode
          ? {
              ...item,
              code: code.trim(),
              name: name.trim(),
              sort: Number(sort) || 1,
              enabled,
              remark: remark.trim() || undefined,
            }
          : item
      );
      saveDict({ ...dictData, [activeTab]: updated });
      toast.success('字典项已更新');
    } else {
      // 新增
      if (currentItems.some((i) => i.code === code.trim())) {
        toast.error('字典编码已存在');
        return;
      }
      const newItem: DictItem = {
        id: `dict_${Date.now()}`,
        code: code.trim(),
        name: name.trim(),
        sort: Number(sort) || currentItems.length + 1,
        enabled,
        remark: remark.trim() || undefined,
      };
      saveDict({ ...dictData, [activeTab]: [...currentItems, newItem] });
      toast.success('字典项已添加');
    }
    setDialogOpen(false);
  };

  const confirmDelete = (itemId: string) => {
    setDeleteTarget(itemId);
    setDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const currentItems = dictData[activeTab] || [];
    const updated = currentItems.filter((item) => item.id !== deleteTarget);
    saveDict({ ...dictData, [activeTab]: updated });
    toast.success('字典项已删除');
    setDeleteOpen(false);
    setDeleteTarget(null);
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

            {dictCategories.map((cat) => (
              <TabsContent key={cat.key} value={cat.key}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      className="pl-9"
                      placeholder="搜索字典项..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                    />
                  </div>
                  <Button size="sm" onClick={openCreate}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    新增字典项
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-20">排序</TableHead>
                        <TableHead className="w-40">字典编码</TableHead>
                        <TableHead>字典名称</TableHead>
                        <TableHead>备注</TableHead>
                        <TableHead className="w-24">状态</TableHead>
                        <TableHead className="w-40 text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-slate-400 py-12 text-sm">
                            暂无字典项
                          </TableCell>
                        </TableRow>
                      ) : (
                        filtered.map((item) => (
                          <TableRow key={item.code}>
                            <TableCell className="text-slate-500">{item.sort}</TableCell>
                            <TableCell>
                              <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">
                                {item.code}
                              </code>
                            </TableCell>
                            <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                            <TableCell className="text-slate-500">{item.remark || '-'}</TableCell>
                            <TableCell>
                               <Badge className={item.enabled ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                                 {item.enabled ? '启用' : '停用'}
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
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* 新增/编辑字典项对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCode ? '编辑字典项' : '新增字典项'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dict-code">字典编码 <span className="text-red-500">*</span></Label>
                <Input
                  id="dict-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="如：male"
                  disabled={!!editingCode}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dict-sort">排序</Label>
                <Input
                  id="dict-sort"
                  type="number"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  min={1}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dict-name">字典名称 <span className="text-red-500">*</span></Label>
              <Input
                id="dict-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入字典名称"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dict-remark">备注</Label>
              <Input
                id="dict-remark"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="备注说明（可选）"
              />
            </div>
            <div className="flex items-center gap-2">
               <Checkbox
                 id="dict-enabled"
                 checked={enabled}
                 onCheckedChange={(v) => setEnabled(!!v)}
               />
               <label htmlFor="dict-enabled" className="text-sm text-slate-700 cursor-pointer">
                 启用该字典项
               </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              {editingCode ? '保存修改' : '新增'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 */}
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
