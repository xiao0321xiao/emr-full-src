import React, { useState, useCallback, useMemo } from 'react';
import { AlertTriangle, Clock, UserRound, ChevronRight, Plus, Edit, Eye, BedDouble, FileText, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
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

interface ObservationPatient {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  chiefComplaint: string;
  preliminaryDiagnosis: string;
  observationStart: string;
  observationEnd?: string;
  status: 'observing' | 'discharged' | 'admitted' | 'transferred';
  department: string;
  bedNo: string;
  treatingDoctor: string;
  vitalSigns: {
    temperature: string;
    pulse: string;
    bp: string;
    resp: string;
    spo2: string;
  };
  notes: string;
}

const STORAGE_KEY = 'his_observation_patients';

const STATUS_LABELS: Record<ObservationPatient['status'], string> = {
  observing: '留观中',
  discharged: '已离院',
  admitted: '转入住院',
  transferred: '转院',
};

const STATUS_COLORS: Record<ObservationPatient['status'], string> = {
  observing: 'bg-blue-100 text-blue-700 border-blue-200',
  discharged: 'bg-slate-100 text-slate-700 border-slate-200',
  admitted: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  transferred: 'bg-amber-100 text-amber-700 border-amber-200',
};

function loadPatients(): ObservationPatient[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch {
    // ignore
  }
  const today = new Date();
  const fmt = (d: Date): string => d.toISOString().slice(0, 16).replace('T', ' ');
  const demo: ObservationPatient[] = [
    {
      id: 'ob1',
      name: '李伟',
      gender: '男',
      age: 35,
      chiefComplaint: '发热伴咳嗽3天',
      preliminaryDiagnosis: '上呼吸道感染',
      observationStart: fmt(new Date(today.getTime() - 86400000)),
      status: 'observing',
      department: '呼吸内科',
      bedNo: '留观-01',
      treatingDoctor: '张医生',
      vitalSigns: { temperature: '37.8℃', pulse: '88次/分', bp: '125/82mmHg', resp: '20次/分', spo2: '97%' },
      notes: '输液治疗中，体温有所下降，继续观察',
    },
    {
      id: 'ob2',
      name: '赵小红',
      gender: '女',
      age: 28,
      chiefComplaint: '腹痛伴恶心呕吐',
      preliminaryDiagnosis: '急性胃肠炎',
      observationStart: fmt(new Date(today.getTime() - 43200000)),
      status: 'observing',
      department: '消化内科',
      bedNo: '留观-03',
      treatingDoctor: '王医生',
      vitalSigns: { temperature: '37.2℃', pulse: '92次/分', bp: '110/70mmHg', resp: '18次/分', spo2: '98%' },
      notes: '补液后症状缓解，复查电解质',
    },
    {
      id: 'ob3',
      name: '孙明',
      gender: '男',
      age: 56,
      chiefComplaint: '头晕、头痛半天',
      preliminaryDiagnosis: '高血压脑病？',
      observationStart: fmt(new Date(today.getTime() - 172800000)),
      observationEnd: fmt(new Date(today.getTime() - 3600000)),
      status: 'admitted',
      department: '神经内科',
      bedNo: '留观-05',
      treatingDoctor: '李医生',
      vitalSigns: { temperature: '36.8℃', pulse: '78次/分', bp: '165/100mmHg', resp: '19次/分', spo2: '96%' },
      notes: '血压持续偏高，建议住院进一步检查',
    },
    {
      id: 'ob4',
      name: '周丽',
      gender: '女',
      age: 45,
      chiefComplaint: '过敏性皮疹伴瘙痒',
      preliminaryDiagnosis: '药物过敏',
      observationStart: fmt(new Date(today.getTime() - 259200000)),
      observationEnd: fmt(new Date(today.getTime() - 86400000)),
      status: 'discharged',
      department: '皮肤科',
      bedNo: '留观-07',
      treatingDoctor: '陈医生',
      vitalSigns: { temperature: '36.5℃', pulse: '76次/分', bp: '118/76mmHg', resp: '18次/分', spo2: '99%' },
      notes: '皮疹消退，症状缓解，准予离院',
    },
    {
      id: 'ob5',
      name: '吴强',
      gender: '男',
      age: 40,
      chiefComplaint: '胸部外伤后胸痛',
      preliminaryDiagnosis: '胸部软组织挫伤',
      observationStart: fmt(new Date(today.getTime() - 5400000)),
      status: 'observing',
      department: '胸外科',
      bedNo: '留观-09',
      treatingDoctor: '刘医生',
      vitalSigns: { temperature: '36.7℃', pulse: '82次/分', bp: '130/85mmHg', resp: '20次/分', spo2: '97%' },
      notes: '胸片未见明显骨折，留观24小时',
    },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
  return demo;
}

function savePatients(patients: ObservationPatient[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}

export default function ObservationPage() {
  const [patients, setPatients] = useState<ObservationPatient[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('observing');
  const [searchText, setSearchText] = useState('');

  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [currentPatient, setCurrentPatient] = useState<ObservationPatient | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    chiefComplaint: '',
    preliminaryDiagnosis: '',
    status: 'observing' as ObservationPatient['status'],
    department: '',
    notes: '',
    temperature: '',
    pulse: '',
    bp: '',
    resp: '',
    spo2: '',
  });

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    gender: '男' as '男' | '女',
    age: '',
    chiefComplaint: '',
    preliminaryDiagnosis: '',
    department: '',
    bedNo: '',
    treatingDoctor: '',
  });

  React.useEffect(() => {
    setPatients(loadPatients());
  }, []);

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (searchText && !p.name.includes(searchText) && !p.chiefComplaint.includes(searchText) && !p.bedNo.includes(searchText)) return false;
      return true;
    });
  }, [patients, statusFilter, searchText]);

  const stats = useMemo(() => ({
    total: patients.length,
    observing: patients.filter((p) => p.status === 'observing').length,
    discharged: patients.filter((p) => p.status === 'discharged').length,
    today: patients.filter((p) => p.observationStart.startsWith(new Date().toISOString().slice(0, 10))).length,
  }), [patients]);

  const handleView = useCallback((patient: ObservationPatient) => {
    setCurrentPatient(patient);
    setEditMode(false);
    setDetailDialogOpen(true);
    setEditForm({
      chiefComplaint: patient.chiefComplaint,
      preliminaryDiagnosis: patient.preliminaryDiagnosis,
      status: patient.status,
      department: patient.department,
      notes: patient.notes,
      temperature: patient.vitalSigns.temperature,
      pulse: patient.vitalSigns.pulse,
      bp: patient.vitalSigns.bp,
      resp: patient.vitalSigns.resp,
      spo2: patient.vitalSigns.spo2,
    });
  }, []);

  const handleEdit = useCallback((patient: ObservationPatient) => {
    setCurrentPatient(patient);
    setEditMode(true);
    setDetailDialogOpen(true);
    setEditForm({
      chiefComplaint: patient.chiefComplaint,
      preliminaryDiagnosis: patient.preliminaryDiagnosis,
      status: patient.status,
      department: patient.department,
      notes: patient.notes,
      temperature: patient.vitalSigns.temperature,
      pulse: patient.vitalSigns.pulse,
      bp: patient.vitalSigns.bp,
      resp: patient.vitalSigns.resp,
      spo2: patient.vitalSigns.spo2,
    });
  }, []);

  const handleSave = useCallback(() => {
    if (!currentPatient) return;
    const updated = patients.map((p) =>
      p.id === currentPatient.id
        ? {
            ...p,
            chiefComplaint: editForm.chiefComplaint,
            preliminaryDiagnosis: editForm.preliminaryDiagnosis,
            status: editForm.status,
            department: editForm.department,
            notes: editForm.notes,
            observationEnd: editForm.status !== 'observing' && !p.observationEnd
              ? new Date().toISOString().slice(0, 16).replace('T', ' ')
              : p.observationEnd,
            vitalSigns: {
              temperature: editForm.temperature,
              pulse: editForm.pulse,
              bp: editForm.bp,
              resp: editForm.resp,
              spo2: editForm.spo2,
            },
          }
        : p
    );
    setPatients(updated);
    savePatients(updated);
    setDetailDialogOpen(false);
    toast.success('更新成功');
  }, [currentPatient, editForm, patients]);

  const handleAddSubmit = useCallback(() => {
    const now = new Date();
    const newPatient: ObservationPatient = {
      id: 'ob' + Date.now(),
      name: addForm.name,
      gender: addForm.gender,
      age: Number(addForm.age) || 0,
      chiefComplaint: addForm.chiefComplaint,
      preliminaryDiagnosis: addForm.preliminaryDiagnosis,
      observationStart: now.toISOString().slice(0, 16).replace('T', ' '),
      status: 'observing',
      department: addForm.department,
      bedNo: addForm.bedNo,
      treatingDoctor: addForm.treatingDoctor,
      vitalSigns: { temperature: '—', pulse: '—', bp: '—', resp: '—', spo2: '—' },
      notes: '',
    };
    const updated = [newPatient, ...patients];
    setPatients(updated);
    savePatients(updated);
    setAddDialogOpen(false);
    toast.success('留观登记成功');
  }, [addForm, patients]);

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* 页面标题 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <BedDouble className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">留观管理</h1>
            <p className="text-sm text-slate-500">急诊留观患者登记与动态管理</p>
          </div>
        </div>
        <Button onClick={() => setAddDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新增留观
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">留观总数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-600">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">在观人数</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.observing}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">已离院</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.discharged}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">今日新入</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{stats.today}</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选 */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="搜索姓名/主诉/床位"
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
              <SelectItem value="observing">留观中</SelectItem>
              <SelectItem value="discharged">已离院</SelectItem>
              <SelectItem value="admitted">转入住院</SelectItem>
              <SelectItem value="transferred">转院</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-0">
          <CardTitle className="text-base">留观患者列表</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          {filteredPatients.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <BedDouble className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">暂无符合条件的留观患者</p>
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
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded border ${STATUS_COLORS[p.status]}`}>
                        {STATUS_LABELS[p.status]}
                      </span>
                      <Badge variant="outline" className="border-blue-300 text-blue-600">
                        {p.bedNo}
                      </Badge>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        入观：{p.observationStart}
                      </span>
                      {p.observationEnd && (
                        <span className="text-xs text-slate-400">
                          离观：{p.observationEnd}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm mb-2">
                      <span className="font-medium text-slate-800">{p.name}</span>
                      <span className="text-slate-500">{p.gender} · {p.age}岁</span>
                      <span className="text-slate-500">{p.department || '—'}</span>
                      <span className="text-slate-500">主治：{p.treatingDoctor || '—'}</span>
                    </div>
                    <div className="text-sm text-slate-600 mb-1">
                      <span className="text-slate-400">主诉：</span>{p.chiefComplaint}
                    </div>
                    <div className="text-sm text-slate-600">
                      <span className="text-slate-400">诊断：</span>{p.preliminaryDiagnosis}
                    </div>
                    {/* 生命体征摘要 */}
                    <div className="flex items-center gap-4 mt-2 text-xs">
                      <span className="text-slate-500">体温 <span className="font-medium text-slate-700">{p.vitalSigns.temperature}</span></span>
                      <span className="text-slate-500">脉搏 <span className="font-medium text-slate-700">{p.vitalSigns.pulse}</span></span>
                      <span className="text-slate-500">血压 <span className="font-medium text-slate-700">{p.vitalSigns.bp}</span></span>
                      <span className="text-slate-500">SPO₂ <span className="font-medium text-slate-700">{p.vitalSigns.spo2}</span></span>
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
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editMode ? '处理留观患者' : '留观详情'}</DialogTitle>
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
                  <Label className="text-slate-500">床位</Label>
                  <div className="font-medium text-blue-600">{currentPatient.bedNo}</div>
                </div>
                <div>
                  <Label className="text-slate-500">入观时间</Label>
                  <div className="font-medium">{currentPatient.observationStart}</div>
                </div>
              </div>

              {/* 生命体征 */}
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5">
                  <Activity className="w-4 h-4" />
                  生命体征
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 text-sm">
                  <div>
                    <Label className="text-xs text-slate-500">体温</Label>
                    {editMode ? (
                      <Input size={1} value={editForm.temperature} onChange={(e) => setEditForm({ ...editForm, temperature: e.target.value })} />
                    ) : (
                      <div className="font-medium text-slate-800">{currentPatient.vitalSigns.temperature}</div>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500">脉搏</Label>
                    {editMode ? (
                      <Input size={1} value={editForm.pulse} onChange={(e) => setEditForm({ ...editForm, pulse: e.target.value })} />
                    ) : (
                      <div className="font-medium text-slate-800">{currentPatient.vitalSigns.pulse}</div>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500">血压</Label>
                    {editMode ? (
                      <Input size={1} value={editForm.bp} onChange={(e) => setEditForm({ ...editForm, bp: e.target.value })} />
                    ) : (
                      <div className="font-medium text-slate-800">{currentPatient.vitalSigns.bp}</div>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500">呼吸</Label>
                    {editMode ? (
                      <Input size={1} value={editForm.resp} onChange={(e) => setEditForm({ ...editForm, resp: e.target.value })} />
                    ) : (
                      <div className="font-medium text-slate-800">{currentPatient.vitalSigns.resp}</div>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500">SPO₂</Label>
                    {editMode ? (
                      <Input size={1} value={editForm.spo2} onChange={(e) => setEditForm({ ...editForm, spo2: e.target.value })} />
                    ) : (
                      <div className="font-medium text-slate-800">{currentPatient.vitalSigns.spo2}</div>
                    )}
                  </div>
                </div>
              </div>

              {editMode ? (
                <>
                  <div className="space-y-2">
                    <Label>主诉</Label>
                    <Input value={editForm.chiefComplaint} onChange={(e) => setEditForm({ ...editForm, chiefComplaint: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>诊断</Label>
                    <Input value={editForm.preliminaryDiagnosis} onChange={(e) => setEditForm({ ...editForm, preliminaryDiagnosis: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>当前状态</Label>
                    <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v as ObservationPatient['status'] })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="observing">留观中</SelectItem>
                        <SelectItem value="discharged">已离院</SelectItem>
                        <SelectItem value="admitted">转入住院</SelectItem>
                        <SelectItem value="transferred">转院</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>病情记录</Label>
                    <Textarea value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} rows={3} />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label className="text-slate-500">主诉</Label>
                    <div className="text-sm text-slate-800">{currentPatient.chiefComplaint || '—'}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-500">诊断</Label>
                    <div className="text-sm text-slate-800">{currentPatient.preliminaryDiagnosis || '—'}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-500">病情记录</Label>
                    <div className="text-sm text-slate-800 whitespace-pre-wrap">{currentPatient.notes || '—'}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <Label className="text-slate-500">收治科室</Label>
                      <div className="font-medium">{currentPatient.department || '—'}</div>
                    </div>
                    <div>
                      <Label className="text-slate-500">主治医师</Label>
                      <div className="font-medium">{currentPatient.treatingDoctor || '—'}</div>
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
            <DialogTitle>新增留观登记</DialogTitle>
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
                <Label>床位号</Label>
                <Input value={addForm.bedNo} onChange={(e) => setAddForm({ ...addForm, bedNo: e.target.value })} />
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>收治科室</Label>
                <Input value={addForm.department} onChange={(e) => setAddForm({ ...addForm, department: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>主治医师</Label>
                <Input value={addForm.treatingDoctor} onChange={(e) => setAddForm({ ...addForm, treatingDoctor: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>取消</Button>
            <Button onClick={handleAddSubmit}>确认登记</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
