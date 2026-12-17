import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  BedDouble,
  Plus,
  Search,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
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
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@client/src/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { listBeds, createBed, updateBed, deleteBed, listDepartments, type HisDepartment } from '@client/src/api/his';

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  empty: { label: '空床', className: 'bg-green-100 text-green-700 border-green-200' },
  occupied: { label: '在床', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  cleaning: { label: '清洁中', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  maintenance: { label: '维修', className: 'bg-red-100 text-red-700 border-red-200' },
};

const BED_TYPE_MAP: Record<string, string> = {
  general: '普通',
  icu: '重症',
  vip: '贵宾(VIP)',
  isolation: '隔离',
  single: '单人',
  double: '双人',
};

const PAGE_SIZE = 20;

interface VirtualBed {
  id: string;
  deptId: string;
  deptName: string;
  bedNo: string;
  ward: string;
  roomNo: string;
  bedType: string;
  status: string;
  patientName?: string;
  isCustom?: boolean; // 是否为用户自定义床位
}

interface BedFormData {
  deptId: string;
  bedNo: string;
  ward: string;
  roomNo: string;
  bedType: string;
  status: string;
}

const EMPTY_FORM: BedFormData = {
  deptId: '',
  bedNo: '',
  ward: '',
  roomNo: '',
  bedType: 'general',
  status: 'empty',
};

export default function BedDictPage() {
  const [depts, setDepts] = useState<Array<{ id: string; name: string }>>([]);
  const [allBeds, setAllBeds] = useState<VirtualBed[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void listDepartments('clinical')
      .then((rows) => setDepts(rows.map((d: HisDepartment) => ({ id: d.id, name: d.name }))))
      .catch(() => setDepts([]));
  }, []);

  const loadBeds = useCallback(async () => {
    setLoading(true);
    try {
      const first = await listBeds({ page: 1, pageSize: 500 });
      const all: VirtualBed[] = [];
      const mapBed = (bed: {
        id: string;
        deptId: string;
        deptName?: string;
        bedNo: string;
        ward?: string;
        roomNo?: string;
        bedType: string;
        status: string;
        patientName?: string;
      }): VirtualBed => ({
        id: bed.id,
        deptId: bed.deptId,
        deptName: bed.deptName ?? '',
        bedNo: bed.bedNo,
        ward: bed.ward ?? '',
        roomNo: bed.roomNo ?? '',
        bedType: bed.bedType,
        status: bed.status,
        patientName: bed.patientName,
        isCustom: true,
      });
      all.push(...first.items.map(mapBed));
      const pages = Math.ceil(first.total / 500);
      for (let p = 2; p <= pages; p += 1) {
        const next = await listBeds({ page: p, pageSize: 500 });
        all.push(...next.items.map(mapBed));
      }
      setAllBeds(all);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '床位加载失败');
      setAllBeds([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBeds();
  }, [loadBeds]);

  const [page, setPage] = useState(1);
  const [deptId, setDeptId] = useState('');
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BedFormData>(EMPTY_FORM);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const matchingBeds = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return allBeds.filter((b) => {
      if (deptId && b.deptId !== deptId) return false;
      if (status && b.status !== status) return false;
      if (!kw) return true;
      return (
        b.bedNo.toLowerCase().includes(kw) ||
        b.roomNo.toLowerCase().includes(kw) ||
        b.ward.toLowerCase().includes(kw) ||
        b.deptName.toLowerCase().includes(kw)
      );
    });
  }, [allBeds, deptId, status, keyword]);

  const total = matchingBeds.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const items = useMemo<VirtualBed[]>(() => {
    const offset = (page - 1) * PAGE_SIZE;
    return matchingBeds.slice(offset, offset + PAGE_SIZE);
  }, [matchingBeds, page]);

  const handleSearch = (val: string) => {
    setKeyword(val);
    setPage(1);
  };

  const handleDeptChange = (val: string) => {
    setDeptId(val);
    setPage(1);
  };

  const handleStatusChange = (val: string) => {
    setStatus(val);
    setPage(1);
  };

  const getDeptName = (id: string): string => {
    return depts.find((d) => d.id === id)?.name || '';
  };

  const openCreateDialog = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, deptId: deptId || depts[0]?.id || '' });
    setDialogOpen(true);
  };

  const openEditDialog = (bed: VirtualBed) => {
    setEditingId(bed.id);
    setForm({
      deptId: bed.deptId,
      bedNo: bed.bedNo,
      ward: bed.ward || '',
      roomNo: bed.roomNo || '',
      bedType: bed.bedType,
      status: bed.status,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.deptId) {
      toast.error('请选择科室');
      return;
    }
    if (!form.bedNo.trim()) {
      toast.error('床号不能为空');
      return;
    }

    try {
      if (editingId) {
        await updateBed(editingId, {
          deptId: form.deptId,
          bedNo: form.bedNo.trim(),
          ward: form.ward.trim(),
          roomNo: form.roomNo.trim(),
          bedType: form.bedType,
          status: form.status,
        });
        toast.success('更新成功');
      } else {
        await createBed({
          deptId: form.deptId,
          bedNo: form.bedNo.trim(),
          ward: form.ward.trim(),
          roomNo: form.roomNo.trim(),
          bedType: form.bedType,
          status: form.status,
        });
        toast.success('新增成功');
      }
      setDialogOpen(false);
      await loadBeds();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '床位保存失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBed(id);
      toast.success('删除成功');
      setDeleteConfirmId(null);
      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      }
      await loadBeds();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除失败');
    }
  };

  const handleQuickStatusChange = async (bed: VirtualBed, newStatus: string) => {
    if (bed.status === 'occupied') {
      toast.error('在床状态不能手动切换，请先办理出院');
      return;
    }
    try {
      await updateBed(bed.id, { status: newStatus });
      toast.success('状态已更新');
      await loadBeds();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '状态更新失败');
    }
  };

  // 总编制数（用于页面显示）
  const total编制 = allBeds.length;

  return (
    <div className="space-y-4">
      {/* 顶栏 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">床位字典</h1>
          <p className="text-sm text-slate-500 mt-1">
            全院床位 {total编制.toLocaleString()} 张，当前筛选共 {total.toLocaleString()} 条
            {loading ? '（加载中…）' : ''}
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          新增床位
        </Button>
      </div>

      {/* 编制概览卡片 */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" data-ai-section-type="card-stat">
        {depts.slice(0, 4).map((dept) => {
          const deptTotal = allBeds.filter((b) => b.deptId === dept.id).length;
          return (
            <Card key={dept.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 whitespace-nowrap text-xs text-slate-500">
                      <Building2 size={12} className="flex-shrink-0" />
                      {dept.name}
                    </div>
                    <div className="mt-1 text-xl font-bold text-slate-800">
                      {deptTotal.toLocaleString()}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">张床位</div>
                  </div>
                  <Badge variant="outline" className="flex-shrink-0 whitespace-nowrap border-blue-200 bg-blue-50 text-xs text-blue-600">
                    实有 {deptTotal}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索床号 / 房间 / 病区..."
                value={keyword}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <div className="w-48">
              <Select value={deptId} onValueChange={handleDeptChange}>
                <SelectTrigger>
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部科室</SelectItem>
                  {depts.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-36">
              <Select value={status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="empty">空床</SelectItem>
                  <SelectItem value="occupied">在床</SelectItem>
                  <SelectItem value="cleaning">清洁中</SelectItem>
                  <SelectItem value="maintenance">维修</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 表格区 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-blue-600" />
            床位列表
            <Badge variant="outline" className="text-xs font-normal ml-2">
              服务端床位，每页 {PAGE_SIZE} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <BedDouble className="w-12 h-12 mb-3 opacity-30" />
              <p>暂无床位数据</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>床号</TableHead>
                    <TableHead>科室</TableHead>
                    <TableHead>病区</TableHead>
                    <TableHead>房间</TableHead>
                    <TableHead>床位类型</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>来源</TableHead>
                    <TableHead className="text-right w-48">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((bed) => (
                    <TableRow key={bed.id}>
                      <TableCell className="font-medium">{bed.bedNo}</TableCell>
                      <TableCell>{bed.deptName}</TableCell>
                      <TableCell>{bed.ward || '-'}</TableCell>
                      <TableCell>{bed.roomNo || '-'}</TableCell>
                      <TableCell>{BED_TYPE_MAP[bed.bedType] || bed.bedType}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={STATUS_MAP[bed.status]?.className}
                        >
                          {STATUS_MAP[bed.status]?.label || bed.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-slate-50 text-slate-500 text-xs">
                          床位字典
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                                切换状态
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                disabled={bed.status === 'empty'}
                                onClick={() => handleQuickStatusChange(bed, 'empty')}
                              >
                                空床
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled
                                className="text-slate-400 cursor-not-allowed"
                              >
                                在床（由入院控制）
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={bed.status === 'cleaning' || bed.status === 'occupied'}
                                onClick={() => handleQuickStatusChange(bed, 'cleaning')}
                              >
                                清洁中
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={bed.status === 'maintenance' || bed.status === 'occupied'}
                                onClick={() => handleQuickStatusChange(bed, 'maintenance')}
                              >
                                维修
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-slate-600 hover:text-blue-600"
                            onClick={() => openEditDialog(bed)}
                            aria-label={`编辑床位 ${bed.bedNo}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-slate-600 hover:text-red-600"
                            onClick={() => setDeleteConfirmId(bed.id)}
                            aria-label={`删除床位 ${bed.bedNo}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* 分页 */}
              <div className="flex items-center justify-between pt-4 mt-2 border-t">
                <div className="text-sm text-slate-500">
                  共 <span className="font-medium text-slate-700">{total.toLocaleString()}</span> 条，
                  第 <span className="font-medium text-slate-700">{page}</span> /{' '}
                  {totalPages.toLocaleString()} 页
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    下一页
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 新增/编辑弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑床位' : '新增床位'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>
                科室 <span className="text-red-500">*</span>
              </Label>
              <Select
                value={form.deptId}
                onValueChange={(v) => setForm({ ...form, deptId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择科室" />
                </SelectTrigger>
                <SelectContent>
                  {depts.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>
                床号 <span className="text-red-500">*</span>
              </Label>
              <Input
                value={form.bedNo}
                onChange={(e) => setForm({ ...form, bedNo: e.target.value })}
                placeholder="如：001-1"
                maxLength={20}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>病区</Label>
                <Input
                  value={form.ward}
                  onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  placeholder="如：内科一病区"
                  maxLength={50}
                />
              </div>
              <div className="space-y-2">
                <Label>房间号</Label>
                <Input
                  value={form.roomNo}
                  onChange={(e) => setForm({ ...form, roomNo: e.target.value })}
                  placeholder="如：301"
                  maxLength={20}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>床位类型</Label>
                <Select
                  value={form.bedType}
                  onValueChange={(v) => setForm({ ...form, bedType: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">普通</SelectItem>
                    <SelectItem value="icu">重症</SelectItem>
                    <SelectItem value="isolation">隔离</SelectItem>
                    <SelectItem value="single">单人</SelectItem>
                    <SelectItem value="double">双人</SelectItem>
                    <SelectItem value="vip">贵宾(VIP)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm({ ...form, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="empty">空床</SelectItem>
                    <SelectItem value="cleaning">清洁中</SelectItem>
                    <SelectItem value="maintenance">维修</SelectItem>
                    <SelectItem value="occupied">在床</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? '保存' : '新增'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <Dialog open={deleteConfirmId !== null} onOpenChange={(o) => !o && setDeleteConfirmId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            确定要删除该床位吗？删除后床位字典中将不再显示该床位。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
            >
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
