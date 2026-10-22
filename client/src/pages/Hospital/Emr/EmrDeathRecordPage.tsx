import { useState } from 'react';
import { toast } from 'sonner';
import {
  Skull,
  FileText,
  Save,
  Printer,
  CheckCircle,
  Edit3,
  Eye,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { PatientSelector } from '@client/src/components/PatientSelector';
import { PATIENT_LIST, type Patient } from '@client/src/data/patients';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

export default function EmrDeathRecordPage() {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(PATIENT_LIST[4].id);
  const [patientName, setPatientName] = useState(PATIENT_LIST[4].name);
  const [patientGender, setPatientGender] = useState(PATIENT_LIST[4].gender);
  const [patientAge, setPatientAge] = useState(String(PATIENT_LIST[4].age));
  const [department, setDepartment] = useState(PATIENT_LIST[4].department);
  const [bedNo, setBedNo] = useState(PATIENT_LIST[4].bedNo);
  const [hospitalNo, setHospitalNo] = useState(PATIENT_LIST[4].hospitalNo);
  const [deathTime, setDeathTime] = useState('');

  const [activeTab, setActiveTab] = useState('record');
  const [isEditing, setIsEditing] = useState(false);
  const [recordContent, setRecordContent] = useState('');
  const [discussionContent, setDiscussionContent] = useState('');
  const [doctorName, setDoctorName] = useState('乐可');
  const [doctorSigned, setDoctorSigned] = useState(false);
  const [hostDoctorName, setHostDoctorName] = useState('王德明');
  const [hostDoctorSigned, setHostDoctorSigned] = useState(false);

  const handlePatientChange = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    setPatientName(patient.name);
    setPatientGender(patient.gender);
    setPatientAge(String(patient.age));
    setDepartment(patient.department);
    setBedNo(patient.bedNo);
    setHospitalNo(patient.hospitalNo);
    setDeathTime('');
    setRecordContent('');
    setDiscussionContent('');
    setDoctorName('乐可');
    setDoctorSigned(false);
    setHostDoctorName('王德明');
    setHostDoctorSigned(false);
    setIsEditing(false);
    setActiveTab('record');
  };

  const handleSave = () => {
    toast.success('记录已保存');
    setIsEditing(false);
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const handleSubmit = () => {
    toast.success('已提交审核');
  };

  const handleDoctorSelect = (doctor: { name: string }) => {
    const name = doctor.name;
    setDoctorName(name);
    setDoctorSigned(true);
  };

  const handleHostDoctorSelect = (doctor: { name: string }) => {
    const name = doctor.name;
    setHostDoctorName(name);
    setHostDoctorSigned(true);
  };

  return (
    <div className="space-y-4">
      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <PatientSelector
          selectedPatientId={selectedPatientId}
          onSelect={handlePatientChange}
        />
      </div>

      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center">
                <Skull className="w-6 h-6 text-slate-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <Input
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="h-8 text-lg font-bold border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 w-32"
                  />
                  <span className="text-sm font-normal text-slate-500 flex items-center gap-1">
                    <Input
                      value={patientGender}
                      onChange={(e) => setPatientGender(e.target.value)}
                      className="h-7 text-sm border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 w-12 text-center"
                    />
                    <span>·</span>
                    <Input
                      value={patientAge}
                      onChange={(e) => setPatientAge(e.target.value)}
                      className="h-7 text-sm border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 w-12 text-center"
                    />
                    <span>岁</span>
                    <span>·</span>
                    <Input
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="h-7 text-sm border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 w-28"
                    />
                  </span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span>
                    <Clock className="w-3 h-3 inline mr-1" />
                    死亡时间：
                    <Input
                      value={deathTime}
                      onChange={(e) => setDeathTime(e.target.value)}
                      className="h-6 text-xs border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 w-40 inline"
                      placeholder="请填写死亡时间"
                    />
                  </span>
                  <span>
                    住院号：
                    <Input
                      value={hospitalNo}
                      onChange={(e) => setHospitalNo(e.target.value)}
                      className="h-6 text-xs border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 w-32 inline"
                    />
                  </span>
                  <span>
                    床号：
                    <Input
                      value={bedNo}
                      onChange={(e) => setBedNo(e.target.value)}
                      className="h-6 text-xs border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 w-16 inline"
                    />
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="destructive">死亡记录</Badge>
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {isEditing ? '预览' : '编辑'}
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              {isEditing && (
                <Button variant="outline" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
                </Button>
              )}
              <Button variant="default" onClick={handleSubmit}>
                <CheckCircle className="w-4 h-4 mr-1" />
                提交审核
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 bg-white">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="gap-1 bg-transparent h-auto py-0 px-4">
              <TabsTrigger
                value="record"
                className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
              >
                <FileText className="w-4 h-4 mr-1" />
                死亡记录
              </TabsTrigger>
              <TabsTrigger
                value="discussion"
                className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
              >
                <MessageSquare className="w-4 h-4 mr-1" />
                死亡讨论
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <CardContent className="py-5">
          {activeTab === 'record' && (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8">
              <h2 className="text-xl font-bold text-center text-slate-800 mb-6">死 亡 记 录</h2>
              {isEditing ? (
                <Textarea
                  value={recordContent}
                  onChange={(e) => setRecordContent(e.target.value)}
                  className="min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
                  placeholder="请填写死亡记录内容..."
                />
              ) : (
                recordContent ? (
                  <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                    {recordContent}
                  </pre>
                ) : (
                  <div className="min-h-[400px] flex items-center justify-center text-slate-400 text-sm">
                    暂无死亡记录，请点击"编辑"填写
                  </div>
                )
              )}
              <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
                <div>
                  {isEditing && (
                    <div className="text-xs text-blue-500 mb-1 text-right">（点击选择签名）</div>
                  )}
                  <DoctorSignature
                    doctorName={doctorName}
                    showImage={doctorSigned}
                    editable={isEditing}
                    onSelect={handleDoctorSelect}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'discussion' && (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8">
              <h2 className="text-xl font-bold text-center text-slate-800 mb-6">死亡病例讨论记录</h2>
              {isEditing ? (
                <Textarea
                  value={discussionContent}
                  onChange={(e) => setDiscussionContent(e.target.value)}
                  className="min-h-[500px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
                  placeholder="请填写死亡病例讨论记录..."
                />
              ) : (
                discussionContent ? (
                  <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                    {discussionContent}
                  </pre>
                ) : (
                  <div className="min-h-[400px] flex items-center justify-center text-slate-400 text-sm">
                    暂无死亡讨论记录，请点击"编辑"填写
                  </div>
                )
              )}
              <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
                <div>
                  {isEditing && (
                    <div className="text-xs text-blue-500 mb-1 text-right">（点击选择签名）</div>
                  )}
                  <DoctorSignature
                    doctorName={hostDoctorName}
                    label="主持人"
                    showImage={hostDoctorSigned}
                    editable={isEditing}
                    onSelect={handleHostDoctorSelect}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
