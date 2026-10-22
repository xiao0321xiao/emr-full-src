import { useState } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Settings,
  Stethoscope,
} from 'lucide-react';
import { toast } from 'sonner';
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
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
import { X } from 'lucide-react';

interface OperationRoom {
  id: string;
  code: string;
  name: string;
  level: string;
  type: string;
  status: '空闲' | '使用中' | '清洁中' | '维护中';
  equipment: string[];
  remark: string;
}

interface EquipmentOption {
  id: string;
  name: string;
}

const INITIAL_ROOMS: OperationRoom[] = [];

const SEED_EQUIPMENT: EquipmentOption[] = [
  { id: 'eq1', name: '麻醉机' },
  { id: 'eq2', name: '监护仪' },
  { id: 'eq3', name: '电刀' },
  { id: 'eq4', name: '腹腔镜系统' },
  { id: 'eq5', name: 'C臂机' },
  { id: 'eq6', name: '显微镜' },
  { id: 'eq7', name: '体外循环机' },
  { id: 'eq8', name: '超声刀' },
  { id: 'eq9', name: '手术床' },
  { id: 'eq10', name: '无影灯' },
];

const LEVEL_OPTIONS = ['百级', '千级', '万级', '十万级'];
const TYPE_OPTIONS = ['洁净手术室', '介入手术室', '门诊手术室', '感染手术室'];

export default function RoomsPage() {
  const [rooms, setRooms] = useLocalStorage<OperationRoom[]>('or_rooms', INITIAL_ROOMS);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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
    equipment: [] as string[],
    remark: '',
  });

  // 设备候选列表
  const equipmentOptions = useState<EquipmentOption[]>(() => {
    const fromRooms = rooms.flatMap((r) =>
      r.equipment.map((e) => ({ id: `eq-${e}`, name: e }))
    );
    const all = [...fromRooms, ...SEED_EQUIPMENT];
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.name)) return false;
      seen.add(item.name);
      return true;
    });
  })[0];

  // 设备多选 Select 包装
  const EquipmentSelect = SearchableSelect as unknown as React.FC<{
    items: EquipmentOption[];
    value: string;
    onChange: (v: EquipmentOption | EquipmentOption[]) => void;
    searchKeys: (keyof EquipmentOption)[];
    labelKey: keyof EquipmentOption;
    valueKey: keyof EquipmentOption;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
    multiple?: boolean;
  }>;

  const filteredRooms = rooms.filter((room) => {
    if (searchText && !room.name.includes(searchText) && !room.code.includes(searchText)) return false;
    if (statusFilter !== 'all' && room.status !== statusFilter) return false;
    return true;
  });

  const openAddDialog = () => {
    setEditingRoom(null);
    setFormData({ code: '', name: '', level: '万级', type: '洁净手术室', equipment: [], remark: '' });
    setShowAddDialog(true);
  };

  const openEditDialog = (room: OperationRoom) => {
    setEditingRoom(room);
    setFormData({
      code: room.code,
      name: room.name,
      level: room.level,
      type: room.type,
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

  const handleEquipmentChange = (v: EquipmentOption | EquipmentOption[]) => {
    const arr = Array.isArray(v) ? v : [v];
    setFormData((prev) => ({ ...prev, equipment: arr.map((e) => e.name) }));
  };

  const removeEquipment = (eq: string) => {
    setFormData((prev) => ({ ...prev, equipment: prev.equipment.filter((e) => e !== eq) }));
  };

  const handleCreateEquipment = (kw: string) => {
    if (!formData.equipment.includes(kw)) {
      setFormData((prev) => ({ ...prev, equipment: [...prev.equipment, kw] }));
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
                {filteredRooms.map((room) => (
                  <tr key={room.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{room.code}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{room.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{room.level}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{room.type}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {room.equipment.slice(0, 4).map((eq) => (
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
              <EquipmentSelect
                items={equipmentOptions}
                value=""
                onChange={handleEquipmentChange}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或添加设备..."
                allowCreate
                onCreate={handleCreateEquipment}
              />
              <p className="text-xs text-slate-400">从列表选择或输入新设备名称</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>手术间详情</DialogTitle>
          </DialogHeader>
          {showDetailDialog && (
            <div className="space-y-3">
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
