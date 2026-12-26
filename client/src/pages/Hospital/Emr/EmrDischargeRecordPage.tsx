import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { Save, Printer, FileText, Trash2, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { buildDocumentHeaderHtml, DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { formatAge } from '@shared/utils/age';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import {
  printDocument,
  getPrintSignBlockCss,
  buildPrintSignatureBlock,
  escapePrintHtml,
} from './utils/print-utils';
import { useEmrPatientSafe } from './EmrPatientContext';
import * as hisApi from '@client/src/api/his';
import type { HisProgressNote } from '@shared/api.interface';

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;
const NOTE_TYPE = 'pre_discharge';

type Fields = {
  admitDate: string;
  dischargeDate: string;
  stayDays: string;
  admitDiag: string;
  dischargeDiag: string;
  course: string;
  dischargeStatus: string;
  advice: string;
  doctor: string;
};

const EMPTY: Fields = {
  admitDate: '',
  dischargeDate: '',
  stayDays: '',
  admitDiag: '',
  dischargeDiag: '',
  course: '',
  dischargeStatus: '',
  advice: '',
  doctor: '',
};

const LABELS: Record<keyof Fields, string> = {
  admitDate: '入院日期',
  dischargeDate: '出院日期',
  stayDays: '住院天数',
  admitDiag: '入院诊断',
  dischargeDiag: '出院诊断',
  course: '诊疗经过',
  dischargeStatus: '出院情况',
  advice: '出院医嘱',
  doctor: '医师签名',
};

function buildContent(f: Fields): string {
  const lines: string[] = [];
  lines.push(`入院日期：${f.admitDate || ''}`);
  lines.push(`出院日期：${f.dischargeDate || ''}`);
  lines.push(`住院天数：${f.stayDays || ''}天`);
  lines.push(`入院诊断：${f.admitDiag || ''}`);
  lines.push(`出院诊断：${f.dischargeDiag || ''}`);
  lines.push('');
  lines.push('诊疗经过：');
  lines.push(f.course || '');
  lines.push('');
  lines.push('出院情况：');
  lines.push(f.dischargeStatus || '');
  lines.push('');
  lines.push('出院医嘱：');
  lines.push(f.advice || '');
  return lines.join('\n');
}

function parseContent(content: string): Fields {
  const f: Fields = { ...EMPTY };
  if (!content) return f;
  const get = (label: string) => {
    const m = content.match(new RegExp(`${label}：([^\\n]*)`));
    return m ? m[1].trim() : '';
  };
  f.admitDate = get('入院日期');
  f.dischargeDate = get('出院日期');
  f.stayDays = get('住院天数').replace(/天$/, '');
  f.admitDiag = get('入院诊断');
  f.dischargeDiag = get('出院诊断');
  const sec = (label: string, next?: string) => {
    const start = content.indexOf(`${label}：`);
    if (start < 0) return '';
    const from = start + label.length + 1;
    const end = next ? content.indexOf(`${next}：`, from) : -1;
    return content.slice(from, end > 0 ? end : undefined).trim();
  };
  f.course = sec('诊疗经过', '出院情况');
  f.dischargeStatus = sec('出院情况', '出院医嘱');
  f.advice = sec('出院医嘱');
  return f;
}

function calcDays(admit: string, discharge: string): string {
  if (!admit || !discharge) return '';
  const a = new Date(admit.replace(/-/g, '/'));
  const d = new Date(discharge.replace(/-/g, '/'));
  if (Number.isNaN(a.getTime()) || Number.isNaN(d.getTime())) return '';
  const diff = Math.round((d.getTime() - a.getTime()) / 86400000);
  return diff >= 0 ? String(diff) : '';
}

export default function EmrDischargeRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useEmrPatientSafe();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [notes, setNotes] = useState<HisProgressNote[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  /* 切换患者：拉后端已有的出院记录 */
  useEffect(() => {
    let cancelled = false;
    if (!patient?.id) {
      setFields(EMPTY);
      setNotes([]);
      setEditingId(null);
      return;
    }
    (async () => {
      setLoading(true);
      try {
        const all = await hisApi.listProgressNotes(patient.id);
        if (cancelled) return;
        const mine = (all || []).filter((n) => n.noteType === NOTE_TYPE);
        setNotes(mine);
        const latest = mine[mine.length - 1];
        if (latest) {
          setFields({ ...parseContent(latest.content), doctor: latest.doctorName || '' });
          setEditingId(latest.id);
        } else {
          const admit = (patient as unknown as { admissionDate?: string }).admissionDate || '';
          const dischargeDate = (patient as unknown as { dischargeDate?: string }).dischargeDate || '';
          const diag = (patient as unknown as { diagnosis?: string }).diagnosis || '';
          setFields({
            ...EMPTY,
            admitDate: admit ? admit.slice(0, 10) : '',
            dischargeDate: dischargeDate ? dischargeDate.slice(0, 10) : '',
            stayDays: calcDays(admit, dischargeDate),
            admitDiag: diag,
          });
          setEditingId(null);
        }
      } catch (err) {
        toast.error('读取出院记录失败');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [patient?.id]);

  const update = (key: keyof Fields, value: string) => {
    setFields((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'admitDate' || key === 'dischargeDate') {
        const days = calcDays(
          key === 'admitDate' ? value : prev.admitDate,
          key === 'dischargeDate' ? value : prev.dischargeDate,
        );
        if (days) next.stayDays = days;
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!patient?.id) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const content = buildContent(fields);
      const noteTime = `${fields.dischargeDate || new Date().toISOString().slice(0, 10)} 09:00`;
      if (editingId) {
        await hisApi.updateProgressNote(editingId, {
          title: '出院记录',
          content,
          doctorName: fields.doctor,
          noteTime,
        });
      } else {
        const { id } = await hisApi.createProgressNote({
          inpatientId: patient.id,
          noteType: NOTE_TYPE,
          title: '出院记录',
          content,
          doctorName: fields.doctor,
          noteTime,
        });
        setEditingId(id);
      }
      const all = await hisApi.listProgressNotes(patient.id);
      setNotes((all || []).filter((n) => n.noteType === NOTE_TYPE));
      toast.success('出院记录已保存');
    } catch (e) {
      toast.error('保存失败，请重试');
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    try {
      await hisApi.deleteProgressNote(editingId);
      setEditingId(null);
      setFields({ ...EMPTY });
      if (patient?.id) {
        const all = await hisApi.listProgressNotes(patient.id);
        setNotes((all || []).filter((n) => n.noteType === NOTE_TYPE));
      }
      toast.success('已删除该份出院记录');
    } catch {
      toast.error('删除失败');
    }
  };

  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const signImgUrl = fields.doctor ? getSignatureByName(fields.doctor, 'doctor') : '';
    const html = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>出院记录</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun","宋体","SimHei",Georgia,serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  ${DOCUMENT_HEADER_CSS}
  .dr-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; margin-bottom: 14px; }
  .dr-title { text-align: center; font-size: 20px; font-weight: 700; letter-spacing: 0.3em; margin: 10px 0 14px; }
  .dr-row { margin: 4px 0; }
  .dr-sec { margin-top: 10px; font-weight: 700; }
  .dr-pre { white-space: pre-wrap; word-wrap: break-word; margin: 2px 0 0 0; font-size: 14px; line-height: 1.8; }
  ${getPrintSignBlockCss()}
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
</style></head><body>
  ${buildDocumentHeaderHtml({ title: '出院记录', titleEn: 'DISCHARGE RECORD', emblemUrl: '' })}
  <div class="dr-info">
    <div>姓名：${escapePrintHtml(patient?.name || '')} &nbsp; 性别：${escapePrintHtml(patient?.gender || '')} &nbsp; 年龄：${formatAge(patient?.age)}</div>
    <div>${escapePrintHtml(hName)} &nbsp; ${escapePrintHtml(patient?.department || '')} &nbsp; 住院号：${escapePrintHtml(patient?.patientNo || '')}</div>
  </div>
  <div class="dr-title">出 院 记 录</div>
  <div class="dr-row">入院日期：${escapePrintHtml(fields.admitDate)} &nbsp;&nbsp; 出院日期：${escapePrintHtml(fields.dischargeDate)} &nbsp;&nbsp; 住院天数：${escapePrintHtml(fields.stayDays)}天</div>
  <div class="dr-row">入院诊断：${escapePrintHtml(fields.admitDiag)}</div>
  <div class="dr-row">出院诊断：${escapePrintHtml(fields.dischargeDiag)}</div>
  <div class="dr-sec">诊疗经过：</div>
  <pre class="dr-pre">${escapePrintHtml(fields.course)}</pre>
  <div class="dr-sec">出院情况：</div>
  <pre class="dr-pre">${escapePrintHtml(fields.dischargeStatus)}</pre>
  <div class="dr-sec">出院医嘱：</div>
  <pre class="dr-pre">${escapePrintHtml(fields.advice)}</pre>
  ${buildPrintSignatureBlock(fields.doctor, signImgUrl, fields.dischargeDate || '')}
</body></html>`;
    return html;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '出院记录');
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
    if (!doc) { document.body.removeChild(iframe); return; }
    doc.open(); doc.write(html); doc.close();
    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => exportA4PagedImages(body, { fileName: '出院记录' }))
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };
    iframe.onload = () => { setTimeout(doExport, 300); };
    setTimeout(() => { if (iframe.contentDocument?.body) doExport(); }, 1000);
  };

  const rows: { key: keyof Fields; label: string; full?: boolean; textarea?: boolean }[] = useMemo(() => ([
    { key: 'admitDate', label: '入院日期' },
    { key: 'dischargeDate', label: '出院日期' },
    { key: 'stayDays', label: '住院天数' },
    { key: 'admitDiag', label: '入院诊断', full: true },
    { key: 'dischargeDiag', label: '出院诊断', full: true },
    { key: 'course', label: '诊疗经过', full: true, textarea: true },
    { key: 'dischargeStatus', label: '出院情况', full: true, textarea: true },
    { key: 'advice', label: '出院医嘱', full: true, textarea: true },
  ]), []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800">
                  出院记录
                  <Badge variant="outline" className="ml-2 bg-indigo-50 text-indigo-700 border-0">
                    本次住院 · 共 {notes.length} 份
                  </Badge>
                </div>
                <div className="text-xs text-slate-500">
                  {patient ? `${patient.name} · ${patient.gender || '-'} · ${formatAge(patient.age)} · ${patient.department || '-'}` : '请先选择患者'}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-56">
                <PatientSelect value={patient?.id} onChange={(p: Patient | null) => setPatient(p)} placeholder="选择患者" />
              </div>
              <Button onClick={handleSave} disabled={loading || !patient}>
                <Save className="w-4 h-4 mr-1" />保存
              </Button>
              <Button variant="outline" onClick={handlePrint} disabled={!patient}>
                <Printer className="w-4 h-4 mr-1" />打印
              </Button>
              <Button variant="outline" onClick={handleExportImage} disabled={!patient}>
                <ImageIcon className="w-4 h-4 mr-1" />导出图片
              </Button>
              {editingId && (
                <Button variant="outline" className="text-red-600" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-1" />删除
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {rows.map((r) => (
              <div key={r.key} className={r.full ? 'md:col-span-3' : ''}>
                <div className="text-xs text-slate-500 mb-1">{r.label}</div>
                {r.textarea ? (
                  <Textarea
                    value={fields[r.key]}
                    onChange={(e) => update(r.key, e.target.value)}
                    className="min-h-[120px] text-sm leading-relaxed"
                    placeholder={`请输入${r.label}`}
                  />
                ) : (
                  <Input
                    value={fields[r.key]}
                    onChange={(e) => update(r.key, e.target.value)}
                    placeholder={r.key === 'stayDays' ? '自动计算，可手工修改' : `请输入${r.label}`}
                  />
                )}
              </div>
            ))}
            <div>
              <div className="text-xs text-slate-500 mb-1">医师签名</div>
              <Input
                value={fields.doctor}
                onChange={(e) => update('doctor', e.target.value)}
                placeholder="如：乐漂"
              />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400">
            保存后自动归入「病程记录（合并成册）」与「出院病历调阅」，打印不加盖公章（院章由医生手工加盖）。
          </div>
        </CardContent>
      </Card>

      {notes.length > 0 && (
        <Card>
          <CardHeader className="py-2 px-4">
            <CardTitle className="text-sm text-slate-600">该患者已保存的出院记录</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-slate-100">
              {notes.map((n) => (
                <button
                  key={n.id}
                  className={`w-full text-left px-2 py-2 text-sm hover:bg-slate-50 rounded ${editingId === n.id ? 'bg-indigo-50/60' : ''}`}
                  onClick={() => {
                    setFields({ ...parseContent(n.content), doctor: n.doctorName || '' });
                    setEditingId(n.id);
                  }}
                >
                  <span className="text-slate-500 mr-3">{n.noteTime}</span>
                  <span className="font-medium text-slate-800">{n.title}</span>
                  <span className="text-slate-400 ml-3">{n.doctorName || ''}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
