import { getLocalDateString } from '@client/src/utils/format-cn-datetime';
import { useState, useEffect } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  getAnesthesiaRecordsByPatient,
  saveAnesthesiaRecord,
  type SharedAnesthesiaRecord,
} from '@client/src/data/shared-anesthesia-records';
import {
  Syringe,
  Save,
  Printer,
  CheckCircle,
  Edit3,
  Eye,
  Heart,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import SignatureSelect from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import AiDocWriterPanel from '@client/src/components/emr/AiDocWriterPanel';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  EmrSignatureBlock,
  formatDateTime,
  getNowDateTimeString,
  getTodayDateString,
} from './components/EmrDocumentHeader';

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function EmrAnesthesiaNotePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [content, setContent] = useState('');
  const [surgeries, setSurgeries] = useState<string[]>(['']);
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);

  // 当前选中的麻醉记录 ID（从共享存储中匹配到的第一条，或新建）
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  // 该患者的所有麻醉记录列表（从共享存储读取）
  const [patientRecords, setPatientRecords] = useState<Array<{ id: string; surgeries: string[]; date: string; status: string; anesthetist: string }>>([]);

  const parseSurgeriesFromContent = (text: string): string[] => {
    const match = text.match(/拟行[「""]([^」""]+)[「""]/);
    if (!match || !match[1].trim()) return [''];
    const parts = match[1].trim().split(/[、+，,\+]/).map((s: string) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : [''];
  };

  const surgeryDisplayText = surgeries.filter((s: string) => s.trim()).join('、');

  const handleSurgeriesChange = (items: SurgeryEntry[]) => {
    const names = items.map((it: SurgeryEntry) => it.name).filter(Boolean);
    setSurgeries(names.length > 0 ? names : ['']);
  };

  // 从服务端加载该患者的麻醉记录列表
  const loadPatientRecords = async (patientId: string, patientName: string) => {
    const matched = await getAnesthesiaRecordsByPatient(patientId, patientName);
    return matched.map((r) => ({
      id: r.id,
      surgeries: r.surgeries,
      date: r.date,
      status: r.status,
      anesthetist: r.anesthetist,
    }));
  };

  // 切换患者时从服务端加载对应数据（EMR 与 HIS 共用）
  useEffect(() => {
    let alive = true;
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setIsEditing(false);
      setCurrentRecordId(null);
      setPatientRecords([]);
      return;
    }

    (async () => {
      try {
        const records = await loadPatientRecords(patient.id, patient.name);
        if (!alive) return;
        setPatientRecords(records);

        if (records.length > 0) {
          const first = records[0];
          setCurrentRecordId(first.id);
          const all = await getAnesthesiaRecordsByPatient(patient.id, patient.name);
          if (!alive) return;
          const found = all.find((r) => r.id === first.id);
          if (found) {
            setContent(found.content || '');
            setSigningDoctor(found.signingDoctor || found.anesthetist || '');
            const s = (found.status || 'draft') as 'draft' | 'pending-review' | 'completed';
            setStatus(s);
            if (found.surgeries && found.surgeries.length > 0) {
              setSurgeries(found.surgeries);
            } else if (found.content) {
              setSurgeries(parseSurgeriesFromContent(found.content));
            } else {
              setSurgeries(['']);
            }
            setIsEditing(false);
            return;
          }
        }

        // 服务端没有记录：尝试从旧的本地 emr_anesthesia_note 迁移展示
        try {
          const oldKey = `emr_anesthesia_note_${patient.id}`;
          const oldRaw = window.localStorage.getItem(oldKey);
          if (!alive) return;
          if (oldRaw) {
            const data = JSON.parse(oldRaw);
            setContent(data.content || '');
            setSigningDoctor(data.signingDoctor || '');
            setStatus(data.status || 'draft');
            if (data.surgeries && Array.isArray(data.surgeries)) {
              setSurgeries(data.surgeries.length > 0 ? data.surgeries : ['']);
            } else if (data.surgeryName) {
              setSurgeries([data.surgeryName]);
            } else if (data.content) {
              setSurgeries(parseSurgeriesFromContent(data.content));
            } else {
              setSurgeries(['']);
            }
          } else {
            setContent('');
            setSigningDoctor('');
            setStatus('draft');
            setSurgeries(['']);
          }
        } catch {
          if (!alive) return;
          setContent('');
          setSigningDoctor('');
          setStatus('draft');
          setSurgeries(['']);
        }
        setIsEditing(false);
        setCurrentRecordId(null);
      } catch {
        if (!alive) return;
        setContent('');
        setSigningDoctor('');
        setStatus('draft');
        setSurgeries(['']);
        setPatientRecords([]);
        setIsEditing(false);
        setCurrentRecordId(null);
      }
    })();

    return () => {
      alive = false;
    };
  }, [patient]);

  const handleSave = async () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      // 写入服务端共享麻醉记录，与 HIS 端共用
      const allRecords = currentRecordId
        ? await getAnesthesiaRecordsByPatient(patient.id, patient.name)
        : [];
      const recordData: SharedAnesthesiaRecord = {
        id: currentRecordId || `emr_anes_${Date.now()}`,
        patientId: patient.id,
        patient: patient.name,
        gender: patient.gender,
        age: patient.age,
        dept: patient.department || '',
        surgeries: surgeries.filter((s: string) => s.trim()),
        surgeon: '',
        anesthetist: signingDoctor || '',
        anesthesiaType: '',
        room: '',
        date: getLocalDateString(),
        content,
        status,
        signingDoctor,
        vitalRecords: [],
        drugRecords: [],
      };

      // 保留已有生命体征和用药数据（如果是 HIS 写入的）
      if (currentRecordId) {
        const existing = allRecords.find((r) => r.id === currentRecordId);
        if (existing) {
          recordData.vitalRecords = existing.vitalRecords || [];
          recordData.drugRecords = existing.drugRecords || [];
          recordData.surgeon = existing.surgeon || recordData.surgeon;
          recordData.anesthesiaType = existing.anesthesiaType || recordData.anesthesiaType;
          recordData.room = existing.room || recordData.room;
          recordData.requestId = existing.requestId;
          recordData.requestNo = existing.requestNo;
        }
      }

      await saveAnesthesiaRecord(recordData);
      if (!currentRecordId) {
        setCurrentRecordId(recordData.id);
      }
      // 刷新列表
      setPatientRecords(await loadPatientRecords(patient.id, patient.name));
      setIsEditing(false);
      toast.success('麻醉记录已保存到服务端，HIS 系统可见');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = async () => {
    setStatus('pending-review');
    setIsEditing(false);
    // 同步保存到服务端
    if (patient && currentRecordId) {
      try {
        const all = await getAnesthesiaRecordsByPatient(patient.id, patient.name);
        const found = all.find((r) => r.id === currentRecordId);
        if (found) {
          await saveAnesthesiaRecord({
            ...found,
            status: 'pending-review',
            content,
            signingDoctor,
            surgeries: surgeries.filter((s: string) => s.trim()),
          });
          setPatientRecords(await loadPatientRecords(patient.id, patient.name));
        }
      } catch {
        // 忽略保存失败
      }
    }
    toast.success('麻醉记录已提交审核');
  };

  const buildPrintHtml = (): string => {
    const dateStr = getTodayDateString();
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'anesthesia')
      : '';
    const contentHtml = escapeHtml(content);

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>麻醉记录</title>
<style>
@page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.print-header { display: flex; align-items: center; justify-content: space-between; }
.print-emblem-col { display: flex; align-items: center; gap: 12px; }
.print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; text-align: justify; text-align-last: justify; }
.print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
.print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.15em; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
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
  <div class="print-header">
    <div class="print-emblem-col">
      <img src="${emblemUrl}" class="print-emblem" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hospitalName}</div>
        <div class="print-hospital-en">${hospitalEnName}</div>
      </div>
    </div>
    <div class="print-patient-info">
      <div>姓名：${escapeHtml(patient?.name || '')} &nbsp; 性别：${escapeHtml(patient?.gender || '')} &nbsp; 年龄：${formatAge(patient?.age)}</div>
      <div>科室：${escapeHtml(patient?.department || '')} &nbsp; 手术：${escapeHtml(surgeryDisplayText || '-')} &nbsp; ${getPatientNoLabel(patient?.patientNo || '')}：${escapeHtml(patient?.patientNo || '')}</div>
    </div>
  </div>
  <div style="width:100%;height:2px;background:#1f2937;margin:12px 0 20px;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>
  <h1 class="print-title">麻 醉 记 录</h1>
  <div class="print-body">
    <pre class="print-pre">${contentHtml}</pre>
  </div>
  <div class="print-sign-block">
    <div class="print-sign-row">
      <span class="print-sign-label">麻醉医师：</span>
      <div class="print-sign-value">${signingDoctor || ''}${signImg ? `<img src="${signImg}" alt="麻醉医师签名" />` : ''}</div>
    </div>
    <div class="print-sign-row">
      <span class="print-sign-label">日　　　期：</span>
      <div class="print-sign-value">${dateStr}</div>
    </div>
  </div>
</div>
</body></html>`;
  };

  const buildViewInnerHtml = (): string => {
    const full = buildPrintHtml();
    const styleMatch = full.match(/<style>([\s\S]*?)<\/style>/);
    const bodyMatch = full.match(/<body>([\s\S]*?)<\/body>/);
    const css = styleMatch ? styleMatch[1] : '';
    const body = bodyMatch ? bodyMatch[1] : '';
    return `<style>${css}</style>${body}`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '麻醉记录单');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const dateStr = getLocalDateString();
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
            fileName: `麻醉记录_${dateStr}`,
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

  const printDate = getTodayDateString();



  return (
    <>
      <div className="space-y-4">
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <Syringe className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {formatAge(patient?.age)} · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500">
                  手术：{surgeryDisplayText || '未填写'} · 麻醉方式：- · -
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                />
              </div>
              <div className="w-44">
                <SignatureSelect
                  value={signingDoctor || undefined}
                  label="麻醉医师签名"
                  role="anesthesia"
                  editable
                  variant="button"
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
              <Badge variant="outline" className="bg-purple-100 text-purple-700 border-0">
                麻醉完成
              </Badge>
              <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'edit' ? 'view' : 'edit')}>
                {viewMode === 'edit' ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {viewMode === 'edit' ? '查看' : '编辑'}
              </Button>
              {status === 'completed' || status === 'draft' ? (
                <Button variant="outline" onClick={() => setIsEditing(!isEditing)} disabled={viewMode === 'view'}>
                  {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                  {isEditing ? '预览' : '编辑'}
                </Button>
              ) : null}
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
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <Syringe className="w-4 h-4 text-purple-600" />
            麻 醉 记 录
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === 'view' ? (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8" style={{ minHeight: '800px' }}>
              <div dangerouslySetInnerHTML={{ __html: buildViewInnerHtml() }} />
            </div>
          ) : (
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* 打印抬头 */}
            <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800">
              <div className="flex items-center gap-3">
                <Image src={nailongEmblem} alt="医院院徽" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <div className="text-3xl font-bold text-slate-900">奶龙国第一人民医院</div>
                  <div
                    className="text-xs text-slate-600 mt-0.5"
                    style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify', width: 'fit-content' }}
                  >
                     NAILONGGUO FIRST PEOPLE&apos;S HOSPITAL
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-600">
                <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{formatAge(patient?.age)}</div>
                <div>科室：{patient?.department || ''} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || ''}</div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">麻 醉 记 录</h2>
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 mb-2 block">手术名称</label>
                  <button
                    type="button"
                    onClick={() => setSurgeryPickerOpen(true)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-left text-sm border border-slate-300 rounded-md bg-white hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors flex items-center gap-2"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 text-slate-400 flex-shrink-0"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                    {surgeries.filter((s: string) => s.trim()).length > 0 ? (
                      <div className="flex flex-wrap gap-1 flex-1 min-w-0">
                        {surgeries.filter((s: string) => s.trim()).map((s: string, i: number) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-slate-100 text-slate-700 rounded-md"
                          >
                            {s}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const next = surgeries.filter((item: string) => item !== s);
                                setSurgeries(next.length > 0 ? next : ['']);
                              }}
                              className="hover:text-red-600"
                              aria-label={`删除${s}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">点击选择手术名称</span>
                    )}
                  </button>
                </div>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[600px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
                />
              </div>
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                {content}
              </pre>
            )}
            <EmrSignatureBlock
              signingDoctor={signingDoctor}
              signatureImgSrc={
                signingDoctor
                  ? getSignatureByName(signingDoctor, 'anesthesia')
                  : undefined
              }
              signLabel="麻醉医师"
              role="anesthesia"
              dateValue={getNowDateTimeString()}
              editable
              onSelectDoctor={(name: string) => setSigningDoctor(name)}
              onRevoke={() => setSigningDoctor('')}
            />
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
                 <div className="print-hospital-en">NAILONGGUO FIRST PEOPLE'S HOSPITAL</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || '-'} &nbsp; 年龄：{formatAge(patient?.age)}</div>
              <div>科室：{patient?.department || '-'} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</div>
            </div>
          </div>
          <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-5" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />
          <h1 className="print-title">麻 醉 记 录</h1>
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>
          <div className="print-sign-block">
            <div className="print-sign-row">
              <span className="print-sign-label">麻醉医师：</span>
              <div className="print-sign-value">
                {signingDoctor}
                {signingDoctor && (
                  <Image
                    src={getSignatureByName(signingDoctor, 'anesthesia')}
                    alt="麻醉医师签名"
                    style={{ height: '38px', width: 'auto', objectFit: 'contain', verticalAlign: 'bottom', display: 'inline-block', backgroundColor: 'transparent' }}
                  />
                )}
              </div>
            </div>
            <div className="print-sign-row">
              <span className="print-sign-label">日　　　期：</span>
              <div className="print-sign-value">{printDate}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-content,
          #print-content * {
            visibility: visible !important;
          }
          #print-content {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-page {
            width: 100%;
            min-height: 100vh;
            background: #fff !important;
            padding: 12mm 15mm 15mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            margin-bottom: 12px !important;
          }
          .print-logo {
            width: 48px !important;
            height: 48px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
           .print-hospital-name {
             font-size: 26px !important;
             font-weight: bold !important;
             color: #1a365d !important;
             line-height: 1.2 !important;
           }
           .print-hospital-en {
             font-size: 10px !important;
             color: #64748b !important;
             letter-spacing: 0.22em !important;
             margin-top: 2px !important;
             font-family: Georgia, serif !important;
             text-align: justify !important;
             text-align-last: justify !important;
           }
          .print-patient-info {
            text-align: right !important;
            font-size: 12px !important;
            color: #475569 !important;
            line-height: 1.8 !important;
          }
          .print-title {
            text-align: center !important;
            font-size: 22px !important;
            font-weight: bold !important;
            color: #1e293b !important;
            margin: 10px 0 24px 0 !important;
            letter-spacing: 0.2em !important;
          }
          .print-body {
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
          }
          .print-pre {
            white-space: pre-wrap !important;
            word-wrap: break-word !important;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
            margin: 0 !important;
          }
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
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait !important;
            margin: 0 !important;
          }
          img {
            max-width: 100% !important;
          }
        }
      `}</style>
    </div>

      <SurgeryPicker
        open={surgeryPickerOpen}
        onClose={() => setSurgeryPickerOpen(false)}
        onSelect={handleSurgeriesChange}
        title="选择手术"
        mode="multiple"
        defaultSystem="icd9cm3"
      />

      <AiDocWriterPanel
        docKey="anesthesia_note"
        docTitle="麻醉记录"
        patient={patient}
        currentText={content}
        onApply={setContent}
      />
    </>
  );
}


