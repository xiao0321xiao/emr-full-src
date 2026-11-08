import { useState, useEffect } from 'react';
import { formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  MessageSquare,
  Plus,
  Save,
  Printer,
  Users,
  Calendar,
  FileText,
  X,
  Image as ImageIcon,
  Eye,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { printDocument } from './utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';
import { Image } from '@client/src/components/ui/image';
import { useEmrPatientSafe } from './EmrPatientContext';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { EmrDocumentHeader, EmrA4Container } from './components/EmrDocumentHeader';

interface DiscussionRecord {
  id: string;
  date: string;
  location: string;
  topic: string;
  chairman: string;
  attendees: string[];
  caseSummary: string;
  opinions: string;
  conclusion: string;
  signed: boolean;
  signatureTime?: string;
}

const INITIAL_RECORDS: DiscussionRecord[] = [];



export default function EmrDiscussionPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<DiscussionRecord[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [viewMode, setViewMode] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const STORAGE_KEY = 'emr_discussion';

  // 切换患者时加载对应讨论记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setSigningDoctor('');
      setShowNew(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecords(parsed);
          setSigningDoctor('');
        } else {
          setRecords(parsed.records || []);
          setSigningDoctor(parsed.signingDoctor || '');
        }
      } else {
        setRecords([]);
        setSigningDoctor('');
      }
      setShowNew(false);
    } catch {
      setRecords([]);
      setSigningDoctor('');
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ records, signingDoctor }));
    } catch {
      // ignore
    }
  }, [records, signingDoctor, patient]);
  const [showNew, setShowNew] = useState(false);
  const [topic, setTopic] = useState('');
  const [location, setLocation] = useState('');
  const [chairman, setChairman] = useState('');
  const [attendeeInput, setAttendeeInput] = useState('');
  const [attendees, setAttendees] = useState<string[]>([]);
  const [caseSummary, setCaseSummary] = useState('');
  const [opinions, setOpinions] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [newSigningDoctor, setNewSigningDoctor] = useState('');

  const addAttendee = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (attendees.includes(trimmed)) {
      toast.error('该医生已添加');
      return;
    }
    setAttendees([...attendees, trimmed]);
    setAttendeeInput('');
  };

  const removeAttendee = (name: string) => {
    setAttendees(attendees.filter((a) => a !== name));
  };

  const handleSave = () => {
    if (!topic.trim()) {
      toast.error('请输入讨论主题');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!newSigningDoctor.trim()) {
      toast.error('请选择签名医生');
      return;
    }
    const sigTime = new Date().toLocaleString('zh-CN', { hour12: false });
    const newRecord: DiscussionRecord = {
      id: `D-${Date.now()}`,
      date: sigTime,
      location: location || '医生办公室',
      topic,
      chairman: newSigningDoctor,
      attendees: attendees.length > 0 ? attendees : [newSigningDoctor],
      caseSummary,
      opinions,
      conclusion,
      signed: true,
      signatureTime: sigTime,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setTopic('');
    setLocation('');
    setChairman('');
    setAttendees([]);
    setCaseSummary('');
    setOpinions('');
    setConclusion('');
    setNewSigningDoctor('');
    toast.success('疑难病例讨论记录已保存');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;

    const recordsHtml = records.length === 0
      ? '<p class="print-empty">暂无疑难病例讨论记录</p>'
      : records.map((record: DiscussionRecord, idx: number) => {
          const sigUrl = getSignatureByName(record.chairman, 'doctor');
          return `
            <div class="print-note-item">
              <div style="font-weight:bold;margin-bottom:8px;font-size:15px;color:#1e293b;">
                第 ${idx + 1} 次讨论：${record.topic.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>讨论时间：${record.date}</div>
                <div>讨论地点：${record.location.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div>主持人：${record.chairman.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div>参加人员：${record.attendees.map((a: string) => a.replace(/</g, '&lt;').replace(/>/g, '&gt;')).join('、')}</div>
              </div>
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病例摘要</div>
                <pre class="print-pre">${record.caseSummary.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              </div>
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">讨论意见</div>
                <pre class="print-pre">${record.opinions.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              </div>
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">总结意见</div>
                <pre class="print-pre">${record.conclusion.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              </div>
              <div class="print-note-sign">
                <div class="print-note-sign-inner" style="margin-left: auto;">
                  <div class="print-note-sign-row">
                    <span class="print-note-sign-label">主持人：</span>
                    <span class="print-note-sign-line">
                      <span style="font-size:13px;color:#334155;padding-left:4px;flex-shrink:0;white-space:nowrap;">${record.chairman.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>
                      <span class="print-note-sign-img"><img src="${sigUrl}" alt="签名" /></span>
                    </span>
                  </div>
                  <div class="print-note-date-row">
                    <span class="print-note-date-label">日　　期：</span>
                    <span class="print-note-date-val">${record.signatureTime || record.date}</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>疑难病例讨论记录</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  ${EMR_SECTION_TITLE_CSS}
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 14px; }
  .print-note-sign { margin-top: 14px; }
  .print-note-sign-inner { display: inline-flex; flex-direction: column; align-items: stretch; min-width: 240px; margin-left: auto; }
  .print-note-sign-row { display: flex; align-items: flex-end; gap: 4px; min-height: 28px; }
  .print-note-sign-label { width: 84px; flex-shrink: 0; white-space: nowrap; font-size: 14px; color: #1e293b; padding-bottom: 2px; text-align: left; }
  .print-note-sign-line { flex: 1; min-width: 140px; display: flex; align-items: flex-end; justify-content: center; gap: 6px; height: 28px; border-bottom: 1px solid #334155; padding-bottom: 2px; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 28px; overflow: hidden; flex-shrink: 0; }
  .print-note-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-note-date-row { display: flex; align-items: flex-end; gap: 4px; margin-top: 6px; }
  .print-note-date-label { width: 84px; flex-shrink: 0; white-space: nowrap; font-size: 14px; color: #1e293b; padding-bottom: 2px; text-align: left; }
  .print-note-date-val { flex: 1; min-width: 140px; border-bottom: 1px solid #334155; padding: 0 4px; padding-bottom: 2px; font-size: 14px; color: #475569; text-align: center; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${buildPrintHeaderHtml({
    emblemUrl,
    hospitalName: hName,
    hospitalEn: hEn,
    title: '疑难病例讨论记录',
    titleEn: SECTION_EN_MAP['疑难病例讨论记录'] || '',
    showDivider: true,
    dividerWidth: '2px',
    rightContentHtml: `
      <div class="emr-patient-bar" style="text-align:right;line-height:1.6;">
        <div class="emr-patient-row" style="justify-content:flex-end;gap:20px;">
          <span>姓名：${patient?.name || ''}</span>
          <span>性别：${patient?.gender || ''}</span>
          <span>年龄：${patient?.age || ''}岁</span>
        </div>
        <div class="emr-patient-row" style="justify-content:flex-end;gap:20px;">
          <span>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</span>
        </div>
      </div>
    `,
  })}
  <div class="print-body">${recordsHtml}</div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '病例讨论记录');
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
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `${patient?.name || '患者'}_疑难病例讨论_${dateStr}`;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch((err: unknown) => {
          logger.error('导出图片失败', err);
          toast.error('导出图片失败，请稍后重试');
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const viewedRecords = selectedRecordId
    ? records.filter((r) => r.id === selectedRecordId)
    : records;

  const handleViewAll = () => {
    setSelectedRecordId(null);
    setViewMode(true);
  };

  const handleViewRecord = (recordId: string) => {
    setSelectedRecordId(recordId);
    setViewMode(true);
  };

  const handleBackToList = () => {
    setViewMode(false);
    setSelectedRecordId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <BilingualTitle level={1} cn="疑难病例讨论" />
            <p className="text-sm text-slate-500">{patient?.name || ''} · {patient?.department || '-'} · 共 {records.length} 条</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
            />
          </div>
          <Button variant="outline" onClick={handleViewAll}>
            <Eye className="w-4 h-4 mr-1" />
            查看
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button variant="default" onClick={() => {
            setNewSigningDoctor(signingDoctor || '');
            setShowNew(true);
          }}>
            <Plus className="w-4 h-4 mr-1" />
            新增讨论
          </Button>
        </div>
      </div>

      {/* 新增讨论弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={showNew}
        onOpenChange={(open) => !open && setShowNew(false)}
        title="新增疑难病例讨论"
        showToolbar={true}
        printTitle="疑难病例讨论记录"
        onSave={handleSave}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setShowNew(false)}>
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
            疑难病例讨论记录
          </div>

          {/* 患者信息 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patient?.name || '＿＿＿'}</span>
              <span>性别：{patient?.gender || '＿＿＿'}</span>
              <span>年龄：{patient?.age ? patient.age + '岁' : '＿＿＿'}</span>
              <span>科别：{patient?.department || '＿＿＿'}</span>
              <span>床号：{patient?.bedNo || '＿＿＿'}</span>
              <span>住院号：{patient?.inpatientNo || patient?.patientNo || '＿＿＿'}</span>
            </div>
          </div>

          {/* 讨论主题 + 地点 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', fontWeight: 'bold' }}>讨论主题：</label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="请输入讨论主题"
                style={{ fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', fontWeight: 'bold' }}>讨论地点：</label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="如：医生办公室"
                style={{ fontSize: '13px' }}
              />
            </div>
          </div>

          {/* 主持人 + 参加人员 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', fontWeight: 'bold' }}>主持人：</label>
              <DoctorSelect
                value={chairman}
                onChange={(d) => setChairman(d.name)}
                placeholder="搜索选择主持人"
                allowCreate
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', fontWeight: 'bold' }}>参加人员：</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                <div style={{ flex: 1 }}>
                  <DoctorSelect
                    value={attendeeInput}
                    onChange={(d) => {
                      if (d?.name) addAttendee(d.name);
                    }}
                    placeholder="搜索并添加医生"
                    allowCreate
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', minHeight: '28px' }}>
                {attendees.map((name: string) => (
                  <Badge key={name} variant="secondary" className="gap-1 pr-1 text-xs">
                    {name}
                    <button
                      type="button"
                      onClick={() => removeAttendee(name)}
                      className="ml-1 hover:text-red-500"
                      aria-label={`移除${name}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* 病例摘要 */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', fontWeight: 'bold' }}>病例摘要：</label>
            <Textarea
              value={caseSummary}
              onChange={(e) => setCaseSummary(e.target.value)}
              placeholder="请输入病例摘要..."
              style={{
                width: '100%',
                minHeight: '100px',
                fontFamily: 'SimSun, 宋体, serif',
                fontSize: '13px',
                lineHeight: 1.6,
                color: '#000',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '6px 10px',
                resize: 'vertical',
                background: '#fff',
                whiteSpace: 'pre-wrap',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* 讨论意见 */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', fontWeight: 'bold' }}>讨论意见：</label>
            <Textarea
              value={opinions}
              onChange={(e) => setOpinions(e.target.value)}
              placeholder="请输入讨论过程与各位医师意见..."
              style={{
                width: '100%',
                minHeight: '150px',
                fontFamily: 'SimSun, 宋体, serif',
                fontSize: '13px',
                lineHeight: 1.6,
                color: '#000',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '6px 10px',
                resize: 'vertical',
                background: '#fff',
                whiteSpace: 'pre-wrap',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* 总结意见 */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', fontWeight: 'bold' }}>总结意见：</label>
            <Textarea
              value={conclusion}
              onChange={(e) => setConclusion(e.target.value)}
              placeholder="请输入讨论结论与诊疗方案..."
              style={{
                width: '100%',
                minHeight: '100px',
                fontFamily: 'SimSun, 宋体, serif',
                fontSize: '13px',
                lineHeight: 1.6,
                color: '#000',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '6px 10px',
                resize: 'vertical',
                background: '#fff',
                whiteSpace: 'pre-wrap',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* 签名区 */}
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                <span style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>主持人签名：</span>
                <div style={{ width: '180px' }}>
                  <SignatureSelect
                    role="doctor"
                    value={newSigningDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setNewSigningDoctor(doc.name)}
                    onRevoke={() => setNewSigningDoctor('')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </A4DocumentDialog>

      {!viewMode && (
        <>
      {records.map((record) => (
        <Card key={record.id} className="overflow-hidden">
          <CardHeader className="py-3 px-4 bg-amber-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">{record.topic}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    主持人：{record.chairman}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {record.date}
                  </span>
                </div>
              </div>
              <Badge variant="outline" className="bg-amber-100 text-amber-700 border-0">
                疑难讨论
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="text-sm text-slate-600 mb-3">
              <span className="font-medium text-slate-700">参加人员：</span>
              {record.attendees.join('、')}
            </div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" />
                病例摘要
              </h4>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {record.caseSummary}
                </p>
              </div>
            </div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                讨论意见
              </h4>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {record.opinions}
                </p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                总结意见
              </h4>
              <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
                  {record.conclusion}
                </p>
              </div>
            </div>
            <div className="flex justify-end items-center gap-3 mt-4 pt-3 border-t border-slate-100">
              <Button variant="ghost" size="sm" onClick={() => handleViewRecord(record.id)}>
                <Eye className="w-3.5 h-3.5 mr-1" />
                查看
              </Button>
              <span className="text-xs text-slate-400">{record.signatureTime || record.date}</span>
              <div className="flex items-center gap-3 border-b border-slate-500 pb-0.5" style={{ minWidth: '200px' }}>
                <span className="text-sm font-medium text-slate-700 flex-shrink-0">主持人：{record.chairman}</span>
                <div className="overflow-hidden flex-shrink-0" style={{ width: '80px', height: '28px' }}>
                  <Image
                    src={getSignatureByName(record.chairman, 'doctor')}
                    alt="签名"
                    className="w-full h-full object-contain opacity-85"
                    style={{ backgroundColor: 'transparent' }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* 默认签名医生设置 */}
      <Card>
        <CardContent className="py-4 flex items-center justify-end gap-3">
          <span className="text-sm text-slate-500">默认签名医生：</span>
          <SignatureSelect
            role="doctor"
            value={signingDoctor || undefined}
            label=""
            editable
            variant="button"
            onSelect={(doc) => {
              setSigningDoctor(doc.name);
              toast.success('已设置默认签名医生');
            }}
            onRevoke={() => {
              setSigningDoctor('');
              toast.info('已清除默认签名医生');
            }}
          />
        </CardContent>
      </Card>
        </>
      )}

      {/* 查看模式：A4 分页堆叠 */}
      {viewMode && (
        <div className="space-y-4">
          {/* 顶部操作栏 */}
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleBackToList}>
                <ArrowLeft className="w-4 h-4 mr-1" />
                返回列表
              </Button>
              <span className="text-sm text-slate-600">
                疑难病例讨论记录 · {selectedRecordId ? '单条查看' : `共 ${viewedRecords.length} 条`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
            </div>
          </div>

          {/* A4 分页堆叠内容 */}
          <EmrA4Container
            pageHeader={<EmrDocumentHeader title="疑难病例讨论记录" patient={patient} />}
          >
            <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c' }}>
              {viewedRecords.length === 0 ? (
                <div className="min-h-[300px] flex items-center justify-center text-slate-400 text-sm">
                  暂无疑难病例讨论记录
                </div>
              ) : (
                viewedRecords.map((record: DiscussionRecord, idx: number) => {
                  const sigUrl = getSignatureByName(record.chairman, 'doctor');
                  const isLast = idx === viewedRecords.length - 1;
                  return (
                    <div
                      key={record.id}
                      style={{
                        marginBottom: isLast ? '0' : '28px',
                        paddingBottom: isLast ? '0' : '20px',
                        borderBottom: isLast ? 'none' : '1px dashed #cbd5e1',
                      }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '15px', color: '#1e293b' }}>
                        第 {idx + 1} 次讨论：{record.topic}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                        <div>讨论时间：{record.date}</div>
                        <div>讨论地点：{record.location}</div>
                        <div>主持人：{record.chairman}</div>
                        <div>参加人员：{record.attendees.join('、')}</div>
                      </div>
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>病例摘要</div>
                        <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: '8px 0' }}>
                          {record.caseSummary}
                        </pre>
                      </div>
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>讨论意见</div>
                        <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: '8px 0' }}>
                          {record.opinions}
                        </pre>
                      </div>
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>总结意见</div>
                        <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: '8px 0' }}>
                          {record.conclusion}
                        </pre>
                      </div>
                      <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end' }}>
                        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', minWidth: '240px' }}>
                          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', minHeight: '28px' }}>
                            <span style={{ width: '84px', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '14px', color: '#1e293b', paddingBottom: '2px', textAlign: 'left' }}>主持人：</span>
                            <span style={{ flex: 1, minWidth: '140px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '6px', height: '28px', borderBottom: '1px solid #334155', paddingBottom: '2px' }}>
                              <span style={{ fontSize: '13px', color: '#334155', paddingLeft: '4px', flexShrink: 0, whiteSpace: 'nowrap' }}>{record.chairman}</span>
                              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '90px', height: '28px', overflow: 'hidden', flexShrink: 0 }}>
                                <Image src={sigUrl} alt="签名" className="w-full h-full object-contain" style={{ backgroundColor: 'transparent' }} />
                              </span>
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', marginTop: '6px' }}>
                            <span style={{ width: '84px', flexShrink: 0, whiteSpace: 'nowrap', fontSize: '14px', color: '#1e293b', paddingBottom: '2px', textAlign: 'left' }}>日　　期：</span>
                            <span style={{ flex: 1, minWidth: '140px', borderBottom: '1px solid #334155', padding: '0 4px', paddingBottom: '2px', fontSize: '14px', color: '#475569', textAlign: 'center' }}>
                              {record.signatureTime || record.date}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </EmrA4Container>
        </div>
      )}
    </div>
  );
}
