import { useState, useEffect } from 'react';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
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
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

export default function EmrDeathRecordPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [patientName, setPatientName] = useState('');
  const [patientGender, setPatientGender] = useState<string>('');
  const [patientAge, setPatientAge] = useState('');
  const [department, setDepartment] = useState('');
  const [bedNo, setBedNo] = useState('');
  const [patientNo, setPatientNo] = useState('');
  const [deathTime, setDeathTime] = useState('');

  const [activeTab, setActiveTab] = useState('record');
  const [isEditing, setIsEditing] = useState(false);
  const [recordContent, setRecordContent] = useState('');
  const [discussionContent, setDiscussionContent] = useState('');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [hostDoctorName, setHostDoctorName] = useState('');

  const STORAGE_KEY = 'emr_death_record';

  // 切换患者时加载对应数据
  useEffect(() => {
    if (!patient) {
      setRecordContent('');
      setDiscussionContent('');
      setSigningDoctor('');
      setHostDoctorName('');
      setDeathTime('');
      setIsEditing(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const data = JSON.parse(saved);
        setRecordContent(data.recordContent || '');
        setDiscussionContent(data.discussionContent || '');
        setSigningDoctor(data.signingDoctor || '');
        setHostDoctorName(data.hostDoctorName || '');
        setDeathTime(data.deathTime || '');
      } else {
        setRecordContent('');
        setDiscussionContent('');
        setSigningDoctor('');
        setHostDoctorName('');
        setDeathTime('');
      }
      setIsEditing(false);
    } catch {
      setRecordContent('');
      setDiscussionContent('');
      setSigningDoctor('');
      setHostDoctorName('');
      setDeathTime('');
    }
  }, [patient]);

  const handlePatientChange = (p: Patient | null) => {
    setPatient(p);
    if (!p) {
      setPatientName('');
      setPatientGender('');
      setPatientAge('');
      setDepartment('');
      setBedNo('');
      setPatientNo('');
      setActiveTab('record');
      setIsEditing(false);
      return;
    }
    setPatientName(p.name);
    setPatientGender(p.gender);
    setPatientAge(String(p.age));
    setDepartment(p.department);
    setBedNo(p.bedNo);
    setPatientNo(p.patientNo);
    setActiveTab('record');
    setIsEditing(false);
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({
        recordContent,
        discussionContent,
        signingDoctor,
        hostDoctorName,
        deathTime,
      }));
      toast.success('记录已保存');
      setIsEditing(false);
    } catch {
      toast.error('保存失败');
    }
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  const handleExportImage = () => {
    const node = document.querySelector('[data-print-content]') || document.querySelector('.print-content');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '死亡记录' }).catch(() => {});
      }).catch(() => {});
      return;
    }
    // fallback：找主要内容容器
    const card = document.querySelector('main > div > .space-y-4 > div:nth-child(2)');
    if (card instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(card, { fileName: '死亡记录' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const handleSubmit = () => {
    toast.success('已提交审核');
  };



  return (
    <div className="space-y-4">
      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-600">当前患者：</span>
          <div className="w-72">
            <PatientSelect
              value={patient?.id || ''}
              onChange={handlePatientChange}
              placeholder="选择患者"
            />
          </div>
        </div>
        {patient && (
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span><span className="text-slate-400">科室：</span><span className="text-slate-700">{patient.department}</span></span>
            <span><span className="text-slate-400">床号：</span><span className="text-slate-700">{patient.bedNo}</span></span>
            <span><span className="text-slate-400">{getPatientNoLabel(patient.patientNo)}：</span><span className="text-slate-700">{patient.patientNo}</span></span>
          </div>
        )}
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
                      value={patientNo}
                      onChange={(e) => setPatientNo(e.target.value)}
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
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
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
                   <SignatureSelect
                     role="doctor"
                     value={signingDoctor || undefined}
                     label="医师签名"
                     editable
                     variant="text"
                     onSelect={(doc) => {
                       setSigningDoctor(doc.name);
                       toast.success('签名成功');
                     }}
                     onRevoke={() => {
                       setSigningDoctor('');
                       toast.info('已撤销签名');
                     }}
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
                   <SignatureSelect
                     role="doctor"
                     value={hostDoctorName || undefined}
                     label="主持人签名"
                     editable
                     variant="text"
                     onSelect={(doc) => {
                       setHostDoctorName(doc.name);
                       toast.success('签名成功');
                     }}
                     onRevoke={() => {
                       setHostDoctorName('');
                       toast.info('已撤销签名');
                     }}
                   />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">Nailong First People's Hospital</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patientName} &nbsp; 性别：{patientGender} &nbsp; 年龄：{patientAge}岁</div>
              <div>{formatPatientLine({ department, bedNo, patientNo })}</div>
            </div>
          </div>
          <h1 className="print-title">
            {activeTab === 'record' ? '死 亡 记 录' : '死亡病例讨论记录'}
          </h1>
          <div className="print-body">
            {activeTab === 'record' ? (
              recordContent ? (
                <pre className="print-pre">{recordContent}</pre>
              ) : (
                <p className="print-empty">暂无死亡记录</p>
              )
            ) : (
              discussionContent ? (
                <pre className="print-pre">{discussionContent}</pre>
              ) : (
                <p className="print-empty">暂无死亡讨论记录</p>
              )
            )}
          </div>
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">医师签名：</div>
              <div className="print-signature-img">
                {signingDoctor && (
                   <Image
                     src={getSignatureByName(signingDoctor, 'doctor')}
                     alt="医师签名"
                     style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                   />
                )}
              </div>
            </div>
            <div className="print-signature-row">
              <div className="print-signature-label">日期：</div>
              <div className="print-signature-value">{new Date().toLocaleDateString('zh-CN')}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #print-content, #print-content * { visibility: visible !important; }
          #print-content {
            display: block !important; position: absolute !important;
            left: 0 !important; top: 0 !important; width: 100% !important;
            padding: 0 !important; margin: 0 !important;
          }
          .print-page {
            width: 100%; min-height: 100vh; background: #fff !important;
            padding: 15mm; box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif; color: #1a202c;
          }
          .print-header {
            display: flex !important; align-items: center !important; justify-content: space-between !important;
            padding-bottom: 12px !important; margin-bottom: 20px !important;
            border-bottom: 2px solid #334155 !important;
          }
          .print-logo { width: 48px !important; height: 48px !important; border-radius: 50% !important; object-fit: cover !important; }
           .print-hospital-name { font-size: 26px !important; font-weight: bold !important; color: #1a365d !important; line-height: 1.2 !important; }
           .print-hospital-en { font-size: 10px !important; color: #64748b !important; letter-spacing: 0.22em !important; margin-top: 2px !important; font-family: Georgia, serif !important; text-align: justify !important; text-align-last: justify !important; }
          .print-patient-info { text-align: right !important; font-size: 12px !important; color: #475569 !important; line-height: 1.8 !important; }
          .print-title {
            text-align: center !important; font-size: 22px !important; font-weight: bold !important;
            color: #1e293b !important; margin: 10px 0 24px 0 !important; letter-spacing: 0.2em !important;
          }
          .print-body { font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; }
          .print-pre {
            white-space: pre-wrap !important; word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; margin: 0 !important;
          }
          .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
          .print-signature-block {
            margin-top: 40px !important; padding-top: 16px !important;
            display: flex !important; justify-content: flex-end !important; gap: 40px !important;
          }
          .print-signature-row {
            display: flex !important; align-items: flex-end !important;
            gap: 8px !important; margin-bottom: 8px !important;
          }
          .print-signature-label { font-size: 14px !important; color: #475569 !important; white-space: nowrap !important; }
          .print-signature-img {
            min-width: 100px !important; border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important; display: flex !important; justify-content: flex-end !important;
            height: 44px !important; align-items: flex-end !important; overflow: hidden !important;
          }
          .print-signature-value {
            min-width: 120px !important; border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important; font-size: 14px !important; text-align: right !important;
          }
          body { overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait !important; margin: 0 !important; }
          img { max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
