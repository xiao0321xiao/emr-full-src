import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { toast } from 'sonner';
import { Save, Printer, Image as ImageIcon, FileText, Trash2, Eye, Edit3 } from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import PatientSelect from '@client/src/components/PatientSelect';
import { formatAge } from '@shared/utils/age';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { escapePrintHtml, printDocument, getPrintSignBlockCss } from './utils/print-utils';
import { useEmrPatientSafe } from './EmrPatientContext';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import * as hisApi from '@client/src/api/his';
import type { HisProgressNote } from '@shared/api.interface';
import hospitalEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { DiagnosisPicker } from '@client/src/components/DiagnosisPicker';
import { SignatureSelect } from '@client/src/components/SignatureSelect';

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
  signDate: string;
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
  signDate: '',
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
  lines.push('');
  lines.push(`签名日期：${f.signDate || ''}`);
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
  f.advice = sec('出院医嘱', '签名日期');
  f.signDate = get('签名日期');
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

function cnDate(value: string): string {
  const m = String(value || '').match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}年${m[2]}月${m[3]}日` : (value || '');
}

function toParagraphs(text: string): string[] {
  const out: string[] = [];
  const raw = String(text || '').replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < raw.length; i++) {
    const line = raw[i].trim();
    if (line) out.push(line);
  }
  return out;
}

function paragraphsHtml(text: string): string {
  const parts: string[] = [];
  const paras = toParagraphs(text);
  for (let i = 0; i < paras.length; i++) {
    parts.push(`<div class="dr-text">${escapePrintHtml(paras[i])}</div>`);
  }
  if (parts.length === 0) parts.push('<div class="dr-text">&nbsp;</div>');
  return parts.join('');
}

function splitDiagnosisNames(text: string): string[] {
  if (!text) return [];
  const parts = String(text).split(/[\n；;]/);
  const out: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const name = parts[i].replace(/^\s*\d+\s*[.、,)]?\s*/, '').trim();
    if (name) out.push(name);
  }
  return out;
}

export default function EmrDischargeRecordPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [patient, setPatient] = useEmrPatientSafe();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [notes, setNotes] = useState<HisProgressNote[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(false);
  const [diagTarget, setDiagTarget] = useState<'admitDiag' | 'dischargeDiag' | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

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
          const parsedNow = parseContent(latest.content);
          setFields({
            ...parsedNow,
            doctor: latest.doctorName || '',
            signDate: parsedNow.signDate || cnDate(parsedNow.dischargeDate),
          });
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
            signDate: cnDate(dischargeDate),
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

  const pDept = (patient as unknown as { department?: string })?.department || '';
  const pBed = (patient as unknown as { bedNo?: string })?.bedNo || '';
  const pNo = (patient as unknown as { patientNo?: string; inpatientNo?: string })?.patientNo
    || (patient as unknown as { inpatientNo?: string })?.inpatientNo
    || '';
  const signImgUrl = fields.doctor ? getSignatureByName(fields.doctor, 'doctor') : '';

  /* 打印 HTML：与页内文书同一版心、同一字号、同一间距 */
  const buildPrintHtml = (): string => {
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;

    const bar: string[] = [];
    bar.push('<div class="dr-bar">');
    bar.push(`<span>姓名：${escapePrintHtml(patient?.name || '')}</span>`);
    bar.push(`<span>病区：${escapePrintHtml(pDept)}</span>`);
    bar.push(`<span>床号：${escapePrintHtml(pBed)}</span>`);
    bar.push(`<span>住院号：${escapePrintHtml(pNo)}</span>`);
    bar.push('</div>');

    const head: string[] = [];
    head.push('<div class="dr-head">');
    head.push('<div class="dr-emblem-row">');
    head.push(`<img class="dr-emblem" src="${hospitalEmblem}" alt="" />`);
    head.push(`<span class="dr-h-name">${escapePrintHtml(hName)}</span>`);
    head.push('</div>');
    head.push(`<div class="dr-h-en">${escapePrintHtml(hEn)}</div>`);
    head.push('<div class="dr-title">出 院 记 录</div>');
    head.push('</div>');

    const info: string[] = [];
    info.push('<div class="dr-info-grid">');
    info.push(`<div class="dr-cell">姓名：${escapePrintHtml(patient?.name || '')}</div>`);
    info.push(`<div class="dr-cell">入院日期：${escapePrintHtml(cnDate(fields.admitDate))}</div>`);
    info.push(`<div class="dr-cell">性别：${escapePrintHtml(patient?.gender || '')}</div>`);
    info.push(`<div class="dr-cell">出院日期：${escapePrintHtml(cnDate(fields.dischargeDate))}</div>`);
    info.push(`<div class="dr-cell">年龄：${escapePrintHtml(patient?.age ?? '')}</div>`);
    info.push(`<div class="dr-cell">住院天数：${escapePrintHtml(fields.stayDays)}</div>`);
    info.push('</div>');

    const body: string[] = [];
    const secPara = (title: string, text: string) => {
      const parts: string[] = [];
      parts.push('<div class="dr-para"><span class="dr-para-label">' + escapePrintHtml(title) + '</span>');
      const paras = toParagraphs(text);
      if (paras.length === 0) {
        parts.push('&nbsp;</div>');
        return parts.join('');
      }
      parts.push(escapePrintHtml(paras[0]));
      for (let i = 1; i < paras.length; i++) {
        parts.push('<br/>' + escapePrintHtml(paras[i]));
      }
      parts.push('</div>');
      return parts.join('');
    };
    body.push(secPara('入院情况：', fields.admitStatus));
    body.push(secPara('入院诊断：', fields.admitDiag));
    body.push(secPara('诊疗经过：', fields.course));
    body.push(secPara('出院情况：', fields.dischargeStatus));
    body.push(secPara('出院诊断：', fields.dischargeDiag));
    body.push(secPara('出院医嘱：', fields.advice));

    const sign: string[] = [];
    sign.push('<div class="dr-sign">');
    sign.push('<div class="dr-sign-line"><span>医生签名：</span>');
    if (signImgUrl) {
      sign.push(`<img class="dr-sign-img" src="${signImgUrl}" alt="" />`);
    } else {
      sign.push(`<span>${escapePrintHtml(fields.doctor)}</span>`);
    }
    sign.push('</div>');
    sign.push(`<div class="dr-sign-line">${escapePrintHtml(fields.signDate || cnDate(fields.dischargeDate))}</div>`);
    sign.push('</div>');

    const css: string[] = [];
    css.push('@page { size: A4 portrait; margin: 12mm 15mm 12mm 15mm; }');
    css.push('body{font-family:"SimSun","宋体",Georgia,serif;font-size:15px;line-height:1.85;color:#000;margin:0;padding:0;}');
    css.push('.dr-head{margin:0;}');
    css.push('.dr-emblem-row{display:flex;align-items:center;justify-content:center;gap:14px;}');
    css.push('.dr-emblem{width:64px;height:64px;border-radius:50%;object-fit:cover;}');
    css.push('.dr-h-name{font-size:32px;font-weight:700;letter-spacing:1px;font-family:"SimHei","黑体",sans-serif;}');
    css.push('.dr-h-en{text-align:center;font-size:15px;margin-top:4px;font-family:"Times New Roman",serif;}');
    css.push('.dr-title{text-align:center;font-size:21px;font-weight:700;letter-spacing:.1em;margin:10px 0 2mm;font-family:"SimHei","黑体",sans-serif;}');
    css.push('table.dr-page{width:100%;border-collapse:collapse;}');
    css.push('thead{display:table-header-group;}');
    css.push('.dr-bar{font-size:15px;line-height:2;padding:0 0 1mm;border-bottom:1.5px solid #000;display:flex;justify-content:space-between;align-items:flex-end;gap:10mm;}');
    
    css.push('.dr-body{padding-top:3mm;}');
    css.push('.dr-info-grid{margin:2mm 0 2mm;font-size:15px;line-height:2;}');
    css.push('.dr-info-row{display:flex;justify-content:space-between;gap:10mm;}');
    css.push('.dr-para{text-indent:2em;text-align:left;margin:0;font-size:15px;line-height:1.95;word-break:break-all;}');
    css.push('.dr-para-label{font-weight:700;}');
    css.push('.dr-sign{margin-top:6mm;margin-left:38%;text-align:right;font-size:15px;line-height:2;}');
    css.push('.dr-sign-img{height:24px;vertical-align:-5px;margin-left:2mm;}');
    css.push(getPrintSignBlockCss());
    css.push('body,*{-webkit-print-color-adjust:exact;print-color-adjust:exact;}');

    const html: string[] = [];
    html.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>出院记录</title>');
    html.push(`<style>${css.join('')}</style></head><body>`);
    html.push('<table class="dr-page"><thead><tr><td>');
    html.push(bar.join(''));
    html.push('</td></tr></thead><tbody><tr><td class="dr-body">');
    html.push(head.join(''));
    html.push(info.join(''));
    html.push(body.join(''));
    html.push(sign.join(''));
    html.push('</td></tr></tbody></table>');
    html.push('</body></html>');
    return html.join('');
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

  const grow = (e: FormEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget;
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight}px`;
  };

  const inputStyle: CSSProperties = {
    width: '100%',
    resize: 'none',
    overflow: 'hidden',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    padding: 0,
    margin: 0,
    fontFamily: '"SimSun","宋体",serif',
    fontSize: '15px',
    lineHeight: 1.85,
    color: '#000',
  };

  const secStyle: CSSProperties = {
    textIndent: '2em',
    textAlign: 'left',
    minHeight: '1.85em',
    margin: 0,
    fontSize: '15px',
    lineHeight: 1.85,
    whiteSpace: 'pre-wrap',
  };

  const renderText = (key: keyof Fields, placeholder: string) => {
    if (preview) return <div style={secStyle}>{fields[key] || '　'}</div>;
    return (
      <textarea
        value={fields[key]}
        onChange={(e) => update(key, e.target.value)}
        onInput={grow}
        rows={1}
        placeholder={placeholder}
        style={{ ...inputStyle, textIndent: '2em', textAlign: 'left' }}
      />
    );
  };

  /* 正文段落：标题与内容同一行紧贴，换行后不再缩进 */
  const para = (key: keyof Fields, title: string, placeholder: string) => {
    if (preview) {
      return (
        <div style={{ marginTop: '2px', fontSize: '15px', lineHeight: 1.95, textAlign: 'left', textIndent: '2em' }}>
          <span style={{ fontWeight: 700 }}>{title}</span>
          <span style={{ whiteSpace: 'pre-wrap' }}>{fields[key] || '　'}</span>
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', marginTop: '2px', marginLeft: '2em' }}>
        <span style={{ flex: '0 0 auto', fontWeight: 700, fontSize: '15px', lineHeight: 1.85, whiteSpace: 'nowrap' }}>{title}</span>
        <textarea
          value={fields[key]}
          onChange={(e) => update(key, e.target.value)}
          onInput={grow}
          rows={1}
          placeholder={placeholder}
          style={{ ...inputStyle, flex: '1 1 auto', textAlign: 'left' }}
        />
      </div>
    );
  };

  const label = (text: string) => (
    <div style={{ fontWeight: 700, fontSize: '15px', textIndent: '2em', lineHeight: 1.95, marginTop: '4px' }}>{text}</div>
  );

  const singleLine = (key: keyof Fields, placeholder: string) => {
    if (preview) return <span>{fields[key] || '　'}</span>;
    return (
      <textarea
        value={fields[key]}
        onChange={(e) => update(key, e.target.value)}
        onInput={grow}
        rows={1}
        placeholder={placeholder}
        style={{ ...inputStyle, display: 'inline-block', width: 'auto', minWidth: '10ch' }}
      />
    );
  };

  return (
    <div className="space-y-3">
      <Card>
        <CardContent className="py-3 px-4">
          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-sm">
                  出院记录
                  <Badge variant="outline" className="ml-2 bg-indigo-50 text-indigo-700 border-0">
                    本次住院 · 共 {notes.length} 份
                  </Badge>
                </div>
                <div className="text-xs text-slate-500">
                  {patient ? `${patient.name} · ${patient.gender || '-'} · ${formatAge(patient.age)} · ${pDept || '-'}` : '请先选择患者'}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-52">
                <PatientSelect value={patient?.id} onChange={(p: Patient | null) => setPatient(p)} placeholder="选择患者" />
              </div>
              <Button variant="outline" size="sm" onClick={() => setDiagTarget('admitDiag')} disabled={!patient}>
                选入院诊断
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDiagTarget('dischargeDiag')} disabled={!patient}>
                选出院诊断
              </Button>
              <SignatureSelect
                role="doctor"
                value={fields.doctor || undefined}
                editable
                hideLabel
                variant="button"
                width={150}
                onSelect={(doc) => update('doctor', doc.name)}
                onRevoke={() => update('doctor', '')}
              />
              <Button variant="outline" size="sm" onClick={() => setPreview((v) => !v)}>
                {preview ? <Edit3 className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                {preview ? '编辑' : '预览'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleSave} disabled={loading || !patient}>
                <Save className="w-4 h-4 mr-1" />保存
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint} disabled={!patient}>
                <Printer className="w-4 h-4 mr-1" />打印
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportImage} disabled={!patient}>
                <ImageIcon className="w-4 h-4 mr-1" />导出图片
              </Button>
              {editingId && (
                <Button variant="outline" size="sm" className="text-red-600" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-1" />删除
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-auto rounded border border-slate-200 bg-slate-100 p-3">
        <div
          ref={sheetRef}
          className="flex flex-col bg-white shadow-sm"
          style={{
            width: '794px',
            minWidth: '794px',
            maxWidth: '794px',
            margin: '0 auto',
            flex: '0 0 auto',
            minHeight: '1123px',
            padding: '46px 56px 46px',
            boxSizing: 'border-box',
            fontFamily: '"SimSun","宋体",serif',
            color: '#000',
            fontSize: '15px',
            lineHeight: 1.85,
          }}
        >
          {/* 表头：院徽 + 院名 + 英文院名 + 文书名 */}
          <div className="dr-screen-head" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
              <img
                src={hospitalEmblem}
                alt="院徽"
                style={{ width: '64px', height: '64px', flex: '0 0 auto', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ fontSize: '32px', fontWeight: 700, fontFamily: '"SimHei","黑体",sans-serif', letterSpacing: '1px' }}>
                {hospitalName || HOSPITAL_NAME}
              </div>
            </div>
            <div style={{ fontSize: '15px', marginTop: '4px', fontFamily: "Georgia,'Times New Roman',serif" }}>
              {hospitalEnName || HOSPITAL_EN}
            </div>
            <div style={{ fontSize: '21px', fontWeight: 700, letterSpacing: '0.1em', marginTop: '10px', marginBottom: '8px', fontFamily: '"SimHei","黑体",sans-serif' }}>
              出 院 记 录
            </div>
          </div>

          {/* 患者信息栏（打印时跨页重复） */}
          <div style={{ borderBottom: '1.5px solid #000', paddingBottom: '4px', fontSize: '15px', lineHeight: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '10px' }}>
            <span>姓名：{patient?.name || '　'}</span>
            <span >病区：{pDept || '　'}</span>
            <span >床号：{pBed || '　'}</span>
            <span>住院号：{pNo || '　'}</span>
          </div>

          {/* 三行两列基本信息 */}
          <div style={{ marginTop: '8px', fontSize: '15px', lineHeight: 2 }}>
            <div style={{ display: 'flex' }}>
              <div style={{ flex: 1 }}>姓名：{patient?.name || '　'}</div>
              <div style={{ flex: 1 }}>入院日期：{cnDate(fields.admitDate) || '　'}</div>
            </div>
            <div style={{ display: 'flex' }}>
              <div style={{ flex: 1 }}>性别：{patient?.gender || '　'}</div>
              <div style={{ flex: 1 }}>出院日期：{cnDate(fields.dischargeDate) || '　'}</div>
            </div>
            <div style={{ display: 'flex' }}>
              <div style={{ flex: 1 }}>年龄：{patient?.age ?? '　'}</div>
              <div style={{ flex: 1 }}>住院天数：{fields.stayDays || '　'}</div>
            </div>
          </div>

          {/* 正文六段：标题与内容同行 */}
          {para('admitStatus', '入院情况：', '请输入入院情况（主诉、现病史、既往史、查体等）')}
          {para('admitDiag', '入院诊断：', '请输入入院诊断')}
          {para('course', '诊疗经过：', '请输入诊疗经过（检查结果、用药调整、治疗过程）')}
          {para('dischargeStatus', '出院情况：', '请输入出院情况（病情转归、精神检查、查体）')}
          {para('dischargeDiag', '出院诊断：', '请输入出院诊断')}
          {para('advice', '出院医嘱：', '请输入出院医嘱（带药、复诊、注意事项）')}

          {/* 签名区：整体靠右，再往左收一点；日期可直接改 */}
          <div style={{ marginTop: '26px', marginLeft: '38%', textAlign: 'right', fontSize: '15px', lineHeight: 2 }}>
            <div>
              医生签名：
              {preview ? (
                signImgUrl ? <img src={signImgUrl} alt="" style={{ height: '24px', verticalAlign: '-5px', marginLeft: '6px' }} /> : <span>{fields.doctor || '　'}</span>
              ) : (
                <textarea
                  value={fields.doctor}
                  onChange={(e) => update('doctor', e.target.value)}
                  onInput={grow}
                  rows={1}
                  placeholder="如：乐漂"
                  style={{ ...inputStyle, display: 'inline-block', width: '8ch', textAlign: 'left', borderBottom: '1px dotted #94a3b8' }}
                />
              )}
            </div>
            <div>
              {preview ? (
                <span>{fields.signDate || cnDate(fields.dischargeDate) || '　'}</span>
              ) : (
                <textarea
                  value={fields.signDate}
                  onChange={(e) => update('signDate', e.target.value)}
                  onInput={grow}
                  rows={1}
                  placeholder={cnDate(fields.dischargeDate) || '2026年12月18日'}
                  style={{ ...inputStyle, display: 'inline-block', width: '14ch', textAlign: 'right', borderBottom: '1px dotted #94a3b8' }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {notes.length > 0 && (
        <Card>
          <CardContent className="py-2 px-4">
            <div className="text-xs text-slate-500 mb-1">该患者已保存的出院记录</div>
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
      <DiagnosisPicker
        open={diagTarget !== null}
        onClose={() => setDiagTarget(null)}
        mode="multiple"
        title={diagTarget === 'admitDiag' ? '选择入院诊断' : '选择出院诊断'}
        selectedNames={diagTarget ? splitDiagnosisNames(fields[diagTarget]) : []}
        onSelect={(items) => {
          const names = items.map((it) => it.name).filter(Boolean);
          if (diagTarget && names.length) {
            const lines: string[] = [];
            for (let i = 0; i < names.length; i++) {
              lines.push(`${i + 1}、${names[i]}`);
            }
            update(diagTarget, lines.join('\n'));
          }
          setDiagTarget(null);
        }}
      />
    </div>
  );
}