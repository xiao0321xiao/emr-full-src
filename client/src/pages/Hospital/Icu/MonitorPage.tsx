import { useState } from 'react';
import {
  Activity,
  Heart,
  Thermometer,
  Droplets,
  Plus,
  User,
  AlertTriangle,
  Clock,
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
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

const PATIENTS = [
  { no: 'ICU-01', name: '张大爷', age: 72, level: 'critical', diagnosis: '冠心病' },
  { no: 'ICU-02', name: '李阿姨', age: 65, level: 'critical', diagnosis: '重症肺炎' },
  { no: 'ICU-03', name: '王大爷', age: 78, level: 'serious', diagnosis: '脑梗塞' },
  { no: 'ICU-04', name: '赵阿姨', age: 58, level: 'critical', diagnosis: '感染性休克' },
  { no: 'ICU-05', name: '刘大爷', age: 68, level: 'serious', diagnosis: '心梗术后' },
  { no: 'ICU-06', name: '陈先生', age: 45, level: 'serious', diagnosis: '多发伤' },
  { no: 'ICU-07', name: '孙大爷', age: 70, level: 'serious', diagnosis: 'COPD加重' },
  { no: 'ICU-08', name: '周阿姨', age: 62, level: 'stable', diagnosis: '糖尿病酮症' },
];

// 生成模拟生命体征数据
const generateVitals = (baseHr: number, baseSbp: number, baseDbp: number, baseSpo2: number, count: number) => {
  const data = [];
  for (let i = 0; i < count; i++) {
    data.push({
      hr: baseHr + Math.floor(Math.random() * 15 - 7),
      sbp: baseSbp + Math.floor(Math.random() * 20 - 10),
      dbp: baseDbp + Math.floor(Math.random() * 10 - 5),
      spo2: Math.min(100, baseSpo2 + Math.floor(Math.random() * 4 - 2)),
      temp: Number((36.8 + Math.random() * 1 - 0.5).toFixed(1)),
      rr: 16 + Math.floor(Math.random() * 6 - 3),
    });
  }
  return data;
};

const MONITOR_RECORDS = [
  { time: '08:00', hr: 95, sbp: 135, dbp: 82, spo2: 97, rr: 20, temp: 37.2, consciousness: '嗜睡', recorder: '李护士' },
  { time: '09:00', hr: 98, sbp: 138, dbp: 85, spo2: 96, rr: 22, temp: 37.5, consciousness: '嗜睡', recorder: '李护士' },
  { time: '10:00', hr: 102, sbp: 142, dbp: 88, spo2: 95, rr: 24, temp: 37.8, consciousness: '昏睡', recorder: '王护士' },
  { time: '10:30', hr: 110, sbp: 150, dbp: 92, spo2: 94, rr: 26, temp: 38.0, consciousness: '昏睡', recorder: '王护士' },
  { time: '11:00', hr: 105, sbp: 145, dbp: 90, spo2: 95, rr: 24, temp: 37.9, consciousness: '昏睡', recorder: '李护士' },
  { time: '12:00', hr: 100, sbp: 140, dbp: 87, spo2: 96, rr: 22, temp: 37.7, consciousness: '嗜睡', recorder: '李护士' },
  { time: '13:00', hr: 96, sbp: 136, dbp: 84, spo2: 97, rr: 20, temp: 37.5, consciousness: '嗜睡', recorder: '赵护士' },
  { time: '14:00', hr: 92, sbp: 132, dbp: 80, spo2: 98, rr: 18, temp: 37.3, consciousness: '清醒', recorder: '赵护士' },
];

export default function MonitorPage() {
  const [selectedPatient, setSelectedPatient] = useState('ICU-01');
  const [showAddDialog, setShowAddDialog] = useState(false);

  const selectedPatientInfo = PATIENTS.find((p) => p.no === selectedPatient);
  const vitalsData = generateVitals(95, 135, 82, 96, 24);

  const maxHr = 140;
  const maxBp = 180;
  const maxTemp = 40;

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'border-red-400 bg-red-50';
      case 'serious': return 'border-orange-400 bg-orange-50';
      case 'stable': return 'border-emerald-400 bg-emerald-50';
      default: return 'border-slate-300 bg-white';
    }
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
        <Button size="sm" onClick={() => setShowAddDialog(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新增监护记录
        </Button>
      </div>

      {/* 患者选择栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {PATIENTS.map((p) => (
              <div
                key={p.no}
                onClick={() => setSelectedPatient(p.no)}
                className={`flex-shrink-0 min-w-[120px] p-2.5 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${selectedPatient === p.no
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
                    <div className="text-[10px] text-slate-500">{p.no} · {p.age}岁</div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 truncate">{p.diagnosis}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 患者基本信息 + 当前生命体征 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800">{selectedPatientInfo?.name}</div>
                <div className="text-xs text-slate-500">
                  {selectedPatientInfo?.no} · {selectedPatientInfo?.age}岁 · {selectedPatientInfo?.diagnosis}
                </div>
              </div>
            </div>
            <div className="flex-1 flex gap-3 flex-wrap justify-end">
              <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-lg">
                <Heart className="w-5 h-5 text-red-500" />
                <div>
                  <div className="text-lg font-bold text-red-600">98</div>
                  <div className="text-[10px] text-slate-400">心率 bpm</div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg">
                <Activity className="w-5 h-5 text-blue-500" />
                <div>
                  <div className="text-lg font-bold text-blue-600">135/85</div>
                  <div className="text-[10px] text-slate-400">血压 mmHg</div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-lg">
                <Droplets className="w-5 h-5 text-emerald-500" />
                <div>
                  <div className="text-lg font-bold text-emerald-600">97%</div>
                  <div className="text-[10px] text-slate-400">血氧饱和度</div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-amber-50 px-3 py-2 rounded-lg">
                <Thermometer className="w-5 h-5 text-amber-500" />
                <div>
                  <div className="text-lg font-bold text-amber-600">37.5°</div>
                  <div className="text-[10px] text-slate-400">体温</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 生命体征趋势图 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            生命体征趋势（24小时）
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
                {/* Y轴刻度 */}
                <div className="absolute left-0 top-1 bottom-1 w-8 text-[10px] text-slate-400 flex flex-col justify-between text-right pr-1">
                  <span>140</span>
                  <span>100</span>
                  <span>60</span>
                </div>
                <div className="flex-1 ml-8 h-full flex items-end gap-0.5">
                  {vitalsData.map((v, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-red-400/80 rounded-t transition-all hover:bg-red-500"
                      style={{ height: `${(v.hr / maxHr) * 100}%` }}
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
                  {vitalsData.map((v, i) => (
                    <div key={i} className="flex-1 flex flex-col gap-px items-center">
                      <div
                        className="w-full bg-blue-500 rounded-t"
                        style={{ height: `${(v.sbp / maxBp) * 100}%` }}
                        title={`收缩压 ${v.sbp}`}
                      />
                      <div
                        className="w-full bg-blue-300"
                        style={{ height: `${(v.dbp / maxBp) * 100}%` }}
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
                  {vitalsData.map((v, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-emerald-500/80 rounded-t transition-all hover:bg-emerald-600"
                      style={{ height: `${((v.spo2 - 85) / 15) * 100}%` }}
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
                  {vitalsData.map((v, i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-t transition-all ${v.temp > 38 ? 'bg-red-500' : v.temp > 37.3 ? 'bg-amber-500' : 'bg-emerald-400'}`}
                      style={{ height: `${((v.temp - 35) / 4) * 100}%` }}
                      title={`${v.temp}°C`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 监护记录表格 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            监护记录单
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {MONITOR_RECORDS.length} 条记录
            </Badge>
          </CardTitle>
        </CardHeader>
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
              {MONITOR_RECORDS.map((record, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50">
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
                  <TableCell className="text-sm text-slate-500">{record.recorder}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增记录弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>新增监护记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">患者</Label>
              <Select defaultValue={selectedPatient}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PATIENTS.map((p) => (
                    <SelectItem key={p.no} value={p.no}>{p.name}（{p.no}）</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">记录时间</Label>
              <Input className="h-9 text-sm" defaultValue="14:30" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">心率 (bpm)</Label>
                <Input className="h-9 text-sm" placeholder="心率" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">呼吸频率</Label>
                <Input className="h-9 text-sm" placeholder="次/分" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">收缩压</Label>
                <Input className="h-9 text-sm" placeholder="mmHg" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">舒张压</Label>
                <Input className="h-9 text-sm" placeholder="mmHg" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">血氧饱和度 (%)</Label>
                <Input className="h-9 text-sm" placeholder="95-100" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">体温 (°C)</Label>
                <Input className="h-9 text-sm" placeholder="36.5" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">意识状态</Label>
              <Select defaultValue="清醒">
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
              <Label className="text-xs">记录人</Label>
              <Input className="h-9 text-sm" defaultValue="李护士" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddDialog(false)}>保存记录</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
