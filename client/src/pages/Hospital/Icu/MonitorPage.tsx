import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import {
  Activity,
  Heart,
  Thermometer,
  Droplets,
  Plus,
  User,
  AlertTriangle,
  Clock,
  Inbox,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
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
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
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
import { NurseSelect } from '@client/src/components/selectors';
import type { NurseItem } from '@client/src/components/selectors';
import { useIcuStorage } from './hooks/useIcuStorage';

interface IcuPatient {
  id: string;
  no: string;
  name: string;
  age: number;
  gender: string;
  level: 'critical' | 'serious' | 'stable';
  diagnosis: string;
}

interface MonitorRecord {
  id: string;
  patientId: string;
  time: string;
  hr: number;
  sbp: number;
  dbp: number;
  spo2: number;
  rr: number;
  temp: number;
  consciousness: string;
  recorderId: string;
  recorderName: string;
}

// 种子患者数据
const SEED_PATIENTS: IcuPatient[] = [
  { id: 'seed_p1', no: 'ICU-01', name: '王建国', age: 65, gender: '男', level: 'critical', diagnosis: '重症肺炎 呼吸衰竭' },
  { id: 'seed_p2', no: 'ICU-02', name: '李秀英', age: 58, gender: '女', level: 'serious', diagnosis: '急性心肌梗死 术后' },
  { id: 'seed_p3', no: 'ICU-03', name: '张志明', age: 72, gender: '男', level: 'critical', diagnosis: '脑出血 术后监护' },
  { id: 'seed_p4', no: 'ICU-04', name: '刘桂芳', age: 60, gender: '女', level: 'serious', diagnosis: '感染性休克' },
  { id: 'seed_p5', no: 'ICU-05', name: '陈大海', age: 55, gender: '男', level: 'stable', diagnosis: '腹部大手术后 复苏期' },
];

// 种子监护记录（为每位患者生成一组近期记录）
const SEED_RECORDS: MonitorRecord[] = (() => {
  const records: MonitorRecord[] = [];
  const patients = SEED_PATIENTS;
  const now = new Date();
  for (const p of patients) {
    const baseHr = p.level === 'critical' ? 110 : p.level === 'serious' ? 95 : 80;
    const baseSbp = p.level === 'critical' ? 160 : p.level === 'serious' ? 140 : 125;
    const baseDbp = p.level === 'critical' ? 95 : p.level === 'serious' ? 85 : 75;
    const baseSpo2 = p.level === 'critical' ? 92 : p.level === 'serious' ? 95 : 98;
    const baseRr = p.level === 'critical' ? 28 : p.level === 'serious' ? 22 : 18;
    const baseTemp = p.level === 'critical' ? 38.5 : p.level === 'serious' ? 37.5 : 36.8;
    for (let i = 0; i < 12; i++) {
      const t = new Date(now.getTime() - i * 30 * 60 * 1000);
      const timeStr = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
      records.push({
        id: `seed_r_${p.id}_${i}`,
        patientId: p.id,
        time: timeStr,
        hr: baseHr + Math.floor(Math.random() * 15) - 7,
        sbp: baseSbp + Math.floor(Math.random() * 20) - 10,
        dbp: baseDbp + Math.floor(Math.random() * 10) - 5,
        spo2: baseSpo2 + Math.floor(Math.random() * 4) - 2,
        rr: baseRr + Math.floor(Math.random() * 6) - 3,
        temp: Number((baseTemp + Math.random() * 0.6 - 0.3).toFixed(1)),
        consciousness: p.level === 'stable' ? '清醒' : p.level === 'serious' ? '嗜睡' : '昏睡',
        recorderId: 'nurse_seed',
        recorderName: 'ICU护士',
      });
    }
  }
  return records;
})();

export default function MonitorPage() {
  const [patients, setPatients] = useIcuStorage<IcuPatient[]>('icu_monitor_patients', SEED_PATIENTS);
  const [records, setRecords] = useIcuStorage<MonitorRecord[]>('icu_monitor_records', SEED_RECORDS);
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAddPatientDialog, setShowAddPatientDialog] = useState(false);

  // 新增监护记录表单
  const [form, setForm] = useState({
    hr: '',
    sbp: '',
    dbp: '',
    spo2: '',
    rr: '',
    temp: '',
    consciousness: '清醒',
    recorderId: '',
    recorderName: '',
  });

  // 新增患者表单
  const [patientForm, setPatientForm] = useState({
    patientId: '',
    no: '',
    name: '',
    age: '',
    gender: '男',
    level: 'stable' as 'critical' | 'serious' | 'stable',
    diagnosis: '',
  });

  // 默认选中第一个患者
  useEffect(() => {
    if (patients.length > 0 && !selectedPatient) {
      setSelectedPatient(patients[0].id);
    }
  }, [patients, selectedPatient]);

  const patientRecords = records
    .filter((r) => r.patientId === selectedPatient)
    .sort((a, b) => b.time.localeCompare(a.time));

  const selectedPatientInfo = patients.find((p) => p.id === selectedPatient);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'border-red-400 bg-red-50';
      case 'serious': return 'border-orange-400 bg-orange-50';
      case 'stable': return 'border-emerald-400 bg-emerald-50';
      default: return 'border-slate-300 bg-white';
    }
  };

  const handleAddPatient = () => {
    if (!patientForm.name || !patientForm.no) {
      toast.error('请填写床号和姓名');
      return;
    }
    const newPatient: IcuPatient = {
      id: `pat_${Date.now()}`,
      no: patientForm.no,
      name: patientForm.name,
      age: Number(patientForm.age) || 0,
      gender: patientForm.gender,
      level: patientForm.level,
      diagnosis: patientForm.diagnosis,
    };
    setPatients((prev) => [...prev, newPatient]);
    setSelectedPatient(newPatient.id);
    setPatientForm({ patientId: '', no: '', name: '', age: '', gender: '男', level: 'stable', diagnosis: '' });
    setShowAddPatientDialog(false);
    toast.success('患者已添加');
  };

  const handleAddRecord = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (!form.recorderId) {
      toast.error('请选择记录人');
      return;
    }
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newRecord: MonitorRecord = {
      id: `rec_${Date.now()}`,
      patientId: selectedPatient,
      time: timeStr,
      hr: Number(form.hr) || 0,
      sbp: Number(form.sbp) || 0,
      dbp: Number(form.dbp) || 0,
      spo2: Number(form.spo2) || 0,
      rr: Number(form.rr) || 0,
      temp: Number(form.temp) || 36.5,
      consciousness: form.consciousness,
      recorderId: form.recorderId,
      recorderName: form.recorderName,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setForm({ hr: '', sbp: '', dbp: '', spo2: '', rr: '', temp: '', consciousness: '清醒', recorderId: '', recorderName: '' });
    setShowAddDialog(false);
    toast.success('监护记录已保存');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">监护记录</h1>
            <p className="text-sm text-slate-500">生命体征监测 · 监护记录单</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAddPatientDialog(true)}>
            <UserPlus className="w-4 h-4 mr-1" />
            新增患者
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)} disabled={patients.length === 0}>
            <Plus className="w-4 h-4 mr-1" />
            新增监护记录
          </Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3">
          {patients.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">暂无患者，请先添加患者</p>
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {patients.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPatient(p.id)}
                  className={`flex-shrink-0 min-w-[120px] p-2.5 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${selectedPatient === p.id
                    ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                    : getLevelColor(p.level)
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                      <User className="w-3.5 h-3.5 text-slate-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-800">{p.name}</div>
                      <div className="text-[10px] text-slate-500">{p.no} · {formatAge(p.age)}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{p.diagnosis || '暂无诊断'}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 患者基本信息 + 当前生命体征 */}
      {selectedPatientInfo && (
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-slate-800">{selectedPatientInfo.name}</div>
                  <div className="text-xs text-slate-500">
                    {selectedPatientInfo.no} · {formatAge(selectedPatientInfo.age)} · {selectedPatientInfo.diagnosis || '暂无诊断'}
                  </div>
                </div>
              </div>
              <div className="flex-1 flex gap-3 flex-wrap justify-end">
                <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-lg">
                  <Heart className="w-5 h-5 text-red-500" />
                  <div>
                    <div className="text-lg font-bold text-red-600">
                      {patientRecords[0]?.hr || '—'}
                    </div>
                    <div className="text-[10px] text-slate-400">心率 bpm</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg">
                  <Activity className="w-5 h-5 text-blue-500" />
                  <div>
                    <div className="text-lg font-bold text-blue-600">
                      {patientRecords[0] ? `${patientRecords[0].sbp}/${patientRecords[0].dbp}` : '—'}
                    </div>
                    <div className="text-[10px] text-slate-400">血压 mmHg</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-lg">
                  <Droplets className="w-5 h-5 text-emerald-500" />
                  <div>
                    <div className="text-lg font-bold text-emerald-600">
                      {patientRecords[0] ? `${patientRecords[0].spo2}%` : '—'}
                    </div>
                    <div className="text-[10px] text-slate-400">血氧饱和度</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-amber-50 px-3 py-2 rounded-lg">
                  <Thermometer className="w-5 h-5 text-amber-500" />
                  <div>
                    <div className="text-lg font-bold text-amber-600">
                      {patientRecords[0] ? `${patientRecords[0].temp}°` : '—'}
                    </div>
                    <div className="text-[10px] text-slate-400">体温</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 生命体征趋势图（只有在有记录时显示）*/}
      {selectedPatient && patientRecords.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              生命体征趋势（最近记录）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 心率趋势 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-red-500" />
                    心率趋势 (bpm)
                  </span>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span>正常：60-100</span>
                  </div>
                </div>
                <div className="h-32 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1">
                  <div className="absolute left-0 top-1 bottom-1 w-8 text-[10px] text-slate-400 flex flex-col justify-between text-right pr-1">
                    <span>140</span>
                    <span>100</span>
                    <span>60</span>
                  </div>
                  <div className="flex-1 ml-8 h-full flex items-end gap-0.5">
                    {patientRecords.slice(0, 24).reverse().map((v, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-red-400/80 rounded-t transition-all hover:bg-red-500"
                        style={{ height: `${Math.min((v.hr / 140) * 100, 100)}%` }}
                        title={`${v.hr} bpm`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 血压趋势 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-blue-500" />
                    血压趋势 (mmHg)
                  </span>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded-full" />收缩压</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-300 rounded-full" />舒张压</span>
                  </div>
                </div>
                <div className="h-32 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1">
                  <div className="absolute left-0 top-1 bottom-1 w-8 text-[10px] text-slate-400 flex flex-col justify-between text-right pr-1">
                    <span>180</span>
                    <span>120</span>
                    <span>60</span>
                  </div>
                  <div className="flex-1 ml-8 h-full flex items-end gap-0.5">
                    {patientRecords.slice(0, 24).reverse().map((v, i) => (
                      <div key={i} className="flex-1 flex flex-col gap-px items-center">
                        <div
                          className="w-full bg-blue-500 rounded-t"
                          style={{ height: `${Math.min((v.sbp / 180) * 100, 100)}%` }}
                          title={`收缩压 ${v.sbp}`}
                        />
                        <div
                          className="w-full bg-blue-300"
                          style={{ height: `${Math.min((v.dbp / 180) * 100, 100)}%` }}
                          title={`舒张压 ${v.dbp}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 血氧趋势 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-emerald-500" />
                    血氧饱和度趋势 (%)
                  </span>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span>正常：≥95</span>
                  </div>
                </div>
                <div className="h-32 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1">
                  <div className="absolute left-0 top-1 bottom-1 w-8 text-[10px] text-slate-400 flex flex-col justify-between text-right pr-1">
                    <span>100</span>
                    <span>95</span>
                    <span>90</span>
                  </div>
                  <div className="flex-1 ml-8 h-full flex items-end gap-0.5">
                    {patientRecords.slice(0, 24).reverse().map((v, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-emerald-500/80 rounded-t transition-all hover:bg-emerald-600"
                        style={{ height: `${Math.max(Math.min(((v.spo2 - 85) / 15) * 100, 100), 5)}%` }}
                        title={`${v.spo2}%`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 体温趋势 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-amber-500" />
                    体温趋势 (°C)
                  </span>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span>正常：36-37.3</span>
                  </div>
                </div>
                <div className="h-32 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1">
                  <div className="absolute left-0 top-1 bottom-1 w-8 text-[10px] text-slate-400 flex flex-col justify-between text-right pr-1">
                    <span>39</span>
                    <span>37.5</span>
                    <span>36</span>
                  </div>
                  <div className="flex-1 ml-8 h-full flex items-end gap-0.5">
                    {patientRecords.slice(0, 24).reverse().map((v, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-t transition-all ${v.temp > 38 ? 'bg-red-500' : v.temp > 37.3 ? 'bg-amber-500' : 'bg-emerald-400'}`}
                        style={{ height: `${Math.max(Math.min(((v.temp - 35) / 4) * 100, 100), 5)}%` }}
                        title={`${v.temp}°C`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 监护记录表格 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            监护记录单
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {patientRecords.length} 条记录
            </Badge>
          </CardTitle>
        </CardHeader>
        {!selectedPatient ? (
          <div className="p-12 text-center text-slate-400">
            <AlertTriangle className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>请先选择患者</p>
          </div>
        ) : patientRecords.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Inbox className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>暂无监护记录</p>
            <p className="text-xs mt-1">点击右上角"新增监护记录"开始录入</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-20">时间</TableHead>
                  <TableHead className="text-center">心率</TableHead>
                  <TableHead className="text-center">收缩压</TableHead>
                  <TableHead className="text-center">舒张压</TableHead>
                  <TableHead className="text-center">血氧饱和度</TableHead>
                  <TableHead className="text-center">呼吸频率</TableHead>
                  <TableHead className="text-center">体温</TableHead>
                  <TableHead className="text-center">意识状态</TableHead>
                  <TableHead>记录人</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patientRecords.map((record) => (
                  <TableRow key={record.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-sm text-slate-600">{record.time}</TableCell>
                    <TableCell className="text-center text-slate-700">{record.hr}</TableCell>
                    <TableCell className="text-center text-slate-700">{record.sbp}</TableCell>
                    <TableCell className="text-center text-slate-700">{record.dbp}</TableCell>
                    <TableCell className="text-center">
                      <span className={record.spo2 < 95 ? 'text-red-600 font-medium' : 'text-slate-700'}>
                        {record.spo2}%
                      </span>
                    </TableCell>
                    <TableCell className="text-center text-slate-700">{record.rr}</TableCell>
                    <TableCell className="text-center">
                      <span className={record.temp > 38 ? 'text-red-600 font-medium' : record.temp > 37.3 ? 'text-amber-600' : 'text-slate-700'}>
                        {record.temp}°C
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="text-xs">
                        {record.consciousness}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">{record.recorderName}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* 新增患者弹窗 */}
      <Dialog open={showAddPatientDialog} onOpenChange={setShowAddPatientDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增患者</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">床号</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如 ICU-01"
                  value={patientForm.no}
                  onChange={(e) => setPatientForm({ ...patientForm, no: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">姓名</Label>
                <PatientSelect
                  value={patientForm.patientId || ''}
                  onChange={(p: Patient) => {
                    setPatientForm({
                      ...patientForm,
                      patientId: p.id,
                      name: p.name,
                      age: p.age ? String(p.age) : patientForm.age,
                      gender: p.gender || patientForm.gender,
                    });
                  }}
                  allowCreate
                  placeholder="搜索或输入患者姓名"
                  patientType="inpatient"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">年龄</Label>
                <Input
                  className="h-9 text-sm"
                  type="number"
                  placeholder="年龄"
                  value={patientForm.age}
                  onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">性别</Label>
                <Select value={patientForm.gender} onValueChange={(v) => setPatientForm({ ...patientForm, gender: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">病情等级</Label>
              <Select
                value={patientForm.level}
                onValueChange={(v) => setPatientForm({ ...patientForm, level: v as 'critical' | 'serious' | 'stable' })}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">危重</SelectItem>
                  <SelectItem value="serious">病重</SelectItem>
                  <SelectItem value="stable">平稳</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">诊断</Label>
              <Input
                className="h-9 text-sm"
                placeholder="入院诊断"
                value={patientForm.diagnosis}
                onChange={(e) => setPatientForm({ ...patientForm, diagnosis: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddPatientDialog(false)}>取消</Button>
            <Button onClick={handleAddPatient}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增记录弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增监护记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">患者</Label>
              <Select
                value={selectedPatient}
                onValueChange={setSelectedPatient}
                disabled={patients.length === 0}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="请选择患者" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}（{p.no}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">心率 (bpm)</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="心率"
                  type="number"
                  value={form.hr}
                  onChange={(e) => setForm({ ...form, hr: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">呼吸频率</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="次/分"
                  type="number"
                  value={form.rr}
                  onChange={(e) => setForm({ ...form, rr: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">收缩压</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="mmHg"
                  type="number"
                  value={form.sbp}
                  onChange={(e) => setForm({ ...form, sbp: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">舒张压</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="mmHg"
                  type="number"
                  value={form.dbp}
                  onChange={(e) => setForm({ ...form, dbp: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">血氧饱和度 (%)</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="95-100"
                  type="number"
                  value={form.spo2}
                  onChange={(e) => setForm({ ...form, spo2: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">体温 (°C)</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="36.5"
                  type="number"
                  step="0.1"
                  value={form.temp}
                  onChange={(e) => setForm({ ...form, temp: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">意识状态</Label>
              <Select value={form.consciousness} onValueChange={(v) => setForm({ ...form, consciousness: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="清醒">清醒</SelectItem>
                  <SelectItem value="嗜睡">嗜睡</SelectItem>
                  <SelectItem value="昏睡">昏睡</SelectItem>
                  <SelectItem value="浅昏迷">浅昏迷</SelectItem>
                  <SelectItem value="深昏迷">深昏迷</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">记录人（护士）</Label>
              <NurseSelect
                value={form.recorderId}
                onChange={(nurse: NurseItem) => {
                  setForm({ ...form, recorderId: nurse.id, recorderName: nurse.name });
                }}
                placeholder="请选择记录护士"
                allowCreate={true}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleAddRecord}>保存记录</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
