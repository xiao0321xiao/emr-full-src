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
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import { formatDateTime } from './components/EmrDocumentHeader';
import { printDocument } from './utils/print-utils';
import {
  renderEmrSectionsHtml,
  EMR_SECTION_TITLE_CSS,
  BilingualTitle,
  buildBilingualTitleHtml,
  SECTION_EN_MAP,
} from './utils/section-titles';

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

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
      setPatientName('');
      setPatientGender('');
      setPatientAge('');
      setDepartment('');
      setBedNo('');
      setPatientNo('');
      setIsEditing(false);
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

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const printDate = new Date().toLocaleDateString('zh-CN');

    const showRecord = activeTab === 'record' || recordContent;
    const showDiscussion = activeTab === 'discussion' || discussionContent;

    let bodyHtml = '';

    if (showRecord && recordContent) {
      const sigUrl = getSignatureByName(signingDoctor, 'doctor');
      bodyHtml += `
        <div class="print-section-block">
          <h2 class="print-section-title">死 亡 记 录</h2>
          <div class="print-meta-line">
            <span>死亡时间：${deathTime || ''}</span>
          </div>
          <div class="print-pre">${renderEmrSectionsHtml(recordContent)}</div>
          <div class="print-note-sign">
            <span style="font-size:13px;color:#64748b;margin-right:12px;">${printDate}</span>
            <div class="print-note-sign-row">
              <span style="font-size:13px;color:#334155;margin-right:8px;">医师：${signingDoctor || ''}</span>
              ${signingDoctor ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="签名" /></span>` : ''}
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
          <div class="print-pre">${renderEmrSectionsHtml(discussionContent)}</div>
          <div class="print-note-sign">
            <span style="font-size:13px;color:#64748b;margin-right:12px;">${printDate}</span>
            <div class="print-note-sign-row">
              <span style="font-size:13px;color:#334155;margin-right:8px;">主持人：${hostDoctorName || ''}</span>
              ${hostDoctorName ? `<span class="print-note-sign-img"><img src="${sigUrl}" alt="签名" /></span>` : ''}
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
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  ${EMR_SECTION_TITLE_CSS}
  .print-section-block { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section-block:last-child { border-bottom: none; }
  .print-section-title { font-size: 18px; font-weight: bold; text-align: center; color: #1e293b; margin: 0 0 16px 0; letter-spacing: 0.15em; }
  .print-meta-line { font-size: 13px; color: #475569; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 12px; gap: 8px; }
  .print-note-sign-row { display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #334155; padding-bottom: 2px; min-width: 180px; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; width: 100px; height: 28px; overflow: hidden; flex-shrink: 0; }
  .print-note-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="emr-patient-bar" style="text-align:right;">
      <div class="emr-patient-row" style="justify-content:flex-end;gap:12px;">
        <span>姓名：${patientName || ''}</span>
        <span>性别：${patientGender || ''}</span>
        <span>年龄：${patientAge || ''}岁</span>
      </div>
      <div class="emr-patient-row" style="justify-content:flex-end;">
        <span>${formatPatientLine({ department, bedNo, patientNo })}</span>
      </div>
    </div>
  </div>
  ${buildBilingualTitleHtml('死亡记录', SECTION_EN_MAP['死亡记录'] || '', 1)}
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
            <span><span className="text-slate-400">入院：</span><span className="text-slate-700">{formatDateTime(patient.admissionDate)}</span></span>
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
              <Button variant="outline" onClick={() => setViewMode(true)}>
                <Eye className="w-4 h-4 mr-1" />
                查看
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit3 className="w-4 h-4 mr-1" />
                编辑
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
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
              <BilingualTitle level={1} cn="死亡记录" />
              {recordContent ? (
                <div
                  className="text-sm text-slate-700 leading-relaxed font-sans"
                  style={{ fontFamily: 'SimSun, 宋体, serif' }}
                  dangerouslySetInnerHTML={{ __html: renderEmrSectionsHtml(recordContent) }}
                />
              ) : (
                <div className="min-h-[400px] flex items-center justify-center text-slate-400 text-sm">
                  暂无死亡记录，请点击"编辑"填写
                </div>
              )}
              <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
                <div>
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
              <BilingualTitle level={1} cn="死亡病例讨论记录" />
              {discussionContent ? (
                <div
                  className="text-sm text-slate-700 leading-relaxed font-sans"
                  style={{ fontFamily: 'SimSun, 宋体, serif' }}
                  dangerouslySetInnerHTML={{ __html: renderEmrSectionsHtml(discussionContent) }}
                />
              ) : (
                <div className="min-h-[400px] flex items-center justify-center text-slate-400 text-sm">
                  暂无死亡讨论记录，请点击"编辑"填写
                </div>
              )}
              <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
                <div>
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

      {/* A4 查看弹窗 */}
      {viewMode && (
        <A4DocumentDialog
          open={viewMode}
          onOpenChange={setViewMode}
          title={activeTab === 'record' ? '死亡记录 - 预览' : '死亡病例讨论记录 - 预览'}
          showToolbar={true}
          onPrint={handlePrint}
          onExportImage={handleExportImage}
          paperPadding="20mm 25mm"
          showPageNumber={false}
          showCloseButton={true}
          footerActions={
            <Button variant="default" onClick={() => setViewMode(false)}>
              <X className="w-4 h-4 mr-1" />
              关闭
            </Button>
          }
        >
          <div dangerouslySetInnerHTML={{
            __html: buildPrintHtml()
              .replace(/<!DOCTYPE html><html><head>[\s\S]*?<style>[\s\S]*?<\/style><\/head><body>/, '')
              .replace(/<\/body><\/html>$/, '')
          }} />
        </A4DocumentDialog>
      )}

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        title={activeTab === 'record' ? '编辑死亡记录' : '编辑死亡病例讨论记录'}
        showToolbar={true}
        onSave={handleSave}
        onPrint={handlePrint}
        onExportImage={handleExportImage}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </>
        }
      >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#000' }}>
          {/* 文书标题 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '18px', marginBottom: '20px' }}>
            {activeTab === 'record' ? '死亡记录' : '死亡病例讨论记录'}
          </div>

          {/* 患者信息栏 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patientName || '＿＿＿'}</span>
              <span>性别：{patientGender || '＿＿＿'}</span>
              <span>年龄：{patientAge ? patientAge + '岁' : '＿＿＿'}</span>
              <span>科室：{department || '＿＿＿'}</span>
              <span>床号：{bedNo || '＿＿＿'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>{getPatientNoLabel(patientNo || '')}：{patientNo || '＿＿＿'}</span>
              <span>死亡时间：{deathTime || '＿＿＿'}</span>
            </div>
          </div>

          {/* 正文编辑区 */}
          <div style={{ marginTop: '8px' }}>
            <Textarea
              value={activeTab === 'record' ? recordContent : discussionContent}
              onChange={(e) => {
                if (activeTab === 'record') {
                  setRecordContent(e.target.value);
                } else {
                  setDiscussionContent(e.target.value);
                }
              }}
              placeholder={activeTab === 'record' ? '请填写死亡记录内容...' : '请填写死亡病例讨论记录...'}
              style={{
                width: '100%',
                minHeight: '480px',
                fontFamily: 'SimSun, 宋体, serif',
                fontSize: '14px',
                lineHeight: 1.8,
                color: '#000',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '8px 10px',
                resize: 'vertical',
                background: '#fff',
                whiteSpace: 'pre-wrap',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* 签名区 */}
          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>
                  {activeTab === 'record' ? '医师签名：' : '主持人签名：'}
                </span>
                <div style={{ width: '180px' }}>
                  <SignatureSelect
                    role="doctor"
                    value={activeTab === 'record' ? signingDoctor || undefined : hostDoctorName || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => {
                      if (activeTab === 'record') {
                        setSigningDoctor(doc.name);
                      } else {
                        setHostDoctorName(doc.name);
                      }
                      toast.success('签名成功');
                    }}
                    onRevoke={() => {
                      if (activeTab === 'record') {
                        setSigningDoctor('');
                      } else {
                        setHostDoctorName('');
                      }
                      toast.info('已撤销签名');
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </A4DocumentDialog>
    </div>
  );
}
