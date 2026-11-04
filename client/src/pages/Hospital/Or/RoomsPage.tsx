import { useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import { INITIAL_ROOMS, normalizeRooms, type OperationRoom } from './constants';
import {
  Plus,
  Search,
  X,
  Edit2,
  Trash2,
  Eye,
  Settings,
  Stethoscope,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@client/src/components/ui/popover';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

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


const DEFAULT_EQUIPMENT = [
  '手术刀', '麻醉机', '监护仪', '腹腔镜', '显微镜', 'C臂机', '电刀',
  '吸引器', '输液泵', '除颤仪', '气管插管套件', '手术床', '无影灯',
  '超声刀', '宫腔镜', '关节镜', '呼吸机', '麻醉深度监测仪',
  '血气分析仪', '高频电刀', '加温毯', '自体血回输机', '输尿管镜',
  '前列腺电切镜', '神经导航仪', '手术显微镜', '胸腔镜', '胆道镜',
];

const LEVEL_OPTIONS = ['百级', '千级', '万级', '十万级'];
const TYPE_OPTIONS = ['洁净手术室', '介入手术室', '门诊手术室', '急诊手术室', '感染手术室'];
const PAGE_SIZE = 10;

export default function RoomsPage() {
  const [rooms, setRooms] = useLocalStorage<OperationRoom[]>('or_rooms', INITIAL_ROOMS);

  useEffect(() => {
    const raw = window.localStorage.getItem('or_rooms');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const normalized = normalizeRooms(parsed);
      let changed = JSON.stringify(normalized) !== raw;

      // 一次性迁移：所有手术间状态重置为空闲
      const migrateKey = 'or_rooms_status_migrated_v1';
      if (!window.localStorage.getItem(migrateKey)) {
        const reset = normalized.map((r: OperationRoom) => ({ ...r, status: '空闲' as const, remark: r.status === '维护中' ? '' : r.remark }));
        setRooms(reset);
        window.localStorage.setItem(migrateKey, '1');
        return;
      }

      // 一次性迁移：扩充手术间到115间（100普通+10门诊+5急诊）
      const expandKey = 'or_rooms_expanded_v2_115';
      if (!window.localStorage.getItem(expandKey)) {
        const existingCodes = new Set(normalized.map((r: OperationRoom) => r.code));
        const toAdd = INITIAL_ROOMS.filter((r) => !existingCodes.has(r.code));
        if (toAdd.length > 0) {
          setRooms((prev) => [...prev, ...toAdd]);
          logger.info('手术间扩充完成，新增数量', toAdd.length);
        }
        window.localStorage.setItem(expandKey, '1');
        return;
      }

      if (changed) {
        setRooms(normalized);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState<OperationRoom | null>(null);
  const [editingRoom, setEditingRoom] = useState<OperationRoom | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OperationRoom | null>(null);

  // 表单状态
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    level: '万级',
    type: '洁净手术室',
    floor: '3楼',
    equipment: [] as string[],
    remark: '',
  });

  const equipmentCandidates = useMemo(() => {
    const fromRooms = rooms.flatMap((r: OperationRoom) => r.equipment);
    const all = [...fromRooms, ...DEFAULT_EQUIPMENT];
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const name of all) {
      if (!seen.has(name)) {
        seen.add(name);
        unique.push(name);
      }
    }
    return unique;
  }, [rooms]);

  const filteredRooms = rooms.filter((room) => {
    if (searchText && !room.name.includes(searchText) && !room.code.includes(searchText)) return false;
    if (statusFilter !== 'all' && room.status !== statusFilter) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRooms = filteredRooms.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, statusFilter]);

  const openAddDialog = () => {
    setEditingRoom(null);
    setFormData({ code: '', name: '', level: '万级', type: '洁净手术室', floor: '3楼', equipment: [], remark: '' });
    setShowAddDialog(true);
  };

  const openEditDialog = (room: OperationRoom) => {
    setEditingRoom(room);
    setFormData({
      code: room.code,
      name: room.name,
      level: room.level,
      type: room.type,
      floor: room.floor,
      equipment: [...room.equipment],
      remark: room.remark,
    });
    setShowAddDialog(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error('请输入手术间名称');
      return;
    }
    if (!formData.code.trim()) {
      toast.error('请输入手术间编号');
      return;
    }

    if (editingRoom) {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === editingRoom.id
            ? { ...r, ...formData }
            : r
        )
      );
      toast.success('手术间已更新');
    } else {
      const newRoom: OperationRoom = {
        id: `room-${Date.now()}`,
        code: formData.code,
        name: formData.name,
        level: formData.level,
        type: formData.type,
        floor: formData.floor,
        status: '空闲',
        equipment: formData.equipment,
        remark: formData.remark,
      };
      setRooms((prev) => [...prev, newRoom]);
      toast.success('手术间已添加');
    }
    setShowAddDialog(false);
  };

  const handleDelete = (room: OperationRoom) => {
    setDeleteTarget(room);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setRooms((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    toast.success(`已删除 ${deleteTarget.name}`);
    setDeleteTarget(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case '空闲':
        return <Badge className="text-xs bg-emerald-500">{status}</Badge>;
      case '使用中':
        return <Badge className="text-xs bg-blue-500">{status}</Badge>;
      case '清洁中':
        return <Badge className="text-xs bg-amber-500">{status}</Badge>;
      case '维护中':
        return <Badge className="text-xs bg-slate-500">{status}</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{status}</Badge>;
    }
  };

  const [eqSearch, setEqSearch] = useState('');
  const [eqPopoverOpen, setEqPopoverOpen] = useState(false);

  const filteredCandidates = useMemo(() => {
    const kw = eqSearch.trim().toLowerCase();
    return equipmentCandidates.filter(
      (name) => !formData.equipment.includes(name) && (!kw || name.toLowerCase().includes(kw))
    );
  }, [equipmentCandidates, formData.equipment, eqSearch]);

  const toggleEquipment = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      equipment: prev.equipment.includes(name)
        ? prev.equipment.filter((e) => e !== name)
        : [...prev.equipment, name],
    }));
  };

  const removeEquipment = (name: string) => {
    setFormData((prev) => ({ ...prev, equipment: prev.equipment.filter((e) => e !== name) }));
  };

  const handleAddCustomEquipment = () => {
    const kw = eqSearch.trim();
    if (!kw) return;
    if (!formData.equipment.includes(kw)) {
      setFormData((prev) => ({ ...prev, equipment: [...prev.equipment, kw] }));
    }
    setEqSearch('');
  };

  const handleEqKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomEquipment();
    }
  };

  return (
    <div className="space-y-4">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术间配置</h1>
            <p className="text-sm text-slate-500">手术室房间配置 · 设备管理</p>
          </div>
        </div>
        <Button size="sm" onClick={openAddDialog}>
          <Plus className="w-4 h-4 mr-1" />
          新增手术间
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">手术间总数</div>
            <div className="text-2xl font-bold text-slate-800">{rooms.length}</div>
            <div className="text-xs text-slate-400 mt-1">间手术室</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">空闲</div>
            <div className="text-2xl font-bold text-emerald-600">
              {rooms.filter((r) => r.status === '空闲').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">可用房间</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">使用中</div>
            <div className="text-2xl font-bold text-blue-600">
              {rooms.filter((r) => r.status === '使用中').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">术中</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">维护中</div>
            <div className="text-2xl font-bold text-slate-500">
              {rooms.filter((r) => r.status === '维护中').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">不可用</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">状态：</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="空闲">空闲</SelectItem>
                <SelectItem value="使用中">使用中</SelectItem>
                <SelectItem value="清洁中">清洁中</SelectItem>
                <SelectItem value="维护中">维护中</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <Input
                className="h-8 w-56 text-sm pl-8"
                placeholder="搜索手术间..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 手术间列表 */}
      <Card className="overflow-hidden">
        {filteredRooms.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Settings className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <div className="text-sm">暂无手术间配置，点击「新增手术间」添加</div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">编号</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">名称</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">洁净级别</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">类型</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">配置设备</th>
                    <th className="text-center px-4 py-3 text-sm font-medium text-slate-600">状态</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRooms.map((room: OperationRoom) => (
                    <tr key={room.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{room.code}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{room.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{room.level}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{room.type}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {room.equipment.slice(0, 4).map((eq: string) => (
                            <Badge key={eq} variant="outline" className="text-xs font-normal">
                              {eq}
                            </Badge>
                          ))}
                          {room.equipment.length > 4 && (
                            <Badge variant="outline" className="text-xs font-normal">
                              +{room.equipment.length - 4}
                            </Badge>
                          )}
                          {room.equipment.length === 0 && (
                            <span className="text-xs text-slate-400">未配置</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">{getStatusBadge(room.status)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => setShowDetailDialog(room)}>
                            <Eye className="w-3 h-3 mr-1" />查看
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-slate-600" onClick={() => openEditDialog(room)}>
                            <Edit2 className="w-3 h-3 mr-1" />编辑
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-red-600" onClick={() => handleDelete(room)}>
                            <Trash2 className="w-3 h-3 mr-1" />删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* 分页 */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                共 <span className="font-medium text-slate-700">{filteredRooms.length}</span> 间手术间，第 <span className="font-medium text-slate-700">{safePage}</span> / {totalPages} 页
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  上一页
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => {
                    if (totalPages <= 7) return true;
                    if (p === 1 || p === totalPages) return true;
                    if (Math.abs(p - safePage) <= 1) return true;
                    return false;
                  })
                  .map((p, idx, arr) => (
                    <div key={p} className="flex items-center">
                      {idx > 0 && arr[idx - 1] !== p - 1 && (
                        <span className="text-xs text-slate-400 px-1">...</span>
                      )}
                      <Button
                        variant={safePage === p ? 'default' : 'outline'}
                        size="sm"
                        className="h-7 w-7 text-xs p-0 min-w-0"
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </Button>
                    </div>
                  ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  下一页
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* 新增/编辑弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingRoom ? '编辑手术间' : '新增手术间'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">手术间编号</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如：OR-09"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">手术间名称</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如：9号手术间"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">洁净级别</Label>
                <Select value={formData.level} onValueChange={(v) => setFormData({ ...formData, level: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVEL_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">手术室类型</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">配置设备（支持多选、搜索、自定义）</Label>
              <div className="flex flex-wrap gap-1.5 min-h-[32px] p-2 border border-slate-200 rounded-md bg-slate-50/50">
                {formData.equipment.map((eq) => (
                  <Badge key={eq} variant="secondary" className="text-xs font-normal gap-1">
                    {eq}
                    <button
                      className="ml-0.5 hover:text-red-500"
                      onClick={() => removeEquipment(eq)}
                      aria-label={`移除${eq}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {formData.equipment.length === 0 && (
                  <span className="text-xs text-slate-400 px-1">未选择设备</span>
                )}
              </div>
              <Popover open={eqPopoverOpen} onOpenChange={setEqPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between font-normal">
                    <span className="text-slate-500 text-sm">搜索或添加设备...</span>
                    <Search className="w-4 h-4 text-slate-400" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-2" align="start" style={{ width: 'var(--radix-popover-trigger-width)' }}>
                  <div className="flex items-center border-b border-slate-200 pb-2 mb-2">
                    <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                    <Input
                      value={eqSearch}
                      onChange={(e) => setEqSearch(e.target.value)}
                      onKeyDown={handleEqKeyDown}
                      placeholder="搜索设备名称..."
                      className="border-0 shadow-none h-8 px-0 text-sm focus-visible:ring-0"
                    />
                    {eqSearch && (
                      <button
                        type="button"
                        onClick={() => setEqSearch('')}
                        className="ml-1 p-1 text-slate-400 hover:text-slate-600"
                        aria-label="清空搜索"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="max-h-56 overflow-y-auto">
                    {filteredCandidates.length === 0 && !eqSearch.trim() ? (
                      <div className="py-6 text-center text-sm text-slate-400">暂无更多候选设备</div>
                    ) : (
                      <>
                        {filteredCandidates.map((name) => (
                          <div
                            key={name}
                            onClick={() => toggleEquipment(name)}
                            className="px-3 py-2 rounded-md cursor-pointer transition-colors hover:bg-slate-50 text-slate-700 text-sm"
                          >
                            {name}
                          </div>
                        ))}
                        {eqSearch.trim() && !equipmentCandidates.some((n) => n.toLowerCase() === eqSearch.trim().toLowerCase()) && (
                          <div
                            onClick={handleAddCustomEquipment}
                            className="px-3 py-2 rounded-md cursor-pointer transition-colors hover:bg-blue-50 text-blue-600 flex items-center gap-2 text-sm font-medium border-t border-slate-100 mt-1 pt-2"
                          >
                            <Plus className="w-4 h-4" />
                            新增：{eqSearch.trim()}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
              <p className="text-xs text-slate-400">点击选择多个设备，输入新设备名回车或点「新增」添加</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="请输入备注信息..."
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>{editingRoom ? '保存修改' : '确认添加'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={!!showDetailDialog} onOpenChange={(o) => !o && setShowDetailDialog(null)}>
        <DialogContent className="max-w-md max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>手术间详情</DialogTitle>
          </DialogHeader>
          {showDetailDialog && (
            <div className="space-y-3 overflow-y-auto pr-1 -mr-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">编号</div>
                  <div className="text-sm font-mono">{showDetailDialog.code}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">名称</div>
                  <div className="text-sm font-medium">{showDetailDialog.name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">洁净级别</div>
                  <div className="text-sm">{showDetailDialog.level}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">类型</div>
                  <div className="text-sm">{showDetailDialog.type}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">状态</div>
                  {getStatusBadge(showDetailDialog.status)}
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">设备数量</div>
                  <div className="text-sm">{showDetailDialog.equipment.length} 台/件</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1.5">配置设备</div>
                <div className="flex flex-wrap gap-1">
                  {showDetailDialog.equipment.map((eq) => (
                    <Badge key={eq} variant="outline" className="text-xs font-normal">{eq}</Badge>
                  ))}
                  {showDetailDialog.equipment.length === 0 && (
                    <span className="text-xs text-slate-400">未配置</span>
                  )}
                </div>
              </div>
              {showDetailDialog.remark && (
                <div>
                  <div className="text-xs text-slate-400 mb-1">备注</div>
                  <div className="text-sm text-slate-700">{showDetailDialog.remark}</div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(null)}>关闭</Button>
            <Button onClick={() => {
              const room = showDetailDialog;
              setShowDetailDialog(null);
              openEditDialog(room);
            }}>
              <Edit2 className="w-4 h-4 mr-1" />
              编辑
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除「{deleteTarget?.name}」吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction className="bg-red-500 hover:bg-red-600" onClick={confirmDelete}>
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
