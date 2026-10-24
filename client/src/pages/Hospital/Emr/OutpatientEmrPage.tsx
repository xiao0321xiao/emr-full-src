import { useState } from 'react';
import {
  FileText,
  Search,
  User,
  Plus,
  Save,
  Check,
  Clock,
  AlertCircle,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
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
  DialogClose,
} from '@client/src/components/ui/dialog';

interface OutpatientEmrRecord {
  id: string;
  patientName: string;
  patientId: string;
  gender: string;
  age: number;
  visitDate: string;
  dept: string;
  diagnosis: string;
  preliminaryDiagnosis: string;
  status: 'completed' | 'draft' | 'in-progress' | 'pending-review';
  doctor: string;
}

const INITIAL_OUTPATIENT_EMR: OutpatientEmrRecord[] = [];

interface EmrFormData {
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: string;
  preliminaryDiagnosis: string;
  diagnosis: string;
  treatmentPlan: string;
}

interface AuxCheckItem {
  id: string;
  name: string;
  category: string;
  checked: boolean;
  result: string;
  unit: string;
  isCustom?: boolean;
}

const AUX_CHECK_CATEGORIES: { category: string; items: { name: string; unit: string }[] }[] = [
  {
    category: '检验科',
    items: [
      { name: '血常规', unit: '' },
      { name: '尿常规', unit: '' },
      { name: '便常规+潜血', unit: '' },
      { name: '肝功能', unit: 'U/L' },
      { name: '肾功能', unit: 'μmol/L' },
      { name: '电解质', unit: 'mmol/L' },
      { name: '血糖', unit: 'mmol/L' },
      { name: '血脂', unit: 'mmol/L' },
      { name: '心肌酶谱', unit: 'U/L' },
      { name: '甲状腺功能', unit: '' },
      { name: '肿瘤标志物', unit: '' },
      { name: '凝血功能', unit: 's' },
      { name: '乙肝两对半', unit: '' },
      { name: '丙肝抗体', unit: '' },
      { name: '梅毒抗体', unit: '' },
      { name: 'HIV抗体', unit: '' },
      { name: '糖化血红蛋白', unit: '%' },
    ],
  },
  {
    category: '放射科',
    items: [
      { name: '胸部X线', unit: '' },
      { name: '腹部平片', unit: '' },
      { name: '头颅CT', unit: '' },
      { name: '胸部CT', unit: '' },
      { name: '腹部CT', unit: '' },
      { name: '头颅MRI', unit: '' },
      { name: '脊柱MRI', unit: '' },
    ],
  },
  {
    category: '超声科',
    items: [
      { name: '腹部B超', unit: '' },
      { name: '心脏彩超', unit: '' },
      { name: '甲状腺超声', unit: '' },
      { name: '血管超声', unit: '' },
      { name: '妇科超声', unit: '' },
      { name: '泌尿系超声', unit: '' },
    ],
  },
  {
    category: '功能科',
    items: [
      { name: '心电图', unit: '' },
      { name: '动态心电图', unit: '' },
      { name: '脑电图', unit: '' },
      { name: '肺功能', unit: 'L' },
      { name: '肌电图', unit: '' },
      { name: 'TCD', unit: 'cm/s' },
    ],
  },
];

function buildInitialAuxChecks(): AuxCheckItem[] {
  const items: AuxCheckItem[] = [];
  let idCounter = 1;
  for (const cat of AUX_CHECK_CATEGORIES) {
    for (const it of cat.items) {
      items.push({
        id: `aux-${idCounter++}`,
        name: it.name,
        category: cat.category,
        checked: false,
        result: '',
        unit: it.unit,
      });
    }
  }
  return items;
}

interface NewEmrFormData {
  patientName: string;
  gender: string;
  age: string;
  dept: string;
  visitDate: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  preliminaryDiagnosis: string;
  diagnosis: string;
  treatmentPlan: string;
  prescription: string;
}

const EMPTY_NEW_FORM: NewEmrFormData = {
  patientName: '',
  gender: '男',
  age: '',
  dept: '全科医学科',
  visitDate: new Date().toISOString().slice(0, 10),
  chiefComplaint: '',
  presentIllness: '',
  pastHistory: '',
  preliminaryDiagnosis: '',
  diagnosis: '',
  treatmentPlan: '',
  prescription: '',
};

export default function OutpatientEmrPage() {
  const [selectedId, setSelectedId] = useState<string | null>('OP001');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [emrList, setEmrList] = useState<OutpatientEmrRecord[]>(INITIAL_OUTPATIENT_EMR);

  const [showNewDialog, setShowNewDialog] = useState(false);
  const [newFormData, setNewFormData] = useState<NewEmrFormData>(EMPTY_NEW_FORM);

  const [formData, setFormData] = useState<EmrFormData>({
    chiefComplaint: '反复头晕头痛3年，加重1周',
    presentIllness:
      '患者3年前无明显诱因出现头晕头痛，呈阵发性胀痛，以双侧颞部为主，休息后可缓解，当时测血压160/100mmHg，诊断为"高血压病"，间断口服降压药物治疗，血压控制欠佳。1周前因劳累后上述症状加重，伴心悸、乏力，无恶心呕吐，无胸痛胸闷，无肢体活动障碍。为求进一步诊治来我院门诊就诊。',
    pastHistory:
      '既往体健，否认糖尿病、冠心病病史。否认肝炎、结核等传染病史。否认手术外伤史，否认输血史。预防接种史随社会。',
    personalHistory: '生于原籍，久居本地。无烟酒嗜好。否认毒物、放射性物质接触史。',
    familyHistory: '父亲患有高血压病，母亲体健。否认家族性遗传病史。',
    physicalExam:
      'T: 36.5℃  P: 82次/分  R: 18次/分  BP: 165/105mmHg\n一般情况：发育正常，营养中等，神志清楚，精神可，自主体位，查体合作。\n皮肤黏膜：全身皮肤黏膜无黄染、皮疹及出血点。弹性可。\n淋巴结：全身浅表淋巴结未触及肿大。\n头颈部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。耳鼻咽喉未见异常。颈软，无抵抗，颈静脉无怒张，气管居中，甲状腺未触及肿大。\n胸部：胸廓对称无畸形，双肺呼吸音清，未闻及干湿性啰音。\n心脏：心前区无隆起，心尖搏动位于第五肋间左锁骨中线内0.5cm，心界不大，心率82次/分，律齐，各瓣膜听诊区未闻及病理性杂音。\n腹部：腹平坦，未见胃肠型及蠕动波，腹软，无压痛及反跳痛，肝脾肋下未触及，移动性浊音阴性，肠鸣音正常。',
    preliminaryDiagnosis: '1. 疑似：高血压病（I10）\n2. 疑似：高脂血症（E78.5）',
    diagnosis: '1. 高血压病2级（很高危组）\n2. 高脂血症',
    treatmentPlan:
      '1. 低盐低脂饮食，适量运动，控制体重\n2. 监测血压\n3. 药物治疗：\n   - 苯磺酸氨氯地平片 5mg qd po\n   - 阿托伐他汀钙片 20mg qn po\n4. 1周后门诊复诊，监测血压变化及药物不良反应\n5. 完善肝肾功能、电解质等检查',
  });

  const [auxChecks, setAuxChecks] = useState<AuxCheckItem[]>(buildInitialAuxChecks);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('检验科');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const filteredList = emrList.filter((item) => {
    const matchKeyword =
      item.patientName.includes(searchKeyword) ||
      item.patientId.includes(searchKeyword) ||
      item.diagnosis.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchKeyword && matchStatus;
  });

  const selectedPatient = emrList.find((item) => item.id === selectedId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>;
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      case 'in-progress':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">书写中</Badge>;
      case 'pending-review':
        return <Badge variant="default" className="text-xs bg-amber-500">待质控</Badge>;
      default:
        return null;
    }
  };

  const handleInputChange = (field: keyof EmrFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitReview = () => {
    if (!selectedId) return;
    setEmrList((prev) =>
      prev.map((item) =>
        item.id === selectedId && (item.status === 'draft' || item.status === 'in-progress')
          ? { ...item, status: 'pending-review' as const }
          : item
      )
    );
    toast.success('病历已提交审核，状态：待质控');
  };

  const handleSaveDraft = () => {
    toast.success('病历草稿已保存');
  };

  const toggleAuxCheck = (id: string) => {
    setAuxChecks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const updateAuxResult = (id: string, result: string) => {
    setAuxChecks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, result } : item))
    );
  };

  const addCustomItem = () => {
    if (!customName.trim()) {
      toast.error('请输入项目名称');
      return;
    }
    const newItem: AuxCheckItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      category: customCategory,
      checked: true,
      result: '',
      unit: '',
      isCustom: true,
    };
    setAuxChecks((prev) => [...prev, newItem]);
    setCustomName('');
    setShowCustomInput(false);
    toast.success('已添加自定义项目');
  };

  const removeCustomItem = (id: string) => {
    setAuxChecks((prev) => prev.filter((item) => item.id !== id));
  };

  const groupedChecks = AUX_CHECK_CATEGORIES.map((cat) => ({
    category: cat.category,
    items: auxChecks.filter((item) => item.category === cat.category),
  }));

  const handleNewFieldChange = (field: keyof NewEmrFormData, value: string) => {
    setNewFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateEmr = () => {
    if (!newFormData.patientName.trim()) {
      toast.error('请输入患者姓名');
      return;
    }
    if (!newFormData.chiefComplaint.trim()) {
      toast.error('请填写主诉');
      return;
    }
    if (!newFormData.diagnosis.trim()) {
      toast.error('请填写诊断');
      return;
    }
    const ageNum = parseInt(newFormData.age, 10);
    if (Number.isNaN(ageNum) || ageNum <= 0 || ageNum > 150) {
      toast.error('请输入有效的年龄');
      return;
    }
    const newId = `OP${String(emrList.length + 1).padStart(3, '0')}`;
    const newRecord: OutpatientEmrRecord = {
      id: newId,
      patientName: newFormData.patientName.trim(),
      patientId: `P${Date.now().toString().slice(-6)}`,
      gender: newFormData.gender,
      age: ageNum,
      visitDate: newFormData.visitDate,
      dept: newFormData.dept,
      diagnosis: newFormData.diagnosis.trim(),
      preliminaryDiagnosis: newFormData.preliminaryDiagnosis.trim(),
      status: 'in-progress',
      doctor: '乐可',
    };
    setEmrList((prev) => [newRecord, ...prev]);
    setSelectedId(newId);
    setFormData({
      chiefComplaint: newFormData.chiefComplaint,
      presentIllness: newFormData.presentIllness,
      pastHistory: newFormData.pastHistory,
      personalHistory: '',
      familyHistory: '',
      physicalExam: '',
      preliminaryDiagnosis: newFormData.preliminaryDiagnosis,
      diagnosis: newFormData.diagnosis,
      treatmentPlan: newFormData.treatmentPlan,
    });
    setShowNewDialog(false);
    setNewFormData(EMPTY_NEW_FORM);
    toast.success('新建成功');
  };

  return (
    <>
    <div className="h-[calc(100vh-6rem)] flex gap-4">
      {/* 左侧病历列表 */}
      <Card className="w-80 flex-shrink-0 flex flex-col overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              门诊病历列表
            </CardTitle>
            <Button size="sm" className="text-xs" onClick={() => setShowNewDialog(true)}>
              <Plus className="w-3 h-3 mr-1" />
              新建
            </Button>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者姓名/ID"
                className="pl-8 text-sm"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="text-sm h-8">
              <SelectValue placeholder="全部状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="in-progress">书写中</SelectItem>
              <SelectItem value="pending-review">待质控</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
          <div className="divide-y divide-slate-100">
            {filteredList.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedId === item.id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : 'bg-white hover:bg-slate-50 border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-slate-800">{item.patientName}</span>
                  {getStatusBadge(item.status)}
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-2 mb-1">
                  <span>{item.gender} · {item.age}岁</span>
                  <span>·</span>
                  <span>{item.dept}</span>
                </div>
                <div className="text-xs text-slate-400 truncate">诊断：{item.diagnosis}</div>
                <div className="text-xs text-slate-400 mt-1">{item.visitDate}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 右侧病历书写区 */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 患者信息栏 */}
            <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-slate-800">
                    {selectedPatient.patientName}
                    <span className="text-xs text-slate-500 ml-2 font-normal">
                      {selectedPatient.gender} · {selectedPatient.age}岁 · {selectedPatient.patientId}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {selectedPatient.dept} · {selectedPatient.visitDate} · 主治医师：{selectedPatient.doctor}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={handleSaveDraft}>
                  <Save className="w-4 h-4 mr-1" />
                  保存草稿
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleSubmitReview}
                  disabled={selectedPatient.status === 'completed' || selectedPatient.status === 'pending-review'}
                >
                  <Check className="w-4 h-4 mr-1" />
                  提交审核
                </Button>
              </div>
            </CardHeader>

            {/* 病历内容区 */}
            <CardContent className="flex-1 overflow-y-auto p-4">
              <div className="max-w-4xl mx-auto space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                    主诉
                  </h3>
                  <Textarea
                    value={formData.chiefComplaint}
                    onChange={(e) => handleInputChange('chiefComplaint', e.target.value)}
                    className="min-h-[60px] text-sm"
                    placeholder="请输入主诉..."
                  />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                    现病史
                  </h3>
                  <Textarea
                    value={formData.presentIllness}
                    onChange={(e) => handleInputChange('presentIllness', e.target.value)}
                    className="min-h-[120px] text-sm"
                    placeholder="请输入现病史..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                      既往史
                    </h3>
                    <Textarea
                      value={formData.pastHistory}
                      onChange={(e) => handleInputChange('pastHistory', e.target.value)}
                      className="min-h-[100px] text-sm"
                      placeholder="请输入既往史..."
                    />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                      个人史
                    </h3>
                    <Textarea
                      value={formData.personalHistory}
                      onChange={(e) => handleInputChange('personalHistory', e.target.value)}
                      className="min-h-[100px] text-sm"
                      placeholder="请输入个人史..."
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                    家族史
                  </h3>
                  <Textarea
                    value={formData.familyHistory}
                    onChange={(e) => handleInputChange('familyHistory', e.target.value)}
                    className="min-h-[80px] text-sm"
                    placeholder="请输入家族史..."
                  />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                    体格检查
                  </h3>
                  <Textarea
                    value={formData.physicalExam}
                    onChange={(e) => handleInputChange('physicalExam', e.target.value)}
                    className="min-h-[160px] text-sm whitespace-pre-wrap"
                    placeholder="请输入体格检查..."
                  />
                </div>

                {/* 辅助检查 - 可勾选清单 */}
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                    辅助检查
                  </h3>
                  <div className="space-y-4">
                    {groupedChecks.map((group) => (
                      group.items.length > 0 && (
                        <div key={group.category} className="border border-slate-200 rounded-lg overflow-hidden">
                          <div className="bg-slate-50 px-3 py-2 border-b border-slate-200">
                            <span className="text-sm font-medium text-slate-700">{group.category}</span>
                            <span className="text-xs text-slate-400 ml-2">
                              {group.items.filter((i) => i.checked).length}/{group.items.length} 项
                            </span>
                          </div>
                          <div className="divide-y divide-slate-100">
                            {group.items.map((item) => (
                              <div
                                key={item.id}
                                className={`flex items-center gap-3 px-3 py-2 ${
                                  item.checked ? 'bg-blue-50/30' : ''
                                }`}
                              >
                                <Checkbox
                                  checked={item.checked}
                                  onCheckedChange={() => toggleAuxCheck(item.id)}
                                  id={`aux-${item.id}`}
                                />
                                <label
                                  htmlFor={`aux-${item.id}`}
                                  className="text-sm text-slate-700 cursor-pointer flex-1 min-w-0 truncate"
                                >
                                  {item.name}
                                </label>
                                <Input
                                  value={item.result}
                                  onChange={(e) => updateAuxResult(item.id, e.target.value)}
                                  placeholder="结果"
                                  className="w-28 h-8 text-xs"
                                  disabled={!item.checked}
                                />
                                <span className="text-xs text-slate-400 w-12 text-right">{item.unit}</span>
                                {item.isCustom && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                                    onClick={() => removeCustomItem(item.id)}
                                    aria-label="删除"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    ))}

                    {/* 自定义添加 */}
                    {showCustomInput ? (
                      <div className="border border-dashed border-blue-300 rounded-lg p-3 bg-blue-50/30">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm text-slate-600">分类：</span>
                          <Select value={customCategory} onValueChange={setCustomCategory}>
                            <SelectTrigger className="h-8 w-32 text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {AUX_CHECK_CATEGORIES.map((cat) => (
                                <SelectItem key={cat.category} value={cat.category}>
                                  {cat.category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            value={customName}
                            onChange={(e) => setCustomName(e.target.value)}
                            placeholder="输入自定义项目名称"
                            className="flex-1 h-9 text-sm"
                            autoFocus
                          />
                          <Button size="sm" onClick={addCustomItem}>确认添加</Button>
                          <Button size="sm" variant="ghost" onClick={() => setShowCustomInput(false)}>
                            取消
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-dashed"
                        onClick={() => setShowCustomInput(true)}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        自定义添加项目
                      </Button>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-amber-500 pl-2">
                    初步印象
                  </h3>
                  <IcdSearchInput
                    value={formData.preliminaryDiagnosis}
                    onChange={(val) => handleInputChange('preliminaryDiagnosis', val)}
                    rows={2}
                    icdVersion="all"
                    placeholder="搜索诊断名称或ICD编码，支持疑似标记"
                  />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-red-500 pl-2">
                    诊断
                  </h3>
                  <IcdSearchInput
                    value={formData.diagnosis}
                    onChange={(val) => handleInputChange('diagnosis', val)}
                    rows={3}
                    icdVersion="all"
                    placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                  />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-emerald-500 pl-2">
                    处置计划
                  </h3>
                  <Textarea
                    value={formData.treatmentPlan}
                    onChange={(e) => handleInputChange('treatmentPlan', e.target.value)}
                    className="min-h-[120px] text-sm whitespace-pre-wrap"
                    placeholder="请输入处置计划..."
                  />
                </div>
              </div>
            </CardContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>请选择左侧病历进行查看或编辑</p>
            </div>
          </div>
        )}
      </Card>
    </div>

    {/* 新建门诊病历弹窗 */}
    <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" />
            新建门诊病历
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* 患者信息 */}
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              患者信息
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-slate-600 mb-1 block">姓名 <span className="text-red-500">*</span></label>
                <Input
                  placeholder="请输入患者姓名"
                  className="h-9 text-sm"
                  value={newFormData.patientName}
                  onChange={(e) => handleNewFieldChange('patientName', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">性别</label>
                <Select value={newFormData.gender} onValueChange={(v) => handleNewFieldChange('gender', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">年龄 <span className="text-red-500">*</span></label>
                <Input
                  type="number"
                  placeholder="年龄"
                  className="h-9 text-sm"
                  value={newFormData.age}
                  onChange={(e) => handleNewFieldChange('age', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">科室</label>
                <Select value={newFormData.dept} onValueChange={(v) => handleNewFieldChange('dept', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="全科医学科">全科医学科</SelectItem>
                    <SelectItem value="心内科">心内科</SelectItem>
                    <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                    <SelectItem value="消化内科">消化内科</SelectItem>
                    <SelectItem value="神经内科">神经内科</SelectItem>
                    <SelectItem value="内分泌科">内分泌科</SelectItem>
                    <SelectItem value="外科">外科</SelectItem>
                    <SelectItem value="妇产科">妇产科</SelectItem>
                    <SelectItem value="儿科">儿科</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">就诊日期</label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={newFormData.visitDate}
                  onChange={(e) => handleNewFieldChange('visitDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 主诉 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
              主诉 <span className="text-red-500 font-normal">*</span>
            </h3>
            <Textarea
              value={newFormData.chiefComplaint}
              onChange={(e) => handleNewFieldChange('chiefComplaint', e.target.value)}
              className="min-h-[60px] text-sm"
              placeholder="请输入主诉..."
            />
          </div>

          {/* 现病史 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
              现病史
            </h3>
            <Textarea
              value={newFormData.presentIllness}
              onChange={(e) => handleNewFieldChange('presentIllness', e.target.value)}
              className="min-h-[100px] text-sm"
              placeholder="请输入现病史..."
            />
          </div>

          {/* 既往史 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
              既往史
            </h3>
            <Textarea
              value={newFormData.pastHistory}
              onChange={(e) => handleNewFieldChange('pastHistory', e.target.value)}
              className="min-h-[80px] text-sm"
              placeholder="请输入既往史..."
            />
          </div>

          {/* 初步印象 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-amber-500 pl-2">
              初步印象
            </h3>
            <IcdSearchInput
              value={newFormData.preliminaryDiagnosis}
              onChange={(val) => handleNewFieldChange('preliminaryDiagnosis', val)}
              rows={2}
              icdVersion="all"
              placeholder="搜索诊断名称或ICD编码，支持疑似标记"
            />
          </div>

          {/* 诊断 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-red-500 pl-2">
              诊断 <span className="text-red-500 font-normal">*</span>
            </h3>
            <IcdSearchInput
              value={newFormData.diagnosis}
              onChange={(val) => handleNewFieldChange('diagnosis', val)}
              rows={3}
              icdVersion="all"
              placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
            />
          </div>

          {/* 诊疗意见 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-emerald-500 pl-2">
              诊疗意见
            </h3>
            <Textarea
              value={newFormData.treatmentPlan}
              onChange={(e) => handleNewFieldChange('treatmentPlan', e.target.value)}
              className="min-h-[100px] text-sm whitespace-pre-wrap"
              placeholder="请输入诊疗意见..."
            />
          </div>

          {/* 处方 */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-amber-500 pl-2">
              处方（可选）
            </h3>
            <Textarea
              value={newFormData.prescription}
              onChange={(e) => handleNewFieldChange('prescription', e.target.value)}
              className="min-h-[80px] text-sm whitespace-pre-wrap"
              placeholder="请输入处方内容，如：
苯磺酸氨氯地平片 5mg qd po
阿托伐他汀钙片 20mg qn po"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <DialogClose asChild>
            <Button variant="outline" size="sm">取消</Button>
          </DialogClose>
          <Button size="sm" onClick={handleCreateEmr}>
            <Check className="w-4 h-4 mr-1" />
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
