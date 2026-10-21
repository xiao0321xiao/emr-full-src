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
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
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

const MOCK_OUTPATIENT_EMR = [
  { id: 'OP001', patientName: '王小华', patientId: 'P1001', gender: '男', age: 45, visitDate: '2024-01-15', dept: '心内科', diagnosis: '高血压2级', status: 'completed', doctor: '张明华' },
  { id: 'OP002', patientName: '李美丽', patientId: 'P1002', gender: '女', age: 32, visitDate: '2024-01-15', dept: '呼吸内科', diagnosis: '急性上呼吸道感染', status: 'draft', doctor: '李婷婷' },
  { id: 'OP003', patientName: '张大伟', patientId: 'P1003', gender: '男', age: 58, visitDate: '2024-01-15', dept: '消化内科', diagnosis: '慢性胃炎', status: 'completed', doctor: '王建国' },
  { id: 'OP004', patientName: '赵雅琴', patientId: 'P1004', gender: '女', age: 67, visitDate: '2024-01-15', dept: '神经内科', diagnosis: '脑供血不足', status: 'in-progress', doctor: '陈志强' },
  { id: 'OP005', patientName: '刘国民', patientId: 'P1005', gender: '男', age: 55, visitDate: '2024-01-14', dept: '心内科', diagnosis: '冠心病', status: 'completed', doctor: '张明华' },
  { id: 'OP006', patientName: '孙丽娟', patientId: 'P1006', gender: '女', age: 41, visitDate: '2024-01-14', dept: '内分泌科', diagnosis: '2型糖尿病', status: 'completed', doctor: '周医生' },
];

interface EmrFormData {
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  personalHistory: string;
  familyHistory: string;
  physicalExam: string;
  auxiliaryExam: string;
  diagnosis: string;
  treatmentPlan: string;
}

export default function OutpatientEmrPage() {
  const [selectedId, setSelectedId] = useState<string | null>('OP001');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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
    auxiliaryExam: '心电图：窦性心律，左室高电压\n血脂：总胆固醇6.2mmol/L，甘油三酯2.1mmol/L，LDL-C 4.0mmol/L',
    diagnosis: '1. 高血压病2级（很高危组）\n2. 高脂血症',
    treatmentPlan:
      '1. 低盐低脂饮食，适量运动，控制体重\n2. 监测血压\n3. 药物治疗：\n   - 苯磺酸氨氯地平片 5mg qd po\n   - 阿托伐他汀钙片 20mg qn po\n4. 1周后门诊复诊，监测血压变化及药物不良反应\n5. 完善肝肾功能、电解质等检查',
  });

  const filteredList = MOCK_OUTPATIENT_EMR.filter((item) => {
    const matchKeyword =
      item.patientName.includes(searchKeyword) ||
      item.patientId.includes(searchKeyword) ||
      item.diagnosis.includes(searchKeyword);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchKeyword && matchStatus;
  });

  const selectedPatient = MOCK_OUTPATIENT_EMR.find((item) => item.id === selectedId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>;
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      case 'in-progress':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">书写中</Badge>;
      default:
        return null;
    }
  };

  const handleInputChange = (field: keyof EmrFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-4">
      {/* 左侧病历列表 */}
      <Card className="w-80 flex-shrink-0 flex flex-col overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              门诊病历列表
            </CardTitle>
            <Button size="sm" className="text-xs">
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
                    : 'hover:bg-slate-50 border-l-2 border-transparent'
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
                <Button size="sm" variant="outline">
                  <Save className="w-4 h-4 mr-1" />
                  保存草稿
                </Button>
                <Button size="sm" variant="default">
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

                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 border-blue-500 pl-2">
                    辅助检查
                  </h3>
                  <Textarea
                    value={formData.auxiliaryExam}
                    onChange={(e) => handleInputChange('auxiliaryExam', e.target.value)}
                    className="min-h-[80px] text-sm whitespace-pre-wrap"
                    placeholder="请输入辅助检查结果..."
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
  );
}
