import { useState } from 'react';
import {
  ClipboardList,
  Save,
  Printer,
  Plus,
  Calendar,
  User,
  FileText,
  Clock,
  CheckCircle,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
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

interface HandoverRecord {
  id: string;
  date: string;
  shift: string;
  handoverNurse: string;
  handoverNurseId: string;
  takeoverNurse: string;
  takeoverNurseId: string;
  content: string;
  patientSummary: string;
  equipmentStatus: string;
  medicationNotes: string;
  status: 'draft' | 'confirmed';
}

const SEED_HANDOVERS: HandoverRecord[] = [
  {
    id: 'HB2024012201',
    date: '2024-01-22',
    shift: '白班 → 夜班',
    handoverNurse: '张护士',
    handoverNurseId: 'n001',
    takeoverNurse: '李护士',
    takeoverNurseId: 'n002',
    content: '本班共收治患者8人，其中危重3人、病重4人、稳定1人。新入2人，转出1人，病情变化2人。',
    patientSummary:
      'ICU-01 王建国：重症肺炎，呼吸机参数：FiO2 60%，PEEP 8cmH2O，潮气量450ml。血压需去甲肾上腺素0.3μg/kg/min维持。\n' +
      'ICU-03 张秀兰：感染性休克，CRRT治疗中，滤器使用12小时，超滤率200ml/h。\n' +
      'ICU-08 周雪梅：产后大出血DIC，输注红细胞4U、血浆800ml，生命体征趋于稳定。',
    equipmentStatus: '8台呼吸机均正常运行，3台监护仪正常，2台CRRT机正常。',
    medicationNotes: 'ICU-01去甲肾上腺素需密切监测血压；ICU-03抗生素按q8h给药。',
    status: 'confirmed',
  },
  {
    id: 'HB2024012102',
    date: '2024-01-21',
    shift: '夜班 → 白班',
    handoverNurse: '王护士',
    handoverNurseId: 'n003',
    takeoverNurse: '张护士',
    takeoverNurseId: 'n001',
    content: '夜间患者病情总体平稳，ICU-02急性心梗患者凌晨2时出现室速一次，经处理后恢复窦律。',
    patientSummary:
      'ICU-02 李仁杰：PCI术后，凌晨2:15突发室速，给予利多卡因50mg静推后转复。目前心率90次/分，血压120/70mmHg。\n' +
      'ICU-05 赵志强：脑出血术后，GCS评分10分，颅内压正常范围。\n' +
      '其余患者夜间病情平稳。',
    equipmentStatus: '设备运行正常，无报警。',
    medicationNotes: 'ICU-02利多卡因1mg/min静脉维持，注意监测心律。',
    status: 'confirmed',
  },
  {
    id: 'HB2024012101',
    date: '2024-01-21',
    shift: '白班 → 夜班',
    handoverNurse: '张护士',
    handoverNurseId: 'n001',
    takeoverNurse: '王护士',
    takeoverNurseId: 'n003',
    content: '白班共7名患者，新入ICU-08周雪梅（产后大出血），立即启动大量输血方案。',
    patientSummary: 'ICU-08 周雪梅：产后大出血，失血性休克，已输注红细胞6U、血浆1000ml、血小板1治疗量。\n其余患者病情稳定。',
    equipmentStatus: '设备正常。',
    medicationNotes: 'ICU-08持续泵入垂体后叶素。',
    status: 'confirmed',
  },
];

export default function IcuHandoverPage() {
  const [records, setRecords] = useIcuStorage<HandoverRecord[]>(
    'icu_handovers',
    SEED_HANDOVERS
  );
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    shift: '白班 → 夜班',
    handoverNurse: '',
    handoverNurseId: '',
    takeoverNurse: '',
    takeoverNurseId: '',
    content: '',
    patientSummary: '',
    equipmentStatus: '',
    medicationNotes: '',
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRecords = records.filter((r) => r.date === todayStr);

  const handleHandoverNurseChange = (nurse: NurseItem) => {
    setForm((f) => ({ ...f, handoverNurse: nurse.name, handoverNurseId: nurse.id }));
  };

  const handleTakeoverNurseChange = (nurse: NurseItem) => {
    setForm((f) => ({ ...f, takeoverNurse: nurse.name, takeoverNurseId: nurse.id }));
  };

  const handleSave = () => {
    if (!form.handoverNurse || !form.takeoverNurse) {
      toast.error('请选择交班护士和接班护士');
      return;
    }
    if (!form.content.trim()) {
      toast.error('请填写交班内容');
      return;
    }
    const newRecord: HandoverRecord = {
      id: `HB${Date.now().toString().slice(-10)}`,
      date: todayStr,
      shift: form.shift,
      handoverNurse: form.handoverNurse,
      handoverNurseId: form.handoverNurseId,
      takeoverNurse: form.takeoverNurse,
      takeoverNurseId: form.takeoverNurseId,
      content: form.content,
      patientSummary: form.patientSummary,
      equipmentStatus: form.equipmentStatus,
      medicationNotes: form.medicationNotes,
      status: 'confirmed',
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowForm(false);
    setForm({
      shift: '白班 → 夜班',
      handoverNurse: '',
      handoverNurseId: '',
      takeoverNurse: '',
      takeoverNurseId: '',
      content: '',
      patientSummary: '',
      equipmentStatus: '',
      medicationNotes: '',
    });
    toast.success('交接班记录已保存');
  };

  const handlePrint = (record: HandoverRecord) => {
    toast.success(`正在打印 ${record.date} ${record.shift} 交班记录`);
  };

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    toast.success('交班记录已删除');
  };

  const stats = {
    total: records.length,
    today: todayRecords.length,
    confirmed: records.filter((r) => r.status === 'confirmed').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ICU 交班记录</h1>
            <p className="text-sm text-slate-500">护理交接班管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success('交班模板已加载')}>
            <FileText className="w-4 h-4 mr-1" /> 使用模板
          </Button>
          <Button size="sm" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新建交班
          </Button>
        </div>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">累计交班</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">今日交班</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{stats.today}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500">已确认</div>
            <div className="text-2xl font-bold text-purple-600 mt-1">{stats.confirmed}</div>
          </CardContent>
        </Card>
      </div>

      {/* 交班表单 */}
      {showForm && (
        <Card className="overflow-hidden border-2 border-indigo-200">
          <CardHeader className="pb-3 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              新建交班记录
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">
                  <Calendar className="w-3 h-3 inline mr-1" />
                  交班日期
                </Label>
                <Input value={todayStr} readOnly className="bg-slate-50" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">班次</Label>
                <select
                  className="w-full h-9 px-3 rounded-md border border-slate-300 text-sm bg-white"
                  value={form.shift}
                  onChange={(e) => setForm((f) => ({ ...f, shift: e.target.value }))}
                >
                  <option>白班 → 夜班</option>
                  <option>夜班 → 白班</option>
                  <option>白班 → 中班</option>
                  <option>中班 → 夜班</option>
                </select>
              </div>
              <div className="space-y-1.5" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">
                  <User className="w-3 h-3 inline mr-1" />
                  交班护士
                </Label>
                <NurseSelect
                  value={form.handoverNurseId}
                  onChange={handleHandoverNurseChange}
                  placeholder="请选择交班护士"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">
                  <User className="w-3 h-3 inline mr-1" />
                  接班护士
                </Label>
                <NurseSelect
                  value={form.takeoverNurseId}
                  onChange={handleTakeoverNurseChange}
                  placeholder="请选择接班护士"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">交班内容（患者病情汇总）</Label>
              <Textarea
                rows={4}
                placeholder="请输入本班患者总体情况、新入/转出/病情变化等..."
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm">重点患者交接</Label>
              <Textarea
                rows={6}
                placeholder="请逐床说明重点患者的病情、治疗、护理要点..."
                value={form.patientSummary}
                onChange={(e) => setForm((f) => ({ ...f, patientSummary: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">设备状态</Label>
                <Textarea
                  rows={3}
                  placeholder="呼吸机、监护仪、CRRT机等设备运行情况..."
                  value={form.equipmentStatus}
                  onChange={(e) => setForm((f) => ({ ...f, equipmentStatus: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">用药注意事项</Label>
                <Textarea
                  rows={3}
                  placeholder="特殊药物、滴速、监测要求..."
                  value={form.medicationNotes}
                  onChange={(e) => setForm((f) => ({ ...f, medicationNotes: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>
                取消
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" /> 保存交班记录
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 交班记录列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            交班记录历史
            <Badge variant="secondary" className="ml-2 text-xs">共 {records.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>记录号</TableHead>
                <TableHead>日期</TableHead>
                <TableHead>班次</TableHead>
                <TableHead>交班护士</TableHead>
                <TableHead>接班护士</TableHead>
                <TableHead>内容摘要</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.shift}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.handoverNurse}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.takeoverNurse}</TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[300px]">
                    <div className="truncate">{r.content}</div>
                  </TableCell>
                  <TableCell>
                    {r.status === 'confirmed' ? (
                      <Badge className="text-xs bg-emerald-100 text-emerald-700">
                        <CheckCircle className="w-3 h-3 mr-0.5" />
                        已确认
                      </Badge>
                    ) : (
                      <Badge className="text-xs bg-amber-100 text-amber-700">
                        <Clock className="w-3 h-3 mr-0.5" />
                        草稿
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handlePrint(r)}
                      >
                        <Printer className="w-3 h-3 mr-0.5" /> 打印
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(r.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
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
