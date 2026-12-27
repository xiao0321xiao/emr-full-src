import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Save,
  Printer,
  Image as ImageIcon,
  MessageSquare,
  Calendar,
  User,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import PatientSelect from '@client/src/components/PatientSelect';
import DoctorSelect from '@client/src/components/DoctorSelect';
import { DepartmentSelect } from '@client/src/components/selectors/DepartmentSelect';
import { useEmrPatientSafe } from './EmrPatientContext';
import { useHisAuth } from '@client/src/contexts/HisAuthContext';
import { createProgressNote, updateProgressNote, listProgressNotes, deleteProgressNote } from '@client/src/api/his';
import { formatAge } from '@shared/utils/age';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { printDocument, escapePrintHtml } from './utils/print-utils';

const STORAGE_KEY = 'emr_consultation_note';

type ConsultKind = '平会诊' | '急会诊';

interface ConsultForm {
  kind: ConsultKind;
  brief: string;
  purpose: string;
  conclusion: string;
  /** 就诊病区（患者所在病区） */
  ward: string;
  /** 申请科室（发起会诊的科室） */
  applyDept: string;
  applyDoctor: string;
  applyTime: string;
  consultDept: string;
  consultDoctor: string;
  consultTime: string;
  noteId: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function nowText(withTime = true): string {
  const d = new Date();
  const date = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  return withTime ? `${date} ${pad2(d.getHours())}:${pad2(d.getMinutes())}` : date;
}

function splitTitle(title: string): { name: string; title: string } {
  const m = String(title || '').match(/^(.*?)[（(](.*?)[)）]$/);
  if (m) return { name: m[1].trim(), title: m[2].trim() };
  return { name: String(title || '').trim(), title: '' };
}

const emptyForm = (): ConsultForm => ({
  kind: '平会诊',
  brief: '',
  purpose: '',
  conclusion: '',
  ward: '',
  applyDept: '',
  applyDoctor: '',
  applyTime: nowText(),
  consultDept: '',
  consultDoctor: '',
  consultTime: nowText(),
  noteId: '',
});

export default function EmrConsultationNotePage() {
  const { hospitalName } = useHospitalName();
  const { user } = useHisAuth();
  const [patient, setPatient] = useEmrPatientSafe();
  const [form, setForm] = useState<ConsultForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  /* 历史会诊记录：直接读病程记录里 noteType=consultation 的条目，
     保证「会诊记录」页与病程册、历史病历中心看到的是同一份数据。 */
  const [history, setHistory] = useState<
    Array<{ id: string; noteTime: string; doctorName: string; content: string }>
  >([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadHistory = useCallback(async (inpatientId?: string) => {
    if (!inpatientId) {
      setHistory([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const rows = await listProgressNotes(inpatientId);
      const list = (Array.isArray(rows) ? rows : [])
        .filter((n) => {
          const type = String((n as { noteType?: string }).noteType || '');
          const title = String((n as { title?: string }).title || '');
          return type === 'consultation' || title.indexOf('会诊') >= 0;
        })
        .map((n) => ({
          id: String(n.id),
          noteTime: String((n as { noteTime?: string }).noteTime || ''),
          doctorName: String((n as { doctorName?: string }).doctorName || ''),
          content: String((n as { content?: string }).content || ''),
        }))
        .sort((a, b) => String(b.noteTime).localeCompare(String(a.noteTime)));
      setHistory(list);
    } catch (e) {
      console.error(e);
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory(patient?.id);
  }, [patient?.id, loadHistory]);

  /* 把病程里的会诊正文解析回表单（老记录格式不完全一致时按“会诊意见”兜底整段载入） */
  const fillFromNote = useCallback((note: { id: string; noteTime: string; content: string }, silent = false) => {
    const text = String(note.content || '');
    const grab = (label: string): string => {
      const m = text.match(new RegExp(label + '：([^\\n]*)'));
      return m ? m[1].trim() : '';
    };
    const deptLine = text.match(/会诊科室：([^；\n]*)[；;]?\s*受邀会诊科室：([^。\n]*)/);
    const brief = grab('简要病历');
    const purpose = grab('会诊目的');
    let conclusion = grab('会诊意见');
    const consultDoctor = grab('会诊医师');
    const applyDoctor = grab('申请医师');
    if (!conclusion) {
      const idx = text.indexOf('会诊意见');
      conclusion = idx >= 0 ? text.slice(idx).replace(/^会诊意见[:：]?\s*/, '').trim() : text.trim();
    }
    setForm((prev) => ({
      ...prev,
      kind: prev.kind,
      brief: brief || prev.brief,
      purpose: purpose || prev.purpose,
      conclusion: conclusion || prev.conclusion,
      applyDept: deptLine ? deptLine[1].trim() : prev.applyDept,
      consultDept: deptLine ? deptLine[2].trim() : prev.consultDept,
      consultDoctor: consultDoctor || prev.consultDoctor,
      applyDoctor: applyDoctor || prev.applyDoctor,
      consultTime: String(note.noteTime || '').slice(0, 16) || prev.consultTime,
      noteId: note.id,
    }));
    if (!silent) toast.success('已载入该条会诊记录，可修改后再次保存');
  }, []);

  /* 进入页面自动带出该患者最近一条会诊记录：避免整页空白，让人误以为“没有会诊记录” */
  const autoFilledRef = useRef('');
  useEffect(() => {
    if (!patient?.id || !history.length) return;
    if (autoFilledRef.current === patient.id) return;
    autoFilledRef.current = patient.id;
    if (form.noteId || form.brief.trim() || form.purpose.trim() || form.conclusion.trim()) return;
    fillFromNote(history[0], true);
  }, [history, patient?.id, form.noteId, form.brief, form.purpose, form.conclusion, fillFromNote]);

  const handleDeleteHistory = useCallback(
    async (id: string) => {
      if (!window.confirm('确定删除这条会诊记录？病程记录中的对应条目也会一并删除。')) return;
      try {
        await deleteProgressNote(id);
        setForm((prev) => (prev.noteId === id ? { ...prev, noteId: '' } : prev));
        toast.success('会诊记录已删除');
        await loadHistory(patient?.id);
      } catch (e) {
        console.error(e);
        toast.error('删除失败，请重试');
      }
    },
    [loadHistory, patient?.id],
  );

  const bedNo = String((patient as unknown as { bedNo?: string })?.bedNo || '');
  const patientLine = useMemo(() => {
    if (!patient) return '';
    const age = formatAge(patient.age);
    return `${patient.name || ''}(${patient.gender || ''}/${age}${bedNo ? `/${bedNo}` : ''})`;
  }, [patient, bedNo]);

  // 切换患者：回填该患者上次保存的会诊记录；没有则按患者/登录医生自动带出表头
  useEffect(() => {
    const base = emptyForm();
    if (!patient) {
      setForm(base);
      return;
    }
    const seeded: ConsultForm = {
      ...base,
      ward: String(patient.ward || patient.department || ''),
      applyDept: String(patient.department || ''),
      applyDoctor: String(user?.realName || ''),
      applyTime: nowText(),
      consultTime: nowText(),
    };
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}_${patient.id}`);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<ConsultForm>;
        setForm({ ...seeded, ...saved });
        return;
      }
    } catch {
      // ignore
    }
    setForm(seeded);
  }, [patient?.id, patient?.ward, patient?.department, user?.realName]);

  const patch = useCallback((key: keyof ConsultForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value } as ConsultForm));
  }, []);

  const buildNoteContent = useCallback((): string => {
    const lines: string[] = [];
    lines.push(`会诊科室：${form.applyDept || '-'}；受邀会诊科室：${form.consultDept || '-'}。`);
    if (form.brief.trim()) lines.push(`简要病历：${form.brief.trim()}`);
    lines.push(`会诊目的：${form.purpose.trim() || '-'}`);
    lines.push(`会诊意见：${form.conclusion.trim() || '-'}`);
    lines.push(`会诊医师：${form.consultDoctor.trim() || '-'}`);
    lines.push(`申请医师：${form.applyDoctor.trim() || '-'}`);
    lines.push('遵会诊意见执行。');
    return lines.join('\n');
  }, [form]);

  const handleSave = useCallback(async () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    if (!form.purpose.trim() || !form.conclusion.trim()) {
      toast.error('请填写会诊目的和会诊结论');
      return;
    }
    setSaving(true);
    try {
      localStorage.setItem(`${STORAGE_KEY}_${patient.id}`, JSON.stringify(form));

      const noteTime = `${form.consultTime || nowText()}:00`;
      const payload = {
        inpatientId: patient.id,
        noteType: 'consultation' as const,
        title: '会诊记录',
        content: buildNoteContent(),
        doctorName: [form.consultDoctor.trim(), form.applyDoctor.trim()].filter(Boolean).join('、'),
        noteTime,
      };
      let noteId = form.noteId;
      if (noteId) {
        try {
          await updateProgressNote(noteId, {
            content: payload.content,
            doctorName: payload.doctorName,
            noteTime: payload.noteTime,
          });
        } catch {
          noteId = '';
        }
      }
      if (!noteId) {
        const created = await createProgressNote(payload);
        noteId = created.id;
      }
      setForm((prev) => {
        const next = { ...prev, noteId };
        localStorage.setItem(`${STORAGE_KEY}_${patient.id}`, JSON.stringify(next));
        return next;
      });
      toast.success('会诊记录已保存，并已回填到病程记录');
      await loadHistory(patient.id);
    } catch (err) {
      console.error(err);
      toast.error('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  }, [patient, form, buildNoteContent]);

  const buildPrintHtml = useCallback((): string => {
    const hName = hospitalName || '奶龙国奶蛙市第一人民医院';
    const head = escapePrintHtml(patientLine);
    const cell = (label: string, value: string, colSpan = 1): string =>
      `<td class="cc-label">${escapePrintHtml(label)}</td><td class="cc-value" colspan="${colSpan}">${escapePrintHtml(
        value || '',
      ).replace(/\n/g, '<br/>')}</td>`;

    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>会诊记录</title>
<style>
  @page { size: A4 portrait; margin: 12mm 12mm; }
  body { font-family: "SimSun", "宋体", serif; font-size: 13px; color: #000; margin: 0; }
  h1 { text-align: center; font-size: 22px; letter-spacing: 2px; margin: 0 0 6px; font-family: "SimHei", "黑体", sans-serif; }
  .cc-title-row { display: flex; align-items: baseline; justify-content: center; position: relative; margin: 2px 0 6px; }
  .cc-title { font-size: 19px; font-weight: bold; letter-spacing: 2px; }
  .cc-kind { position: absolute; right: 0; bottom: 0; font-size: 14px; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  td { border: 1px solid #000; padding: 4px 6px; vertical-align: middle; line-height: 1.6; word-break: break-word; }
  .cc-label { width: 92px; text-align: center; font-weight: bold; }
  .cc-value { font-size: 13px; }
  .cc-block { vertical-align: top; line-height: 1.75; }
  .cc-label-block { vertical-align: top; text-align: center; font-weight: bold; padding-top: 10px; }
  /* 三个大块按湘雅表版式撑满一页 A4，避免“连一页都填不满” */
  .cc-brief { height: 205px; }
  .cc-purpose { height: 150px; }
  .cc-conclusion { height: 430px; }
  table, tr, .cc-block { page-break-inside: avoid; }
</style></head><body>
  <h1>${escapePrintHtml(hName)}</h1>
  <div class="cc-title-row"><span class="cc-title">会诊记录（总住院会诊）</span><span class="cc-kind">${escapePrintHtml(form.kind)}</span></div>
  <table>
    <tr>${cell('患者信息', head)}${cell('就诊病区', form.ward)}</tr>
    <tr>${cell('住院号', String(patient?.inpatientNo || patient?.patientNo || ''))}${cell('申请医生', form.applyDoctor)}</tr>
    <tr>${cell('申请科室', form.applyDept)}${cell('申请时间', form.applyTime)}</tr>
    <tr><td class="cc-label cc-label-block">简要病历</td><td class="cc-value cc-block cc-brief" colspan="3">${escapePrintHtml(
      form.brief,
    ).replace(/\n/g, '<br/>')}</td></tr>
    <tr><td class="cc-label cc-label-block">会诊目的</td><td class="cc-value cc-block cc-purpose" colspan="3">${escapePrintHtml(
      form.purpose,
    ).replace(/\n/g, '<br/>')}</td></tr>
    <tr><td class="cc-label cc-label-block">会诊结论</td><td class="cc-value cc-block cc-conclusion" colspan="3">${escapePrintHtml(
      form.conclusion,
    ).replace(/\n/g, '<br/>')}</td></tr>
    <tr><td class="cc-label">会诊时间</td><td class="cc-value" colspan="3">${escapePrintHtml(form.consultTime)}</td></tr>
    <tr>${cell('会诊科室', form.consultDept)}${cell('会诊医生', form.consultDoctor)}</tr>
  </table>
</body></html>`;
  }, [hospitalName, patientLine, patient, form]);

  const handlePrint = useCallback(() => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '会诊记录');
  }, [patient, buildPrintHtml]);

  const handleExportImage = useCallback(() => {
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
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => exportA4PagedImages(iframe.contentDocument.body, { fileName: '会诊记录' }))
        .then(() => document.body.removeChild(iframe))
        .catch(() => document.body.removeChild(iframe));
    };
    iframe.onload = () => setTimeout(doExport, 300);
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  }, [patient, buildPrintHtml]);

  const labelCls = 'bg-slate-50 text-slate-700 font-medium text-center align-middle px-2 py-2 border border-slate-300 whitespace-nowrap';
  const valueCls = 'align-middle px-2 py-1.5 border border-slate-300';

  return (
    <div className="space-y-4">
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-sky-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || '未选择患者'}
                  <span className="text-sm font-normal text-slate-500 ml-2">
                    {patient ? `${patient.gender || '-'} · ${formatAge(patient.age)} · ${patient.department || '-'}` : ''}
                  </span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span>
                    <Calendar className="w-3 h-3 inline mr-1" />
                    入院：{patient?.admissionDate ? String(patient.admissionDate).slice(0, 16).replace('T', ' ') : '-'}
                  </span>
                  <span>
                    <User className="w-3 h-3 inline mr-1" />
                    床号：{bedNo || '-'} &nbsp; 住院号：{patient?.inpatientNo || patient?.patientNo || '-'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-56">
                <PatientSelect value={patient?.id} onChange={setPatient} placeholder="选择患者" />
              </div>
              <Badge variant="outline" className="bg-sky-100 text-sky-700 border-0">
                会诊记录
              </Badge>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
              <Button variant="default" onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-1" />
                {saving ? '保存中…' : '保存并回填病程'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-600" />
            会诊记录（总住院会诊）
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-5xl mx-auto">
            <div className="text-center text-2xl font-bold text-slate-900 tracking-wider mb-2">
              {hospitalName || '奶龙国奶蛙市第一人民医院'}
            </div>
            <div className="relative flex items-center justify-center mb-3">
              <span className="text-xl font-bold text-slate-800 tracking-widest">会诊记录（总住院会诊）</span>
              <div className="absolute right-0 bottom-0">
                <select
                  className="border border-slate-300 rounded px-2 py-1 text-sm bg-white"
                  value={form.kind}
                  onChange={(e) => patch('kind', e.target.value)}
                >
                  <option value="平会诊">平会诊</option>
                  <option value="急会诊">急会诊</option>
                </select>
              </div>
            </div>

            <table className="w-full border-collapse text-sm">
              <tbody>
                <tr>
                  <td className={labelCls} style={{ width: 92 }}>
                    患者信息
                  </td>
                  <td className={valueCls}>
                    <Input value={patientLine} onChange={() => undefined} readOnly className="h-8 border-0 shadow-none px-1" />
                  </td>
                  <td className={labelCls} style={{ width: 92 }}>
                    就诊病区
                  </td>
                  <td className={valueCls}>
                    <DepartmentSelect
                      value={form.ward}
                      onChange={(dept) => patch('ward', dept?.name || '')}
                      includeWards
                      placeholder="请选择就诊病区"
                      width="100%"
                    />
                  </td>
                </tr>
                <tr>
                  <td className={labelCls}>住院号</td>
                  <td className={valueCls}>
                    <Input
                      value={String(patient?.inpatientNo || patient?.patientNo || '')}
                      readOnly
                      className="h-8 bg-slate-50"
                    />
                  </td>
                  <td className={labelCls}>申请医生</td>
                  <td className={valueCls}>
                    <Input
                      value={form.applyDoctor}
                      onChange={(e) => patch('applyDoctor', e.target.value)}
                      className="h-8"
                      placeholder="申请医师姓名"
                    />
                  </td>
                </tr>
                <tr>
                  <td className={labelCls}>申请科室</td>
                  <td className={valueCls}>
                    <DepartmentSelect
                      value={form.applyDept}
                      onChange={(dept) => patch('applyDept', dept?.name || '')}
                      placeholder="请选择申请科室"
                      width="100%"
                    />
                  </td>
                  <td className={labelCls}>申请时间</td>
                  <td className={valueCls}>
                    <Input
                      value={form.applyTime}
                      onChange={(e) => patch('applyTime', e.target.value)}
                      className="h-8"
                      placeholder="2026-05-18 15:31"
                    />
                  </td>
                </tr>
                <tr>
                  <td className={`${labelCls} align-top`}>简要病历</td>
                  <td className={valueCls} colSpan={3}>
                    <Textarea
                      value={form.brief}
                      onChange={(e) => patch('brief', e.target.value)}
                      className="min-h-[120px] text-sm leading-relaxed"
                      placeholder="主诉、现病史、查体、关键检验检查结果等"
                    />
                  </td>
                </tr>
                <tr>
                  <td className={`${labelCls} align-top`}>会诊目的</td>
                  <td className={valueCls} colSpan={3}>
                    <Textarea
                      value={form.purpose}
                      onChange={(e) => patch('purpose', e.target.value)}
                      className="min-h-[90px] text-sm leading-relaxed"
                      placeholder="需要受邀科室协助明确/解决的问题"
                    />
                  </td>
                </tr>
                <tr>
                  <td className={`${labelCls} align-top`}>会诊结论</td>
                  <td className={valueCls} colSpan={3}>
                    <Textarea
                      value={form.conclusion}
                      onChange={(e) => patch('conclusion', e.target.value)}
                      className="min-h-[160px] text-sm leading-relaxed"
                      placeholder="会诊意见与处理建议"
                    />
                  </td>
                </tr>
                <tr>
                  <td className={labelCls}>会诊时间</td>
                  <td className={valueCls} colSpan={3}>
                    <Input
                      value={form.consultTime}
                      onChange={(e) => patch('consultTime', e.target.value)}
                      className="h-8"
                      placeholder="2026-05-18 17:40"
                    />
                  </td>
                </tr>
                <tr>
                  <td className={labelCls}>会诊科室</td>
                  <td className={valueCls}>
                    <Input
                      value={form.consultDept}
                      onChange={(e) => patch('consultDept', e.target.value)}
                      className="h-8"
                      placeholder="受邀会诊科室，如：泌尿外科"
                    />
                  </td>
                  <td className={labelCls}>会诊医生</td>
                  <td className={valueCls}>
                    <DoctorSelect
                      value={undefined}
                      department={form.consultDept || undefined}
                      onChange={(doc) => {
                        if (!doc) {
                          patch('consultDoctor', '');
                          return;
                        }
                        const { name, title } = splitTitle(doc.name);
                        setForm((prev) => ({
                          ...prev,
                          consultDoctor: title ? `${name}（${title}）` : name,
                          consultDept: prev.consultDept || doc.department || '',
                        }));
                      }}
                      placeholder="选择受邀科室会诊医师"
                    />
                    <Input
                      value={form.consultDoctor}
                      onChange={(e) => patch('consultDoctor', e.target.value)}
                      className="h-8 mt-1"
                      placeholder="会诊医师（姓名+职称）"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="text-xs text-slate-500 mt-2">
              保存后自动生成一条「会诊记录」写回病程记录（合并成册），无需再手动补录。
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 历史会诊记录：与病程记录同源（noteType=consultation），可载入修改或删除 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-600" />
            历史会诊记录
            {patient ? <span className="text-sm font-normal text-slate-500">（{patient.name}）</span> : null}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!patient ? (
            <div className="text-sm text-slate-500">请先选择患者，查看该患者的历史会诊记录。</div>
          ) : historyLoading ? (
            <div className="text-sm text-slate-500">正在加载…</div>
          ) : history.length === 0 ? (
            <div className="text-sm text-slate-500">该患者暂无可查看的会诊记录。</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.map((item, index) => (
                <div key={item.id} className="py-2 flex items-start gap-3">
                  <div className="w-8 shrink-0 text-xs text-slate-400 pt-1">#{history.length - index}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-800">
                      <span className="font-medium">{String(item.noteTime || '').slice(0, 16) || '—'}</span>
                      <span className="text-slate-400 mx-1">·</span>
                      <span className="text-slate-600">{item.doctorName || '—'}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-2 whitespace-pre-wrap break-words">
                      {item.content.replace(/\n+/g, ' / ').slice(0, 160)}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="outline" size="sm" onClick={() => fillFromNote(item)}>
                      载入
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => void handleDeleteHistory(item.id)}
                    >
                      删除
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
