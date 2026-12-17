import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatAge } from '@shared/utils/age';
import { Ambulance, AlertTriangle, UserRound, Clock, ChevronRight, Plus, Trash2, Edit, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import {
  listEmergencyPatients,
  createEmergencyPatient,
  updateEmergencyPatient,
  deleteEmergencyPatient,
  type HisEmergencyPatient,
} from '@client/src/api/his';

type EmergencyPatient = HisEmergencyPatient;

type TriageTab = 'triage' | 'green' | 'observation';

const triageColors: Record<number, { bg: string; label: string; text: string; border: string }> = {
  1: { bg: 'bg-red-500', label: 'I级 - 危急', text: 'text-red-700', border: 'border-l-red-500' },
  2: { bg: 'bg-orange-500', label: 'II级 - 危重', text: 'text-orange-700', border: 'border-l-orange-500' },
  3: { bg: 'bg-amber-500', label: 'III级 - 急症', text: 'text-amber-700', border: 'border-l-amber-500' },
  4: { bg: 'bg-green-500', label: 'IV级 - 非急症', text: 'text-green-700', border: 'border-l-green-500' },
};

const statusMap: Record<string, { label: string; className: string }> = {
  triage: { label: '分诊中', className: 'bg-blue-100 text-blue-700' },
  waiting: { label: '候诊中', className: 'bg-amber-100 text-amber-700' },
  treating: { label: '救治中', className: 'bg-red-100 text-red-700' },
  admitted: { label: '收住院', className: 'bg-green-100 text-green-700' },
  observation: { label: '留观中', className: 'bg-purple-100 text-purple-700' },
  transferred: { label: '转院', className: 'bg-purple-100 text-purple-700' },
  discharged: { label: '离院', className: 'bg-slate-100 text-slate-500' },
};

export default function EmergencyTriagePage() {
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState<EmergencyPatient[]>([]);
  const [activeTab, setActiveTab] = useState<TriageTab>(() => {
    const tab = searchParams.get('tab');
    return tab === 'green' || tab === 'observation' ? tab : 'triage';
  });
  const [levelFilter, setLevelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'triage' || tab === 'green' || tab === 'observation') {
      setActiveTab(tab);
    }
  }, [searchParams]);
  // 新增患者弹窗
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addMode, setAddMode] = useState<'normal' | 'ambulance'>('normal');
  const [addForm, setAddForm] = useState({
    patientId: '',
    name: '',
    gender: 'male' as 'male' | 'female',
    age: '',
    chiefComplaint: '',
    preliminaryDiagnosis: '',
    triageLevel: '3',
    arrivalMethod: '自行就诊',
    department: '',
    isGreenChannel: false,
    isObservation: false,
  });

  // 查看/编辑弹窗
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPatient, setCurrentPatient] = useState<EmergencyPatient | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    gender: 'male' as 'male' | 'female',
    age: '',
    chiefComplaint: '',
    preliminaryDiagnosis: '',
    triageLevel: '3',
    status: 'triage' as EmergencyPatient['status'],
    department: '',
    isGreenChannel: false,
    isObservation: false,
  });

  useEffect(() => {
    void loadList();
  }, []);

  const loadList = async () => {
    try {
      setPatients(await listEmergencyPatients());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '急诊患者加载失败');
    }
  };

  const filtered = patients.filter((p) => {
    if (activeTab === 'green' && !p.isGreenChannel) return false;
    if (activeTab === 'observation' && !p.isObservation) return false;
    if (levelFilter && p.triageLevel !== Number(levelFilter)) return false;
    if (statusFilter && p.status !== statusFilter) return false;
    if (searchText && !p.name.includes(searchText)) return false;
    return true;
  });

  const level1Count = patients.filter((p) => p.triageLevel === 1).length;
  const level2Count = patients.filter((p) => p.triageLevel === 2).length;
  const treatingCount = patients.filter((p) => p.status === 'treating').length;
  const waitingCount = patients.filter((p) => p.status === 'waiting').length;

  const openAddDialog = (mode: 'normal' | 'ambulance') => {
    setAddMode(mode);
    setAddForm({
      patientId: '',
      name: '',
      gender: 'male',
      age: '',
      chiefComplaint: '',
      preliminaryDiagnosis: '',
      triageLevel: mode === 'ambulance' ? '2' : '3',
      arrivalMethod: mode === 'ambulance' ? '120急救车' : '自行就诊',
      department: '',
      isGreenChannel: false,
      isObservation: false,
    });
    setAddDialogOpen(true);
  };

  const handleAddSubmit = async () => {
    if (!addForm.name.trim()) {
      toast('请输入患者姓名');
      return;
    }
    if (!addForm.age || Number(addForm.age) <= 0) {
      toast('请输入有效年龄');
      return;
    }
    try {
      await createEmergencyPatient({
        name: addForm.name.trim(),
        gender: addForm.gender,
        age: Number(addForm.age),
        triageLevel: Number(addForm.triageLevel) as 1 | 2 | 3 | 4,
        chiefComplaint: addForm.chiefComplaint.trim(),
        preliminaryDiagnosis: addForm.preliminaryDiagnosis.trim(),
        arrivalMethod: addForm.arrivalMethod,
        department: addForm.department.trim() || '急诊科',
        isGreenChannel: addForm.isGreenChannel,
        isObservation: addForm.isObservation,
      });
      setAddDialogOpen(false);
      toast(addMode === 'ambulance' ? '120接诊已登记' : '患者已添加');
      await loadList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '急诊登记失败');
    }
  };

  const openDetail = (p: EmergencyPatient, editable = false) => {
    setCurrentPatient(p);
    setEditForm({
      name: p.name,
      gender: p.gender,
      age: String(p.age),
      chiefComplaint: p.chiefComplaint,
      preliminaryDiagnosis: p.preliminaryDiagnosis,
      triageLevel: String(p.triageLevel),
      status: p.status,
      department: p.department,
      isGreenChannel: p.isGreenChannel,
      isObservation: p.isObservation,
    });
    setEditMode(editable);
    setDetailDialogOpen(true);
  };

  const handleEditSave = async () => {
    if (!currentPatient) return;
    if (!editForm.name.trim()) {
      toast('请输入患者姓名');
      return;
    }
    try {
      await updateEmergencyPatient(currentPatient.id, {
        name: editForm.name.trim(),
        gender: editForm.gender,
        age: Number(editForm.age) || currentPatient.age,
        chiefComplaint: editForm.chiefComplaint,
        preliminaryDiagnosis: editForm.preliminaryDiagnosis,
        triageLevel: Number(editForm.triageLevel) as 1 | 2 | 3 | 4,
        status: editForm.status,
        department: editForm.department.trim() || currentPatient.department,
        isGreenChannel: editForm.isGreenChannel,
        isObservation: editForm.isObservation,
      });
      setDetailDialogOpen(false);
      toast('已更新患者信息');
      await loadList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '更新失败');
    }
  };

  const handleDelete = async (p: EmergencyPatient) => {
    if (!(await showConfirm(`确定要删除患者「${p.name}」吗？此操作不可撤销。`))) return;
    try {
      await deleteEmergencyPatient(p.id);
      toast('已删除');
      await loadList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除失败');
    }
  };

  const handleAdmit = async (p: EmergencyPatient) => {
    try {
      await updateEmergencyPatient(p.id, { status: 'admitted' });
      toast('已收入院');
      await loadList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '操作失败');
    }
  };

  const handleObserve = async (p: EmergencyPatient) => {
    try {
      await updateEmergencyPatient(p.id, { status: 'observation', isObservation: true });
      toast('已留观');
      await loadList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '操作失败');
    }
  };

  const handleDischarge = async (p: EmergencyPatient) => {
    try {
      await updateEmergencyPatient(p.id, { status: 'discharged' });
      toast('已离院');
      await loadList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '操作失败');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">急诊分诊</h1>
          <p className="text-sm text-slate-500 mt-1">四级分诊管理，绿色通道优先救治</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => openAddDialog('ambulance')}>
            <Ambulance className="w-4 h-4 mr-2" />
            120接诊
          </Button>
          <Button onClick={() => openAddDialog('normal')}>
            <UserRound className="w-4 h-4 mr-2" />
            新增患者
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">I级危急</div>
            <div className="text-2xl font-bold text-red-600 mt-1">{level1Count}人</div>
            <div className="text-xs text-slate-400 mt-1">立即抢救</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">II级危重</div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{level2Count}人</div>
            <div className="text-xs text-slate-400 mt-1">优先处理</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">救治中</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{treatingCount}人</div>
            <div className="text-xs text-slate-400 mt-1">各科室处置</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">候诊中</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{waitingCount}人</div>
            <div className="text-xs text-slate-400 mt-1">等待叫号</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Input placeholder="搜索患者姓名..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
            </div>
            <div className="w-40">
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部分级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部分级</SelectItem>
                  <SelectItem value="1">I级 - 危急</SelectItem>
                  <SelectItem value="2">II级 - 危重</SelectItem>
                  <SelectItem value="3">III级 - 急症</SelectItem>
                  <SelectItem value="4">IV级 - 非急症</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="triage">分诊中</SelectItem>
                  <SelectItem value="waiting">候诊中</SelectItem>
                  <SelectItem value="treating">救治中</SelectItem>
                  <SelectItem value="admitted">收住院</SelectItem>
                  <SelectItem value="observation">留观中</SelectItem>
                  <SelectItem value="discharged">离院</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            急诊患者列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TriageTab)}>
            <TabsList className="mb-4">
              <TabsTrigger value="triage">
                分诊列表
                <Badge variant="secondary" className="ml-2">{patients.filter(p => !p.isGreenChannel && !p.isObservation).length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="green">
                绿色通道
                <Badge variant="secondary" className="ml-2">{patients.filter(p => p.isGreenChannel).length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="observation">
                留观
                <Badge variant="secondary" className="ml-2">{patients.filter(p => p.isObservation).length}</Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="triage">
              <PatientListContent
                patients={filtered}
                onView={(p) => openDetail(p)}
                onEdit={(p) => openDetail(p, true)}
                onDelete={handleDelete}
                onAdmit={handleAdmit}
                onObserve={handleObserve}
                onDischarge={handleDischarge}
              />
            </TabsContent>
            <TabsContent value="green">
              <PatientListContent
                patients={filtered}
                onView={(p) => openDetail(p)}
                onEdit={(p) => openDetail(p, true)}
                onDelete={handleDelete}
                onAdmit={handleAdmit}
                onObserve={handleObserve}
                onDischarge={handleDischarge}
              />
            </TabsContent>
            <TabsContent value="observation">
              <PatientListContent
                patients={filtered}
                onView={(p) => openDetail(p)}
                onEdit={(p) => openDetail(p, true)}
                onDelete={handleDelete}
                onAdmit={handleAdmit}
                onObserve={handleObserve}
                onDischarge={handleDischarge}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 新增患者 / 120接诊 弹窗 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{addMode === 'ambulance' ? '120接诊登记' : '添加急诊患者'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>患者姓名 <span className="text-red-500">*</span></Label>
                <PatientSelect
                  value={addForm.patientId || ''}
                  onChange={(p: Patient) => {
                    setAddForm({
                      ...addForm,
                      patientId: p.id,
                      name: p.name,
                      gender: p.gender === '女' ? 'female' : p.gender === '男' ? 'male' : addForm.gender,
                      age: p.age ? String(p.age) : addForm.age,
                    });
                  }}
                  allowCreate
                  placeholder="搜索或输入患者姓名"
                  patientType="outpatient"
                />
              </div>
              <div className="space-y-1">
                <Label>性别</Label>
                <Select value={addForm.gender} onValueChange={(v) => setAddForm({ ...addForm, gender: v as 'male' | 'female' })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">男</SelectItem>
                    <SelectItem value="female">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>年龄 <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  value={addForm.age}
                  onChange={(e) => setAddForm({ ...addForm, age: e.target.value })}
                  placeholder="岁"
                />
              </div>
              <div className="space-y-1">
                <Label>分诊级别</Label>
                <Select value={addForm.triageLevel} onValueChange={(v) => setAddForm({ ...addForm, triageLevel: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">I级 - 危急</SelectItem>
                    <SelectItem value="2">II级 - 危重</SelectItem>
                    <SelectItem value="3">III级 - 急症</SelectItem>
                    <SelectItem value="4">IV级 - 非急症</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {addMode === 'ambulance' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>送达方式</Label>
                  <Input value="120急救车" readOnly className="bg-slate-50" />
                </div>
                <div className="space-y-1">
                  <Label>到达时间</Label>
                  <Input
                    value={new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}
                    readOnly
                    className="bg-slate-50"
                  />
                </div>
              </div>
            )}
            <div className="space-y-1">
              <Label>主诉</Label>
              <Textarea
                value={addForm.chiefComplaint}
                onChange={(e) => setAddForm({ ...addForm, chiefComplaint: e.target.value })}
                placeholder="请输入主诉症状"
                rows={2}
              />
            </div>
            <div className="space-y-1">
              <Label>初步诊断</Label>
              <Input
                value={addForm.preliminaryDiagnosis}
                onChange={(e) => setAddForm({ ...addForm, preliminaryDiagnosis: e.target.value })}
                placeholder="请输入初步诊断"
              />
            </div>
            <div className="space-y-1">
              <Label>就诊科室</Label>
              <Input
                value={addForm.department}
                onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                placeholder="急诊科"
              />
            </div>
            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addForm.isGreenChannel}
                  onChange={(e) => setAddForm({ ...addForm, isGreenChannel: e.target.checked })}
                  className="w-4 h-4 text-green-600 rounded"
                />
                <span className="text-sm text-slate-700">绿色通道</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addForm.isObservation}
                  onChange={(e) => setAddForm({ ...addForm, isObservation: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded"
                />
                <span className="text-sm text-slate-700">留观</span>
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>取消</Button>
            <Button onClick={handleAddSubmit} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-1" />
              {addMode === 'ambulance' ? '登记接诊' : '添加患者'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看/编辑详情弹窗 */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editMode ? '编辑患者信息' : '患者详情'}</DialogTitle>
          </DialogHeader>
          {currentPatient && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>患者姓名</Label>
                  {editMode ? (
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    />
                  ) : (
                    <div className="h-10 px-3 flex items-center text-sm bg-slate-50 border border-slate-200 rounded-md font-medium">
                      {currentPatient.name}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <Label>性别 / 年龄</Label>
                  {editMode ? (
                    <div className="flex gap-2">
                      <Select value={editForm.gender} onValueChange={(v) => setEditForm({ ...editForm, gender: v as 'male' | 'female' })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">男</SelectItem>
                          <SelectItem value="female">女</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        value={editForm.age}
                        onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                        className="w-24"
                      />
                    </div>
                  ) : (
                    <div className="h-10 px-3 flex items-center text-sm bg-slate-50 border border-slate-200 rounded-md">
                      {currentPatient.gender === 'male' ? '男' : '女'} / {formatAge(currentPatient.age)}
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>分诊级别</Label>
                  {editMode ? (
                    <Select value={editForm.triageLevel} onValueChange={(v) => setEditForm({ ...editForm, triageLevel: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">I级 - 危急</SelectItem>
                        <SelectItem value="2">II级 - 危重</SelectItem>
                        <SelectItem value="3">III级 - 急症</SelectItem>
                        <SelectItem value="4">IV级 - 非急症</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="h-10 px-3 flex items-center">
                      <Badge className={triageColors[currentPatient.triageLevel].text.replace('text-', 'bg-').replace('-700', '-100 text-')}>
                        {triageColors[currentPatient.triageLevel].label}
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <Label>状态</Label>
                  {editMode ? (
                    <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v as EmergencyPatient['status'] })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="triage">分诊中</SelectItem>
                        <SelectItem value="waiting">候诊中</SelectItem>
                        <SelectItem value="treating">救治中</SelectItem>
                        <SelectItem value="admitted">收住院</SelectItem>
                        <SelectItem value="observation">留观中</SelectItem>
                        <SelectItem value="discharged">离院</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="h-10 px-3 flex items-center">
                      <Badge className={statusMap[currentPatient.status].className}>
                        {statusMap[currentPatient.status].label}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <Label>主诉</Label>
                {editMode ? (
                  <Textarea
                    value={editForm.chiefComplaint}
                    onChange={(e) => setEditForm({ ...editForm, chiefComplaint: e.target.value })}
                    rows={2}
                  />
                ) : (
                  <div className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md">
                    {currentPatient.chiefComplaint || '-'}
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <Label>初步诊断</Label>
                {editMode ? (
                  <Input
                    value={editForm.preliminaryDiagnosis}
                    onChange={(e) => setEditForm({ ...editForm, preliminaryDiagnosis: e.target.value })}
                  />
                ) : (
                  <div className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md">
                    {currentPatient.preliminaryDiagnosis || '-'}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>就诊科室</Label>
                  {editMode ? (
                    <Input
                      value={editForm.department}
                      onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    />
                  ) : (
                    <div className="h-10 px-3 flex items-center text-sm bg-slate-50 border border-slate-200 rounded-md">
                      {currentPatient.department || '-'}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <Label>到达时间 / 方式</Label>
                  <div className="h-10 px-3 flex items-center text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-600">
                    <Clock className="w-3 h-3 mr-1" />
                    {currentPatient.arrivalTime} · {currentPatient.arrivalMethod}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editMode ? editForm.isGreenChannel : currentPatient.isGreenChannel}
                    onChange={(e) => editMode && setEditForm({ ...editForm, isGreenChannel: e.target.checked })}
                    disabled={!editMode}
                    className="w-4 h-4 text-green-600 rounded"
                  />
                  <span className="text-sm text-slate-700">绿色通道</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editMode ? editForm.isObservation : currentPatient.isObservation}
                    onChange={(e) => editMode && setEditForm({ ...editForm, isObservation: e.target.checked })}
                    disabled={!editMode}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                  <span className="text-sm text-slate-700">留观</span>
                </label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              {editMode ? '取消' : '关闭'}
            </Button>
            {editMode ? (
              <Button onClick={handleEditSave} className="bg-blue-600 hover:bg-blue-700">保存</Button>
            ) : (
              <Button onClick={() => setEditMode(true)} variant="outline">
                <Edit className="w-4 h-4 mr-1" />
                编辑
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface PatientListProps {
  patients: EmergencyPatient[];
  onView: (p: EmergencyPatient) => void;
  onEdit: (p: EmergencyPatient) => void;
  onDelete: (p: EmergencyPatient) => void;
  onAdmit: (p: EmergencyPatient) => void;
  onObserve: (p: EmergencyPatient) => void;
  onDischarge: (p: EmergencyPatient) => void;
}

function PatientListContent({ patients, onView, onEdit, onDelete, onAdmit, onObserve, onDischarge }: PatientListProps) {
  if (patients.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <UserRound className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">暂无患者</p>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {patients.map((p) => (
        <div
          key={p.id}
          className={`p-3 rounded-lg border-l-4 transition-all hover:shadow-md ${triageColors[p.triageLevel].border} ${
            p.triageLevel === 1 ? 'bg-red-50/30' :
            p.triageLevel === 2 ? 'bg-orange-50/30' :
            p.triageLevel === 3 ? 'bg-amber-50/20' :
            'bg-green-50/20'
          }`}
        >
          <div className="flex items-center flex-wrap gap-2">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{
                backgroundColor: p.triageLevel === 1 ? '#ef4444' :
                  p.triageLevel === 2 ? '#f97316' :
                  p.triageLevel === 3 ? '#f59e0b' : '#22c55e'
              }}
            >
              {p.triageLevel}
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-800">{p.name}</span>
                <Badge className={triageColors[p.triageLevel].text.replace('text-', 'bg-').replace('-700', '-100 text-')}
                  style={{
                    color: p.triageLevel === 1 ? '#dc2626' : p.triageLevel === 2 ? '#ea580c' : p.triageLevel === 3 ? '#d97706' : '#16a34a',
                    backgroundColor: p.triageLevel === 1 ? '#fee2e2' : p.triageLevel === 2 ? '#ffedd5' : p.triageLevel === 3 ? '#fef3c7' : '#dcfce7'
                  }}
                >
                  {triageColors[p.triageLevel].label}
                </Badge>
                <span className="text-sm text-slate-500">{p.gender === 'male' ? '男' : '女'} / {formatAge(p.age)}</span>
                {p.isGreenChannel && (
                  <Badge className="bg-red-100 text-red-700 text-[10px]">绿色通道</Badge>
                )}
                {p.isObservation && (
                  <Badge className="bg-purple-100 text-purple-700 text-[10px]">留观</Badge>
                )}
              </div>
              <div className="text-sm text-slate-600 mt-1 truncate">
                {p.chiefComplaint || '无主诉'}
              </div>
              {p.preliminaryDiagnosis && (
                <div className="text-xs text-slate-500 mt-0.5">
                  诊断：{p.preliminaryDiagnosis}
                </div>
              )}
            </div>
            <div className="text-right">
              <Badge className={statusMap[p.status].className}>
                {statusMap[p.status].label}
              </Badge>
              <div className="text-xs text-slate-500 mt-1 flex items-center justify-end gap-1">
                <Clock className="w-3 h-3" />
                {p.arrivalTime}
              </div>
              <div className="text-xs text-slate-500">{p.department}</div>
            </div>
            <div className="flex items-center gap-1 ml-3 flex-wrap">
              <Button size="sm" variant="ghost" onClick={() => onView(p)} aria-label="查看">
                <Eye className="w-3.5 h-3.5" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onEdit(p)} aria-label="编辑">
                <Edit className="w-3.5 h-3.5" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onDelete(p)} aria-label="删除" className="text-red-500 hover:text-red-600">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
              {p.status !== 'admitted' && p.status !== 'discharged' && (
                <Button size="sm" variant="outline" onClick={() => onAdmit(p)} className="text-xs h-7">
                  收入院
                </Button>
              )}
              {p.status !== 'observation' && p.status !== 'admitted' && p.status !== 'discharged' && (
                <Button size="sm" variant="outline" onClick={() => onObserve(p)} className="text-xs h-7">
                  留观
                </Button>
              )}
              {p.status !== 'discharged' && (
                <Button size="sm" variant="outline" onClick={() => onDischarge(p)} className="text-xs h-7">
                  离院
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
