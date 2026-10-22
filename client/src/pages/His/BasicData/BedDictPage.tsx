import { useState, useEffect, useCallback } from 'react';
import {
  BedDouble,
  Plus,
  Search,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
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
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as hisApi from '@client/src/api/his';
import type { HisBed, HisDepartment } from '@shared/api.interface';

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  empty: { label: '空床', className: 'bg-green-100 text-green-700 border-green-200' },
  occupied: { label: '在床', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  cleaning: { label: '清洁中', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  maintenance: { label: '维修', className: 'bg-red-100 text-red-700 border-red-200' },
};

const BED_TYPE_MAP: Record<string, string> = {
  general: '普通',
  icu: '重症',
  vip: 'VIP',
  isolation: '隔离',
  single: '单人',
  double: '双人',
};

const PAGE_SIZE = 20;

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
  const [depts, setDepts] = useState<HisDepartment[]>([]);
  const [items, setItems] = useState<HisBed[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [deptId, setDeptId] = useState('');
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BedFormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // 加载科室列表
  useEffect(() => {
    hisApi.listDepartments()
      .then((data) => setDepts(data as unknown as HisDepartment[]))
      .catch((err: Error) => {
        logger.error('加载科室列表失败', err);
      });
  }, []);

  // 加载床位列表
  const loadBeds = useCallback(() => {
    setLoading(true);
    hisApi.listBeds({
      page,
      pageSize: PAGE_SIZE,
      deptId: deptId || undefined,
      status: status || undefined,
      keyword: keyword || undefined,
    })
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .catch((err: Error) => {
        logger.error('加载床位列表失败', err);
        toast.error('加载床位列表失败');
      })
      .finally(() => setLoading(false));
  }, [page, deptId, status, keyword]);

  useEffect(() => {
    loadBeds();
  }, [loadBeds]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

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

  const openCreateDialog = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, deptId: deptId || '' });
    setDialogOpen(true);
  };

  const openEditDialog = (bed: HisBed) => {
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

    setSubmitting(true);
    try {
      const payload = {
        deptId: form.deptId,
        bedNo: form.bedNo.trim(),
        ward: form.ward.trim() || undefined,
        roomNo: form.roomNo.trim() || undefined,
        bedType: form.bedType,
        status: form.status,
      };
      if (editingId) {
        await hisApi.updateBed(editingId, payload);
        toast.success('更新成功');
      } else {
        await hisApi.createBed(payload);
        toast.success('新增成功');
      }
      setDialogOpen(false);
      loadBeds();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string } } } };
      const msg = error.response?.data?.error?.message || '操作失败';
      toast.error(msg);
      logger.error('床位操作失败', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await hisApi.deleteBed(id);
      toast.success('删除成功');
      setDeleteConfirmId(null);
      // 如果删完当前页变空，回退一页
      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        loadBeds();
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string } } } };
      const msg = error.response?.data?.error?.message || '删除失败';
      toast.error(msg);
      logger.error('删除床位失败', err);
    }
  };

  const handleQuickStatusChange = async (bed: HisBed, newStatus: string) => {
    if (bed.status === 'occupied') {
      toast.error('在床状态不能手动切换，请先办理出院');
      return;
    }
    try {
      await hisApi.updateBed(bed.id, { status: newStatus });
      toast.success('状态已更新');
      loadBeds();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string } } } };
      const msg = error.response?.data?.error?.message || '更新失败';
      toast.error(msg);
      logger.error('更新床位状态失败', err);
    }
  };

  const getDeptName = (id: string): string => {
    return depts.find((d) => d.id === id)?.name || '';
  };

  return (
    <div className="space-y-4">
      {/* 顶栏 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">床位字典</h1>
          <p className="text-sm text-slate-500 mt-1">
            共 {total} 张床位
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          新增床位
        </Button>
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
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <BedDouble className="w-12 h-12 mb-3 opacity-30" />
              <p>暂无床位，点击右上角新增</p>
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
                    <TableHead>绑定患者</TableHead>
                    <TableHead className="text-right w-48">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((bed) => (
                    <TableRow key={bed.id}>
                      <TableCell className="font-medium">{bed.bedNo}</TableCell>
                      <TableCell>{bed.deptName || getDeptName(bed.deptId)}</TableCell>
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
                      <TableCell>{bed.patientName || '-'}</TableCell>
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
                  共 <span className="font-medium text-slate-700">{total}</span> 条，
                  第 <span className="font-medium text-slate-700">{page}</span> /{' '}
                  {totalPages} 页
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
                    <SelectItem value="vip">VIP</SelectItem>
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
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
            确定要删除该床位吗？删除后无法恢复。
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
