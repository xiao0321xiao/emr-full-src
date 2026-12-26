import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Save, Printer, Image as ImageIcon, FileText, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import PatientSelect from '@client/src/components/PatientSelect';
import { formatAge } from '@shared/utils/age';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { DOCUMENT_HEADER_CSS } from '@client/src/components/print/DocumentPrintHeader';
import { escapePrintHtml, printDocument, getPrintSignBlockCss } from './utils/print-utils';
import { useEmrPatientSafe } from './EmrPatientContext';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import * as hisApi from '@client/src/api/his';
import type { HisProgressNote } from '@shared/api.interface';

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;
const NOTE_TYPE = 'pre_discharge';

type Fields = {
  admitDate: string;
  dischargeDate: string;
  stayDays: string;
  admitStatus: string;
  admitDiag: string;
  course: string;
  dischargeStatus: string;
  dischargeDiag: string;
  advice: string;
  doctor: string;
};

const EMPTY: Fields = {
  admitDate: '',
  dischargeDate: '',
  stayDays: '',
  admitStatus: '',
  admitDiag: '',
  course: '',
  dischargeStatus: '',
  dischargeDiag: '',
  advice: '',
  doctor: '',
};

const LABELS: Record<keyof Fields, string> = {
  admitDate: '入院日期',
  dischargeDate: '出院日期',
  stayDays: '住院天数',
  admitStatus: '入院情况',
  admitDiag: '入院诊断',
  course: '诊疗经过',
  dischargeStatus: '出院情况',
  dischargeDiag: '出院诊断',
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
  lines.push('入院情况：');
  lines.push(f.admitStatus || '');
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
  f.admitStatus = sec('入院情况', '诊疗经过');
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

function cnDateTime(value: string): string {
  const m = String(value || '').match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}年${m[2]}月${m[3]}日` : (value || '');
}

/* 把正文按“逐行”拆出来，行级多字段用数组 push + join 组装（避免 map 回调） */
function toParagraphs(text: string): string[] {
  const out: string[] = [];
  const raw = String(text || '').replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < raw.length; i++) {
    const line = raw[i].trim();
    if (line) out.push(line);
  }
  return out;
}

function paragraphsHtml(text: string, firstIndentAfterLabel: boolean): string {
  const parts: string[] = [];
  const paras = toParagraphs(text);
  for (let i = 0; i < paras.length; i++) {
    parts.push(`<div class="dr-text">${escapePrintHtml(paras[i])}</div>`);
  }
  if (parts.length === 0) parts.push('<div class="dr-text">&nbsp;</div>');
  return parts.join('');
}

export default function EmrDischargeRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useEmrPatientSafe();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [notes, setNotes] = useState<HisProgressNote[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
            dischargeDiag: (patient as unknown as { dischargeDiagnosis?: string }).dischargeDiagnosis || diag,
          });
          setEditingId(null);
        }
      } catch {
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
    } catch {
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

  /* 与「出院疾病诊断书」同一套文书页：同一 A4 版心、同一表头、同一打印通道 */
  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const signImgUrl = fields.doctor ? getSignatureByName(fields.doctor, 'doctor') : '';
    const pName = patient?.name || '';
    const pGender = patient?.gender || '';
    const pAge = formatAge(patient?.age);
    const pDept = (patient as unknown as { department?: string }).department || '';
    const pBed = (patient as unknown as { bedNo?: string }).bedNo || '';
    const pNo = (patient as unknown as { patientNo?: string; inpatientNo?: string }).patientNo
      || (patient as unknown as { inpatientNo?: string }).inpatientNo
      || '';
    const emitDate = cnDateTime(fields.dischargeDate);

    /* 顶部患者信息栏（跨页重复） */
    const bar: string[] = [];
    bar.push('<div class="dr-bar">');
    bar.push(`<span>姓名：${escapePrintHtml(pName)}</span>`);
    bar.push(`<span>病区：${escapePrintHtml(pDept)}</span>`);
    bar.push(`<span>床号：${escapePrintHtml(pBed)}</span>`);
    bar.push(`<span>住院号：${escapePrintHtml(pNo)}</span>`);
    bar.push('</div>');

    /* 首页表头：院徽 + 院名 + 文书名 */
    const head: string[] = [];
    head.push('<div class="dr-head">');
    head.push('<div class="dr-emblem-row">');
    head.push(`<span class="dr-h-name">${escapePrintHtml(hName)}</span>`);
    head.push('</div>');
    head.push(`<div class="dr-h-en">${escapePrintHtml(hEn)}</div>`);
    head.push('<div class="dr-title">出 院 记 录</div>');
    head.push('</div>');

    /* 三行两列基本信息 */
    const info: string[] = [];
    info.push('<div class="dr-info-grid">');
    info.push(`<div class="dr-cell">姓名：${escapePrintHtml(pName)}</div>`);
    info.push(`<div class="dr-cell">入院日期：${escapePrintHtml(cnDateTime(fields.admitDate))}</div>`);
    info.push(`<div class="dr-cell">性别：${escapePrintHtml(pGender)}</div>`);
    info.push(`<div class="dr-cell">出院日期：${escapePrintHtml(cnDateTime(fields.dischargeDate))}</div>`);
    info.push(`<div class="dr-cell">年龄：${escapePrintHtml(pAge)}</div>`);
    info.push(`<div class="dr-cell">住院天数：${escapePrintHtml(fields.stayDays)}</div>`);
    info.push('</div>');

    /* 正文各段 */
    const body: string[] = [];
    body.push('<div class="dr-sec">入院情况：</div>');
    body.push(`<div class="dr-block">${paragraphsHtml(fields.admitStatus, true)}</div>`);
    body.push('<div class="dr-sec">入院诊断：</div>');
    body.push(`<div class="dr-block">${paragraphsHtml(fields.admitDiag, false)}</div>`);
    body.push('<div class="dr-sec">诊疗经过：</div>');
    body.push(`<div class="dr-block">${paragraphsHtml(fields.course, true)}</div>`);
    body.push('<div class="dr-sec">出院情况：</div>');
    body.push(`<div class="dr-block">${paragraphsHtml(fields.dischargeStatus, true)}</div>`);
    body.push('<div class="dr-sec">出院诊断：</div>');
    body.push(`<div class="dr-block">${paragraphsHtml(fields.dischargeDiag, false)}</div>`);
    body.push('<div class="dr-sec">出院医嘱：</div>');
    body.push(`<div class="dr-block">${paragraphsHtml(fields.advice, false)}</div>`);

    /* 签名区：右对齐，医生签名 + 日期 */
    const sign: string[] = [];
    sign.push('<div class="dr-sign">');
    sign.push('<div class="dr-sign-line">');
    sign.push('<span class="dr-sign-label">医生签名：</span>');
    if (signImgUrl) {
      sign.push(`<img class="dr-sign-img" src="${signImgUrl}" alt="" />`);
    } else {
      sign.push(`<span class="dr-sign-name">${escapePrintHtml(fields.doctor)}</span>`);
    }
    sign.push('</div>');
    sign.push(`<div class="dr-sign-line dr-sign-date">${escapePrintHtml(emitDate)}</div>`);
    sign.push('</div>');

    const css: string[] = [];
    css.push('@page { size: A4 portrait; margin: 12mm 15mm 12mm 15mm; }');
    css.push('body{font-family:"SimSun","宋体",Georgia,serif;font-size:14px;line-height:1.85;color:#000;margin:0;padding:0;}');
    css.push(DOCUMENT_HEADER_CSS);
    css.push('.dr-head{margin:0 0 1mm;}');
    css.push('.dr-emblem-row{text-align:center;}');
    css.push('.dr-h-name{font-size:26px;font-weight:700;letter-spacing:2px;font-family:"SimHei","黑体",sans-serif;}');
    css.push('.dr-h-en{text-align:center;font-size:11px;letter-spacing:.5px;margin-top:1mm;font-family:"Times New Roman",serif;}');
    css.push('.dr-title{text-align:center;font-size:22px;font-weight:700;letter-spacing:.4em;margin:4mm 0 1mm;font-family:"SimHei","黑体",sans-serif;}');
    css.push('table.dr-page{width:100%;border-collapse:collapse;}');
    css.push('thead{display:table-header-group;}');
    css.push('.dr-bar{font-size:13.5px;line-height:2;padding:0 0 1mm;border-bottom:1.2px solid #000;}');
    css.push('.dr-bar span{margin-right:8mm;}');
    css.push('.dr-body{padding-top:2mm;}');
    css.push('.dr-info-grid{display:grid;grid-template-columns:1fr 1fr;column-gap:8mm;margin:1mm 0 2mm;}');
    css.push('.dr-cell{font-size:14px;line-height:2;}');
    css.push('.dr-sec{font-weight:700;font-size:14px;text-indent:2em;margin-top:1.5mm;line-height:1.95;}');
    css.push('.dr-block{margin:0;}');
    css.push('.dr-text{text-indent:2em;text-align:justify;margin:0;font-size:14px;line-height:1.95;word-break:break-all;}');
    css.push('.dr-sign{margin-top:6mm;padding-left:55%;}');
    css.push('.dr-sign-line{font-size:14px;line-height:2;}');
    css.push('.dr-sign-label{display:inline-block;}');
    css.push('.dr-sign-img{height:22px;vertical-align:-4px;margin-left:2mm;}');
    css.push('.dr-sign-date{text-align:left;padding-left:0;}');
    css.push(getPrintSignBlockCss());
    css.push('body,*{-webkit-print-color-adjust:exact;print-color-adjust:exact;}');

    const html: string[] = [];
    html.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>出院记录</title>');
    html.push(`<style>${css.join('')}</style></head><body>`);
    html.push('<table class="dr-page"><thead><tr><td>');
    html.push(bar.join(''));
    html.push('</td></tr></thead><tbody><tr><td>');
    html.push('<div class="dr-body">');
    html.push(head.join(''));
    html.push(info.join(''));
    html.push(body.join(''));
    html.push(sign.join(''));
    html.push('</div>');
    html.push('</td></tr></tbody></table>');
    html.push('</body></html>');
    return html.join('');
  };

  const previewHtml = useMemo(() => {
    if (!patient) return '';
    return buildPrintHtml();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient?.id, fields, hospitalName, hospitalEnName]);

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
    { key: 'admitStatus', label: '入院情况', full: true, textarea: true },
    { key: 'admitDiag', label: '入院诊断', full: true, textarea: true },
    { key: 'course', label: '诊疗经过', full: true, textarea: true },
    { key: 'dischargeStatus', label: '出院情况', full: true, textarea: true },
    { key: 'dischargeDiag', label: '出院诊断', full: true, textarea: true },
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
            保存后自动归入「病程记录（合并成册）」，打印与导出沿用出院疾病诊断书的 A4 文书页。
          </div>
        </CardContent>
      </Card>

      {patient && (
        <Card>
          <CardHeader className="py-2 px-4">
            <CardTitle className="text-sm text-slate-600">文书预览（与打印完全一致）</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="w-full overflow-auto bg-slate-200 p-4">
              <iframe
                title="出院记录预览"
                srcDoc={previewHtml}
                className="mx-auto block bg-white shadow-md border-0"
                style={{ width: '794px', height: '1123px', flex: '0 0 auto' }}
              />
            </div>
          </CardContent>
        </Card>
      )}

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
