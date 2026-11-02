import { useState, useEffect } from 'react';
import { formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  Stethoscope,
  Plus,
  Save,
  CheckCircle,
  Printer,
  Clock,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';

interface CourseNote {
  id: string;
  date: string;
  doctor: string;
  type: string;
  content: string;
  signatureTime?: string;
}

const INITIAL_NOTES: CourseNote[] = [];

export default function EmrFirstCoursePage() {
  const [notes, setNotes] = useState<CourseNote[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newNoteDoctor, setNewNoteDoctor] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [patient, setPatient] = useState<Patient | null>(null);

  const STORAGE_KEY = 'emr_first_course';

  // 切换患者时加载对应病程记录
  useEffect(() => {
    if (!patient) {
      setNotes([]);
      setSigningDoctor('');
      setShowNew(false);
      setNewContent('');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setNotes(parsed);
          setSigningDoctor('');
        } else {
          setNotes(parsed.notes || []);
          setSigningDoctor(parsed.signingDoctor || '');
          setStatus(parsed.status || 'draft');
        }
      } else {
        setNotes([]);
        setSigningDoctor('');
        setStatus('draft');
      }
      setShowNew(false);
      setNewContent('');
      setNewNoteDoctor('');
    } catch {
      setNotes([]);
      setSigningDoctor('');
      setNewNoteDoctor('');
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ notes, signingDoctor, status }));
    } catch {
      // ignore
    }
  }, [notes, signingDoctor, status, patient]);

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
    const newNote: CourseNote = {
      id: `FC-${Date.now()}`,
      date: sigTime,
      doctor: newNoteDoctor,
      type: '病程记录',
      content: newContent,
      signatureTime: sigTime,
    };
    setNotes((prev) => [newNote, ...prev]);
    setNewContent('');
    setNewNoteDoctor('');
    setShowNew(false);
    toast.success('首次病程记录已保存');
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    toast.success('首次病程记录已提交审核');
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleExportImage = () => {
    const node = document.querySelector('[data-print-content]') || document.querySelector('.print-content');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '首次病程记录' }).catch(() => {});
      }).catch(() => {});
      return;
    }
    // fallback：找主要内容容器
    const card = document.querySelector('main > div > .space-y-4 > div:nth-child(2)');
    if (card instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(card, { fileName: '首次病程记录' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const printDate = new Date().toLocaleDateString('zh-CN');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-800">首次病程记录</h2>
            <p className="text-sm text-slate-500">
              患者：{patient?.name || '未选择'} · {patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'} {patient?.bedNo || ''}床
            </p>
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
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          {status === 'draft' && (
            <Button variant="outline" onClick={() => {
              setNewNoteDoctor(signingDoctor || '');
              setShowNew(!showNew);
            }}>
              <Plus className="w-4 h-4 mr-1" />
              编辑病程
            </Button>
          )}
          {status !== 'completed' && (
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={status === 'pending-review'}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              {status === 'pending-review' ? '待质控' : '提交审核'}
            </Button>
          )}
        </div>
      </div>

      {/* 新增病程 */}
      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">编辑首次病程记录</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={newContent || notes[0]?.content}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[300px] text-sm whitespace-pre-wrap"
              placeholder="请输入首次病程记录内容..."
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

      {/* 病程记录时间线 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">病程记录列表（{notes.length}条）</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-200" />
            <div className="space-y-4">
              {notes.map((note, index) => (
                <div key={note.id} className="relative pl-10">
                  <div className="absolute left-2 top-3 w-5 h-5 rounded-full bg-blue-500 border-2 border-white" />
                  <Card className="overflow-hidden">
                    <CardHeader className="py-2 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">{note.type}</Badge>
                        <span className="text-sm font-medium text-slate-700">{note.doctor}</span>
                      </div>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {note.date}
                      </span>
                    </CardHeader>
                    <CardContent className="py-4 px-5">
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {note.content}
                      </p>
                      <div className="flex justify-end items-center mt-4 pt-3 border-t border-slate-100 gap-3">
                        <span className="text-xs text-slate-400">
                          {note.signatureTime || note.date}
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                          {note.doctor}
                        </span>
                        <Image
                          src={getSignatureByName(note.doctor, 'doctor')}
                          alt={`${note.doctor}签名`}
                          className="object-contain opacity-85"
                          style={{ width: 80, height: 'auto', backgroundColor: 'transparent' }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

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
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
                <div>{formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</div>
            </div>
          </div>
          <h1 className="print-title">首 次 病 程 记 录</h1>
          <div className="print-body">
            {notes.length === 0 ? (
              <p className="print-empty">暂无病程记录</p>
            ) : (
              notes.map((note: CourseNote, idx: number) => (
                <div key={note.id} className="print-note-item">
                  <div className="print-note-meta">
                    <span>第 {idx + 1} 次</span>
                    <span>{note.type}</span>
                    <span>{note.date}</span>
                    <span>医师：{note.doctor}</span>
                  </div>
                  <pre className="print-pre">{note.content}</pre>
                  <div className="print-note-sign-block">
                    <div className="print-note-sign-img">
                      <Image
                        src={getSignatureByName(note.doctor, 'doctor')}
                        alt="医师签名"
                        style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: '28px', objectFit: 'contain', backgroundColor: 'transparent' }}
                      />
                    </div>
                    <div className="print-note-sign-name">{note.doctor}</div>
                    <div className="print-note-sign-time">{note.signatureTime || note.date}</div>
                  </div>
                </div>
              ))
            )}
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
            padding: 20mm 18mm; box-sizing: border-box;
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
            font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; margin: 8px 0 !important;
          }
          .print-note-item { margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px dashed #cbd5e1; }
          .print-note-meta {
            display: flex; gap: 20px; font-size: 13px; color: #475569;
            margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0;
          }
          .print-note-sign { display: flex; justify-content: flex-end; margin-top: 8px; height: 32px; overflow: hidden; align-items: flex-end; }
          .print-note-sign-block {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            margin-top: 12px;
            gap: 2px;
          }
          .print-note-sign-img {
            height: 28px;
            display: flex;
            align-items: flex-end;
            justify-content: flex-end;
          }
          .print-note-sign-name {
            font-size: 13px;
            color: #1a202c;
          }
          .print-note-sign-time {
            font-size: 12px;
            color: #64748b;
          }
          .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
          body { overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait !important; margin: 0 !important; }
          img { max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
