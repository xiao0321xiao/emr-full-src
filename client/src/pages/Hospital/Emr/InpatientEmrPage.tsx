import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  FileText,
  User,
  Search,
  Calendar,
  BedDouble,
  Stethoscope,
  Scissors,
  LogOut,
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Save,
  FileCheck,
  Edit3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import { type Patient } from '@client/src/data/patients';
import { isMockPatient } from '@client/src/utils/patient-sanitize';
import { useEmrPatientSafe } from './EmrPatientContext';

interface InpatientRecord {
  id: string;
  name: string;
  patientId: string;
  gender: string;
  age: number;
  dept: string;
  ward: string;
  bedNo: string;
  admitDate: string;
  diagnosis: string;
  status: 'active' | 'pending-review' | 'completed' | 'draft';
  doctor: string;
}

interface ProgressNote {
  date: string;
  doctor: string;
  type: string;
  content: string;
}

/**
 * 将共享 Patient 类型转换为页面使用的 InpatientRecord
 */
function patientToInpatientRecord(p: Patient): InpatientRecord {
  return {
    id: p.id,
    name: p.name,
    patientId: p.patientNo,
    gender: p.gender,
    age: Number(p.age) || 0,
    dept: p.department,
    ward: p.department,
    bedNo: p.bedNo || '',
    admitDate: p.admissionDate || '',
    diagnosis: p.diagnosis,
    status: (p.status === 'active' ? 'active' : 'draft') as 'active' | 'draft',
    doctor: '乐可',
  };
}

function buildInitialInpatients(): InpatientRecord[] {
  // 从 localStorage 加载 HIS 在院患者，并过滤掉 mock 数据
  try {
    const raw = localStorage.getItem('his_inpatient_list');
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        return list
          .filter((p: Patient) => !isMockPatient(p as unknown as Record<string, unknown>))
          .map((p: Patient) => patientToInpatientRecord(p));
      }
    }
  } catch {
    // ignore
  }
  return [];
}

const INITIAL_INPATIENTS: InpatientRecord[] = buildInitialInpatients();

const MOCK_ADMISSION_NOTE = '';
const MOCK_OPERATION_NOTE = '';
const MOCK_DISCHARGE_SUMMARY = '';

const MOCK_PROGRESS_NOTES: ProgressNote[] = [];

export default function InpatientEmrPage() {
  const [selectedId, setSelectedId] = useState('');
  const [activeTab, setActiveTab] = useState('admission');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [inpatients, setInpatients] = useState<InpatientRecord[]>(INITIAL_INPATIENTS);
  const [admissionSigned, setAdmissionSigned] = useState(false);
  const [operationSigned, setOperationSigned] = useState(false);
  const [dischargeSigned, setDischargeSigned] = useState(false);
  const [isAdmissionEditing, setIsAdmissionEditing] = useState(false);
  const [admissionNote, setAdmissionNote] = useState(MOCK_ADMISSION_NOTE);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [, setEmrPatient] = useEmrPatientSafe();

  // 初始加载：仅当 URL 有 patientId 时选中对应患者，不自动默认选中第一个
  useEffect(() => {
    if (inpatients.length === 0) return;
    if (selectedId) return; // 已有选中项不覆盖

    const urlPatientId = searchParams.get('patientId');
    if (!urlPatientId) return;

    const found = inpatients.find(
      (p) => p.id === urlPatientId || p.patientId === urlPatientId,
    );
    if (found) {
      setSelectedId(found.id);
      // 同步加载入院记录内容
      try {
        const saved = localStorage.getItem(`emr_admission_note_${found.id}`);
        setAdmissionNote(saved || MOCK_ADMISSION_NOTE);
      } catch {
        setAdmissionNote(MOCK_ADMISSION_NOTE);
      }
    }
  }, [inpatients, searchParams, selectedId]);

  // 选中患者变化时，同步到 EMR 全局 Context（供其他子页面使用）
  useEffect(() => {
    const selected = inpatients.find((p) => p.id === selectedId);
    if (!selected) {
      setEmrPatient(null);
      return;
    }
    // 转换回 Patient 格式供 Context 使用
    const patient: Patient = {
      id: selected.id,
      patientNo: selected.patientId,
      inpatientNo: selected.patientId,
      name: selected.name,
      gender: selected.gender,
      age: selected.age,
      phone: '',
      idCard: '',
      address: '',
      department: selected.dept,
      bedNo: selected.bedNo,
      patientType: '住院',
      admissionDate: selected.admitDate,
      diagnosis: selected.diagnosis,
      status: selected.status,
    };
    setEmrPatient(patient);
  }, [selectedId, inpatients, setEmrPatient]);

  // URL patientId 变化时同步选中态（从其他页面跳转过来时）
  useEffect(() => {
    const urlPatientId = searchParams.get('patientId');
    if (!urlPatientId || inpatients.length === 0) return;
    const found = inpatients.find(
      (p) => p.id === urlPatientId || p.patientId === urlPatientId,
    );
    if (found && found.id !== selectedId) {
      setSelectedId(found.id);
      try {
        const saved = localStorage.getItem(`emr_admission_note_${found.id}`);
        setAdmissionNote(saved || MOCK_ADMISSION_NOTE);
      } catch {
        setAdmissionNote(MOCK_ADMISSION_NOTE);
      }
      setIsAdmissionEditing(false);
    }
  }, [searchParams, inpatients, selectedId]);

  const handleSign = async (key: 'admission' | 'operation' | 'discharge', label: string) => {
    if (await showConfirm(`确认签署${label}吗？`)) {
      if (key === 'admission') setAdmissionSigned(true);
      if (key === 'operation') setOperationSigned(true);
      if (key === 'discharge') setDischargeSigned(true);
      toast.success('签名成功');
    }
  };

  const handleRevoke = async (key: 'admission' | 'operation' | 'discharge') => {
    if (await showConfirm('确认撤销签名吗？')) {
      if (key === 'admission') setAdmissionSigned(false);
      if (key === 'operation') setOperationSigned(false);
      if (key === 'discharge') setDischargeSigned(false);
      toast.info('已撤销签名');
    }
  };

  const filteredPatients = inpatients.filter(
    (p) =>
      p.name.includes(searchKeyword) ||
      p.patientId.includes(searchKeyword) ||
      p.diagnosis.includes(searchKeyword)
  );

  const selectedPatient = inpatients.find((p) => p.id === selectedId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-emerald-500 text-xs">住院中</Badge>;
      case 'pending-review':
        return <Badge variant="default" className="bg-amber-500 text-xs">待质控</Badge>;
      case 'completed':
        return <Badge variant="outline" className="text-xs text-slate-600">已出院</Badge>;
      case 'draft':
        return <Badge variant="secondary" className="text-xs">草稿</Badge>;
      default:
        return null;
    }
  };

  const handleSubmitReview = () => {
    if (!selectedId || !selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    setInpatients((prev) =>
      prev.map((p) =>
        p.id === selectedId && (p.status === 'draft' || p.status === 'active')
          ? { ...p, status: 'pending-review' as const }
          : p
      )
    );
    toast.success('病历已提交审核，状态：待质控');
  };

  const handleSave = () => {
    if (!selectedId || !selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    toast.success('病历已保存');
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4">
      {/* 左侧患者列表 */}
      <Card className="w-full lg:w-72 flex-shrink-0 flex flex-col overflow-hidden print:hidden max-h-64 lg:max-h-none">
        <CardHeader className="py-3 px-4 border-b border-slate-200 space-y-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-blue-600" />
            在院患者列表
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索患者"
              className="pl-8 text-sm"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
          <div className="divide-y divide-slate-100">
            {filteredPatients.map((patient) => (
              <div
                key={patient.id}
                onClick={() => {
                  setSelectedId(patient.id);
                  // 同步 URL 参数，便于刷新/分享时恢复选中态
                  setSearchParams({ patientId: patient.id }, { replace: true });
                  // 从 localStorage 加载入院记录
                  try {
                    const saved = localStorage.getItem(`emr_admission_note_${patient.id}`);
                    setAdmissionNote(saved || MOCK_ADMISSION_NOTE);
                  } catch {
                    setAdmissionNote(MOCK_ADMISSION_NOTE);
                  }
                  setIsAdmissionEditing(false);
                }}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedId === patient.id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : 'hover:bg-slate-50 border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium text-sm text-slate-800">{patient.name}</span>
                  <Badge variant="outline" className="text-xs ml-auto">{patient.bedNo}床</Badge>
                </div>
                <div className="text-xs text-slate-500 ml-9">
                  {patient.gender} · {patient.age}岁 · {patient.dept}
                </div>
                <div className="text-xs text-slate-400 ml-9 mt-1 line-clamp-2 leading-snug">
                  {patient.diagnosis}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 右侧病历区 */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 顶部患者信息 */}
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">
                      {selectedPatient.name}
                      <span className="text-sm font-normal text-slate-500 ml-2">
                        {selectedPatient.gender} · {selectedPatient.age}岁
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span><BedDouble className="w-3 h-3 inline mr-1" />{selectedPatient.ward} {selectedPatient.bedNo}床</span>
                      <span><Calendar className="w-3 h-3 inline mr-1" />入院：{selectedPatient.admitDate}</span>
                      <span>主治医师：{selectedPatient.doctor}</span>
                    </div>
                  </div>
                </div>
                {getStatusBadge(selectedPatient.status)}
              </div>
            </CardHeader>

            {/* 标签页 */}
            <div className="border-b border-slate-200 bg-white overflow-x-auto">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="px-4 bg-transparent gap-1 h-auto py-0 print:hidden min-w-max">
                  <TabsTrigger
                    value="admission"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    入院记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="progress"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <Stethoscope className="w-4 h-4 mr-1" />
                    病程记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="operation"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <Scissors className="w-4 h-4 mr-1" />
                    手术记录
                  </TabsTrigger>
                  <TabsTrigger
                    value="discharge"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
                  >
                    <LogOut className="w-4 h-4 mr-1" />
                    出院小结
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* 内容区 */}
            <CardContent className="flex-1 overflow-y-auto p-4" data-print-content>
              {/* 打印抬头 */}
              <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800">
                <div className="flex items-center gap-3">
                  <Image src={nailongEmblem} alt="医院院徽" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <div className="text-3xl font-bold text-slate-900">奶龙国第一人民医院</div>
                    <div
                      className="text-xs text-slate-600 mt-0.5"
                      style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify', width: 'fit-content' }}
                    >
                       THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
                    </div>
                  </div>
                </div>
                {selectedPatient && (
                  <div className="text-right text-xs text-slate-600">
                    <div>姓名：{selectedPatient.name} &nbsp; 性别：{selectedPatient.gender} &nbsp; 年龄：{selectedPatient.age}岁</div>
                    <div>科室：{selectedPatient.dept} &nbsp; 病区：{selectedPatient.ward} &nbsp; 床号：{selectedPatient.bedNo}</div>
                    <div>{getPatientNoLabel(selectedPatient.patientId)}：{selectedPatient.patientId} &nbsp; 入院日期：{selectedPatient.admitDate}</div>
                  </div>
                )}
              </div>
              {activeTab === 'admission' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">入 院 记 录</h2>
                    <div className="flex justify-end mb-3">
                      {isAdmissionEditing ? (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIsAdmissionEditing(false);
                              try {
                                const saved = localStorage.getItem(`emr_admission_note_${selectedPatient.id}`);
                                setAdmissionNote(saved || MOCK_ADMISSION_NOTE);
                              } catch {
                                setAdmissionNote(MOCK_ADMISSION_NOTE);
                              }
                            }}
                          >
                            取消
                          </Button>
                          <Button
                            size="sm"
                            className="bg-[#2b6cb0] hover:bg-[#2c5282]"
                            onClick={() => {
                              try {
                                localStorage.setItem(
                                  `emr_admission_note_${selectedPatient.id}`,
                                  admissionNote,
                                );
                                toast.success('入院记录已保存');
                                setIsAdmissionEditing(false);
                              } catch {
                                toast.error('保存失败');
                              }
                            }}
                          >
                            <Save className="w-3.5 h-3.5 mr-1" /> 保存
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setIsAdmissionEditing(true)}
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" /> 编辑
                        </Button>
                      )}
                    </div>
                    {isAdmissionEditing ? (
                      <Textarea
                        value={admissionNote}
                        onChange={(e) => setAdmissionNote(e.target.value)}
                        rows={24}
                        className="text-sm leading-relaxed font-sans whitespace-pre-wrap"
                        placeholder="请输入入院记录内容..."
                      />
                    ) : (
                      <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans min-h-[200px]">
                        {admissionNote || '暂无入院记录'}
                      </pre>
                    )}
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <div className="text-right">
                        {admissionSigned ? (
                          <div className="inline-flex flex-col items-end">
                            <DoctorSignature doctorName="乐可" showImage />
                            <button
                              type="button"
                              onClick={() => handleRevoke('admission')}
                              className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                            >
                              取消签名
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSign('admission', '入院记录')}
                            className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2"
                          >
                            点击签名
                          </button>
                        )}
                        <div className="text-sm text-slate-600 mt-2">{new Date().toLocaleDateString('zh-CN')}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 print:hidden flex-wrap">
                    <Button variant="outline" size="sm">
                      <FileCheck className="w-4 h-4 mr-1" />
                      查看质控
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleSave}>
                      <Save className="w-4 h-4 mr-1" />
                      保存
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleSubmitReview}
                      disabled={selectedPatient?.status === 'pending-review' || selectedPatient?.status === 'completed'}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      提交审核
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'progress' && (
                <div className="max-w-4xl mx-auto">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                    <h3 className="font-medium text-slate-700">病程记录（{MOCK_PROGRESS_NOTES.length}条）</h3>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedPatient) {
                            try {
                              sessionStorage.setItem(
                                'course_record_patient',
                                JSON.stringify(selectedPatient),
                              );
                            } catch {
                              // ignore
                            }
                          }
                          navigate('/hospital/emr/inpatient/course-record');
                        }}
                      >
                        <FileText className="w-4 h-4 mr-1" />
                        查看完整病程记录
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          if (!selectedPatient) {
                            toast.info('请先选择患者');
                            navigate('/hospital/emr/inpatient');
                            return;
                          }
                          // 日常病程记录模板 id = 17
                          navigate('/hospital/emr/inpatient-docs/17/new');
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        新增病程
                      </Button>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-200" />
                    <div className="space-y-4">
                      {MOCK_PROGRESS_NOTES.map((note, index) => (
                        <div key={index} className="relative pl-10">
                          <div className="absolute left-2 top-2 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
                          <Card className="overflow-hidden">
                            <CardHeader className="py-2 px-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">{note.type}</Badge>
                                <span className="text-sm font-medium text-slate-700">{note.doctor}</span>
                              </div>
                              <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {note.date}
                              </span>
                            </CardHeader>
                            <CardContent className="py-3 px-4">
                              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                                {note.content}
                              </p>
                            </CardContent>
                          </Card>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'operation' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">手 术 记 录</h2>
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                      {MOCK_OPERATION_NOTE}
                    </pre>
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <div className="text-right">
                        {operationSigned ? (
                          <div className="inline-flex flex-col items-end">
                            <DoctorSignature doctorName="乐可" showImage />
                            <button
                              type="button"
                              onClick={() => handleRevoke('operation')}
                              className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                            >
                              取消签名
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSign('operation', '手术记录')}
                            className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2"
                          >
                            点击签名
                          </button>
                        )}
                        <div className="text-sm text-slate-600 mt-2">{new Date().toLocaleDateString('zh-CN')}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 print:hidden flex-wrap">
                    <Button variant="outline" size="sm">打印记录</Button>
                    <Button variant="default" size="sm">
                      <Save className="w-4 h-4 mr-1" />
                      编辑
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'discharge' && (
                <div className="max-w-4xl mx-auto">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    <span className="text-sm text-amber-700">患者出院日期未定，请及时完成出院小结</span>
                  </div>
                  <div className="bg-white rounded-lg border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-center text-slate-800 mb-4">出 院 小 结</h2>
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                      {MOCK_DISCHARGE_SUMMARY}
                    </pre>
                    {/* 医师签名行 */}
                    <div className="flex justify-end mt-6 pt-2">
                      <div className="text-right">
                        {dischargeSigned ? (
                          <div className="inline-flex flex-col items-end">
                            <DoctorSignature doctorName="乐可" showImage />
                            <button
                              type="button"
                              onClick={() => handleRevoke('discharge')}
                              className="text-xs text-slate-500 hover:text-red-500 mt-1 print:hidden"
                            >
                              取消签名
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSign('discharge', '出院小结')}
                            className="text-sm text-blue-600 hover:text-blue-700 underline underline-offset-2"
                          >
                            点击签名
                          </button>
                        )}
                        <div className="text-sm text-slate-600 mt-2">{new Date().toLocaleDateString('zh-CN')}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 print:hidden flex-wrap">
                    <Button variant="outline" size="sm">预览打印</Button>
                    <Button variant="default" size="sm">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      审核签发
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <p>未选择患者</p>
          </div>
        )}
      </Card>

      <style>{`
        @media print {
          [data-print-content] {
            display: block !important;
            visibility: visible !important;
            overflow: visible !important;
          }
          [data-print-content] img {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body { overflow: visible !important; }
          .overflow-hidden, .card { overflow: visible !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 0; size: A4 portrait; }
          section { break-inside: avoid; page-break-inside: auto; }
        }
      `}</style>
    </div>
  );
}
