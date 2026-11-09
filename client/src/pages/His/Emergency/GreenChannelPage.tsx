import React, { useState, useCallback, useMemo } from 'react';
import { AlertTriangle, Clock, UserRound, ChevronRight, Plus, Edit, Eye, Activity, Heart, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { toast } from 'sonner';

interface GreenChannelPatient {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  chiefComplaint: string;
  preliminaryDiagnosis: string;
  arrivalTime: string;
  triageLevel: 1 | 2;
  status: 'pending' | 'rescuing' | 'surgery' | 'admitted' | 'transferred';
  department: string;
  greenChannelNo: string;
  activatedBy: string;
  activatedAt: string;
  reason: string;
}

const STORAGE_KEY = 'his_green_channel_patients';

const STATUS_LABELS: Record<GreenChannelPatient['status'], string> = {
  pending: '待接诊',
  rescuing: '抢救中',
  surgery: '手术中',
  admitted: '已收入院',
  transferred: '已转运',
};

const STATUS_COLORS: Record<GreenChannelPatient['status'], string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  rescuing: 'bg-red-100 text-red-700 border-red-200',
  surgery: 'bg-purple-100 text-purple-700 border-purple-200',
  admitted: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  transferred: 'bg-blue-100 text-blue-700 border-blue-200',
};

function loadPatients(): GreenChannelPatient[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch {
    // ignore
  }
  const demo: GreenChannelPatient[] = [
    {
      id: 'gc1',
      name: '张明',
      gender: '男',
      age: 58,
      chiefComplaint: '持续性胸痛2小时',
      preliminaryDiagnosis: '急性心肌梗死',
      arrivalTime: new Date(Date.now() - 3600000).toISOString().slice(0, 16).replace('T', ' '),
      triageLevel: 1,
      status: 'rescuing',
      department: '心内科',
      greenChannelNo: 'GC20260110001',
      activatedBy: '李医生',
      activatedAt: new Date(Date.now() - 3500000).toISOString().slice(0, 16).replace('T', ' '),
      reason: '急性胸痛，高度怀疑心梗',
    },
    {
      id: 'gc2',
      name: '王芳',
      gender: '女',
      age: 65,
      chiefComplaint: '突发意识障碍伴右侧肢体无力',
      preliminaryDiagnosis: '急性脑卒中',
      arrivalTime: new Date(Date.now() - 7200000).toISOString().slice(0, 16).replace('T', ' '),
      triageLevel: 1,
      status: 'surgery',
      department: '神经内科',
      greenChannelNo: 'GC20260110002',
      activatedBy: '赵医生',
      activatedAt: new Date(Date.now() - 7000000).toISOString().slice(0, 16).replace('T', ' '),
      reason: 'FAST阳性，疑急性脑梗',
    },
    {
      id: 'gc3',
      name: '刘强',
      gender: '男',
      age: 42,
      chiefComplaint: '高处坠落伤，意识模糊',
      preliminaryDiagnosis: '多发伤、颅脑损伤',
      arrivalTime: new Date(Date.now() - 1800000).toISOString().slice(0, 16).replace('T', ' '),
      triageLevel: 1,
      status: 'pending',
      department: '急诊科',
      greenChannelNo: 'GC20260110003',
      activatedBy: '孙医生',
      activatedAt: new Date(Date.now() - 1700000).toISOString().slice(0, 16).replace('T', ' '),
      reason: '创伤严重，需紧急手术评估',
    },
    {
      id: 'gc4',
      name: '陈静',
      gender: '女',
      age: 50,
      chiefComplaint: '严重呼吸困难',
      preliminaryDiagnosis: '急性呼吸衰竭',
      arrivalTime: new Date(Date.now() - 10800000).toISOString().slice(0, 16).replace('T', ' '),
      triageLevel: 2,
      status: 'admitted',
      department: '呼吸科',
      greenChannelNo: 'GC20260110004',
      activatedBy: '周医生',
      activatedAt: new Date(Date.now() - 10500000).toISOString().slice(0, 16).replace('T', ' '),
      reason: '呼吸急促，SPO2低',
    },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
  return demo;
}

function savePatients(patients: GreenChannelPatient[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}

export default function GreenChannelPage() {
  const [patients, setPatients] = useState<GreenChannelPatient[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchText, setSearchText] = useState('');

  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [currentPatient, setCurrentPatient] = useState<GreenChannelPatient | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    chiefComplaint: '',
    preliminaryDiagnosis: '',
    status: 'pending' as GreenChannelPatient['status'],
    department: '',
    reason: '',
  });

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    gender: '男' as '男' | '女',
    age: '',
    chiefComplaint: '',
    preliminaryDiagnosis: '',
    triageLevel: '1' as string,
    department: '',
    activatedBy: '',
    reason: '',
  });

  React.useEffect(() => {
    setPatients(loadPatients());
  }, []);

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (searchText && !p.name.includes(searchText) && !p.chiefComplaint.includes(searchText) && !p.greenChannelNo.includes(searchText)) return false;
      return true;
    });
  }, [patients, statusFilter, searchText]);

  const stats = useMemo(() => ({
    total: patients.length,
    pending: patients.filter((p) => p.status === 'pending').length,
    rescuing: patients.filter((p) => p.status === 'rescuing').length,
    today: patients.filter((p) => p.arrivalTime.startsWith(new Date().toISOString().slice(0, 10))).length,
  }), [patients]);

  const handleView = useCallback((patient: GreenChannelPatient) => {
    setCurrentPatient(patient);
    setEditMode(false);
    setDetailDialogOpen(true);
    setEditForm({
      chiefComplaint: patient.chiefComplaint,
      preliminaryDiagnosis: patient.preliminaryDiagnosis,
      status: patient.status,
      department: patient.department,
      reason: patient.reason,
    });
  }, []);

  const handleEdit = useCallback((patient: GreenChannelPatient) => {
    setCurrentPatient(patient);
    setEditMode(true);
    setDetailDialogOpen(true);
    setEditForm({
      chiefComplaint: patient.chiefComplaint,
      preliminaryDiagnosis: patient.preliminaryDiagnosis,
      status: patient.status,
      department: patient.department,
      reason: patient.reason,
    });
  }, []);

  const handleSave = useCallback(() => {
    if (!currentPatient) return;
    const updated = patients.map((p) =>
      p.id === currentPatient.id
        ? { ...p, ...editForm }
        : p
    );
    setPatients(updated);
    savePatients(updated);
    setDetailDialogOpen(false);
    toast.success('更新成功');
  }, [currentPatient, editForm, patients]);

  const handleAddSubmit = useCallback(() => {
    const now = new Date();
    const newPatient: GreenChannelPatient = {
      id: 'gc' + Date.now(),
      name: addForm.name,
      gender: addForm.gender,
      age: Number(addForm.age) || 0,
      chiefComplaint: addForm.chiefComplaint,
      preliminaryDiagnosis: addForm.preliminaryDiagnosis,
      arrivalTime: now.toISOString().slice(0, 16).replace('T', ' '),
      triageLevel: Number(addForm.triageLevel) as 1 | 2,
      status: 'pending',
      department: addForm.department,
      greenChannelNo: 'GC' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') + String(stats.total + 1).padStart(3, '0'),
      activatedBy: addForm.activatedBy,
      activatedAt: now.toISOString().slice(0, 16).replace('T', ' '),
      reason: addForm.reason,
    };
    const updated = [newPatient, ...patients];
    setPatients(updated);
    savePatients(updated);
    setAddDialogOpen(false);
    toast.success('绿色通道已启动');
  }, [addForm, patients, stats.total]);

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* 页面标题 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">绿色通道管理</h1>
            <p className="text-sm text-slate-500">急危重症患者优先救治通道</p>
          </div>
        </div>
        <Button onClick={() => setAddDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          启动绿色通道
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">通道总数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">待接诊</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-600">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">抢救中</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.rescuing}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">今日新增</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.today}</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选 */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="搜索姓名/主诉/通道编号"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="sm:w-72"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="sm:w-40">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">全部状态</SelectItem>
              <SelectItem value="pending">待接诊</SelectItem>
              <SelectItem value="rescuing">抢救中</SelectItem>
              <SelectItem value="surgery">手术中</SelectItem>
              <SelectItem value="admitted">已收入院</SelectItem>
              <SelectItem value="transferred">已转运</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-0">
          <CardTitle className="text-base">绿色通道患者列表</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          {filteredPatients.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <AlertTriangle className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">暂无符合条件的患者</p>
            </div>
          ) : (
            filteredPatients.map((p) => (
              <div
                key={p.id}
                className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer"
                onClick={() => handleView(p)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded border ${STATUS_COLORS[p.status]}`}>
                        {STATUS_LABELS[p.status]}
                      </span>
                      <Badge variant="outline" className="border-red-300 text-red-600">
                        {p.greenChannelNo}
                      </Badge>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        p.triageLevel === 1 ? 'bg-red-500 text-white' : 'bg-orange-500 text-white'
                      }`}>
                        {p.triageLevel === 1 ? 'Ⅰ级危急' : 'Ⅱ级危重'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm mb-2">
                      <span className="font-medium text-slate-800">{p.name}</span>
                      <span className="text-slate-500">{p.gender} · {p.age}岁</span>
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {p.arrivalTime}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600">
                      <span className="text-slate-400">主诉：</span>{p.chiefComplaint}
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      <span className="text-slate-400">诊断：</span>{p.preliminaryDiagnosis}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                      <span>科室：{p.department || '—'}</span>
                      <span>启动人：{p.activatedBy || '—'}</span>
                      <span>启动时间：{p.activatedAt || '—'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(p)}>
                      <Edit className="w-3.5 h-3.5 mr-1" />
                      处理
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleView(p)}>
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      详情
                    </Button>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* 详情/编辑弹窗 */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editMode ? '处理绿色通道患者' : '绿色通道详情'}</DialogTitle>
          </DialogHeader>
          {currentPatient && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <Label className="text-slate-500">姓名</Label>
                  <div className="font-medium">{currentPatient.name}</div>
                </div>
                <div>
                  <Label className="text-slate-500">性别/年龄</Label>
                  <div className="font-medium">{currentPatient.gender} · {currentPatient.age}岁</div>
                </div>
                <div>
                  <Label className="text-slate-500">通道编号</Label>
                  <div className="font-medium text-red-600">{currentPatient.greenChannelNo}</div>
                </div>
                <div>
                  <Label className="text-slate-500">分诊级别</Label>
                  <div className="font-medium">{currentPatient.triageLevel === 1 ? 'Ⅰ级 危急' : 'Ⅱ级 危重'}</div>
                </div>
              </div>

              {editMode ? (
                <>
                  <div className="space-y-2">
                    <Label>主诉</Label>
                    <Input value={editForm.chiefComplaint} onChange={(e) => setEditForm({ ...editForm, chiefComplaint: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>初步诊断</Label>
                    <Input value={editForm.preliminaryDiagnosis} onChange={(e) => setEditForm({ ...editForm, preliminaryDiagnosis: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>当前状态</Label>
                    <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v as GreenChannelPatient['status'] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">待接诊</SelectItem>
                        <SelectItem value="rescuing">抢救中</SelectItem>
                        <SelectItem value="surgery">手术中</SelectItem>
                        <SelectItem value="admitted">已收入院</SelectItem>
                        <SelectItem value="transferred">已转运</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>收治科室</Label>
                    <Input value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label className="text-slate-500">主诉</Label>
                    <div className="text-sm text-slate-800">{currentPatient.chiefComplaint || '—'}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-500">初步诊断</Label>
                    <div className="text-sm text-slate-800">{currentPatient.preliminaryDiagnosis || '—'}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-500">绿色通道启动原因</Label>
                    <div className="text-sm text-slate-800">{currentPatient.reason || '—'}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <Label className="text-slate-500">收治科室</Label>
                      <div className="font-medium">{currentPatient.department || '—'}</div>
                    </div>
                    <div>
                      <Label className="text-slate-500">启动人</Label>
                      <div className="font-medium">{currentPatient.activatedBy || '—'}</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>关闭</Button>
            {editMode && <Button onClick={handleSave}>保存</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增弹窗 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>启动绿色通道</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>姓名</Label>
                <Input value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>性别</Label>
                <Select value={addForm.gender} onValueChange={(v) => setAddForm({ ...addForm, gender: v as '男' | '女' })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>年龄</Label>
                <Input value={addForm.age} onChange={(e) => setAddForm({ ...addForm, age: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>分诊级别</Label>
                <Select value={addForm.triageLevel} onValueChange={(v) => setAddForm({ ...addForm, triageLevel: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Ⅰ级 危急</SelectItem>
                    <SelectItem value="2">Ⅱ级 危重</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>主诉</Label>
              <Input value={addForm.chiefComplaint} onChange={(e) => setAddForm({ ...addForm, chiefComplaint: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>初步诊断</Label>
              <Input value={addForm.preliminaryDiagnosis} onChange={(e) => setAddForm({ ...addForm, preliminaryDiagnosis: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>绿色通道启动原因</Label>
              <Input value={addForm.reason} onChange={(e) => setAddForm({ ...addForm, reason: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>收治科室</Label>
                <Input value={addForm.department} onChange={(e) => setAddForm({ ...addForm, department: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>启动医师</Label>
                <Input value={addForm.activatedBy} onChange={(e) => setAddForm({ ...addForm, activatedBy: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>取消</Button>
            <Button onClick={handleAddSubmit}>确认启动</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
