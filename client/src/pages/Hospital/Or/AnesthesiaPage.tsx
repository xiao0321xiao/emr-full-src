import { useState } from 'react';
import {
  FileText,
  Plus,
  User,
  Heart,
  Activity,
  Thermometer,
  Pill,
  Droplets,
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

const PATIENT_INFO = {
  name: '张大爷',
  age: 72,
  gender: '男',
  bed: 'OR-01',
  surgery: '冠状动脉旁路移植术',
  surgeon: '王主任',
  anesthesiologist: '李麻醉师',
  asaLevel: 'III级',
  allergy: '青霉素过敏',
  history: '高血压病史10年，糖尿病5年，冠心病3年',
  airway: 'Mallampati II级，张口度3指',
};

const VITAL_RECORDS = [
  { time: '08:30', hr: 78, sbp: 135, dbp: 85, spo2: 98, rr: 18, temp: 36.5, depth: '清醒', drug: '咪达唑仑2mg', infusion: '林格氏液200ml', urine: '-', remark: '入室，开放静脉通路' },
  { time: '08:45', hr: 75, sbp: 130, dbp: 80, spo2: 99, rr: 16, temp: 36.4, depth: '镇静', drug: '丙泊酚100mg+舒芬太尼20μg', infusion: '林格氏液300ml', urine: '-', remark: '诱导完成，气管插管' },
  { time: '09:00', hr: 70, sbp: 120, dbp: 75, spo2: 100, rr: 12, temp: 36.3, depth: '全麻', drug: '罗库溴铵50mg', infusion: '林格氏液400ml', urine: '-', remark: '切皮' },
  { time: '09:30', hr: 72, sbp: 125, dbp: 78, spo2: 100, rr: 12, temp: 36.1, depth: '全麻', drug: '-', infusion: '林格氏液500ml', urine: '50ml', remark: '手术进行中' },
  { time: '10:00', hr: 75, sbp: 128, dbp: 80, spo2: 99, rr: 12, temp: 35.9, depth: '全麻', drug: '七氟烷1.5%', infusion: '红细胞悬液2U', urine: '100ml', remark: '搭桥进行中' },
  { time: '10:30', hr: 80, sbp: 130, dbp: 82, spo2: 99, rr: 12, temp: 35.8, depth: '全麻', drug: '-', infusion: '林格氏液800ml', urine: '150ml', remark: '血流动力学稳定' },
  { time: '11:00', hr: 78, sbp: 125, dbp: 78, spo2: 100, rr: 12, temp: 36.0, depth: '全麻', drug: '新斯的明2mg', infusion: '林格氏液1000ml', urine: '200ml', remark: '关胸，拮抗肌松' },
  { time: '11:30', hr: 82, sbp: 132, dbp: 85, spo2: 99, rr: 16, temp: 36.2, depth: '苏醒期', drug: '-', infusion: '累计1200ml', urine: '250ml', remark: '自主呼吸恢复，准备拔管' },
];

const DRUG_RECORDS = [
  { name: '咪达唑仑', dose: '2mg', route: '静推', time: '08:35', admin: '李麻醉师' },
  { name: '丙泊酚', dose: '150mg', route: '静推', time: '08:40', admin: '李麻醉师' },
  { name: '舒芬太尼', dose: '25μg', route: '静推', time: '08:40', admin: '李麻醉师' },
  { name: '罗库溴铵', dose: '50mg', route: '静推', time: '08:45', admin: '李麻醉师' },
  { name: '七氟烷', dose: '1.5%', route: '吸入', time: '09:00-11:00', admin: '李麻醉师' },
  { name: '瑞芬太尼', dose: '0.1μg/kg/min', route: '静脉泵注', time: '09:00-11:00', admin: '李麻醉师' },
  { name: '新斯的明', dose: '2mg', route: '静推', time: '11:00', admin: '李麻醉师' },
  { name: '阿托品', dose: '0.5mg', route: '静推', time: '11:00', admin: '李麻醉师' },
];

export default function AnesthesiaPage() {
  const [showAddVitalDialog, setShowAddVitalDialog] = useState(false);
  const [showAddDrugDialog, setShowAddDrugDialog] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">麻醉记录单</h1>
            <p className="text-sm text-slate-500">术中生命体征监测 · 麻醉用药记录</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAddDrugDialog(true)}>
            <Pill className="w-4 h-4 mr-1" />
            追加用药
          </Button>
          <Button size="sm" onClick={() => setShowAddVitalDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增记录
          </Button>
        </div>
      </div>

      {/* 患者基本信息栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <User className="w-7 h-7 text-blue-600" />
            </div>
            <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-3 min-w-[400px]">
              <div>
                <div className="text-xs text-slate-400">患者姓名</div>
                <div className="text-sm font-medium text-slate-800">{PATIENT_INFO.name}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">性别 / 年龄</div>
                <div className="text-sm font-medium text-slate-800">{PATIENT_INFO.gender} / {PATIENT_INFO.age}岁</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">手术间</div>
                <div className="text-sm font-medium text-slate-800">{PATIENT_INFO.bed}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">手术名称</div>
                <div className="text-sm font-medium text-slate-800">{PATIENT_INFO.surgery}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">主刀医生</div>
                <div className="text-sm text-slate-600">{PATIENT_INFO.surgeon}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">麻醉医生</div>
                <div className="text-sm text-slate-600">{PATIENT_INFO.anesthesiologist}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">ASA分级</div>
                <Badge className="text-xs bg-amber-500">{PATIENT_INFO.asaLevel}</Badge>
              </div>
              <div>
                <div className="text-xs text-slate-400">过敏史</div>
                <div className="text-sm text-red-500">{PATIENT_INFO.allergy}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 麻醉前评估 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            麻醉前评估
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex">
                <div className="w-24 text-sm text-slate-500 flex-shrink-0">ASA分级：</div>
                <div className="text-sm text-slate-800 font-medium">{PATIENT_INFO.asaLevel}（严重系统性疾病，有功能受限）</div>
              </div>
              <div className="flex">
                <div className="w-24 text-sm text-slate-500 flex-shrink-0">过敏史：</div>
                <div className="text-sm text-red-600">{PATIENT_INFO.allergy}</div>
              </div>
              <div className="flex">
                <div className="w-24 text-sm text-slate-500 flex-shrink-0">既往病史：</div>
                <div className="text-sm text-slate-700">{PATIENT_INFO.history}</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex">
                <div className="w-24 text-sm text-slate-500 flex-shrink-0">气道评估：</div>
                <div className="text-sm text-slate-700">{PATIENT_INFO.airway}</div>
              </div>
              <div className="flex">
                <div className="w-24 text-sm text-slate-500 flex-shrink-0">牙齿情况：</div>
                <div className="text-sm text-slate-700">部分缺牙，无松动，无义齿</div>
              </div>
              <div className="flex">
                <div className="w-24 text-sm text-slate-500 flex-shrink-0">评估意见：</div>
                <div className="text-sm text-slate-700">可耐受全麻手术，术中需加强循环管理</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 生命体征趋势图 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-500" />
            生命体征趋势
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-4">
            {/* 心率 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">心率 (bpm)</span>
                <span className="text-xs text-slate-400">60-100</span>
              </div>
              <div className="h-24 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1 gap-0.5">
                {VITAL_RECORDS.map((r, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-red-400 rounded-t transition-all hover:bg-red-500"
                    style={{ height: `${Math.min((r.hr / 150) * 100, 100)}%` }}
                    title={`${r.time}: ${r.hr} bpm`}
                  />
                ))}
              </div>
            </div>
            {/* 血压 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">血压 (mmHg)</span>
                <span className="text-xs text-slate-400">90-140 / 60-90</span>
              </div>
              <div className="h-24 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1 gap-0.5">
                {VITAL_RECORDS.map((r, i) => (
                  <div key={i} className="flex-1 flex flex-col gap-0.5 items-center">
                    <div
                      className="w-full bg-blue-500 rounded-t"
                      style={{ height: `${(r.sbp / 200) * 100}%` }}
                      title={`${r.time}: 收缩压 ${r.sbp}`}
                    />
                    <div
                      className="w-full bg-blue-300"
                      style={{ height: `${((r.dbp - 40) / 200) * 100}%` }}
                      title={`${r.time}: 舒张压 ${r.dbp}`}
                    />
                  </div>
                ))}
              </div>
            </div>
            {/* 血氧 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">血氧饱和度 (%)</span>
                <span className="text-xs text-slate-400">≥95</span>
              </div>
              <div className="h-24 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1 gap-0.5">
                {VITAL_RECORDS.map((r, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-emerald-500 rounded-t"
                    style={{ height: `${((r.spo2 - 80) / 20) * 100}%` }}
                    title={`${r.time}: ${r.spo2}%`}
                  />
                ))}
              </div>
            </div>
            {/* 体温 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">体温 (°C)</span>
                <span className="text-xs text-slate-400">36.0-37.2</span>
              </div>
              <div className="h-24 bg-slate-50 rounded border border-slate-200 relative flex items-end p-1 gap-0.5">
                {VITAL_RECORDS.map((r, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-amber-500 rounded-t"
                    style={{ height: `${((r.temp - 34) / 4) * 100}%` }}
                    title={`${r.time}: ${r.temp}°C`}
                  />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 麻醉记录单表格 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            麻醉记录单
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1200px]">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500 w-16">时间</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">心率</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">血压</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">血氧</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">呼吸</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">体温</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">麻醉深度</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">用药</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">输液</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">尿量</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">备注</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {VITAL_RECORDS.map((record, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="px-2 py-2 font-mono text-xs text-slate-600">{record.time}</td>
                  <td className="px-2 py-2 text-center text-slate-700">{record.hr}</td>
                  <td className="px-2 py-2 text-center text-slate-700">{record.sbp}/{record.dbp}</td>
                  <td className="px-2 py-2 text-center text-slate-700">{record.spo2}%</td>
                  <td className="px-2 py-2 text-center text-slate-700">{record.rr}</td>
                  <td className="px-2 py-2 text-center text-slate-700">{record.temp}</td>
                  <td className="px-2 py-2 text-center">
                    <Badge variant="outline" className="text-xs">{record.depth}</Badge>
                  </td>
                  <td className="px-2 py-2 text-xs text-slate-600">{record.drug}</td>
                  <td className="px-2 py-2 text-xs text-slate-600">{record.infusion}</td>
                  <td className="px-2 py-2 text-center text-xs text-slate-600">{record.urine}</td>
                  <td className="px-2 py-2 text-xs text-slate-500">{record.remark}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 麻醉用药记录 + 麻醉总结 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Pill className="w-4 h-4 text-purple-500" />
              麻醉用药记录
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">药名</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">剂量</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">给药方式</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">给药时间</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">给药人</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {DRUG_RECORDS.map((drug, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-800">{drug.name}</td>
                    <td className="px-3 py-2 text-center text-slate-600">{drug.dose}</td>
                    <td className="px-3 py-2 text-center text-slate-600">{drug.route}</td>
                    <td className="px-3 py-2 text-center text-slate-500 text-xs">{drug.time}</td>
                    <td className="px-3 py-2 text-xs text-slate-500">{drug.admin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              麻醉总结
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-400 mb-1">麻醉方式</div>
                <div className="text-sm text-slate-800">全身麻醉（静吸复合）+ 气管插管</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1">麻醉效果</div>
                <Badge className="text-xs bg-emerald-500">满意</Badge>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1">麻醉时间</div>
                <div className="text-sm text-slate-800">08:30 - 11:45 (3h15min)</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1">手术时间</div>
                <div className="text-sm text-slate-800">09:00 - 11:15 (2h15min)</div>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">术中并发症</div>
              <div className="text-sm text-slate-700">无明显并发症，血流动力学平稳</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">术后镇痛方案</div>
              <div className="text-sm text-slate-700">患者自控静脉镇痛（PCIA）：舒芬太尼100μg + 托烷司琼5mg + 生理盐水至100ml，背景剂量2ml/h，PCA剂量1ml，锁定时间15min</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">苏醒情况</div>
              <div className="text-sm text-slate-700">术后15分钟苏醒，呼之能应，肌力恢复，拔除气管导管后送PACU观察</div>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-end gap-2 h-11">
                <span className="text-xs text-slate-500 whitespace-nowrap leading-9">
                  麻醉医师签名：
                </span>
                <div className="flex-1 border-b-2 border-slate-700 h-10 min-w-[240px]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 新增记录弹窗 */}
      <Dialog open={showAddVitalDialog} onOpenChange={setShowAddVitalDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增生命体征记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">记录时间</Label>
                <Input className="h-9 text-sm" defaultValue="12:00" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">心率</Label>
                <Input className="h-9 text-sm" placeholder="bpm" />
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
                <Label className="text-xs">血氧饱和度</Label>
                <Input className="h-9 text-sm" placeholder="%" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">呼吸频率</Label>
                <Input className="h-9 text-sm" placeholder="次/分" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">体温</Label>
                <Input className="h-9 text-sm" placeholder="°C" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">麻醉深度</Label>
                <Select defaultValue="全麻">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="清醒">清醒</SelectItem>
                    <SelectItem value="镇静">镇静</SelectItem>
                    <SelectItem value="全麻">全麻</SelectItem>
                    <SelectItem value="苏醒期">苏醒期</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">用药</Label>
              <Input className="h-9 text-sm" placeholder="如：舒芬太尼10μg" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input className="h-9 text-sm" placeholder="备注说明" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddVitalDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddVitalDialog(false)}>保存记录</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 追加用药弹窗 */}
      <Dialog open={showAddDrugDialog} onOpenChange={setShowAddDrugDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>追加麻醉用药</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">药品名称</Label>
              <Select defaultValue="丙泊酚">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="丙泊酚">丙泊酚</SelectItem>
                  <SelectItem value="舒芬太尼">舒芬太尼</SelectItem>
                  <SelectItem value="瑞芬太尼">瑞芬太尼</SelectItem>
                  <SelectItem value="罗库溴铵">罗库溴铵</SelectItem>
                  <SelectItem value="咪达唑仑">咪达唑仑</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">剂量</Label>
                <Input className="h-9 text-sm" placeholder="如：50mg" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">给药方式</Label>
                <Select defaultValue="静推">
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="静推">静推</SelectItem>
                    <SelectItem value="静脉泵注">静脉泵注</SelectItem>
                    <SelectItem value="吸入">吸入</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">给药时间</Label>
              <Input className="h-9 text-sm" defaultValue="12:00" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDrugDialog(false)}>取消</Button>
            <Button onClick={() => setShowAddDrugDialog(false)}>确认给药</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
