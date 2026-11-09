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
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import hospitalEmblem from '@client/src/assets/hospital/hospital-emblem.webp';
import { printDocument } from './utils/print-utils';
import { Image } from '@client/src/components/ui/image';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { HOSPITAL_CN_NAME } from '@client/src/utils/hospital-constants';
import { useEmrPatientSafe } from './EmrPatientContext';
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
          setRecords(parsed.map(migrateRecordToHtml));
          setSigningDoctor('');
        } else {
          setRecords((parsed.records || []).map(migrateRecordToHtml));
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

  // 纯文本与 HTML 互转（富文本编辑器兼容）
  const plainTextToHtml = (text: string): string => {
    if (!text) return '<p><br></p>';
    return text.split('\n').map((line) => `<p>${line || '&nbsp;'}</p>`).join('');
  };
  const isHtml = (text: string): boolean => {
    return /^<p[> ]/i.test(text?.trim() || '');
  };
  const htmlToPlainText = (html: string): string => {
    if (!html) return '';
    return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  };
  // 将旧数据（纯文本）转换为富文本 HTML
  const migrateRecordToHtml = (record: DiscussionRecord): DiscussionRecord => ({
    ...record,
    caseSummary: isHtml(record.caseSummary) ? record.caseSummary : plainTextToHtml(record.caseSummary),
    opinions: isHtml(record.opinions) ? record.opinions : plainTextToHtml(record.opinions),
    deathCause: isHtml(record.deathCause) ? record.deathCause : plainTextToHtml(record.deathCause),
    conclusion: isHtml(record.conclusion) ? record.conclusion : plainTextToHtml(record.conclusion),
  });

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
    setCaseSummary(isHtml(record.caseSummary) ? record.caseSummary : plainTextToHtml(record.caseSummary));
    setOpinions(isHtml(record.opinions) ? record.opinions : plainTextToHtml(record.opinions));
    setDeathCause(isHtml(record.deathCause) ? record.deathCause : plainTextToHtml(record.deathCause));
    setConclusion(isHtml(record.conclusion) ? record.conclusion : plainTextToHtml(record.conclusion));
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

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    toast.success('已删除');
  };

  const buildPrintHtml = (): string => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    const emblemUrl = new URL(hospitalEmblem, window.location.href).href;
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
              <div style="font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;word-break:break-word;">${record.caseSummary}</div>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">讨论意见</div>
              <div style="font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;word-break:break-word;">${record.opinions}</div>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">死亡原因</div>
              <div style="font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#991b1b;margin:0;word-break:break-word;">${record.deathCause}</div>
            </div>
            <div style="margin-bottom:16px;">
              <div style="font-weight:bold;color:#1e293b;margin-bottom:8px;font-size:15px;">总结</div>
              <div style="font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#1a202c;margin:0;word-break:break-word;">${record.conclusion}</div>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px;">
              <span style="font-size:13px;color:#64748b">主持人：${escapeHtml(record.chairman)}</span>
            </div>
          </div>`;
        }).join('');

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>死亡病例讨论记录</title>
<style>
@page { size: A4 portrait; margin: 0; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
${PRINT_HEADER_CSS}
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
${EMR_SECTION_TITLE_CSS}
.print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.print-signature-row { display: flex; align-items: flex-end; gap: 10px; }
.print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
.print-signature-img { min-width: 120px; border-bottom: none; padding-bottom: 4px; height: 44px; display: flex; justify-content: flex-end; align-items: flex-end; overflow: hidden; }
.print-signature-img img { width: 100%; height: 100%; object-fit: contain; }
.print-signature-value { min-width: 120px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  ${buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title: '死亡病例讨论记录',
    titleEn: SECTION_EN_MAP['死亡病例讨论记录'] || '',
    showDivider: true,
    dividerWidth: '2px',
  })}
  <div class="emr-patient-bar" style="text-align:right;margin-bottom:12px;">
    <div class="emr-patient-row" style="justify-content:flex-end;">
      <span>患者：${escapeHtml(patientName)}</span>
    </div>
    <div class="emr-patient-row" style="justify-content:flex-end;">
      <span>共 ${records.length} 条死亡讨论记录</span>
    </div>
  </div>
  <div class="print-body">
    ${recordsHtml}
  </div>
  <div class="print-signature-block">
    <div class="print-signature-row">
      <span class="print-signature-label">主持人签名：</span>
      <span class="print-signature-img">${signImg ? `<img src="${signImg}" alt="主持人签名" />` : ''}</span>
    </div>
    <div class="print-signature-row">
      <span class="print-signature-label">日　　期：</span>
      <span class="print-signature-value">${dateStr}</span>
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
            <BilingualTitle level={1} cn="死亡病例讨论记录" align="left" />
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
          <Button variant="default" onClick={() => { setEditingId(null); resetForm(); setShowNew(true); }}>
            <Plus className="w-4 h-4 mr-1" />
            新增讨论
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

      {/* 新增/编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={showNew}
        onOpenChange={(open: boolean) => { if (!open) { setShowNew(false); setEditingId(null); } }}
        title={editingId ? '编辑死亡病例讨论' : '新增死亡病例讨论'}
        showToolbar={true}
        printTitle="死亡病例讨论记录"
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setShowNew(false); setEditingId(null); }}>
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
            死亡病例讨论记录
          </div>

          {/* 患者信息 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8, textAlign: 'center' }}>
            患者：{patientName || '＿＿＿'}
          </div>

          {/* 基础信息 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 20px', marginBottom: '16px', fontSize: '13px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>讨论时间</label>
              <Input value={date} onChange={(e) => setDate(e.target.value)} placeholder="请输入讨论时间" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>讨论地点</label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="请输入讨论地点" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>主持人</label>
              <Input value={chairman} onChange={(e) => setChairman(e.target.value)} placeholder="请输入主持人姓名" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>参加人员</label>
              <Input value={attendees} onChange={(e) => setAttendees(e.target.value)} placeholder="多人用逗号分隔" />
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>病例摘要</div>
            <RichTextEditor
              value={caseSummary}
              onChange={setCaseSummary}
              minHeight="100px"
              showTitleBar={false}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>讨论意见</div>
            <RichTextEditor
              value={opinions}
              onChange={setOpinions}
              minHeight="140px"
              showTitleBar={false}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px', color: '#b91c1c' }}>死亡原因分析</div>
            <RichTextEditor
              value={deathCause}
              onChange={setDeathCause}
              minHeight="90px"
              showTitleBar={false}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>总结</div>
            <RichTextEditor
              value={conclusion}
              onChange={setConclusion}
              minHeight="100px"
              showTitleBar={false}
            />
          </div>

          {/* 签名区 */}
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>主持人签名：</span>
                <div style={{ width: '180px' }}>
                  <SignatureSelect
                    role="doctor"
                    value={signingDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setSigningDoctor(doc.name)}
                    onRevoke={() => setSigningDoctor('')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </A4DocumentDialog>

      {viewMode === 'view' ? (
        <div className="space-y-4">
          {/* 顶部操作栏 */}
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm print:hidden">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setViewMode('edit')}>
                <ArrowLeft className="w-4 h-4 mr-1" />
                返回编辑
              </Button>
              <span className="text-sm text-slate-600">
                死亡病例讨论记录 · 共 {records.length} 条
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
            pageHeader={<EmrDocumentHeader title="死亡病例讨论记录" patient={patient} extraRightInfo={`共 ${records.length} 条死亡讨论记录`} />}
          >
            <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c' }}>
              {records.length === 0 ? (
                <div className="min-h-[300px] flex items-center justify-center text-slate-400 text-sm">
                  暂无死亡病例讨论记录
                </div>
              ) : (
                records.map((record: DiscussionRecord, idx: number) => {
                  const isLast = idx === records.length - 1;
                  return (
                    <div
                      key={record.id}
                      style={{
                        marginBottom: isLast ? '0' : '28px',
                        paddingBottom: isLast ? '0' : '20px',
                        borderBottom: isLast ? 'none' : '1px dashed #cbd5e1',
                      }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 20px', marginBottom: '20px', fontSize: '13px', color: '#475569' }}>
                        <div><span style={{ color: '#64748b' }}>讨论时间：</span>{record.date}</div>
                        <div><span style={{ color: '#64748b' }}>讨论地点：</span>{record.location}</div>
                        <div><span style={{ color: '#64748b' }}>主持人：</span>{record.chairman}</div>
                        <div><span style={{ color: '#64748b' }}>参加人员：</span>{record.attendees}</div>
                      </div>
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '8px', fontSize: '15px' }}>病例摘要</div>
                        <div
                          style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: 0, wordBreak: 'break-word' }}
                          dangerouslySetInnerHTML={{ __html: record.caseSummary }}
                        />
                      </div>
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '8px', fontSize: '15px' }}>讨论意见</div>
                        <div
                          style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: 0, wordBreak: 'break-word' }}
                          dangerouslySetInnerHTML={{ __html: record.opinions }}
                        />
                      </div>
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '8px', fontSize: '15px' }}>死亡原因</div>
                        <div
                          style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#991b1b', margin: 0, wordBreak: 'break-word' }}
                          dangerouslySetInnerHTML={{ __html: record.deathCause }}
                        />
                      </div>
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '8px', fontSize: '15px' }}>总结</div>
                        <div
                          style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: 0, wordBreak: 'break-word' }}
                          dangerouslySetInnerHTML={{ __html: record.conclusion }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                        <span style={{ fontSize: '13px', color: '#64748b' }}>主持人：{record.chairman}</span>
                      </div>
                    </div>
                  );
                })
              )}
              {signingDoctor && (
                <div style={{ marginTop: '40px', paddingTop: '16px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                    <span style={{ fontSize: '14px', color: '#475569', whiteSpace: 'nowrap' }}>主持人签名：</span>
                    <span style={{ minWidth: '120px', paddingBottom: '4px', height: '44px', display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-end', overflow: 'hidden' }}>
                      <Image
                        src={getSignatureByName(signingDoctor, 'doctor')}
                        alt="主持人签名"
                        style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                      />
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                    <span style={{ fontSize: '14px', color: '#475569', whiteSpace: 'nowrap' }}>日　　期：</span>
                    <span style={{ minWidth: '120px', paddingBottom: '4px', fontSize: '14px', textAlign: 'right' }}>{new Date().toLocaleDateString('zh-CN')}</span>
                  </div>
                </div>
              )}
            </div>
          </EmrA4Container>
        </div>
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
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
                <div
                  className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: record.caseSummary }}
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />讨论意见
                </h4>
                <div
                  className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: record.opinions }}
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-red-600 mb-1">死亡原因</h4>
                <div
                  className="text-sm text-red-700 leading-relaxed bg-red-50 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: record.deathCause }}
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />总结
                </h4>
                <div
                  className="text-sm text-slate-600 leading-relaxed bg-blue-50/30 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: record.conclusion }}
                />
              </div>
              <div className="flex justify-end pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400">主持人：{record.chairman}</span>
              </div>
            </CardContent>
          </Card>
        ))
      )}

      {/* 签名区 */}
      <Card>
        <CardContent className="py-4 flex justify-end">
          <SignatureSelect
            role="doctor"
            value={signingDoctor || undefined}
            label="主持人签名"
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
        </CardContent>
      </Card>
        </>
      )}

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          <div dangerouslySetInnerHTML={{
            __html: buildPrintHeaderHtml({
              emblemUrl: typeof window !== 'undefined' ? new URL(hospitalEmblem, window.location.href).href : hospitalEmblem,
              hospitalName: hospitalName || HOSPITAL_CN_NAME,
              hospitalEn: hospitalEnName,
              title: '死亡病例讨论记录',
              titleEn: SECTION_EN_MAP['死亡病例讨论记录'] || '',
              showDivider: true,
              dividerWidth: '2px',
            }),
          }} />
          <div className="emr-patient-bar">
            <div className="emr-patient-row" style={{ justifyContent: 'flex-end' }}>
              <span>患者：{patientName}</span>
            </div>
            <div className="emr-patient-row" style={{ justifyContent: 'flex-end' }}>
              <span>共 {records.length} 条死亡讨论记录</span>
            </div>
          </div>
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
                    <div className="print-content-html">${record.caseSummary}</div>
                  </div>
                  <div className="print-section">
                    <div className="print-section-title">讨论意见</div>
                    <div className="print-content-html">${record.opinions}</div>
                  </div>
                  <div className="print-section">
                    <div className="print-section-title">死亡原因</div>
                    <div className="print-content-html" style={{ color: '#991b1b' }}>${record.deathCause}</div>
                  </div>
                  <div className="print-section">
                    <div className="print-section-title">总结</div>
                    <div className="print-content-html">${record.conclusion}</div>
                  </div>
                   <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                     <span style={{ fontSize: '13px', color: '#64748b' }}>主持人：{record.chairman}</span>
                   </div>
                </div>
              ))
            )}
          </div>
           <div className="print-signature-block">
             <div className="print-signature-row">
               <div className="print-signature-label">主持人签名：</div>
               <div className="print-signature-img">
                 {signingDoctor && (
                    <Image
                      src={getSignatureByName(signingDoctor, 'doctor')}
                      alt="主持人签名"
                      style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                    />
                 )}
               </div>
             </div>
             <div className="print-signature-row">
               <div className="print-signature-label">日　　期：</div>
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
            padding: 20mm; box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif; color: #1a202c;
          }
          ${PRINT_HEADER_CSS}
          .print-header { margin-bottom: 12px !important; }
          .print-body { font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; }
          .emr-bilingual-title { text-align: left !important; }
          .emr-bilingual-title-cn { color: #1a202c !important; white-space: nowrap !important; }
          .emr-bilingual-title-en { color: #475569 !important; white-space: nowrap !important; font-style: normal !important; text-transform: uppercase !important; }
          .emr-patient-bar { margin-top: 8px !important; margin-bottom: 8px !important; font-size: 12px !important; color: #475569 !important; }
          .emr-patient-bar .emr-patient-row { display: flex !important; justify-content: space-between !important; align-items: center !important; width: 100% !important; line-height: 1.7 !important; gap: 12px !important; flex-wrap: nowrap !important; }
          .emr-patient-bar .emr-patient-row + .emr-patient-row { margin-top: 8px !important; }
          .emr-patient-bar span { white-space: nowrap !important; }
          .print-section { margin-bottom: 16px; }
          .print-section-title { font-weight: bold; color: #1e293b; margin-bottom: 8px; font-size: 15px; }
          .print-pre {
            white-space: pre-wrap !important; word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; margin: 0 !important;
          }
          .print-content-html {
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0;
            word-break: break-word;
          }
          .print-content-html p { margin: 0 0 8px 0; }
          }
          .print-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; margin-bottom: 20px; font-size: 13px; }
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
            min-width: 100px !important; border-bottom: none !important;
            padding-bottom: 4px !important; display: flex !important; justify-content: flex-end !important;
            height: 44px !important; align-items: flex-end !important; overflow: hidden !important;
          }
          .print-signature-value {
            min-width: 120px !important; border-bottom: none !important;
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
