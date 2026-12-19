import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  MessageSquare,
  Plus,
  Save,
  Printer,
  Users,
  Calendar,
  FileText,
  ArrowLeft,
  CheckCircle,
  Edit3,
  Eye,
  Trash2,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { EmrDocumentHeader, EmrSignatureBlock, formatDateTime, getTodayDateString } from './components/EmrDocumentHeader';
import { formatAge } from '@shared/utils/age';
import { printDocument } from './utils/print-utils';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';

interface DiscussionRecord {
  id: string;
  date: string;
  location: string;
  chairman: string;
  attendees: string;
  caseSummary: string;
  opinions: string;
  deathCause: string;
  conclusion: string;
  signed: boolean;
}

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const INITIAL_RECORDS: DiscussionRecord[] = [];

export default function EmrDeathDiscussionPage() {
  const navigate = useNavigate();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [patient, setPatient] = useEmrPatientSafe();
  const [patientName, setPatientName] = useState('');
  const [records, setRecords] = useState<DiscussionRecord[]>([]);
  const [signingDoctor, setSigningDoctor] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const STORAGE_KEY = 'emr_death_discussion';

  // 切换患者时加载对应记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setSigningDoctor('');
      setShowNew(false);
      setEditingId(null);
      setPatientName('');
      return;
    }
    // 同步患者姓名（Context 侧变更时也能刷新显示）
    setPatientName(patient.name);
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
      setEditingId(null);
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

  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [chairman, setChairman] = useState('');
  const [attendees, setAttendees] = useState('');
  const [caseSummary, setCaseSummary] = useState('');
  const [opinions, setOpinions] = useState('');
  const [deathCause, setDeathCause] = useState('');
  const [conclusion, setConclusion] = useState('');

  const resetForm = () => {
    setDate('');
    setLocation('');
    setChairman('');
    setAttendees('');
    setCaseSummary('');
    setOpinions('');
    setDeathCause('');
    setConclusion('');
  };

  const handlePatientChange = (p: Patient | null) => {
    setPatient(p);
    setPatientName(p?.name || '');
    setShowNew(false);
    setEditingId(null);
    resetForm();
  };

  const handleNew = () => {
    resetForm();
    setDate(new Date().toLocaleString('zh-CN', { hour12: false }));
    setShowNew(true);
    setEditingId(null);
  };

  const handleEdit = (record: DiscussionRecord) => {
    setDate(record.date);
    setLocation(record.location);
    setChairman(record.chairman);
    setAttendees(record.attendees);
    setCaseSummary(record.caseSummary);
    setOpinions(record.opinions);
    setDeathCause(record.deathCause);
    setConclusion(record.conclusion);
    setEditingId(record.id);
    setShowNew(true);
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!caseSummary.trim()) {
      toast.error('请填写病例摘要');
      return;
    }
    if (editingId) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === editingId
            ? { ...r, date, location, chairman, attendees, caseSummary, opinions, deathCause, conclusion }
            : r
        )
      );
      toast.success('死亡讨论记录已更新');
    } else {
      const newRecord: DiscussionRecord = {
        id: `DD-${Date.now()}`,
        date: date || new Date().toLocaleString('zh-CN', { hour12: false }),
        location,
        chairman: chairman || '王德明',
        attendees,
        caseSummary,
        opinions,
        deathCause,
        conclusion,
        signed: false,
      };
      setRecords((prev) => [newRecord, ...prev]);
      toast.success('死亡讨论记录已保存');
    }
    setShowNew(false);
    setEditingId(null);
    resetForm();
  };

  const handleSaveAll = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      localStorage.setItem(`${STORAGE_KEY}_${patient.id}`, JSON.stringify({ records, signingDoctor }));
      toast.success('讨论记录已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    toast.success('已删除');
  };

  const buildPrintHtml = (): string => {
    const dateStr = getTodayDateString();
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const deptName = String(patient?.department || '').replace(/[一二三四五六七八九十]+病区$/g, '');
    const wardName = patient?.ward || (patient?.department ? `${patient.department}病区` : '');
    const admissionDate = String(patient?.admissionDate || '').slice(0, 10);
    const dischargeDate = String(patient?.dischargeDate || '').slice(0, 10);
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';

    const recordsHtml = records.length === 0
      ? '<p style="text-align:center;color:#94a3b8;padding:40px 0;">暂无死亡病例讨论记录</p>'
      : records.map((record, idx) => {
          const isLast = idx === records.length - 1;
          return `<div style="margin-bottom: ${isLast ? '0' : '28px'}; padding-bottom: ${isLast ? '0' : '20px'}; border-bottom: ${isLast ? 'none' : '1px dashed #cbd5e1'};">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;margin-bottom:20px;font-size:13px;color:#475569;">
              <div><span style="color:#64748b">讨论时间：</span>${escapeHtml(record.date)}</div>
              <div><span style="color:#64748b">讨论地点：</span>${escapeHtml(record.location)}</div>
              <div><span style="color:#64748b">主持人：</span>${escapeHtml(record.chairman)}</div>
              <div><span style="color:#64748b">参加人员：</span>${escapeHtml(record.attendees)}</div>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">病例摘要</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${escapeHtml(record.caseSummary)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">讨论意见</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${escapeHtml(record.opinions)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">死亡原因</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#991b1b;margin:0;">${escapeHtml(record.deathCause)}</pre>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">总结</div>
              <pre style="white-space:pre-wrap;word-wrap:break-word;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;">${escapeHtml(record.conclusion)}</pre>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px;">
              <span style="font-size:13px;color:#64748b">主持人：${escapeHtml(record.chairman)}</span>
            </div>
          </div>`;
        }).join('');

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>死亡病例讨论记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.std-head { text-align: center; }
.std-hospital { display: flex; align-items: center; justify-content: center; gap: 10px; }
.print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.std-hname { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.std-hen { font-size: 10px; color: #64748b; letter-spacing: 0.2em; margin-top: 2px; font-family: Georgia, serif; }
.std-title { font-size: 22px; font-weight: bold; color: #1e293b; margin: 8px 0 10px 0; letter-spacing: 0.15em; }
.std-info { text-align: left; font-size: 12.5px; line-height: 1.95; color: #000; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 3px 0; margin-bottom: 14px; }
.std-info > div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-sign-block { width: 298px; margin-left: auto; margin-top: 18px; font-family: "SimSun", "宋体", serif; font-size: 14px; color: #000; }
.print-sign-row { display: flex; align-items: flex-end; gap: 8px; }
.print-sign-label { width: 80px; flex: none; text-align: right; white-space: nowrap; color: #000; line-height: 22px; }
.print-sign-value { flex: 1; min-width: 0; padding: 0 4px 2px 4px; text-align: left; line-height: 22px; min-height: 24px; white-space: nowrap; display: flex; align-items: flex-end; color: #000; overflow: hidden; }
.print-sign-value img { height: 38px; width: auto; object-fit: contain; vertical-align: bottom; display: inline-block; }
.print-sign-row + .print-sign-row { margin-top: 10px; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  <div class="std-head">
    <div class="std-hospital">
      <img src="${emblemUrl}" class="print-emblem" alt="院徽" />
      <div>
        <div class="std-hname">${hospitalName}</div>
        <div class="std-hen">${hospitalEnName}</div>
      </div>
    </div>
    <div class="std-title">死亡病例讨论记录</div>
    <div class="std-info">
      <div>姓名：${escapeHtml(patientName)}　性别：${escapeHtml(patient?.gender || '')}　年龄：${formatAge(patient?.age)}　科别：${escapeHtml(deptName)}　病区：${escapeHtml(wardName)}　床号：${escapeHtml(patient?.bedNo || '')}</div>
      <div>住院号：${escapeHtml(patient?.patientNo || '')}　入院日期：${escapeHtml(admissionDate)}　出院日期：${escapeHtml(dischargeDate)}</div>
    </div>
  </div>
  <div class="print-body">
    ${recordsHtml}
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">主持人签名：</span>
      <div class="print-sign-value">${signingDoctor || ''}${signImg ? `<img src="${signImg}" alt="主持人签名" />` : ''}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${dateStr}</div>
    </div>
  </div>
</div>
</body></html>`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '死亡病例讨论');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const dateStr = new Date().toISOString().slice(0, 10);
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    iframe.onload = () => {
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open();
      doc.write(buildPrintHtml());
      doc.close();
      setTimeout(() => {
        const body = doc.body;
        import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
          exportA4PagedImages(body, {
            fileName: `死亡病例讨论记录_${dateStr}`,
          }).finally(() => {
            if (iframe.parentNode) document.body.removeChild(iframe);
          });
        }).catch(() => {
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
      }, 300);
    };
    document.body.appendChild(iframe);
  };

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/hospital')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">死亡病例讨论记录</h2>
            <p className="text-sm text-slate-500">患者：{patientName} · 共 {records.length} 条</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExportImage}>
            <ImageIcon className="w-4 h-4 mr-1" />
            导出图片
          </Button>
          <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'edit' ? 'view' : 'edit')}>
            {viewMode === 'edit' ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
            {viewMode === 'edit' ? '查看' : '编辑'}
          </Button>
          <Button variant="default" onClick={handleNew}>
            <Plus className="w-4 h-4 mr-1" />
            新增讨论
          </Button>
          <Button variant="default" onClick={handleSaveAll}>
            <Save className="w-4 h-4 mr-1" />
            保存
          </Button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSelect
            value={patient?.id || ''}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

      {showNew && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {editingId ? '编辑死亡病例讨论' : '新增死亡病例讨论'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">讨论时间</label>
                <Input value={date} onChange={(e) => setDate(e.target.value)} placeholder="请输入讨论时间" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">讨论地点</label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="请输入讨论地点" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">主持人</label>
                <Input value={chairman} onChange={(e) => setChairman(e.target.value)} placeholder="请输入主持人姓名" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">参加人员</label>
                <Input value={attendees} onChange={(e) => setAttendees(e.target.value)} placeholder="多人用逗号分隔" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">病例摘要</label>
              <Textarea
                value={caseSummary}
                onChange={(e) => setCaseSummary(e.target.value)}
                className="min-h-[100px]"
                placeholder="请填写病例摘要，包括病史、诊疗经过、死亡时间等"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">讨论意见</label>
              <Textarea
                value={opinions}
                onChange={(e) => setOpinions(e.target.value)}
                className="min-h-[120px]"
                placeholder="请填写各位医师的讨论意见"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">死亡原因分析</label>
              <Textarea
                value={deathCause}
                onChange={(e) => setDeathCause(e.target.value)}
                className="min-h-[80px]"
                placeholder="请填写直接死因、主要死因、辅助死因"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">总结</label>
              <Textarea
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                className="min-h-[100px]"
                placeholder="请填写讨论总结与改进措施"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setShowNew(false); setEditingId(null); }}>
                取消
              </Button>
              <Button variant="default" onClick={handleSave}>
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === 'view' ? (
        <Card>
          <CardContent className="p-8" style={{ minHeight: '800px' }}>
            <style>{`.death-discussion-view .print-header { display: none !important; }`}</style>
            <EmrDocumentHeader title="死亡病例讨论记录" patient={patient} />
            <div className="death-discussion-view" dangerouslySetInnerHTML={{ __html: buildPrintHtml().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/, '').replace(/<\/body><\/html>$/, '') }} />
          </CardContent>
        </Card>
      ) : (
        <>
      {records.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无死亡病例讨论记录</p>
            <p className="text-sm mt-1">点击"新增讨论"开始记录</p>
          </CardContent>
        </Card>
      ) : (
        records.map((record) => (
          <Card key={record.id} className="overflow-hidden">
            <CardHeader className="pb-2 bg-slate-50">
              <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-600" />
                    {record.date}
                  </CardTitle>
                  <Badge variant="outline" className="bg-white">
                    {record.location}
                  </Badge>
                  {record.signed && (
                    <Badge variant="default" className="bg-emerald-500">已签字</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 print:hidden">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(record)}>
                    <Edit3 className="w-3.5 h-3.5 mr-1" />
                    编辑
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(record.id)}>
                    <Trash2 className="w-3.5 h-3.5 mr-1 text-red-500" />
                    删除
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">主持人：</span>
                  <span className="font-medium">{record.chairman}</span>
                </div>
                <div>
                  <span className="text-slate-500">参加人员：</span>
                  <span className="font-medium">{record.attendees}</span>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />病例摘要
                </h4>
                <pre className="text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-3 rounded">
                  {record.caseSummary}
                </pre>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />讨论意见
                </h4>
                <pre className="text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-3 rounded">
                  {record.opinions}
                </pre>
              </div>
              <div>
                <h4 className="text-sm font-bold text-red-600 mb-1">死亡原因</h4>
                <pre className="text-sm text-red-700 whitespace-pre-wrap font-sans leading-relaxed bg-red-50 p-3 rounded">
                  {record.deathCause}
                </pre>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />总结
                </h4>
                <pre className="text-sm text-slate-600 whitespace-pre-wrap font-sans leading-relaxed bg-blue-50/30 p-3 rounded">
                  {record.conclusion}
                </pre>
              </div>
              <div className="flex justify-end pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400">主持人：{record.chairman}</span>
              </div>
            </CardContent>
          </Card>
        ))
      )}

            <EmrSignatureBlock
              signingDoctor={signingDoctor}
              signatureImgSrc={signingDoctor ? getSignatureByName(signingDoctor, 'doctor') : undefined}
              dateValue={new Date().toISOString()}
              editable
              signLabel="主持人签名"
              onSelectDoctor={(name: string) => {
                setSigningDoctor(name);
                toast.success('签名成功');
              }}
              onRevoke={() => {
                setSigningDoctor('');
                toast.info('已撤销签名');
              }}
            />
        </>
      )}

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国奶蛙市第一人民医院</div>
                 <div className="print-hospital-en">NAILONGGUO NAIWA CITY FIRST PEOPLE'S HOSPITAL</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>患者：{patientName}</div>
              <div>共 {records.length} 条死亡讨论记录</div>
            </div>
          </div>
          <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-5" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />
          <h1 className="print-title">死亡病例讨论记录</h1>
          <div className="print-body">
            {records.length === 0 ? (
              <p className="print-empty">暂无死亡病例讨论记录</p>
            ) : (
              records.map((record, idx) => (
                <div key={record.id} className="print-note-item" style={{ marginBottom: idx < records.length - 1 ? '28px' : 0, paddingBottom: idx < records.length - 1 ? '20px' : 0, borderBottom: idx < records.length - 1 ? '1px dashed #cbd5e1' : 'none' }}>
                  <div className="print-meta-grid">
                    <div><span style={{ color: '#64748b' }}>讨论时间：</span>{record.date}</div>
                    <div><span style={{ color: '#64748b' }}>讨论地点：</span>{record.location}</div>
                    <div><span style={{ color: '#64748b' }}>主持人：</span>{record.chairman}</div>
                    <div><span style={{ color: '#64748b' }}>参加人员：</span>{record.attendees}</div>
                  </div>
                  <div className="print-section">
                    <div className="print-section-title">病例摘要</div>
                    <pre className="print-pre">{record.caseSummary}</pre>
                  </div>
                  <div className="print-section">
                    <div className="print-section-title">讨论意见</div>
                    <pre className="print-pre">{record.opinions}</pre>
                  </div>
                  <div className="print-section">
                    <div className="print-section-title">死亡原因</div>
                    <pre className="print-pre">{record.deathCause}</pre>
                  </div>
                  <div className="print-section">
                    <div className="print-section-title">总结</div>
                    <pre className="print-pre">{record.conclusion}</pre>
                  </div>
                   <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                     <span style={{ fontSize: '13px', color: '#64748b' }}>主持人：{record.chairman}</span>
                   </div>
                </div>
              ))
            )}
          </div>
          <div className="print-sign-block">
            <div className="print-sign-row">
              <span className="print-sign-label">主持人签名：</span>
              <div className="print-sign-value">
                {signingDoctor}
                {signingDoctor && (
                  <Image
                    src={getSignatureByName(signingDoctor, 'doctor')}
                    alt="主持人签名"
                    style={{ height: '38px', width: 'auto', objectFit: 'contain', verticalAlign: 'bottom', display: 'inline-block', backgroundColor: 'transparent' }}
                  />
                )}
              </div>
            </div>
            <div className="print-sign-row">
              <span className="print-sign-label">日　　　期：</span>
              <div className="print-sign-value">{getTodayDateString()}</div>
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
            margin-bottom: 12px !important;
          }
          .print-logo { width: 48px !important; height: 48px !important; border-radius: 50% !important; object-fit: cover !important; }
           .print-hospital-name { font-size: 26px !important; font-weight: bold !important; color: #1a365d !important; line-height: 1.2 !important; }
           .print-hospital-en { font-size: 10px !important; color: #64748b !important; letter-spacing: 0.22em !important; margin-top: 2px !important; font-family: Georgia, serif !important; text-align: justify !important; text-align-last: justify !important; }
          .print-patient-info { text-align: left !important; display: flex !important; gap: 24px !important; font-size: 12px !important; color: #475569 !important; line-height: 1.8 !important; }
          .print-title {
            text-align: center !important; font-size: 22px !important; font-weight: bold !important;
            color: #1e293b !important; margin: 10px 0 24px 0 !important; letter-spacing: 0.2em !important;
          }
          .print-body { font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; }
          .print-section { margin-bottom: 16px; }
          .print-section-title { font-weight: bold; color: #1e293b; margin-bottom: 8px; font-size: 15px; }
          .print-pre {
            white-space: pre-wrap !important; word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; margin: 0 !important;
          }
          .print-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; margin-bottom: 20px; font-size: 13px; }
          .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
          .print-sign-block {
            width: 298px !important;
            margin-left: auto !important;
            margin-top: 18px !important;
            font-family: "SimSun", "宋体", serif !important;
            font-size: 14px !important;
            color: #000 !important;
          }
          .print-sign-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
          }
          .print-sign-label {
            width: 80px !important;
            flex: none !important;
            text-align: right !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            line-height: 22px !important;
          }
          .print-sign-value {
            flex: 1 !important;
            min-width: 0 !important;
            padding: 0 4px 2px 4px !important;
            text-align: left !important;
            line-height: 22px !important;
            min-height: 24px !important;
            white-space: nowrap !important;
            font-size: 14px !important;
            color: #000 !important;
            display: flex !important;
            align-items: flex-end !important;
            overflow: hidden !important;
          }
          .print-sign-value img {
            height: 38px !important;
            width: auto !important;
            object-fit: contain !important;
            vertical-align: bottom !important;
            display: inline-block !important;
          }
          .print-sign-row + .print-sign-row {
            margin-top: 10px !important;
          }
          body { overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait !important; margin: 0 !important; }
          img { max-width: 100% !important; }
        }
      `}</style>
      <AiDocWriterPanel
        docKey="death_discussion"
        docTitle="死亡病例讨论"
        patient={patient}
        currentText={[caseSummary, opinions, deathCause, conclusion].filter(Boolean).join('\n')}
        onApply={setOpinions}
      />
    </div>
  );
}
