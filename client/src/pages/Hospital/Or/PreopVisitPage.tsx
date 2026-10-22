import { useState } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import { Stethoscope, Plus, Search, Eye, Edit, Download, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { ANESTHESIA_TYPES } from '@client/src/data/surgery-library';
import { exportToCsv } from '@client/src/utils/csv-export';

interface PreopVisit {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  surgery: string;
  asa: string;
  risk: string;
  date: string;
  anesthetist: string;
  status: string;
  anesthesiaType: string;
  evaluation: string;
  advice: string;
}

const MOCK_VISITS: PreopVisit[] = [];

interface FormData {
  patient: string;
  gender: string;
  age: string;
  dept: string;
  surgery: string;
  asa: string;
  risk: string;
  date: string;
  anesthetist: string;
  status: string;
  anesthesiaType: string;
  evaluation: string;
  advice: string;
}

const emptyForm: FormData = {
  patient: '',
  gender: '男',
  age: '',
  dept: '普通外科',
  surgery: '',
  asa: 'ASA I级',
  risk: 'low',
  date: new Date().toISOString().split('T')[0],
  anesthetist: '',
  status: 'pending',
  anesthesiaType: '全身麻醉（气管插管全麻）',
  evaluation: '',
  advice: '',
};

export default function PreopVisitPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visits, setVisits] = useLocalStorage<PreopVisit[]>('or_preop_visits', MOCK_VISITS);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [viewItem, setViewItem] = useState<PreopVisit | null>(null);
  const [editItem, setEditItem] = useState<PreopVisit | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);

  const filtered = visits.filter((v: PreopVisit) => {
    const matchKw = v.patient.includes(search) || v.id.includes(search) || v.surgery.includes(search);
    const matchStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待访视', className: 'bg-amber-100 text-amber-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getRiskBadge = (risk: string) => {
    const map: Record<string, { label: string; className: string }> = {
      low: { label: '低风险', className: 'bg-emerald-100 text-emerald-700' },
      medium: { label: '中风险', className: 'bg-amber-100 text-amber-700' },
      high: { label: '高风险', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[risk] || map.low;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const resetForm = () => setFormData(emptyForm);

  const handleAdd = () => {
    resetForm();
    setShowAddDialog(true);
  };

  const handleView = (v: PreopVisit) => {
    setViewItem(v);
    setShowViewDialog(true);
  };

  const handleEdit = (v: PreopVisit) => {
    setEditItem(v);
    setFormData({
      patient: v.patient,
      gender: v.gender,
      age: String(v.age),
      dept: v.dept,
      surgery: v.surgery,
      asa: v.asa,
      risk: v.risk,
      date: v.date,
      anesthetist: v.anesthetist,
      status: v.status,
      anesthesiaType: v.anesthesiaType,
      evaluation: v.evaluation,
      advice: v.advice,
    });
    setShowEditDialog(true);
  };

  const validateForm = (): boolean => {
    if (!formData.patient.trim()) {
      toast.error('请输入患者姓名');
      return false;
    }
    if (!formData.surgery.trim()) {
      toast.error('请输入手术名称');
      return false;
    }
    return true;
  };

  const handleSubmitAdd = () => {
    if (!validateForm()) return;
    const newVisit: PreopVisit = {
      id: `PV${Date.now()}`,
      patient: formData.patient,
      gender: formData.gender,
      age: Number(formData.age) || 0,
      dept: formData.dept,
      surgery: formData.surgery,
      asa: formData.asa,
      risk: formData.risk,
      date: formData.date,
      anesthetist: formData.anesthetist,
      status: formData.status,
      anesthesiaType: formData.anesthesiaType,
      evaluation: formData.evaluation,
      advice: formData.advice,
    };
    setVisits((prev) => [...prev, newVisit]);
    setShowAddDialog(false);
    resetForm();
    toast.success(`术前访视记录已创建：${formData.patient}`);
  };

  const handleSubmitEdit = () => {
    if (!validateForm() || !editItem) return;
    setVisits((prev) =>
      prev.map((item) =>
        item.id === editItem.id
          ? {
              ...item,
              patient: formData.patient,
              gender: formData.gender,
              age: Number(formData.age) || 0,
              dept: formData.dept,
              surgery: formData.surgery,
              asa: formData.asa,
              risk: formData.risk,
              date: formData.date,
              anesthetist: formData.anesthetist,
              status: formData.status,
              anesthesiaType: formData.anesthesiaType,
              evaluation: formData.evaluation,
              advice: formData.advice,
            }
          : item,
      ),
    );
    setShowEditDialog(false);
    setEditItem(null);
    resetForm();
    toast.success('术前访视记录已更新');
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'id', label: '访视单号' },
        { key: 'patient', label: '患者' },
        { key: 'gender', label: '性别' },
        { key: 'age', label: '年龄' },
        { key: 'dept', label: '科室' },
        { key: 'surgery', label: '手术名称' },
        { key: 'asa', label: 'ASA分级' },
        { key: 'risk', label: '风险等级' },
        { key: 'date', label: '访视日期' },
        { key: 'anesthetist', label: '麻醉医师' },
        { key: 'status', label: '状态' },
        { key: 'anesthesiaType', label: '麻醉方式' },
      ],
      `术前访视记录_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条术前访视记录`);
  };

  const stats = {
    total: visits.length,
    pending: visits.filter((v) => v.status === 'pending').length,
    completed: visits.filter((v) => v.status === 'completed').length,
    highRisk: visits.filter((v) => v.risk === 'high').length,
  };

  const renderForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">患者姓名</Label>
          <PatientSelect
            value={formData.patient}
            onChange={(p) => setFormData({ ...formData, patient: p.name })}
            placeholder="搜索或输入患者姓名"
            allowCreate
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">性别</Label>
          <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="男">男</SelectItem>
              <SelectItem value="女">女</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">年龄</Label>
          <Input
            className="h-9 text-sm"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            placeholder="请输入年龄"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">科室</Label>
          <ComboboxSelect
            value={formData.dept}
            onChange={(v) => setFormData({ ...formData, dept: v })}
            options={['普通外科', '骨科', '心胸外科', '泌尿外科', '神经外科', '妇产科', '眼科', '耳鼻喉科'].map((d) => ({ value: d, label: d }))}
            placeholder="请选择科室"
            searchPlaceholder="搜索科室"
            allowCustom
            size="default"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">手术名称</Label>
          <Input
            className="h-9 text-sm"
            value={formData.surgery}
            onChange={(e) => setFormData({ ...formData, surgery: e.target.value })}
            placeholder="请输入手术名称"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">拟施麻醉方式</Label>
          <ComboboxSelect
            value={formData.anesthesiaType}
            onChange={(v) => setFormData({ ...formData, anesthesiaType: v })}
            options={ANESTHESIA_TYPES.map((t) => ({ value: t, label: t }))}
            placeholder="请选择麻醉方式"
            searchPlaceholder="搜索麻醉方式"
            allowCustom
            size="default"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">ASA分级</Label>
          <Select value={formData.asa} onValueChange={(v) => setFormData({ ...formData, asa: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ASA I级">ASA I级</SelectItem>
              <SelectItem value="ASA II级">ASA II级</SelectItem>
              <SelectItem value="ASA III级">ASA III级</SelectItem>
              <SelectItem value="ASA IV级">ASA IV级</SelectItem>
              <SelectItem value="ASA V级">ASA V级</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">风险等级</Label>
          <Select value={formData.risk} onValueChange={(v) => setFormData({ ...formData, risk: v })}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low">低风险</SelectItem>
              <SelectItem value="medium">中风险</SelectItem>
              <SelectItem value="high">高风险</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">访视日期</Label>
          <Input
            type="date"
            className="h-9 text-sm"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">麻醉医师</Label>
          <DoctorSelect
            value={formData.anesthetist}
            onChange={(d) => setFormData({ ...formData, anesthetist: d.name })}
            placeholder="搜索或输入麻醉医师姓名"
            allowCreate
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">麻醉评估</Label>
        <Textarea
          className="min-h-[60px] text-sm"
          value={formData.evaluation}
          onChange={(e) => setFormData({ ...formData, evaluation: e.target.value })}
          placeholder="请输入麻醉评估意见..."
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">访视建议</Label>
        <Textarea
          className="min-h-[60px] text-sm"
          value={formData.advice}
          onChange={(e) => setFormData({ ...formData, advice: e.target.value })}
          placeholder="请输入访视建议..."
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">术前访视</h1>
            <p className="text-sm text-slate-500">术前评估 · 麻醉风险评估</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增访视
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500 mt-1">访视总数</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{stats.pending}</div><div className="text-xs text-slate-500 mt-1">待访视</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{stats.completed}</div><div className="text-xs text-slate-500 mt-1">已完成</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-red-600">{stats.highRisk}</div><div className="text-xs text-slate-500 mt-1">高风险</div></CardContent></Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/访视单号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待访视</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            术前访视列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>访视单号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>性别年龄</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>手术名称</TableHead>
                <TableHead>ASA分级</TableHead>
                <TableHead>风险等级</TableHead>
                <TableHead>访视日期</TableHead>
                <TableHead>麻醉医师</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-8 text-center text-slate-400">
                    暂无术前访视记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((v: PreopVisit) => (
                  <TableRow key={v.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{v.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{v.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.gender} / {v.age}岁</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.dept}</TableCell>
                    <TableCell className="text-sm text-slate-700">{v.surgery}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{v.asa}</Badge>
                    </TableCell>
                    <TableCell>{getRiskBadge(v.risk)}</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.date}</TableCell>
                    <TableCell className="text-sm text-slate-600">{v.anesthetist}</TableCell>
                    <TableCell>{getStatusBadge(v.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(v)} aria-label="查看">
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(v)} aria-label="编辑">
                          <Edit size={14} className="text-amber-600" />
                        </Button>
                        {v.risk === 'high' && (
                          <Badge className="text-xs bg-red-50 text-red-600 border border-red-200">
                            <AlertTriangle className="w-3 h-3 mr-0.5" />高危
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>新增术前访视</DialogTitle></DialogHeader>
          {renderForm()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleSubmitAdd}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看弹窗 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>术前访视详情</DialogTitle></DialogHeader>
          {viewItem && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">访视单号</div>
                  <div className="font-mono text-slate-800">{viewItem.id}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">状态</div>
                  <div>{getStatusBadge(viewItem.status)}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">患者</div>
                  <div className="font-medium text-slate-800">{viewItem.patient}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">性别 / 年龄</div>
                  <div className="text-slate-800">{viewItem.gender} / {viewItem.age}岁</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">科室</div>
                  <div className="text-slate-800">{viewItem.dept}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">麻醉医师</div>
                  <div className="text-slate-800">{viewItem.anesthetist}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">手术名称</div>
                  <div className="text-slate-800">{viewItem.surgery}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">麻醉方式</div>
                  <div className="text-slate-800">{viewItem.anesthesiaType}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">ASA分级</div>
                  <Badge variant="outline" className="text-xs">{viewItem.asa}</Badge>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">风险等级</div>
                  {getRiskBadge(viewItem.risk)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-400">麻醉评估</div>
                <div className="text-sm text-slate-700 bg-slate-50 rounded p-3">{viewItem.evaluation || '无'}</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-400">访视建议</div>
                <div className="text-sm text-slate-700 bg-slate-50 rounded p-3">{viewItem.advice || '无'}</div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { setShowEditDialog(o); if (!o) setEditItem(null); }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>编辑术前访视</DialogTitle></DialogHeader>
          {renderForm()}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEditDialog(false); setEditItem(null); }}>取消</Button>
            <Button onClick={handleSubmitEdit}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
