import { useState, useEffect } from 'react';
import { formatPatientLine } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  ArrowRightLeft,
  Save,
  Printer,
  Plus,
  User,
  Clock,
  Image as ImageIcon,
  Eye,
  Edit3,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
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
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';
import { EmrDocumentHeader, EmrA4Container } from './components/EmrDocumentHeader';

interface ShiftRecord {
  id: string;
  date: string;
  shiftType: '白班' | '夜班' | '交接班';
  outgoingDoctor: string;
  incomingDoctor: string;
  admissionDiagnosis: string;
  conditionSummary: string;
  notes: string;
  signed: boolean;
}

const INITIAL_RECORDS: ShiftRecord[] = [];



export default function EmrShiftPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [records, setRecords] = useState<ShiftRecord[]>([]);
  const [outgoingSigningDoctor, setOutgoingSigningDoctor] = useState('');
  const [incomingSigningDoctor, setIncomingSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [viewMode, setViewMode] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const STORAGE_KEY = 'emr_shift';

  // 切换患者时加载对应交班记录
  useEffect(() => {
    if (!patient) {
      setRecords([]);
      setOutgoingSigningDoctor('');
      setIncomingSigningDoctor('');
      setShowNew(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecords(parsed.map(migrateRecordToHtml));
          setOutgoingSigningDoctor('');
          setIncomingSigningDoctor('');
        } else {
          setRecords((parsed.records || []).map(migrateRecordToHtml));
          setOutgoingSigningDoctor(parsed.outgoingSigningDoctor || '');
          setIncomingSigningDoctor(parsed.incomingSigningDoctor || '');
        }
      } else {
        setRecords([]);
        setOutgoingSigningDoctor('');
        setIncomingSigningDoctor('');
      }
      setShowNew(false);
    } catch {
      setRecords([]);
      setOutgoingSigningDoctor('');
      setIncomingSigningDoctor('');
    }
  }, [patient]);

  // 保存到 localStorage
  useEffect(() => {
    if (!patient) return;
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ records, outgoingSigningDoctor, incomingSigningDoctor }));
    } catch {
      // ignore
    }
  }, [records, outgoingSigningDoctor, incomingSigningDoctor, patient]);
  const [showNew, setShowNew] = useState(false);
  const [shiftType, setShiftType] = useState<ShiftRecord['shiftType']>('交接班');
  const [outgoing, setOutgoing] = useState('');
  const [incoming, setIncoming] = useState('');
  const [admissionDiagnosis, setAdmissionDiagnosis] = useState('');
  const [conditionSummary, setConditionSummary] = useState('');
  const [notes, setNotes] = useState('');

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
  const migrateRecordToHtml = (record: ShiftRecord): ShiftRecord => ({
    ...record,
    conditionSummary: isHtml(record.conditionSummary) ? record.conditionSummary : plainTextToHtml(record.conditionSummary),
    notes: isHtml(record.notes) ? record.notes : plainTextToHtml(record.notes),
  });

  const handleSave = () => {
    if (!conditionSummary.trim()) {
      toast.error('请输入病情摘要');
      return;
    }
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    const newRecord: ShiftRecord = {
      id: `S-${Date.now()}`,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      shiftType,
      outgoingDoctor: outgoing || '乐可',
      incomingDoctor: incoming || '值班医生',
      admissionDiagnosis: admissionDiagnosis || patient?.diagnosis || '',
      conditionSummary,
      notes,
      signed: true,
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowNew(false);
    setOutgoing('');
    setIncoming('');
    setAdmissionDiagnosis('');
    setConditionSummary('');
    setNotes('');
    toast.success('交接班记录已保存');
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_CN_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN_NAME;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(hospitalEmblem, window.location.href).href
      : hospitalEmblem;
    const printDate = new Date().toLocaleDateString('zh-CN');
    const outgoingSigUrl = getSignatureByName(outgoingSigningDoctor, 'doctor');
    const incomingSigUrl = getSignatureByName(incomingSigningDoctor, 'doctor');

    const recordsHtml = records.length === 0
      ? '<p class="print-empty">暂无交接班记录</p>'
      : records.map((record: ShiftRecord, idx: number) => {
          return `
            <div class="print-note-item">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;font-size:13px;color:#475569;margin-bottom:12px;">
                <div>第 ${idx + 1} 次交班</div>
                <div>班次：${record.shiftType}</div>
                <div>日期：${record.date}</div>
                <div></div>
                <div>交班医师：${record.outgoingDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div>接班医师：${record.incomingDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              </div>
              ${record.admissionDiagnosis ? `
                <div class="print-section">
                  <div style="font-weight:bold;margin-bottom:4px;">入院诊断：</div>
                  <div>${record.admissionDiagnosis.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                </div>
              ` : ''}
              <div class="print-section">
                <div style="font-weight:bold;margin-bottom:6px;">病情摘要</div>
                <div class="print-content-html">${record.conditionSummary}</div>
            </div>
              ${record.notes && record.notes !== '<p><br></p>' ? `
                <div style="margin-top:10px;">
                  <div style="font-weight:bold;margin-bottom:6px;">交班注意事项</div>
                  <div class="print-content-html">${record.notes}</div>
                </div>
              ` : ''}
              <div style="display:flex;justify-content:space-between;margin-top:14px;">
                <div style="font-size:13px;color:#64748b;">交班医师：${record.outgoingDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                <div style="font-size:13px;color:#64748b;">接班医师：${record.incomingDoctor.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              </div>
            </div>
          `;
        }).join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>交接班记录</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${PRINT_HEADER_CSS}
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  ${EMR_SECTION_TITLE_CSS}
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; }
  .print-content-html { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 8px 0; word-break: break-word; }
  .print-content-html p { margin: 0 0 8px 0; }
  .print-note-item { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px dashed #cbd5e1; }
  .print-section { margin-bottom: 12px; }
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; flex-wrap: wrap; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 100px; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-value { min-width: 120px; padding-bottom: 4px; font-size: 14px; text-align: right; }
  .print-note-sign { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 8px; height: 32px; overflow: hidden; }
  .print-empty { text-align: center; color: #94a3b8; padding: 40px 0; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  ${buildPrintHeaderHtml({
    emblemUrl,
    hospitalName: hName,
    hospitalEn: hEn,
    title: '交接班记录',
    titleEn: SECTION_EN_MAP['交接班记录'],
    showDivider: true,
    dividerWidth: '2px',
    titleLetterSpacing: '0.15em',
  })}
  <div class="emr-patient-bar" style="margin-bottom: 16px;">
    <div class="emr-patient-row">
      <span>姓名：${patient?.name || ''}</span>
      <span>性别：${patient?.gender || ''}</span>
      <span>年龄：${patient?.age || ''}岁</span>
    </div>
    <div class="emr-patient-row">
      <span>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</span>
    </div>
  </div>
  <div class="print-body">${recordsHtml}</div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">交班医师签名：</div>
        <div class="print-signature-img">
          ${outgoingSigningDoctor ? `<img src="${outgoingSigUrl}" alt="交班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />` : ''}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">接班医师签名：</div>
        <div class="print-signature-img">
          ${incomingSigningDoctor ? `<img src="${incomingSigUrl}" alt="接班医师签名" style="width:100%;height:100%;object-fit:contain;background:transparent;" />` : ''}
        </div>
      </div>
    </div>
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">日　　期：</div>
        <div class="print-signature-value">${printDate}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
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

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '交接班记录');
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
            fileName: '交班记录',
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <BilingualTitle level={1} cn="交接班记录" align="left" />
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
          <Button variant="default" onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-1" />
            新增交班
          </Button>
        </div>
      </div>

      {/* 新增交班弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={showNew}
        onOpenChange={(open: boolean) => { if (!open) setShowNew(false); }}
        title="新增交接班记录"
        showToolbar={true}
        printTitle="交接班记录"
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
            交接班记录
          </div>

          {/* 患者信息 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8, textAlign: 'center' }}>
            患者：{patient?.name || '＿＿＿'} · {patient?.department || '＿＿＿'} · 床号：{patient?.bedNo || '＿＿＿'}
          </div>

          {/* 基础信息 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px', fontSize: '13px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>班次类型</label>
              <div style={{ display: 'flex', gap: '4px' }}>
                {(['白班', '夜班', '交接班'] as const).map((t) => (
                  <Button
                    key={t}
                    size="sm"
                    variant={shiftType === t ? 'default' : 'outline'}
                    onClick={() => setShiftType(t)}
                    style={{ flex: 1, fontSize: '12px' }}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>交班医生</label>
              <DoctorSelect value={outgoing} onChange={(d) => setOutgoing(d.name)} placeholder="搜索选择交班医生" allowCreate />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>接班医生</label>
              <DoctorSelect value={incoming} onChange={(d) => setIncoming(d.name)} placeholder="搜索选择接班医生" allowCreate />
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>入院诊断</div>
            <Input
              value={admissionDiagnosis}
              onChange={(e) => setAdmissionDiagnosis(e.target.value)}
              placeholder={patient?.diagnosis || '请输入入院诊断'}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>病情摘要</div>
            <RichTextEditor
              value={conditionSummary}
              onChange={setConditionSummary}
              minHeight="150px"
              showTitleBar={false}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>交班注意事项</div>
            <RichTextEditor
              value={notes}
              onChange={setNotes}
              minHeight="100px"
              showTitleBar={false}
            />
          </div>
        </div>
      </A4DocumentDialog>

      {!viewMode && (
        <>
      {records.map((record) => (
        <Card key={record.id} className="overflow-hidden">
          <CardHeader className="py-3 px-4 bg-cyan-50/50 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="bg-cyan-100 text-cyan-700 border-0">
                  {record.shiftType}
                </Badge>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {record.date}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  交班：{record.outgoingDoctor}
                </span>
                <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  接班：{record.incomingDoctor}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="py-4 px-5">
            <div className="max-w-4xl mx-auto space-y-3">
              {record.admissionDiagnosis && (
                <div className="text-sm text-slate-600">
                  <span className="font-medium text-slate-700">入院诊断：</span>
                  {record.admissionDiagnosis}
                </div>
              )}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-1">病情摘要</h4>
                <div
                  className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                  dangerouslySetInnerHTML={{ __html: record.conditionSummary }}
                />
              </div>
              {record.notes && record.notes !== '<p><br></p>' && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-1">交班注意事项</h4>
                  <div
                    className="text-sm text-cyan-700 leading-relaxed bg-cyan-50 p-3 rounded [&_p]:mb-2 [&_p:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: record.notes }}
                  />
                </div>
              )}
              <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleViewRecord(record.id)}>
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    查看
                  </Button>
                </div>
                <div className="flex gap-6">
                  <span className="text-xs text-slate-400">交班医师：{record.outgoingDoctor}</span>
                  <span className="text-xs text-slate-400">接班医师：{record.incomingDoctor}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* 签名区 */}
      <Card>
        <CardContent className="py-4 flex justify-between">
          <SignatureSelect
            role="doctor"
            value={outgoingSigningDoctor || undefined}
            label="交班医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setOutgoingSigningDoctor(doc.name);
              toast.success('交班医师签名成功');
            }}
            onRevoke={() => {
              setOutgoingSigningDoctor('');
              toast.info('已撤销交班医师签名');
            }}
          />
          <SignatureSelect
            role="doctor"
            value={incomingSigningDoctor || undefined}
            label="接班医师签名"
            editable
            variant="text"
            onSelect={(doc) => {
              setIncomingSigningDoctor(doc.name);
              toast.success('接班医师签名成功');
            }}
            onRevoke={() => {
              setIncomingSigningDoctor('');
              toast.info('已撤销接班医师签名');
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
                交接班记录 · {selectedRecordId ? '单条查看' : `共 ${viewedRecords.length} 条`}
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
            pageHeader={<EmrDocumentHeader title="交接班记录" patient={patient} />}
          >
            <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c' }}>
              {viewedRecords.length === 0 ? (
                <div className="min-h-[300px] flex items-center justify-center text-slate-400 text-sm">
                  暂无交接班记录
                </div>
              ) : (
                viewedRecords.map((record: ShiftRecord, idx: number) => {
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
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 20px', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
                        <div>第 {idx + 1} 次交班</div>
                        <div>班次：{record.shiftType}</div>
                        <div>日期：{record.date}</div>
                        <div></div>
                        <div>交班医师：{record.outgoingDoctor}</div>
                        <div>接班医师：{record.incomingDoctor}</div>
                      </div>
                      {record.admissionDiagnosis && (
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>入院诊断：</div>
                          <div>{record.admissionDiagnosis}</div>
                        </div>
                      )}
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>病情摘要</div>
                        <div
                          style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: '8px 0', wordBreak: 'break-word' }}
                          dangerouslySetInnerHTML={{ __html: record.conditionSummary }}
                        />
                      </div>
                      {record.notes && record.notes !== '<p><br></p>' && (
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>交班注意事项</div>
                          <div
                            style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#1a202c', margin: '8px 0', wordBreak: 'break-word' }}
                            dangerouslySetInnerHTML={{ __html: record.notes }}
                          />
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px', fontSize: '13px', color: '#64748b' }}>
                        <div>交班医师：{record.outgoingDoctor}</div>
                        <div>接班医师：{record.incomingDoctor}</div>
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
