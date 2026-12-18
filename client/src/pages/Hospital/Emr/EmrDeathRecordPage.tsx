import { useState, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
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
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { type Patient } from '@client/src/data/patients';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import { EmrDocumentHeader, formatDateTime } from './components/EmrDocumentHeader';
import { printDocument, escapePrintHtml } from './utils/print-utils';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';


const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrDeathRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useEmrPatientSafe();
  const [patientName, setPatientName] = useState('');
  const [patientGender, setPatientGender] = useState<string>('');
  const [patientAge, setPatientAge] = useState('');
  const [department, setDepartment] = useState('');
  const [bedNo, setBedNo] = useState('');
  const [patientNo, setPatientNo] = useState('');
  const [deathTime, setDeathTime] = useState('');

  const [activeTab, setActiveTab] = useState('record');
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const viewIframeRef = useRef<HTMLIFrameElement>(null);
  const [recordContent, setRecordContent] = useState('');
  const [discussionContent, setDiscussionContent] = useState('');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [hostDoctorName, setHostDoctorName] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');

  const STORAGE_KEY = 'emr_death_record';

  // 切换患者时加载对应数据
  useEffect(() => {
    if (!patient) {
      setRecordContent('');
      setDiscussionContent('');
      setSigningDoctor('');
      setHostDoctorName('');
      setDeathTime('');
      setPatientName('');
      setPatientGender('');
      setPatientAge('');
      setDepartment('');
      setBedNo('');
      setPatientNo('');
      setIsEditing(false);
      setStatus('draft');
      return;
    }
    // 同步患者基础信息到本地表单字段（Context 侧变更时也能刷新）
    setPatientName(patient.name);
    setPatientGender(patient.gender);
    setPatientAge(String(patient.age));
    setDepartment(patient.department);
    setBedNo(patient.bedNo || '');
    setPatientNo(patient.patientNo || '');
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
        setStatus(data.status || 'draft');
      } else {
        setRecordContent('');
        setDiscussionContent('');
        setSigningDoctor('');
        setHostDoctorName('');
        setDeathTime('');
        setStatus('draft');
      }
      setIsEditing(false);
    } catch {
      setRecordContent('');
      setDiscussionContent('');
      setSigningDoctor('');
      setHostDoctorName('');
      setDeathTime('');
      setStatus('draft');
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
        status,
      }));
      toast.success('记录已保存');
      setIsEditing(false);
    } catch {
      toast.error('保存失败');
    }
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const printDate = new Date().toLocaleDateString('zh-CN');

    // 信息栏字段：科别取上级科室，病区取具体病区
    const rawDept = String(department || '');
    const deptDisplay = /病区$/.test(rawDept) ? '精神病学科' : rawDept;
    const wardDisplay = String(patient?.ward || '') || (/病区$/.test(rawDept) ? rawDept : '');
    const admitText = String(patient?.admissionDate || '').replace('T', ' ').slice(0, 19);
    const dischargeText = String(patient?.dischargeDate || '').replace('T', ' ').slice(0, 19);
    const patientNoLabel = admitText ? '住院号' : getPatientNoLabel(patientNo);

    const showRecord = activeTab === 'record' || recordContent;
    const showDiscussion = activeTab === 'discussion' || discussionContent;

    let bodyHtml = '';

    if (showRecord && recordContent) {
      const sigUrl = getSignatureByName(signingDoctor, 'doctor');
      bodyHtml += `
        <div class="print-section-block">
          <div class="print-meta-line">
            <span>死亡时间：${deathTime || ''}</span>
          </div>
          <pre class="print-pre">${escapePrintHtml(recordContent)}</pre>
          <div class="print-note-sign">
            <div class="print-sign-block">
              <div class="print-note-sign-row">
                <span style="font-size:13px;color:#334155;margin-right:8px;">医师：${signingDoctor || ''}</span>
                ${signingDoctor ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="签名" /></span>` : ''}
              </div>
              <div class="print-sign-date">日期：${printDate}</div>
            </div>
          </div>
        </div>
      `;
    }

    if (showDiscussion && discussionContent) {
      const sigUrl = getSignatureByName(hostDoctorName, 'doctor');
      bodyHtml += `
        <div class="print-section-block">
          <h2 class="print-section-title">死亡病例讨论记录</h2>
          <pre class="print-pre">${escapePrintHtml(discussionContent)}</pre>
          <div class="print-note-sign">
            <div class="print-sign-block">
              <div class="print-note-sign-row">
                <span style="font-size:13px;color:#334155;margin-right:8px;">主持人：${hostDoctorName || ''}</span>
                ${hostDoctorName ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="签名" /></span>` : ''}
              </div>
              <div class="print-sign-date">日期：${printDate}</div>
            </div>
          </div>
        </div>
      `;
    }

    if (!bodyHtml) {
      bodyHtml = '<p class="print-empty">暂无记录内容</p>';
    }

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>死亡记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${DOCUMENT_HEADER_CSS}
  .print-patient-info { font-size: 13px; line-height: 1.8; color: #000; margin: 2px 0 10px 0; font-family: "SimSun", "宋体", serif; }
  .pi-row { display: flex; align-items: center; justify-content: space-between; }
  .pi-row + .pi-row { margin-top: 2px; }
  .pi-item { display: flex; align-items: center; white-space: nowrap; }
  .pi-val { display: inline-block; flex: 1; padding: 0 2px; line-height: 1.4; text-align: center; overflow: hidden; text-overflow: ellipsis; }
  .pi-sep { margin: 0 4px; flex-shrink: 0; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-section-block { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section-block:last-child { border-bottom: none; }
  .print-section-title { font-size: 16px; font-weight: bold; text-align: center; color: #1e293b; margin: 0 0 12px 0; letter-spacing: 0.1em; }
  .print-meta-line { font-size: 13px; color: #475569; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
  .print-note-sign { display: flex; justify-content: flex-end; margin-top: 14px; }
  .print-sign-block { display: flex; flex-direction: column; gap: 4px; min-width: 240px; }
  .print-note-sign-row { display: flex; align-items: center; gap: 8px; padding-bottom: 2px; }
  .print-sign-date { font-size: 13px; color: #334155; text-align: left; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; width: 100px; height: 28px; overflow: hidden; flex-shrink: 0; }
  .print-note-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${buildDocumentHeaderHtml({ title: '死亡记录', titleEn: 'DEATH RECORD', emblemUrl })}
  <div class="print-patient-info">
    <div class="pi-row">
      <div class="pi-item" style="flex:1;">姓名：<span class="pi-val" style="max-width:6em;">${escapePrintHtml(patientName) || '—'}</span></div>
      <span class="pi-sep">　</span>
      <div class="pi-item" style="flex:1;">性别：<span class="pi-val" style="max-width:6em;">${escapePrintHtml(patientGender) || '—'}</span></div>
      <span class="pi-sep">　</span>
      <div class="pi-item" style="flex:1;">年龄：<span class="pi-val" style="max-width:6em;">${formatAge(patientAge) || '—'}</span></div>
      <span class="pi-sep">　</span>
      <div class="pi-item" style="flex:1.5;">科别：<span class="pi-val" style="min-width:5em;">${escapePrintHtml(deptDisplay) || '—'}</span></div>
      <span class="pi-sep">　</span>
      <div class="pi-item" style="flex:1.5;">病区：<span class="pi-val" style="min-width:5em;">${escapePrintHtml(wardDisplay) || '—'}</span></div>
      <span class="pi-sep">　</span>
      <div class="pi-item" style="flex:1;">床号：<span class="pi-val" style="max-width:6em;">${escapePrintHtml(bedNo) || '—'}</span></div>
    </div>
    <div class="pi-row">
      <div class="pi-item" style="flex:2;">${patientNoLabel}：<span class="pi-val" style="min-width:8em;">${escapePrintHtml(patientNo) || '—'}</span></div>
      <span class="pi-sep">　</span>
      <div class="pi-item" style="flex:3;">入院日期：<span class="pi-val" style="min-width:12em;">${escapePrintHtml(admitText) || '—'}</span></div>
      <span class="pi-sep">　</span>
      <div class="pi-item" style="flex:3;">出院日期：<span class="pi-val" style="min-width:12em;">${escapePrintHtml(dischargeText) || '—'}</span></div>
    </div>
  </div>
  <div class="print-body">${bodyHtml}</div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '死亡记录');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '死亡记录',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const handleSubmit = () => {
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
        status: 'pending-review',
      }));
      setStatus('pending-review');
      setIsEditing(false);
      toast.success('死亡记录已提交审核，等待质控');
    } catch {
      toast.error('提交失败，请重试');
    }
  };

  useEffect(() => {
    if (!viewMode || !viewIframeRef.current) return;
    const iframe = viewIframeRef.current;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();
  }, [viewMode, activeTab, recordContent, discussionContent, signingDoctor, hostDoctorName, patientName, patientGender, patientAge, department, bedNo, patientNo, deathTime, hospitalName, hospitalEnName]);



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
            <span><span className="text-slate-400">入院：</span><span className="text-slate-700">{formatDateTime(patient.admissionDate)}</span></span>
            <span><span className="text-slate-400">床号：</span><span className="text-slate-700">{patient.bedNo}</span></span>
            <span><span className="text-slate-400">{getPatientNoLabel(patient.patientNo)}：</span><span className="text-slate-700">{patient.patientNo}</span></span>
          </div>
        )}
      </div>

      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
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
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="destructive">死亡记录</Badge>
              <Button variant="outline" onClick={() => setViewMode(true)}>
                <Eye className="w-4 h-4 mr-1" />
                查看
              </Button>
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
              <Button
                variant="default"
                onClick={handleSubmit}
                disabled={status === 'pending-review' || status === 'completed'}
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                {status === 'pending-review' ? '待质控中' : status === 'completed' ? '已审核' : '提交审核'}
              </Button>
              <Button variant="default" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />
                保存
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
              <EmrDocumentHeader title="死亡记录" patient={patient} />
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
              <EmrDocumentHeader title="死亡病例讨论记录" patient={patient} />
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

      {/* 查看模式全屏 A4 文档 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto">
          <div className="relative w-full max-w-[840px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white text-lg font-medium">A4 文档预览</h3>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-1" />
                  打印
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportImage}>
                  <ImageIcon className="w-4 h-4 mr-1" />
                  导出图片
                </Button>
                <Button variant="default" size="sm" onClick={() => setViewMode(false)}>
                  <X className="w-4 h-4 mr-1" />
                  关闭
                </Button>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-2xl overflow-hidden" style={{ width: '794px', margin: '0 auto' }}>
              <iframe
                ref={viewIframeRef}
                title="A4预览"
                style={{ width: '100%', minHeight: '1123px', border: 'none', display: 'block' }}
              />
            </div>
          </div>
        </div>
      )}

      <AiDocWriterPanel
        docKey="death_record"
        docTitle="死亡记录/死亡讨论"
        patient={patient}
        currentText={[recordContent, discussionContent].filter(Boolean).join('\n')}
        onApply={(text) => {
          if (activeTab === 'discussion') setDiscussionContent(text);
          else setRecordContent(text);
        }}
      />
    </div>
  );
}

