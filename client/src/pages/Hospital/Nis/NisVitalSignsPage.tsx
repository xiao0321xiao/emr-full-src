import { useState } from 'react';
import { Thermometer, Plus, Search, Download, Save, Printer } from 'lucide-react';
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

const MOCK_VITAL_SIGNS = [
  { id: 1, patient: '张大爷', bed: '201-1', time: '06:00', temp: 36.5, pulse: 78, breath: 18, bp: '130/85', spo2: 96, nurse: '张护士' },
  { id: 2, patient: '张大爷', bed: '201-1', time: '10:00', temp: 36.7, pulse: 80, breath: 19, bp: '128/82', spo2: 97, nurse: '张护士' },
  { id: 3, patient: '张大爷', bed: '201-1', time: '14:00', temp: 36.6, pulse: 76, breath: 18, bp: '132/86', spo2: 96, nurse: '李护士' },
  { id: 4, patient: '李阿姨', bed: '201-2', time: '06:00', temp: 36.4, pulse: 72, breath: 17, bp: '140/90', spo2: 98, nurse: '张护士' },
  { id: 5, patient: '李阿姨', bed: '201-2', time: '10:00', temp: 36.5, pulse: 74, breath: 18, bp: '138/88', spo2: 97, nurse: '张护士' },
  { id: 6, patient: '王大爷', bed: '202-1', time: '06:00', temp: 37.2, pulse: 92, breath: 22, bp: '110/70', spo2: 93, nurse: '李护士' },
  { id: 7, patient: '王大爷', bed: '202-1', time: '10:00', temp: 37.5, pulse: 98, breath: 24, bp: '105/65', spo2: 92, nurse: '李护士' },
  { id: 8, patient: '刘大爷', bed: '203-1', time: '06:00', temp: 36.8, pulse: 88, breath: 20, bp: '120/75', spo2: 95, nurse: '王护士' },
  { id: 9, patient: '刘大爷', bed: '203-1', time: '08:00', temp: 37.0, pulse: 90, breath: 21, bp: '118/72', spo2: 94, nurse: '王护士' },
  { id: 10, patient: '刘大爷', bed: '203-1', time: '10:00', temp: 36.9, pulse: 86, breath: 20, bp: '122/76', spo2: 95, nurse: '王护士' },
];

export default function NisVitalSignsPage() {
  const [search, setSearch] = useState('');
  const [patientFilter, setPatientFilter] = useState('all');
  const [records, setRecords] = useState(MOCK_VITAL_SIGNS);
  const [newRecord, setNewRecord] = useState({
    patient: '张大爷',
    bed: '201-1',
    time: '',
    temp: '',
    pulse: '',
    breath: '',
    bp: '',
    spo2: '',
  });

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
    if (!newRecord.temp || !newRecord.pulse) {
      toast.error('请填写体温和脉搏');
      return;
    }
    const record = {
      id: records.length + 1,
      patient: newRecord.patient,
      bed: newRecord.bed,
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
    setNewRecord({ patient: '张大爷', bed: '201-1', time: '', temp: '', pulse: '', breath: '', bp: '', spo2: '' });
  };

  const handlePrint = () => {
    toast.success('体温单已提交打印');
  };

  const handleExport = () => {
    toast.success('生命体征数据已导出');
  };

  const abnormalCount = records.filter((r) => r.temp >= 37.3 || r.spo2 < 95).length;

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
            <div className="text-2xl font-bold text-blue-600">8</div>
            <div className="text-xs text-slate-500 mt-1">监测患者数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-emerald-600">98%</div>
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
              <Select value={newRecord.patient} onValueChange={(v) => setNewRecord((p) => ({ ...p, patient: v }))}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="张大爷">张大爷</SelectItem>
                  <SelectItem value="李阿姨">李阿姨</SelectItem>
                  <SelectItem value="王大爷">王大爷</SelectItem>
                  <SelectItem value="刘大爷">刘大爷</SelectItem>
                </SelectContent>
              </Select>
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
              <label className="text-xs text-slate-500 mb-1 block">SpO2(%)</label>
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
                <TableHead>SpO2(%)</TableHead>
                <TableHead>护士</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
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
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600 hover:text-blue-700" onClick={() => toast.info(`编辑 ${r.patient} 的体征记录`)}>
                      编辑
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
