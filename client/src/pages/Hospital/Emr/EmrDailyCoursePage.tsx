import { useState, useEffect } from 'react';
import { formatPatientLine, deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  FileText,
  Plus,
  Clock,
  Save,
  Printer,
  CheckCircle,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatient } from './EmrPatientContext';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface DailyCourseNote {
  id: string;
  date: string;
  doctor: string;
  type: '病程记录' | '主治医师查房' | '主任查房';
  content: string;
  signatureTime?: string;
}

const INITIAL_NOTES: DailyCourseNote[] = [];

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

function noteTypeFromTitle(title: string): DailyCourseNote['type'] | null {
  if (title.includes('主任查房')) return '主任查房';
  if (title.includes('主治医师查房')) return '主治医师查房';
  if (title.includes('病程记录')) return '病程记录';
  return null;
}

export default function EmrDailyCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [notes, setNotes] = useState<DailyCourseNote[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newNoteDoctor, setNewNoteDoctor] = useState('');
  const [noteType, setNoteType] = useState<DailyCourseNote['type']>('病程记录');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [patient, setPatient] = useEmrPatient();

  const STORAGE_KEY = 'emr_daily_course';

  // 切换患者时加载对应病程记录（优先 localStorage，空时从后端加载）
  useEffect(() => {
    if (!patient) {
      setNotes([]);
      setShowNew(false);
      setNewContent('');
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      // 1. 先从 localStorage 读取
      let localNotes: DailyCourseNote[] = [];
      let localSigningDoctor = '';
      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            localNotes = parsed;
          } else {
            localNotes = parsed.notes || [];
            localSigningDoctor = parsed.signingDoctor || '';
          }
        }
      } catch {
        localNotes = [];
        localSigningDoctor = '';
      }

      if (!cancelled) {
        setNotes(localNotes);
        setSigningDoctor(localSigningDoctor);
      }

      // 2. 如果 localStorage 为空且是住院患者，从后端加载
      if (localNotes.length === 0 && patient.inpatientNo && patient.patientType !== '门诊') {
        setLoadingBackend(true);
        try {
          const allNotes = await hisApi.listProgressNotes(patient.id);
          const dailyNotes: DailyCourseNote[] = allNotes
            .filter((n) => n.noteType === 'daily')
            .map((n) => ({
              id: n.id,
              date: n.noteTime,
              doctor: n.doctorName || '',
              type: noteTypeFromTitle(n.title) || '病程记录',
              content: n.content,
              signatureTime: n.noteTime,
            }));
          // 后端 daily 按时间倒序展示（最新在前）
          dailyNotes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          if (!cancelled) {
            setNotes(dailyNotes);
          }
        } catch (err) {
          logger.warn('从后端加载日常病程记录失败', err);
        } finally {
          if (!cancelled) setLoadingBackend(false);
        }
      }

      if (!cancelled) {
        setShowNew(false);
        setNewContent('');
        setNewNoteDoctor('');
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [patient]);

  // 保存到 localStorage（仅用户新增的本地病程）
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ notes, signingDoctor }));
    } catch {
      // ignore
    }
  }, [notes, signingDoctor, patient]);

  const handleAddNote = () => {
    if (!newContent.trim()) {
      toast.error('请输入病程内容');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!newNoteDoctor.trim()) {
      toast.error('请选择签名医生');
      return;
    }
    const sigTime = new Date().toLocaleString('zh-CN', { hour12: false });
    const newNote: DailyCourseNote = {
      id: `DC-${Date.now()}`,
      date: sigTime,
      doctor: newNoteDoctor,
      type: noteType,
      content: newContent,
      signatureTime: sigTime,
    };
    setNotes((prev) => [newNote, ...prev]);
    setNewContent('');
    setNewNoteDoctor('');
    setShowNew(false);
    toast.success('病程记录已保存');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);

    const notesHtml = notes.length === 0
      ? '<p class="print-empty">暂无病程记录</p>'
      : notes.map((note: DailyCourseNote, idx: number) => {
          const sigUrl = getSignatureByName(note.doctor, 'doctor');
          return `
            <div class="print-note-item">
              <div class="print-note-meta">
                <span>第 ${idx + 1} 条</span>
                <span>${note.type}</span>
                <span>${note.date}</span>
              </div>
              <pre class="print-pre">${note.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              <div class="print-note-sign-block">
                <div class="print-note-sign-row">
                  <span class="print-note-sign-name">${note.doctor}</span>
                  <span class="print-note-sign-img">
                    <img src="${sigUrl}" alt="医师签名" />
                  </span>
                </div>
                <div class="print-note-sign-time">${note.signatureTime || note.date}</div>
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>日常病程记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  /* 页眉：左侧竖排院名 + 院徽，中间标题，右侧患者信息+页码 */
  .print-header { position: relative; padding-left: 38px; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1.5px solid #334155; min-height: 72px; }
  .print-vertical-hospital {
    position: absolute;
    left: 0; top: 0;
    height: 100%;
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 4px;
  }
  .print-hospital-emblem {
    width: 28px; height: 28px; border-radius: 50%; object-fit: cover;
    writing-mode: horizontal-tb;
    margin-top: 2px;
  }
  .print-hospital-vertical-text {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 3px;
  }
  .print-hv-cn {
    writing-mode: vertical-rl;
    -webkit-writing-mode: vertical-rl;
    font-family: "SimHei", "微软雅黑", sans-serif;
    font-size: 15px;
    font-weight: bold;
    color: #1a365d;
    letter-spacing: 3px;
    line-height: 1.1;
    text-orientation: upright;
  }
  .print-hv-en {
    writing-mode: vertical-rl;
    -webkit-writing-mode: vertical-rl;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 7.5px;
    color: #475569;
    letter-spacing: 1.5px;
    text-orientation: mixed;
    line-height: 1.2;
  }
  .print-title-main {
    text-align: center;
    font-family: "SimHei", "微软雅黑", sans-serif;
    font-size: 22px;
    font-weight: bold;
    color: #1e293b;
    letter-spacing: 6px;
    margin: 4px 0 6px 0;
    line-height: 1.3;
  }
  .print-patient-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    color: #1e293b;
    padding: 4px 0;
    line-height: 1.6;
  }
  .print-patient-bar span { white-space: nowrap; }
  .print-page-no {
    position: absolute;
    top: 0; right: 0;
    font-size: 12px;
    color: #475569;
  }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; padding-left: 38px; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 6px 0; }
  .print-note-item { margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px dashed #cbd5e1; page-break-inside: avoid; }
  .print-note-meta { display: flex; gap: 20px; font-size: 13px; color: #475569; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; }
  /* 签名区：姓名在左，签名图在右（并排），日期在下 */
  .print-note-sign-block { display: flex; flex-direction: column; align-items: flex-end; margin-top: 10px; gap: 2px; }
  .print-note-sign-row { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
  .print-note-sign-name { font-size: 13px; color: #1a202c; font-family: "SimSun", "宋体", serif; white-space: nowrap; }
  .print-note-sign-img { display: flex; align-items: center; justify-content: center; height: 26px; }
  .print-note-sign-img img { max-width: 100%; max-height: 26px; width: auto; height: auto; object-fit: contain; background: transparent; }
  .print-note-sign-time { font-size: 12px; color: #64748b; text-align: right; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-vertical-hospital">
      <img src="${emblemUrl}" class="print-hospital-emblem" alt="院徽" />
      <div class="print-hospital-vertical-text">
        <div class="print-hv-cn">${hName}</div>
        <div class="print-hv-en">${hEn}</div>
      </div>
    </div>
    <div class="print-page-no">第 1 页</div>
    <h1 class="print-title-main">日 常 病 程 记 录</h1>
    <div class="print-patient-bar">
      <span>姓名：${patient?.name || ''}　性别：${patient?.gender || ''}　年龄：${patient?.age || ''}岁</span>
      <span>病区：${ward || ''}　床号：${bedNo || ''}　${patientNoLabel}：${patientNo || ''}</span>
    </div>
  </div>
  <div class="print-body">${notesHtml}</div>
</body></html>
    `;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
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
            fileName: '日常病程记录',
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

  const typeColor: Record<DailyCourseNote['type'], string> = {
    '病程记录': 'bg-slate-100 text-slate-700',
    '主治医师查房': 'bg-blue-100 text-blue-700',
    '主任查房': 'bg-purple-100 text-purple-700',
  };

  const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
  const bedNo = patient?.bedNo || '';
  const patientNo = patient?.patientNo || '';
  const patientNoLabel = getPatientNoLabel(patientNo);

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">日常病程记录</h2>
            <p className="text-sm text-slate-500">
              {patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} · 共 {notes.length} 条
              {loadingBackend && <span className="ml-2 text-blue-500">（加载中...）</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-64">
            <PatientSelect
              value={patient?.id}
              onChange={setPatient}
              placeholder="选择患者"
              patientType="inpatient"
            />
          </div>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button variant="default" onClick={() => {
            setNewNoteDoctor(signingDoctor || '');
            setShowNew(true);
          }}>
            <Plus className="w-4 h-4 mr-1" />
            新增病程
          </Button>
        </div>
      </div>

      {/* A4 表头：左侧竖排院名 + 中间标题 + 右侧患者信息+页码 */}
      <div className="hidden print:block" />
      <Card className="print:hidden">
        <CardContent className="py-4">
          <div className="relative pl-12">
            {/* 左侧竖排院名 + 院徽 */}
            <div className="absolute left-0 top-0 bottom-0 flex items-start gap-2">
              <Image
                src={nailongEmblem}
                alt="院徽"
                className="rounded-full object-cover"
                style={{ width: '32px', height: '32px' }}
              />
              <div className="flex items-start gap-1" style={{ height: '100%' }}>
                <span
                  style={{
                    writingMode: 'vertical-rl',
                    WebkitWritingMode: 'vertical-rl',
                    fontFamily: 'SimHei, 微软雅黑, sans-serif',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    color: '#1a365d',
                    letterSpacing: '3px',
                    lineHeight: 1.1,
                  }}
                >
                  {hospitalName || HOSPITAL_NAME}
                </span>
                <span
                  style={{
                    writingMode: 'vertical-rl',
                    WebkitWritingMode: 'vertical-rl',
                    fontFamily: 'Georgia, Times New Roman, serif',
                    fontSize: '8px',
                    color: '#475569',
                    letterSpacing: '1px',
                    lineHeight: 1.2,
                  }}
                >
                  {hospitalEnName || HOSPITAL_EN}
                </span>
              </div>
            </div>
            {/* 右上页码 */}
            <div className="absolute right-0 top-0 text-xs text-slate-500">第 1 页</div>
            {/* 中间标题 */}
            <h1 className="text-center text-2xl font-bold text-slate-800 tracking-[0.3em] mb-3" style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif' }}>
              日 常 病 程 记 录
            </h1>
            {/* 患者信息行 */}
            <div className="flex justify-between text-sm text-slate-700 border-t border-b border-slate-400 py-1.5">
              <span>姓名：{patient?.name || '＿＿＿'}　性别：{patient?.gender || '＿＿＿'}　年龄：{patient?.age ? `${patient.age}岁` : '＿＿＿'}</span>
              <span>病区：{ward || '＿＿＿'}　床号：{bedNo || '＿＿＿'}　{patientNoLabel}：{patientNo || '＿＿＿'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 新增病程 */}
      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">新增病程记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-sm text-slate-600">记录类型：</span>
              <div className="flex gap-2">
                {(['病程记录', '主治医师查房', '主任查房'] as const).map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={noteType === t ? 'default' : 'outline'}
                    onClick={() => setNoteType(t)}
                    className="text-xs"
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
            <Textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[200px] text-sm whitespace-pre-wrap"
              placeholder="请输入病程记录内容..."
            />
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">签名医生：</span>
                <div className="w-48">
                  <SignatureSelect
                    role="doctor"
                    value={newNoteDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setNewNoteDoctor(doc.name)}
                    onRevoke={() => setNewNoteDoctor('')}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNew(false)}>
                取消
              </Button>
              <Button variant="default" size="sm" onClick={handleAddNote}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 病程时间线 */}
      <Card>
        <CardContent className="py-5">
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-1 bottom-1 w-0.5 bg-slate-200" />
            <div className="space-y-4">
              {notes.map((note) => (
                <div key={note.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
                  <Card className="overflow-hidden hover:shadow-sm transition-shadow">
                    <CardHeader className="py-2 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-xs border-0 ${typeColor[note.type]}`}>
                          {note.type}
                        </Badge>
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
                      <div className="flex flex-col items-end mt-3 pt-2 border-t border-slate-100 gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-700">
                            {note.doctor}
                          </span>
                          <Image
                            src={getSignatureByName(note.doctor, 'doctor')}
                            alt={`${note.doctor}签名`}
                            className="object-contain opacity-85"
                            style={{ height: '26px', width: 'auto', backgroundColor: 'transparent' }}
                          />
                        </div>
                        <span className="text-xs text-slate-400">
                          {note.signatureTime || note.date}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
           </div>
         </CardContent>
       </Card>
    </div>
  );
}
