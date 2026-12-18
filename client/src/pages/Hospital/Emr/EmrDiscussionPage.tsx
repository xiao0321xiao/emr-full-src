import { useState, useEffect, useRef } from 'react';
import { formatAge } from '@shared/utils/age';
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
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { splitNarrativeSections } from '@client/src/utils/ai-doc-writer';
import { type Patient } from '@client/src/data/patients';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument, escapePrintHtml } from './utils/print-utils';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { formatCnDateTimeFull, formatIsoDateTimeFull } from '@client/src/utils/format-cn-datetime';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { Image } from '@client/src/components/ui/image';
import { useEmrPatientSafe } from './EmrPatientContext';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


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

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

export default function EmrDiscussionPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<DiscussionRecord[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [viewMode, setViewMode] = useState(false);
  const viewIframeRef = useRef<HTMLIFrameElement>(null);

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
    const sigTime = formatIsoDateTimeFull(new Date());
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
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const deptName = String(patient?.department || '').replace(/[一二三四五六七八九十]+病区$/g, '');
    const wardName = patient?.ward || (patient?.department ? `${patient.department}病区` : '');
    const admissionDate = String(patient?.admissionDate || '').slice(0, 10);
    const dischargeDate = String(patient?.dischargeDate || '').slice(0, 10);

    const recordsHtml = records.length === 0
      ? '<p class="print-empty">暂无疑难病例讨论记录</p>'
      : records.map((record: DiscussionRecord, idx: number) => {
          const sigUrl = getSignatureByName(record.chairman, 'doctor');
          return `
            <div class="print-note-item">
              <div style="font-weight:bold;margin-bottom:8px;font-size:15px;color:#1e293b;">
                第 ${idx + 1} 次讨论：${escapePrintHtml(record.topic)}
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>讨论时间：${formatCnDateTimeFull(record.date)}</div>
                <div>讨论地点：${escapePrintHtml(record.location)}</div>
                <div>主持人：${escapePrintHtml(record.chairman)}</div>
                <div>参加人员：${record.attendees.map((a: string) => escapePrintHtml(a)).join('、')}</div>
              </div>
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病例摘要</div>
                <pre class="print-pre">${escapePrintHtml(record.caseSummary)}</pre>
              </div>
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">讨论意见</div>
                <pre class="print-pre">${escapePrintHtml(record.opinions)}</pre>
              </div>
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">总结意见</div>
                <pre class="print-pre">${escapePrintHtml(record.conclusion)}</pre>
              </div>
              <div class="print-note-sign">
                <span style="font-size:12px;color:#64748b;margin-right:12px;">${formatCnDateTimeFull(record.signatureTime || record.date)}</span>
                <div class="print-note-sign-row">
                  <span style="font-size:13px;color:#334155;margin-right:8px;">主持人：${escapePrintHtml(record.chairman)}</span>
                  <span class="print-note-sign-img"><img src="${sigUrl}" alt="签名" /></span>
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
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .std-head { text-align: center; }
  .std-hospital { display: flex; align-items: center; justify-content: center; gap: 10px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .std-hname { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .std-hen { font-size: 10px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
  .std-title { font-size: 22px; font-weight: bold; color: #1e293b; margin: 8px 0 10px 0; letter-spacing: 0.15em; }
  .std-info { text-align: left; font-size: 12.5px; line-height: 1.95; color: #000; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 3px 0; margin-bottom: 14px; }
  .std-info > div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 14px; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; gap: 8px; }
  .print-note-sign-row { display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #334155; padding-bottom: 2px; min-width: 200px; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 28px; overflow: hidden; flex-shrink: 0; }
  .print-note-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="std-head">
    <div class="std-hospital">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="std-hname">${hName}</div>
        <div class="std-hen">${hEn}</div>
      </div>
    </div>
    <div class="std-title">疑难病例讨论记录</div>
    <div class="std-info">
      <div>姓名：${escapePrintHtml(patient?.name || '')}　性别：${escapePrintHtml(patient?.gender || '')}　年龄：${formatAge(patient?.age)}　科别：${escapePrintHtml(deptName)}　病区：${escapePrintHtml(wardName)}　床号：${escapePrintHtml(patient?.bedNo || '')}</div>
      <div>住院号：${escapePrintHtml(patient?.patientNo || '')}　入院日期：${escapePrintHtml(admissionDate)}　出院日期：${escapePrintHtml(dischargeDate)}</div>
    </div>
  </div>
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
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '疑难病例讨论',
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

  useEffect(() => {
    if (!viewMode || !viewIframeRef.current) return;
    const iframe = viewIframeRef.current;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildPrintHtml());
    doc.close();
  }, [viewMode, records, patient, hospitalName, hospitalEnName]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">疑难病例讨论</h2>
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
          <Button variant="outline" onClick={() => setViewMode(true)}>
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

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增疑难病例讨论</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">讨论主题</label>
                <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="请输入讨论主题" />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">讨论地点</label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="如：医生办公室" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">主持人</label>
                <DoctorSelect value={chairman} onChange={(d) => setChairman(d.name)} placeholder="搜索选择主持人" allowCreate />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">参加人员（搜索添加）</label>
                <div className="flex gap-2 mb-2">
                  <div className="flex-1">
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
                <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                  {attendees.map((name) => (
                    <Badge key={name} variant="secondary" className="gap-1 pr-1">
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
            <div>
              <label className="text-sm text-slate-600 mb-1 block">病例摘要</label>
              <Textarea
                value={caseSummary}
                onChange={(e) => setCaseSummary(e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入病例摘要..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">讨论意见</label>
              <Textarea
                value={opinions}
                onChange={(e) => setOpinions(e.target.value)}
                className="min-h-[150px] text-sm whitespace-pre-wrap"
                placeholder="请输入讨论过程与各位医师意见..."
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">总结意见</label>
              <Textarea
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入讨论结论与诊疗方案..."
              />
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">签名医生（主持人）：</span>
                <div className="w-48">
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
              <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />
                保存签名
              </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {records.map((record) => (
        <Card key={record.id} className="overflow-hidden">
          <CardHeader className="py-3 px-4 bg-amber-50/50 border-b border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
              <div>
                <CardTitle className="text-base">{record.topic}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    主持人：{record.chairman}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatCnDateTimeFull(record.date)}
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
            <div className="flex justify-end items-end gap-3 mt-4 pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-400">{formatCnDateTimeFull(record.signatureTime || record.date)}</span>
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

      {/* 查看模式全屏 A4 文档 */}
      {viewMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6 overflow-auto">
          <div className="relative w-full max-w-[840px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white text-lg font-medium">A4 文档预览</h3>
              <div className="flex flex-wrap items-center gap-2">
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
        docKey="discussion"
        docTitle="疑难病例讨论"
        patient={patient}
        currentText={[caseSummary, opinions, conclusion].filter(Boolean).join('\n')}
        onApply={(text) => {
          const parts = splitNarrativeSections(text, ['病史摘要', '讨论意见', '诊断结论']);
          if (parts['病史摘要']) setCaseSummary(parts['病史摘要']);
          if (parts['诊断结论']) setConclusion(parts['诊断结论']);
          // 意见节优先回填；未识别出意见节时整份落意见，保持原兜底行为
          setOpinions(parts['讨论意见'] || text);
        }}
      />
    </div>
  );
}
