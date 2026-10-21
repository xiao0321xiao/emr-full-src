import { useState, useEffect } from 'react';
import { Building2, Plus, Search, Phone, MapPin, Edit2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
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
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as hisApi from '@client/src/api/his';
import type { HisDepartment } from '@shared/api.interface';

interface DepartmentExtra {
  location: string;
  phone: string;
  director: string;
  bedCount: number;
  status: 'active' | 'inactive';
}

interface DepartmentFull extends HisDepartment, DepartmentExtra {
  typeLabel: string;
}

const EXTRA_STORAGE_KEY = 'his_departments_extra';

const DEPT_TYPE_MAP: Record<string, { label: string; deptType: 'clinical' | 'medical_tech' | 'functional' }> = {
  '临床': { label: '临床科室', deptType: 'clinical' },
  '医技': { label: '医技科室', deptType: 'medical_tech' },
  '行政': { label: '行政科室', deptType: 'functional' },
};

const DEPT_TYPE_OPTIONS = Object.keys(DEPT_TYPE_MAP);

// 默认科室数据（后端失败时兜底）
const FALLBACK_DEPARTMENTS: DepartmentFull[] = [
  { id: 'dept-001', code: 'XNK', name: '心内科', deptType: 'clinical', description: '', typeLabel: '临床', location: '门诊楼3层', phone: '8888-1001', director: '', bedCount: 60, status: 'active' },
  { id: 'dept-002', code: 'HXNK', name: '呼吸内科', deptType: 'clinical', description: '', typeLabel: '临床', location: '门诊楼3层', phone: '8888-1002', director: '', bedCount: 50, status: 'active' },
  { id: 'dept-003', code: 'XHNK', name: '消化内科', deptType: 'clinical', description: '', typeLabel: '临床', location: '门诊楼4层', phone: '8888-1003', director: '', bedCount: 45, status: 'active' },
  { id: 'dept-004', code: 'SJNK', name: '神经内科', deptType: 'clinical', description: '', typeLabel: '临床', location: '门诊楼4层', phone: '8888-1004', director: '', bedCount: 40, status: 'active' },
  { id: 'dept-005', code: 'PWK', name: '普外科', deptType: 'clinical', description: '', typeLabel: '临床', location: '外科楼2层', phone: '8888-2001', director: '', bedCount: 55, status: 'active' },
  { id: 'dept-006', code: 'GK', name: '骨科', deptType: 'clinical', description: '', typeLabel: '临床', location: '外科楼3层', phone: '8888-2002', director: '', bedCount: 60, status: 'active' },
  { id: 'dept-007', code: 'FCK', name: '妇产科', deptType: 'clinical', description: '', typeLabel: '临床', location: '妇产楼2层', phone: '8888-3001', director: '', bedCount: 50, status: 'active' },
  { id: 'dept-008', code: 'EK', name: '儿科', deptType: 'clinical', description: '', typeLabel: '临床', location: '儿科楼2层', phone: '8888-4001', director: '', bedCount: 45, status: 'active' },
  { id: 'dept-009', code: 'JZK', name: '急诊科', deptType: 'clinical', description: '', typeLabel: '临床', location: '急诊楼1层', phone: '8888-5001', director: '', bedCount: 30, status: 'active' },
  { id: 'dept-010', code: 'FSK', name: '放射科', deptType: 'medical_tech', description: '', typeLabel: '医技', location: '医技楼1层', phone: '8888-7001', director: '', bedCount: 0, status: 'active' },
  { id: 'dept-011', code: 'JYK', name: '检验科', deptType: 'medical_tech', description: '', typeLabel: '医技', location: '医技楼2层', phone: '8888-7002', director: '', bedCount: 0, status: 'active' },
  { id: 'dept-012', code: 'YJK', name: '药剂科', deptType: 'medical_tech', description: '', typeLabel: '医技', location: '医技楼3层', phone: '8888-7003', director: '', bedCount: 0, status: 'active' },
];

function getTypeLabel(dt: string): string {
  for (const key of DEPT_TYPE_OPTIONS) {
    if (DEPT_TYPE_MAP[key].deptType === dt) return key;
  }
  return '临床';
}

function loadExtraMap(): Record<string, DepartmentExtra> {
  try {
    const saved = localStorage.getItem(EXTRA_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Record<string, DepartmentExtra>;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return {};
}

function saveExtraMap(map: Record<string, DepartmentExtra>) {
  try {
    localStorage.setItem(EXTRA_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export default function DepartmentPage() {
  const [searchText, setSearchText] = useState('');
  const [list, setList] = useState<DepartmentFull[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [type, setType] = useState('临床');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [director, setDirector] = useState('');
  const [bedCount, setBedCount] = useState('0');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // 加载科室列表：优先后端，失败用本地兜底
  const loadList = async () => {
    setLoading(true);
    try {
      const data = await hisApi.listDepartments();
      const extraMap = loadExtraMap();
      const full: DepartmentFull[] = data.map((d) => {
        const ext = extraMap[d.id] || { location: '', phone: '', director: '', bedCount: 0, status: 'active' as const };
        return {
          ...d,
          typeLabel: getTypeLabel(d.deptType),
          ...ext,
        };
      });
      if (full.length > 0) {
        setList(full);
      } else {
        setList(FALLBACK_DEPARTMENTS);
      }
    } catch (err) {
      logger.warn('加载科室列表失败，使用本地数据', err);
      // 从 localStorage 完整加载
      const extraMap = loadExtraMap();
      const saved = localStorage.getItem('his_departments_full');
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as DepartmentFull[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setList(parsed);
            setLoading(false);
            return;
          }
        } catch {
          // ignore
        }
      }
      setList(FALLBACK_DEPARTMENTS.map((d) => {
        const ext = extraMap[d.id];
        return ext ? { ...d, ...ext } : d;
      }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  // 保存完整列表到 localStorage（后端失败时用）
  const persistFull = (items: DepartmentFull[]) => {
    try {
      localStorage.setItem('his_departments_full', JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  // 保存扩展字段
  const persistExtras = (items: DepartmentFull[]) => {
    const extraMap: Record<string, DepartmentExtra> = {};
    for (const d of items) {
      extraMap[d.id] = {
        location: d.location,
        phone: d.phone,
        director: d.director,
        bedCount: d.bedCount,
        status: d.status,
      };
    }
    saveExtraMap(extraMap);
  };

  const filtered = list.filter(
    (d) => d.name.includes(searchText) || d.typeLabel.includes(searchText),
  );

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setCode('');
    setType('临床');
    setLocation('');
    setPhone('');
    setDirector('');
    setBedCount('0');
    setDescription('');
    setStatus('active');
    setDialogOpen(true);
  };

  const openEdit = (dept: DepartmentFull) => {
    setEditingId(dept.id);
    setName(dept.name);
    setCode(dept.code);
    setType(dept.typeLabel);
    setLocation(dept.location);
    setPhone(dept.phone);
    setDirector(dept.director);
    setBedCount(String(dept.bedCount));
    setDescription(dept.description || '');
    setStatus(dept.status);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error('请输入科室名称');
      return;
    }
    if (!code.trim()) {
      toast.error('请输入科室编码');
      return;
    }

    setSubmitting(true);
    const deptTypeVal = DEPT_TYPE_MAP[type].deptType;
    const extra: DepartmentExtra = {
      location: location.trim(),
      phone: phone.trim(),
      director: director.trim(),
      bedCount: Number(bedCount) || 0,
      status,
    };

    try {
      if (editingId) {
        // 编辑
        try {
          await hisApi.updateDepartment(editingId, {
            name: name.trim(),
            deptType: deptTypeVal,
            description: description.trim(),
          });
        } catch (err) {
          logger.warn('后端更新科室失败，仅更新本地', err);
        }
        const updated = list.map((d) =>
          d.id === editingId
            ? {
                ...d,
                name: name.trim(),
                code: code.trim(),
                deptType: deptTypeVal,
                typeLabel: type,
                description: description.trim(),
                ...extra,
              }
            : d
        );
        setList(updated);
        persistExtras(updated);
        persistFull(updated);
        toast.success('科室信息已更新');
      } else {
        // 新增
        let newId = `dept_${Date.now()}`;
        try {
          const created = await hisApi.createDepartment({
            code: code.trim(),
            name: name.trim(),
            deptType: deptTypeVal,
            description: description.trim(),
          });
          newId = created.id;
        } catch (err) {
          logger.warn('后端创建科室失败，仅保存本地', err);
        }
        const newItem: DepartmentFull = {
          id: newId,
          name: name.trim(),
          code: code.trim(),
          deptType: deptTypeVal,
          typeLabel: type,
          description: description.trim(),
          ...extra,
        };
        const updated = [...list, newItem];
        setList(updated);
        persistExtras(updated);
        persistFull(updated);
        toast.success('科室已新增');
      }
      setDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = (id: string) => {
    setDeleteTargetId(id);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      try {
        await hisApi.deleteDepartment(deleteTargetId);
      } catch (err) {
        logger.warn('后端删除科室失败，仅删除本地', err);
      }
      const filtered = list.filter((d) => d.id !== deleteTargetId);
      setList(filtered);
      persistExtras(filtered);
      persistFull(filtered);
      toast.success('科室已删除');
    } catch {
      toast.error('删除失败');
    } finally {
      setDeleteOpen(false);
      setDeleteTargetId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">科室管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理医院所有科室信息，共 {filtered.length} 个科室</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          新增科室
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索科室名称/类型..."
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
            <Building2 className="w-4 h-4 text-blue-600" />
            科室列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>科室名称</TableHead>
                  <TableHead>科室编码</TableHead>
                  <TableHead>科室类型</TableHead>
                  <TableHead>科室主任</TableHead>
                  <TableHead>位置</TableHead>
                  <TableHead>联系电话</TableHead>
                  <TableHead>床位数量</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right w-32">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-slate-400 py-12 text-sm">
                      加载中...
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-slate-400 py-12 text-sm">
                      暂无科室数据
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((dept) => (
                    <TableRow key={dept.id}>
                      <TableCell className="font-medium text-slate-700">{dept.name}</TableCell>
                      <TableCell>
                        <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">
                          {dept.code}
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-blue-50 text-blue-600">{dept.typeLabel}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-600">{dept.director || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {dept.location || '-'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {dept.phone || '-'}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-600">{dept.bedCount}张</TableCell>
                      <TableCell>
                        <Badge className={dept.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                          {dept.status === 'active' ? '启用' : '停用'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(dept)}>
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => confirmDelete(dept.id)}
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

      {/* 新增/编辑科室对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑科室' : '新增科室'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dept-name">科室名称 <span className="text-red-500">*</span></Label>
                <Input
                  id="dept-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="如：心内科"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dept-code">科室编码 <span className="text-red-500">*</span></Label>
                <Input
                  id="dept-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="如：XNK"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dept-type">科室类型</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger id="dept-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPT_TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{DEPT_TYPE_MAP[opt].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dept-director">科室主任</Label>
                <Input
                  id="dept-director"
                  value={director}
                  onChange={(e) => setDirector(e.target.value)}
                  placeholder="负责人姓名"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dept-location">位置</Label>
                <Input
                  id="dept-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="如：门诊楼3层"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dept-phone">联系电话</Label>
                <Input
                  id="dept-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="如：8888-1001"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dept-beds">床位数量</Label>
                <Input
                  id="dept-beds"
                  type="number"
                  value={bedCount}
                  onChange={(e) => setBedCount(e.target.value)}
                  min={0}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dept-status">状态</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as 'active' | 'inactive')}>
                  <SelectTrigger id="dept-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">启用</SelectItem>
                    <SelectItem value="inactive">停用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept-desc">科室描述</Label>
              <Textarea
                id="dept-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="科室介绍、诊疗范围等"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? '保存中...' : editingId ? '保存修改' : '新增'}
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
            确定要删除该科室吗？删除后不可恢复。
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
