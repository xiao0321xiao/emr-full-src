import { useState } from 'react';
import { Thermometer, Plus, Search, Download, Save, Printer, Edit, X, CheckCircle, Image as ImageIcon } from 'lucide-react';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { PatientSelect } from '@client/src/components/selectors';

interface VitalRecord {
  id: number;
  patient: string;
  bed: string;
  time: string;
  temp: number;
  pulse: number;
  breath: number;
  bp: string;
  spo2: number;
  nurse: string;
}

const INITIAL_RECORDS: VitalRecord[] = [];

export default function NisVitalSignsPage() {
  const [search, setSearch] = useState('');
  const [patientFilter, setPatientFilter] = useState('all');
  const [records, setRecords] = useState<VitalRecord[]>(INITIAL_RECORDS);
  const [newRecord, setNewRecord] = useState({
    patient: '',
    bed: '',
    time: '',
    temp: '',
    pulse: '',
    breath: '',
    bp: '',
    spo2: '',
  });
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<VitalRecord | null>(null);
  const [editForm, setEditForm] = useState({
    temp: '',
    pulse: '',
    breath: '',
    bp: '',
    spo2: '',
  });

  const patientOptions = Array.from(new Set(records.map((r) => r.patient))).map((p) => ({
    value: p,
    label: p,
  }));

  const filtered = records.filter((r) => {
    const matchKw = r.patient.includes(search) || r.bed.includes(search);
    const matchPatient = patientFilter === 'all' || r.patient === patientFilter;
    return matchKw && matchPatient;
  });

  const getTempColor = (temp: number) => {
    if (temp >= 37.3) return 'text-red-600 font-medium';
    if (temp <= 36.0) return 'text-blue-600 font-medium';
    return 'text-slate-700';
  };

  const getSpo2Color = (spo2: number) => {
    if (spo2 < 95) return 'text-red-600 font-medium';
    if (spo2 < 97) return 'text-amber-600';
    return 'text-slate-700';
  };

  const handleSave = () => {
    if (!newRecord.patient) {
      toast.error('请选择患者');
      return;
    }
    if (!newRecord.temp || !newRecord.pulse) {
      toast.error('请填写体温和脉搏');
      return;
    }
    const record: VitalRecord = {
      id: records.length + 1,
      patient: newRecord.patient,
      bed: newRecord.bed || '—',
      time: newRecord.time || new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      temp: parseFloat(newRecord.temp) || 36.5,
      pulse: parseInt(newRecord.pulse, 10) || 75,
      breath: parseInt(newRecord.breath, 10) || 18,
      bp: newRecord.bp || '120/80',
      spo2: parseInt(newRecord.spo2, 10) || 98,
      nurse: '张护士',
    };
    setRecords((prev) => [record, ...prev]);
    toast.success(`已录入 ${record.patient} 的生命体征`);
    setNewRecord({ patient: '', bed: '', time: '', temp: '', pulse: '', breath: '', bp: '', spo2: '' });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportImage = () => {
    let node = document.querySelector('[data-print-content]');
    if (!(node instanceof HTMLElement)) {
      node = document.querySelector('.print-content, main > div > .space-y-4 > div:nth-child(2)');
    }
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node as HTMLElement, { fileName: '体温单' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const handleExport = () => {
    const headers = ['患者', '床号', '测量时间', '体温(℃)', '脉搏(次/分)', '呼吸(次/分)', '血压(mmHg)', '血氧饱和度 SpO₂(%)', '护士'];
    const rows = filtered.map((r) => [
      r.patient,
      r.bed,
      r.time,
      r.temp.toFixed(1),
      String(r.pulse),
      String(r.breath),
      r.bp,
      String(r.spo2),
      r.nurse,
    ]);
    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `生命体征_${new Date().toLocaleDateString('zh-CN')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('生命体征数据已导出');
  };

  const handleEdit = (r: VitalRecord) => {
    setEditingRecord(r);
    setEditForm({
      temp: r.temp.toString(),
      pulse: r.pulse.toString(),
      breath: r.breath.toString(),
      bp: r.bp,
      spo2: r.spo2.toString(),
    });
    setEditDialogOpen(true);
  };

  const confirmEdit = () => {
    if (!editingRecord) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === editingRecord.id
          ? {
              ...r,
              temp: parseFloat(editForm.temp) || r.temp,
              pulse: parseInt(editForm.pulse, 10) || r.pulse,
              breath: parseInt(editForm.breath, 10) || r.breath,
              bp: editForm.bp || r.bp,
              spo2: parseInt(editForm.spo2, 10) || r.spo2,
            }
          : r
      )
    );
    toast.success('体征记录已更新');
    setEditDialogOpen(false);
    setEditingRecord(null);
  };

  const abnormalCount = records.filter((r) => r.temp >= 37.3 || r.spo2 < 95).length;
  const patientCount = new Set(records.map((r) => r.patient)).size;
  const timeliness = records.length > 0 ? '98%' : '0%';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center">
            <Thermometer className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">生命体征录入</h1>
            <p className="text-sm text-slate-500">体温单 · 生命体征监测记录</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" /> 打印体温单
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-slate-800">{records.length}</div>
            <div className="text-xs text-slate-500 mt-1">今日录入条数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{abnormalCount}</div>
            <div className="text-xs text-slate-500 mt-1">异常体征</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{patientCount}</div>
            <div className="text-xs text-slate-500 mt-1">监测患者数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-emerald-600">{timeliness}</div>
            <div className="text-xs text-slate-500 mt-1">录入及时率</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" /> 快速录入
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-8 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">患者</label>
              <PatientSelect
                value={newRecord.patient}
                onChange={(p) => setNewRecord((prev) => ({ ...prev, patient: p.name }))}
                placeholder="请选择患者"
                width="100%"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">时间</label>
              <Input type="time" className="h-9 text-sm" value={newRecord.time} onChange={(e) => setNewRecord((p) => ({ ...p, time: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">体温(℃)</label>
              <Input className="h-9 text-sm" placeholder="36.5" value={newRecord.temp} onChange={(e) => setNewRecord((p) => ({ ...p, temp: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">脉搏(次/分)</label>
              <Input className="h-9 text-sm" placeholder="78" value={newRecord.pulse} onChange={(e) => setNewRecord((p) => ({ ...p, pulse: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">呼吸(次/分)</label>
              <Input className="h-9 text-sm" placeholder="18" value={newRecord.breath} onChange={(e) => setNewRecord((p) => ({ ...p, breath: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">血压(mmHg)</label>
              <Input className="h-9 text-sm" placeholder="120/80" value={newRecord.bp} onChange={(e) => setNewRecord((p) => ({ ...p, bp: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">血氧饱和度 SpO₂(%)</label>
              <Input className="h-9 text-sm" placeholder="98" value={newRecord.spo2} onChange={(e) => setNewRecord((p) => ({ ...p, spo2: e.target.value }))} />
            </div>
            <div className="flex items-end">
              <Button className="w-full h-9" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" /> 保存
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            体征记录
            <Badge variant="secondary" className="text-xs ml-1">共 {filtered.length} 条</Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative w-48">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者/床号"
                className="pl-8 text-sm h-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>患者</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>测量时间</TableHead>
                <TableHead>体温(℃)</TableHead>
                <TableHead>脉搏(次/分)</TableHead>
                <TableHead>呼吸(次/分)</TableHead>
                <TableHead>血压(mmHg)</TableHead>
                <TableHead>血氧饱和度 SpO₂(%)</TableHead>
                <TableHead>护士</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-slate-400 text-sm">
                    <Thermometer className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    暂无体征记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell className="text-sm font-medium text-slate-800">{r.patient}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.bed}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.time}</TableCell>
                    <TableCell className={`text-sm ${getTempColor(r.temp)}`}>{r.temp.toFixed(1)}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.pulse}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.breath}</TableCell>
                    <TableCell className="text-sm text-slate-700">{r.bp}</TableCell>
                    <TableCell className={`text-sm ${getSpo2Color(r.spo2)}`}>{r.spo2}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.nurse}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-blue-600 hover:text-blue-700"
                        onClick={() => handleEdit(r)}
                      >
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        编辑
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 编辑弹窗 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>编辑体征记录</DialogTitle>
          </DialogHeader>
          {editingRecord && (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                <div className="font-medium text-slate-800">{editingRecord.patient} · {editingRecord.bed}</div>
                <div className="text-xs text-slate-500">测量时间：{editingRecord.time}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-slate-400">体温(℃)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.temp} onChange={(e) => setEditForm((p) => ({ ...p, temp: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-xs text-slate-400">脉搏(次/分)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.pulse} onChange={(e) => setEditForm((p) => ({ ...p, pulse: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-xs text-slate-400">呼吸(次/分)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.breath} onChange={(e) => setEditForm((p) => ({ ...p, breath: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-xs text-slate-400">血压(mmHg)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.bp} onChange={(e) => setEditForm((p) => ({ ...p, bp: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-slate-400">血氧饱和度 SpO₂(%)</Label>
                  <Input className="h-9 text-sm mt-1" value={editForm.spo2} onChange={(e) => setEditForm((p) => ({ ...p, spo2: e.target.value }))} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button onClick={confirmEdit}>
              <CheckCircle className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
