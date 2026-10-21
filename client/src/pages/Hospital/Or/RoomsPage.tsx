import { useState } from 'react';
import {
  Building2,
  Settings,
  Plus,
  Edit,
  Eye,
  Wrench,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

interface Room {
  id: string;
  name: string;
  status: 'active' | 'idle' | 'cleaning' | 'maintenance';
  type: string;
  level: string;
  currentSurgery: string;
  surgeon: string;
  nurse: string;
  equipment: string[];
  lastUsed: string;
  nextAvailable: string;
}

const ROOMS: Room[] = [
  {
    id: 'OR-01', name: '1号手术间', status: 'active', type: '百级', level: '洁净手术室',
    currentSurgery: '冠状动脉旁路移植术', surgeon: '王主任', nurse: '张护士',
    equipment: ['麻醉机', '监护仪', '电刀', '体外循环机', '腹腔镜系统'],
    lastUsed: '08:30', nextAvailable: '12:00',
  },
  {
    id: 'OR-02', name: '2号手术间', status: 'active', type: '百级', level: '洁净手术室',
    currentSurgery: '全髋关节置换术', surgeon: '李主任', nurse: '李护士',
    equipment: ['麻醉机', '监护仪', '电刀', 'C臂机'],
    lastUsed: '09:00', nextAvailable: '11:30',
  },
  {
    id: 'OR-03', name: '3号手术间', status: 'cleaning', type: '万级', level: '洁净手术室',
    currentSurgery: '-', surgeon: '-', nurse: '赵护士',
    equipment: ['麻醉机', '监护仪', '电刀'],
    lastUsed: '08:00', nextAvailable: '10:00',
  },
  {
    id: 'OR-04', name: '4号手术间', status: 'idle', type: '万级', level: '洁净手术室',
    currentSurgery: '-', surgeon: '-', nurse: '-',
    equipment: ['麻醉机', '监护仪', '电刀'],
    lastUsed: '昨日', nextAvailable: '随时可用',
  },
  {
    id: 'OR-05', name: '5号手术间', status: 'active', type: '千级', level: '洁净手术室',
    currentSurgery: '腹腔镜胆囊切除术', surgeon: '孙主任', nurse: '王护士',
    equipment: ['麻醉机', '监护仪', '电刀', '腹腔镜系统'],
    lastUsed: '09:30', nextAvailable: '11:00',
  },
  {
    id: 'OR-06', name: '6号手术间', status: 'idle', type: '千级', level: '洁净手术室',
    currentSurgery: '-', surgeon: '-', nurse: '-',
    equipment: ['麻醉机', '监护仪', '电刀', '显微镜'],
    lastUsed: '昨日', nextAvailable: '随时可用',
  },
  {
    id: 'OR-07', name: '7号手术间', status: 'active', type: '万级', level: '洁净手术室',
    currentSurgery: '前列腺电切术', surgeon: '钱主任', nurse: '钱护士',
    equipment: ['麻醉机', '监护仪', '电刀', '膀胱镜系统'],
    lastUsed: '10:30', nextAvailable: '12:30',
  },
  {
    id: 'OR-08', name: '8号手术间', status: 'maintenance', type: '百级', level: '洁净手术室',
    currentSurgery: '-', surgeon: '-', nurse: '-',
    equipment: ['麻醉机', '监护仪', '体外循环机'],
    lastUsed: '昨日', nextAvailable: '明日',
  },
];

export default function RoomsPage() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="text-xs bg-red-500">使用中</Badge>;
      case 'idle':
        return <Badge className="text-xs bg-emerald-500">空闲</Badge>;
      case 'cleaning':
        return <Badge className="text-xs bg-amber-500">消毒中</Badge>;
      case 'maintenance':
        return <Badge className="text-xs bg-slate-500">维护中</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">未知</Badge>;
    }
  };

  const getStatusBorder = (status: string) => {
    switch (status) {
      case 'active': return 'border-red-300 bg-red-50/50';
      case 'idle': return 'border-emerald-300 bg-emerald-50/50';
      case 'cleaning': return 'border-amber-300 bg-amber-50/50';
      case 'maintenance': return 'border-slate-300 bg-slate-50/50';
      default: return 'border-slate-200 bg-white';
    }
  };

  const activeCount = ROOMS.filter((r) => r.status === 'active').length;
  const idleCount = ROOMS.filter((r) => r.status === 'idle').length;
  const cleaningCount = ROOMS.filter((r) => r.status === 'cleaning').length;
  const maintenanceCount = ROOMS.filter((r) => r.status === 'maintenance').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术间管理</h1>
            <p className="text-sm text-slate-500">手术室房间状态 · 设备配置管理</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新增手术间
        </Button>
      </div>

      {/* 状态统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-sm text-slate-500">使用中</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{activeCount} 间</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-sm text-slate-500">空闲</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{idleCount} 间</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-sm text-slate-500">消毒中</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{cleaningCount} 间</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-slate-500" />
              <span className="text-sm text-slate-500">维护中</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{maintenanceCount} 间</div>
          </CardContent>
        </Card>
      </div>

      {/* 手术间卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {ROOMS.map((room) => (
          <Card
            key={room.id}
            className={`overflow-hidden border-2 cursor-pointer hover:shadow-md transition-all ${getStatusBorder(room.status)}`}
            onClick={() => setSelectedRoom(room)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-lg font-bold text-slate-800">{room.name}</div>
                  <div className="text-xs text-slate-500">{room.id} · {room.type}</div>
                </div>
                {getStatusBadge(room.status)}
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex">
                  <span className="text-slate-400 w-16 flex-shrink-0">级别：</span>
                  <span className="text-slate-700">{room.level}</span>
                </div>
                {room.status === 'active' && (
                  <>
                    <div className="flex">
                      <span className="text-slate-400 w-16 flex-shrink-0">当前：</span>
                      <span className="text-slate-700 truncate" title={room.currentSurgery}>{room.currentSurgery}</span>
                    </div>
                    <div className="flex">
                      <span className="text-slate-400 w-16 flex-shrink-0">主刀：</span>
                      <span className="text-slate-700">{room.surgeon}</span>
                    </div>
                  </>
                )}
                <div className="flex">
                  <span className="text-slate-400 w-16 flex-shrink-0">护士：</span>
                  <span className="text-slate-700">{room.nurse || '-'}</span>
                </div>
                <div className="flex">
                  <span className="text-slate-400 w-16 flex-shrink-0">
                    {room.status === 'idle' ? '上次使用：' : '预计结束：'}
                  </span>
                  <span className="text-slate-700">
                    {room.status === 'idle' ? room.lastUsed : room.nextAvailable}
                  </span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-200/50">
                <div className="text-xs text-slate-400 mb-1">主要设备</div>
                <div className="flex flex-wrap gap-1">
                  {room.equipment.slice(0, 4).map((eq) => (
                    <Badge key={eq} variant="outline" className="text-[10px] font-normal">
                      {eq}
                    </Badge>
                  ))}
                  {room.equipment.length > 4 && (
                    <Badge variant="outline" className="text-[10px] font-normal">
                      +{room.equipment.length - 4}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedRoom} onOpenChange={(open) => !open && setSelectedRoom(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>手术间详情 - {selectedRoom?.name}</DialogTitle>
          </DialogHeader>
          {selectedRoom && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">手术间编号</div>
                  <div className="text-sm text-slate-800">{selectedRoom.id}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">当前状态</div>
                  {getStatusBadge(selectedRoom.status)}
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">洁净级别</div>
                  <div className="text-sm text-slate-800">{selectedRoom.type}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">手术室等级</div>
                  <div className="text-sm text-slate-800">{selectedRoom.level}</div>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-2">配置设备</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRoom.equipment.map((eq) => (
                    <Badge key={eq} variant="outline" className="text-xs">
                      <Wrench className="w-3 h-3 mr-1" />
                      {eq}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-2">使用信息</div>
                <div className="bg-slate-50 rounded-lg p-3 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">当台手术</span>
                    <span className="text-slate-800">{selectedRoom.currentSurgery}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">主刀医生</span>
                    <span className="text-slate-800">{selectedRoom.surgeon}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">巡回护士</span>
                    <span className="text-slate-800">{selectedRoom.nurse}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">开始时间</span>
                    <span className="text-slate-800">{selectedRoom.lastUsed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">预计结束</span>
                    <span className="text-slate-800">{selectedRoom.nextAvailable}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRoom(null)}>关闭</Button>
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-1" />
              编辑
            </Button>
            <Button>
              <Settings className="w-4 h-4 mr-1" />
              设备管理
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增手术间弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增手术间</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">手术间编号</Label>
                <Input className="h-9 text-sm" placeholder="如：OR-09" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">手术间名称</Label>
                <Input className="h-9 text-sm" placeholder="如：9号手术间" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">洁净级别</Label>
                <Select defaultValue="万级">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="百级">百级</SelectItem>
                    <SelectItem value="千级">千级</SelectItem>
                    <SelectItem value="万级">万级</SelectItem>
                    <SelectItem value="十万级">十万级</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">手术室类型</Label>
                <Select defaultValue="洁净手术室">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="洁净手术室">洁净手术室</SelectItem>
                    <SelectItem value="介入手术室">介入手术室</SelectItem>
                    <SelectItem value="门诊手术室">门诊手术室</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">配置设备（多选）</Label>
              <div className="flex flex-wrap gap-2">
                {['麻醉机', '监护仪', '电刀', '腹腔镜系统', 'C臂机', '显微镜', '体外循环机'].map((eq) => (
                  <Badge key={eq} variant="outline" className="text-xs cursor-pointer hover:bg-blue-50 hover:border-blue-300">
                    {eq}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请输入备注信息..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddDialog(false)}>确认添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
