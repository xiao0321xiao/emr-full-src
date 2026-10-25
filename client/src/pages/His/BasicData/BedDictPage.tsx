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
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';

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
const BEDS_PER_DEPT = 1000; // 每科1000张床位编制
const BEDS_PER_ROOM = 4;    // 每间4床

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

const STORAGE_KEY = 'his_bed_dict_custom';

// 临床科室列表（只取临床科室用于床位编制）
const CLINICAL_DEPTS = EXTRA_DEPARTMENTS.filter((d) => d.deptType === 'clinical');

// 生成某科室的虚拟床位（第 N 页的数据）
function generateBedsForDept(
  dept: { id: string; name: string },
  offset: number,
  count: number,
): VirtualBed[] {
  const result: VirtualBed[] = [];
  const deptCode = dept.id.split('-').pop() || dept.id;
  const wards = ['一病区', '二病区', '三病区'];

  for (let i = 0; i < count; i++) {
    const bedIndex = offset + i;
    if (bedIndex >= BEDS_PER_DEPT) break;
    const roomNo = Math.floor(bedIndex / BEDS_PER_ROOM) + 1;
    const bedInRoom = (bedIndex % BEDS_PER_ROOM) + 1;
    const wardIndex = Math.floor(roomNo / 84) % wards.length; // 约83间房一个病区
    const bedNo = `${String(roomNo).padStart(3, '0')}-${bedInRoom}`;
    // 状态分布：约80%空床、10%在床、5%清洁、5%维修
    const rand = (bedIndex * 37 + 7) % 100;
    let status = 'empty';
    if (rand < 65) status = 'empty';
    else if (rand < 85) status = 'occupied';
    else if (rand < 95) status = 'cleaning';
    else status = 'maintenance';

    const bedTypeRand = bedIndex % 20;
    let bedType = 'general';
    if (bedTypeRand === 0) bedType = 'vip';
    else if (bedTypeRand === 5) bedType = 'isolation';

    result.push({
      id: `vbed_${deptCode}_${bedIndex}`,
      deptId: dept.id,
      deptName: dept.name,
      bedNo,
      ward: wards[wardIndex],
      roomNo: String(roomNo),
      bedType,
      status,
    });
  }
  return result;
}

export default function BedDictPage() {
  const depts = CLINICAL_DEPTS;

  // 用户自定义床位（存储在 localStorage）
  const [customBeds, setCustomBeds] = useState<VirtualBed[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as VirtualBed[];
    } catch {
      // ignore
    }
    return [];
  });

  // 保存自定义床位到 localStorage
  const saveCustomBeds = useCallback((beds: VirtualBed[]) => {
    setCustomBeds(beds);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(beds));
    } catch {
      // ignore
    }
  }, []);

  const [page, setPage] = useState(1);
  const [deptId, setDeptId] = useState('');
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BedFormData>(EMPTY_FORM);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // 计算总床位数
  const total = useMemo(() => {
    const activeDepts = deptId
      ? depts.filter((d) => d.id === deptId)
      : depts;
    let baseCount = activeDepts.length * BEDS_PER_DEPT;
    // 加上匹配筛选的自定义床位
    const customCount = customBeds.filter(
      (b) =>
        (!deptId || b.deptId === deptId) &&
        (!status || b.status === status) &&
        (!keyword ||
          b.bedNo.toLowerCase().includes(keyword.toLowerCase()) ||
          b.roomNo.includes(keyword) ||
          b.ward.includes(keyword)),
    ).length;
    return baseCount + customCount;
  }, [depts, deptId, status, keyword, customBeds]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // 当前页的床位数据（虚拟生成 + 自定义）
  const items = useMemo<VirtualBed[]>(() => {
    const offset = (page - 1) * PAGE_SIZE;
    const result: VirtualBed[] = [];

    // 先加自定义床位（如果匹配筛选）
    const matchingCustom = customBeds.filter(
      (b) =>
        (!deptId || b.deptId === deptId) &&
        (!status || b.status === status) &&
        (!keyword ||
          b.bedNo.toLowerCase().includes(keyword.toLowerCase()) ||
          b.roomNo.includes(keyword) ||
          b.ward.includes(keyword)),
    );

    if (offset < matchingCustom.length) {
      result.push(...matchingCustom.slice(offset, offset + PAGE_SIZE));
    }

    // 如果还不够，从虚拟床位中生成
    if (result.length < PAGE_SIZE) {
      const remaining = PAGE_SIZE - result.length;
      const virtualOffset = Math.max(0, offset - matchingCustom.length);

      if (deptId) {
        // 单科室筛选
        const dept = depts.find((d) => d.id === deptId);
        if (dept) {
          // 应用状态筛选
          let generated = generateBedsForDept(dept, virtualOffset, remaining + 50);
          if (status) {
            generated = generated.filter((b) => b.status === status);
          }
          if (keyword) {
            const kw = keyword.toLowerCase();
            generated = generated.filter(
              (b) =>
                b.bedNo.toLowerCase().includes(kw) ||
                b.roomNo.includes(keyword) ||
                b.ward.includes(keyword),
            );
          }
          result.push(...generated.slice(0, remaining));
        }
      } else {
        // 全科室：按科室顺序生成
        let deptIdx = 0;
        let deptBedIdx = virtualOffset;
        while (result.length < PAGE_SIZE && deptIdx < depts.length) {
          const dept = depts[deptIdx];
          if (deptBedIdx < BEDS_PER_DEPT) {
            const bedsNeeded = PAGE_SIZE - result.length;
            let generated = generateBedsForDept(dept, deptBedIdx, bedsNeeded + 20);
            if (status) {
              generated = generated.filter((b) => b.status === status);
            }
            if (keyword) {
              const kw = keyword.toLowerCase();
              generated = generated.filter(
                (b) =>
                  b.bedNo.toLowerCase().includes(kw) ||
                  b.roomNo.includes(keyword) ||
                  b.ward.includes(keyword),
              );
            }
            if (generated.length > 0) {
              result.push(...generated.slice(0, bedsNeeded));
            }
            deptBedIdx += 20; // 推进偏移量
          } else {
            deptIdx++;
            deptBedIdx = 0;
          }
        }
      }
    }

    return result.slice(0, PAGE_SIZE);
  }, [page, deptId, status, keyword, depts, customBeds]);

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

  const handleSubmit = () => {
    if (!form.deptId) {
      toast.error('请选择科室');
      return;
    }
    if (!form.bedNo.trim()) {
      toast.error('床号不能为空');
      return;
    }

    if (editingId) {
      // 编辑：只有自定义床位能编辑
      const bed = customBeds.find((b) => b.id === editingId);
      if (!bed) {
        toast.error('系统床位不支持编辑');
        return;
      }
      const updated = customBeds.map((b) =>
        b.id === editingId
          ? {
              ...b,
              deptId: form.deptId,
              deptName: getDeptName(form.deptId),
              bedNo: form.bedNo.trim(),
              ward: form.ward.trim(),
              roomNo: form.roomNo.trim(),
              bedType: form.bedType,
              status: form.status,
            }
          : b,
      );
      saveCustomBeds(updated);
      toast.success('更新成功');
    } else {
      // 新增
      const newBed: VirtualBed = {
        id: `custom_bed_${Date.now()}`,
        deptId: form.deptId,
        deptName: getDeptName(form.deptId),
        bedNo: form.bedNo.trim(),
        ward: form.ward.trim(),
        roomNo: form.roomNo.trim(),
        bedType: form.bedType,
        status: form.status,
        isCustom: true,
      };
      saveCustomBeds([newBed, ...customBeds]);
      toast.success('新增成功');
    }
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const bed = customBeds.find((b) => b.id === id);
    if (!bed) {
      toast.error('系统床位不支持删除');
      return;
    }
    const updated = customBeds.filter((b) => b.id !== id);
    saveCustomBeds(updated);
    toast.success('删除成功');
    setDeleteConfirmId(null);
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    }
  };

  const handleQuickStatusChange = (bed: VirtualBed, newStatus: string) => {
    if (bed.status === 'occupied') {
      toast.error('在床状态不能手动切换，请先办理出院');
      return;
    }
    if (bed.isCustom) {
      // 自定义床位直接更新
      const updated = customBeds.map((b) =>
        b.id === bed.id ? { ...b, status: newStatus } : b,
      );
      saveCustomBeds(updated);
      toast.success('状态已更新');
    } else {
      // 虚拟床位：转成自定义床位并更新状态
      const customBed: VirtualBed = {
        ...bed,
        isCustom: true,
        status: newStatus,
      };
      // 同时从虚拟列表中"移除"通过添加到自定义列表
      saveCustomBeds([customBed, ...customBeds]);
      toast.success('状态已更新');
    }
  };

  // 总编制数（用于页面显示）
  const total编制 = depts.length * BEDS_PER_DEPT;

  return (
    <div className="space-y-4">
      {/* 顶栏 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">床位字典</h1>
          <p className="text-sm text-slate-500 mt-1">
            全院编制床位 {total编制.toLocaleString()} 张（每科{BEDS_PER_DEPT}床、每间{BEDS_PER_ROOM}床），当前筛选共{' '}
            {total.toLocaleString()} 条
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          新增床位
        </Button>
      </div>

      {/* 编制概览卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3" data-ai-section-type="card-stat">
        {depts.slice(0, 4).map((dept) => {
          const deptTotal = BEDS_PER_DEPT + customBeds.filter((b) => b.deptId === dept.id).length;
          return (
            <Card key={dept.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Building2 size={12} />
                      {dept.name}
                    </div>
                    <div className="text-xl font-bold text-slate-800 mt-1">
                      {deptTotal.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">张床位</div>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-xs">
                    编制 {BEDS_PER_DEPT}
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
              虚拟分页，每页 {PAGE_SIZE} 条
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
                        {bed.isCustom ? (
                          <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-200 text-xs">
                            自定义
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-slate-50 text-slate-500 text-xs">
                            编制床位
                          </Badge>
                        )}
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
            确定要删除该床位吗？系统编制床位不可删除，仅自定义床位可删除。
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
