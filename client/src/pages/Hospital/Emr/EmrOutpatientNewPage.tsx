import { useState } from 'react';
import { toast } from 'sonner';
import {
  FilePlus,
  User,
  Save,
  CheckCircle,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { DoctorSignature } from '@client/src/components/DoctorSignature';

const MOCK_PATIENTS = [
  { id: 'P1001', name: '王小华', gender: '男', age: 45, idCard: '11010119800101****', phone: '138****8888' },
  { id: 'P1002', name: '李美丽', gender: '女', age: 32, idCard: '11010119920515****', phone: '139****6666' },
  { id: 'P1003', name: '张大伟', gender: '男', age: 58, idCard: '11010119660320****', phone: '136****5555' },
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

export default function EmrOutpatientNewPage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<typeof MOCK_PATIENTS[0] | null>(null);
  const [showPatientList, setShowPatientList] = useState(false);
  const [dept, setDept] = useState('全科医学科');
  const [formData, setFormData] = useState<EmrFormData>({
    chiefComplaint: '',
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExam: '',
    auxiliaryExam: '',
    diagnosis: '',
    treatmentPlan: '',
  });

  const filteredPatients = MOCK_PATIENTS.filter(
    (p) => p.name.includes(searchKeyword) || p.id.includes(searchKeyword)
  );

  const handleInputChange = (field: keyof EmrFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectPatient = (patient: typeof MOCK_PATIENTS[0]) => {
    setSelectedPatient(patient);
    setSearchKeyword(patient.name);
    setShowPatientList(false);
  };

  const handleSave = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    toast.success('门诊病历草稿已保存');
  };

  const handleSubmit = () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (!formData.chiefComplaint || !formData.diagnosis) {
      toast.error('请填写主诉和诊断');
      return;
    }
    toast.success('门诊病历已提交审核，状态：待质控');
  };

  const SECTIONS: { key: keyof EmrFormData; label: string; accent: string; rows: number }[] = [
    { key: 'chiefComplaint', label: '主诉', accent: 'border-blue-500', rows: 2 },
    { key: 'presentIllness', label: '现病史', accent: 'border-blue-500', rows: 5 },
    { key: 'pastHistory', label: '既往史', accent: 'border-blue-500', rows: 3 },
    { key: 'personalHistory', label: '个人史', accent: 'border-blue-500', rows: 2 },
    { key: 'familyHistory', label: '家族史', accent: 'border-blue-500', rows: 2 },
    { key: 'physicalExam', label: '体格检查', accent: 'border-blue-500', rows: 6 },
    { key: 'auxiliaryExam', label: '辅助检查', accent: 'border-blue-500', rows: 3 },
    { key: 'diagnosis', label: '诊断', accent: 'border-red-500', rows: 3 },
    { key: 'treatmentPlan', label: '处置计划', accent: 'border-emerald-500', rows: 4 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FilePlus className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">新建门诊病历</h2>
            <p className="text-sm text-slate-500">请选择患者并书写病历内容</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            保存草稿
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <CheckCircle className="w-4 h-4 mr-1" />
            提交审核
          </Button>
        </div>
      </div>

      {/* 患者选择 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">选择患者</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="搜索患者姓名或ID"
                className="pl-9"
                value={searchKeyword}
                onChange={(e) => {
                  setSearchKeyword(e.target.value);
                  setShowPatientList(true);
                }}
                onFocus={() => setShowPatientList(true)}
              />
              {showPatientList && filteredPatients.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {filteredPatients.map((p) => (
                    <div
                      key={p.id}
                      className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-0"
                      onClick={() => handleSelectPatient(p)}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-800">{p.name}</div>
                          <div className="text-xs text-slate-500">
                            {p.gender} · {p.age}岁 · {p.id}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1">
              <label className="text-sm text-slate-600 mb-1 block">就诊科室</label>
              <Select value={dept} onValueChange={setDept}>
                <SelectTrigger className="max-w-xs">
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
          </div>

          {selectedPatient && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-slate-800">
                    {selectedPatient.name}
                    <Badge variant="secondary" className="ml-2 text-xs">{selectedPatient.gender}</Badge>
                    <span className="text-sm text-slate-500 ml-2">{selectedPatient.age}岁</span>
                  </div>
                  <div className="text-sm text-slate-500">
                    身份证：{selectedPatient.idCard} · 电话：{selectedPatient.phone}
                  </div>
                </div>
                <Badge variant="default" className="bg-emerald-500">已选择</Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 病历书写区 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">病历内容</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-4xl mx-auto space-y-5">
            {SECTIONS.map((section) => (
              <div key={section.key}>
                <h3 className={`text-sm font-bold text-slate-700 mb-2 flex items-center gap-2 border-l-4 ${section.accent} pl-2`}>
                  {section.label}
                </h3>
                {section.key === 'diagnosis' ? (
                  <IcdSearchInput
                    value={formData.diagnosis}
                    onChange={(val) => handleInputChange('diagnosis', val)}
                    rows={section.rows}
                    icdVersion="all"
                    placeholder="搜索诊断名称或ICD编码"
                  />
                ) : (
                  <Textarea
                    value={formData[section.key]}
                    onChange={(e) => handleInputChange(section.key, e.target.value)}
                    className={`min-h-[${section.rows * 24}px] text-sm whitespace-pre-wrap`}
                    style={{ minHeight: `${section.rows * 24}px` }}
                    placeholder={`请输入${section.label}...`}
                  />
                )}
              </div>
            ))}

            {/* 医师签名 */}
            <div className="flex justify-end items-center gap-8 pt-4 border-t border-slate-200">
              <DoctorSignature doctorName="乐可" showImage />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
