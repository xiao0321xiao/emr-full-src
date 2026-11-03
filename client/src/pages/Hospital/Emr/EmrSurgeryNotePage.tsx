import { useState, useEffect } from 'react';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  Scissors,
  Save,
  Printer,
  CheckCircle,
  Clock,
  Edit3,
  Eye,
  User,
  Calendar,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { SurgeryPicker } from '@client/src/components/SurgeryPicker';
import type { SurgeryEntry } from '@client/src/data/surgery-loader';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';

const MOCK_SURGERY_NOTE = `患者李仁杰，男，58岁，因"冠心病 不稳定型心绞痛"于2024年01月16日在局麻下行冠状动脉造影+经皮冠状动脉介入治疗（PCI）术。

【术前诊断】
1. 冠心病 不稳定型心绞痛
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【术后诊断】
1. 冠心病 三支病变
   - 前降支近段狭窄90%
   - 回旋支中段狭窄75%
   - 右冠状动脉中远段狭窄80%
2. 高血压病3级（很高危组）
3. 2型糖尿病
4. 高脂血症

【手术名称】
冠状动脉造影术 + 经皮冠状动脉介入治疗（前降支支架植入术）

【手术日期】
2024年01月16日 14:00 - 16:30

【麻醉方式】
局部麻醉

【手术经过】
患者取仰卧位，常规消毒铺巾，1%利多卡因局部浸润麻醉成功后，行右侧桡动脉穿刺，置入6F动脉鞘管。沿鞘管送入造影导管至左右冠状动脉开口，行冠状动脉造影。

造影结果：左主干未见明显狭窄；前降支近段可见局限性狭窄约90%，中远段可见弥漫性狭窄约60-70%；回旋支中段狭窄约75%；右冠状动脉中远段狭窄约80%。

与患者家属沟通后，决定行前降支介入治疗。送入指引导管至左冠开口，沿导丝送入BMW导丝通过前降支狭窄病变至远端。沿导丝送入2.5x15mm球囊于前降支近段病变处以12atm扩张3次，撤出球囊。沿导丝送入3.0x24mm药物洗脱支架定位于前降支近段病变，以14atm扩张释放，撤出支架球囊。造影示支架贴壁良好，无残余狭窄，TIMI血流3级。

右冠及回旋支病变暂予药物保守治疗，择期评估是否需再次介入治疗。

术毕，撤出导管及鞘管，桡动脉压迫器止血。术中患者生命体征平稳，无不适主诉。术中出血约10ml，未输血。

【术中用药】
肝素3000U，硝酸甘油200μg，造影剂100ml。

【术后注意事项】
1. 右侧桡动脉压迫器压迫止血，每2小时放松一次，6小时后撤除；
2. 观察右侧前臂血运情况；
3. 继续双抗治疗（阿司匹林+替格瑞洛）；
4. 监测生命体征及心电图变化；
5. 观察有无胸痛、出血等并发症；
6. 术后24小时复查心肌酶谱。
`;

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function EmrSurgeryNotePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  // 当前选中的手术记录 ID（从共享存储中匹配到的第一条，或新建）
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [content, setContent] = useState('');
  const [surgeries, setSurgeries] = useState<string[]>(['']);
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [surgeryPickerOpen, setSurgeryPickerOpen] = useState(false);
  // 该患者的所有手术记录列表（从共享存储读取）
  const [patientRecords, setPatientRecords] = useState<Array<{ id: string; surgeries: string[]; date: string; status: string; surgeon: string }>>([]);

  const parseSurgeriesFromContent = (text: string): string[] => {
    const match = text.match(/【手术名称】\n([\s\S]*?)(?=\n【|$)/);
    if (!match || !match[1].trim()) return [''];
    const line = match[1].trim();
    const parts = line.split(/[、+，,\n]/).map((s: string) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : [''];
  };

  const surgeryDisplayText = surgeries.filter((s: string) => s.trim()).join('、');

  const SHARED_KEY = 'shared_surgery_records';

  // 从共享存储加载该患者的手术记录列表
  const loadPatientRecords = (patientId: string, patientName: string) => {
    try {
      const raw = window.localStorage.getItem(SHARED_KEY);
      if (!raw) return [];
      const all = JSON.parse(raw) as Array<Record<string, unknown>>;
      // 按患者 ID 或姓名匹配
      const matched = all.filter(
        (r) =>
          r.patientId === patientId ||
          (r.patient && r.patient === patientName),
      );
      return matched.map((r) => ({
        id: String(r.id || ''),
        surgeries: Array.isArray(r.surgeries)
          ? (r.surgeries as string[])
          : typeof r.surgery === 'string' && r.surgery
            ? [r.surgery]
            : [],
        date: String(r.date || ''),
        status: String(r.status || 'draft'),
        surgeon: String(r.surgeon || ''),
      }));
    } catch {
      return [];
    }
  };

  // 切换患者时加载对应数据（从共享存储 shared_surgery_records 读取）
  // 与 OR 手术麻醉系统共用同一份手术记录数据
  // TODO: 后续接入后端 his_surgery_requests API 实现真正跨系统共享
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setIsEditing(false);
      setCurrentRecordId(null);
      setPatientRecords([]);
      return;
    }
    const records = loadPatientRecords(patient.id, patient.name);
    setPatientRecords(records);

    if (records.length > 0) {
      // 默认加载第一条记录的详情
      const first = records[0];
      setCurrentRecordId(first.id);
      try {
        const raw = window.localStorage.getItem(SHARED_KEY);
        if (raw) {
          const all = JSON.parse(raw) as Array<Record<string, unknown>>;
          const found = all.find((r) => String(r.id) === first.id);
          if (found) {
            // 优先用 process 字段，其次用 content 字段（EMR 旧格式兼容）
            const text = String(found.process || found.content || '');
            setContent(text);
            setSigningDoctor(
              String(found.signingDoctor || found.surgeonSign || ''),
            );
            const s = String(found.status || 'draft') as
              | 'draft'
              | 'pending-review'
              | 'completed';
            setStatus(s);
            if (Array.isArray(found.surgeries) && found.surgeries.length > 0) {
              setSurgeries(found.surgeries as string[]);
            } else if (
              typeof found.surgery === 'string' &&
              found.surgery
            ) {
              setSurgeries([found.surgery]);
            } else if (text) {
              setSurgeries(parseSurgeriesFromContent(text));
            } else {
              setSurgeries(['']);
            }
            setIsEditing(false);
            return;
          }
        }
      } catch {
        // fall through to empty
      }
    }

    // 没有匹配记录：尝试从旧的 emr_surgery_note 迁移
    try {
      const oldKey = `emr_surgery_note_${patient.id}`;
      const oldRaw = window.localStorage.getItem(oldKey);
      if (oldRaw) {
        const data = JSON.parse(oldRaw);
        setContent(data.content || '');
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
        if (data.surgeries && Array.isArray(data.surgeries)) {
          setSurgeries(
            data.surgeries.length > 0 ? data.surgeries : [''],
          );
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
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setSurgeries(['']);
    }
    setIsEditing(false);
    setCurrentRecordId(null);
  }, [patient]);

  const handleSurgeriesChange = (items: SurgeryEntry[]) => {
    const names = items.map((it: SurgeryEntry) => it.name).filter(Boolean);
    setSurgeries(names.length > 0 ? names : ['']);
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      // 写入共享存储 shared_surgery_records，与 OR 端共用
      const raw = window.localStorage.getItem(SHARED_KEY);
      const all: Array<Record<string, unknown>> = raw ? JSON.parse(raw) : [];

      const recordData = {
        patient: patient.name,
        patientId: patient.id,
        gender: patient.gender,
        age: patient.age,
        depts: patient.department ? [patient.department] : [],
        ward: '',
        bedNo: patient.bedNo || '',
        patientNo: patient.patientNo || '',
        surgeries: surgeries.filter((s: string) => s.trim()),
        surgeon: signingDoctor || '',
        anesthetist: '',
        room: '',
        date: new Date().toISOString().slice(0, 10),
        duration: '',
        status,
        anesthesiaType: '',
        process: content,
        preDiagnosis: [],
        postDiagnosis: [],
        surgeonSign: signingDoctor || '',
        anesthetistSign: '',
        scrubNurseSign: '',
        content,
        signingDoctor,
      };

      if (currentRecordId) {
        // 更新已有记录
        const idx = all.findIndex(
          (r) => String(r.id) === currentRecordId,
        );
        if (idx !== -1) {
          all[idx] = { ...all[idx], ...recordData };
        } else {
          // ID 找不到，当成新建
          const newId = `emr_${Date.now()}`;
          all.push({ ...recordData, id: newId });
          setCurrentRecordId(newId);
        }
      } else {
        // 新建一条
        const newId = `emr_${Date.now()}`;
        all.push({ ...recordData, id: newId });
        setCurrentRecordId(newId);
      }

      window.localStorage.setItem(SHARED_KEY, JSON.stringify(all));
      // 刷新列表
      setPatientRecords(loadPatientRecords(patient.id, patient.name));
      setIsEditing(false);
      toast.success('手术记录已保存（已同步至共享数据，OR 系统可见）');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    // 同步保存到共享存储
    if (patient) {
      try {
        const raw = window.localStorage.getItem(SHARED_KEY);
        const all: Array<Record<string, unknown>> = raw ? JSON.parse(raw) : [];
        if (currentRecordId) {
          const idx = all.findIndex((r) => String(r.id) === currentRecordId);
          if (idx !== -1) {
            all[idx] = { ...all[idx], status: 'pending-review', process: content, content, signingDoctor, surgeonSign: signingDoctor, surgeries: surgeries.filter((s: string) => s.trim()) };
            window.localStorage.setItem(SHARED_KEY, JSON.stringify(all));
            setPatientRecords(loadPatientRecords(patient.id, patient.name));
          }
        }
      } catch {
        // 忽略保存失败
      }
    }
    toast.success('手术记录已提交审核');
  };

  const buildPrintHtml = (): string => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const contentHtml = escapeHtml(content);

    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>手术记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
.print-emblem-col { display: flex; align-items: center; gap: 12px; }
.print-emblem { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
.print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; text-align: justify; text-align-last: justify; }
.print-patient-info { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
.print-title { text-align: center; font-size: 22px; font-weight: bold; color: #1e293b; margin: 10px 0 24px 0; letter-spacing: 0.2em; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
.print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.print-signature-row { display: flex; align-items: flex-end; gap: 8px; }
.print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
.print-signature-img { min-width: 120px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; height: 44px; display: flex; justify-content: flex-end; align-items: flex-end; overflow: hidden; }
.print-signature-img img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
.print-signature-value { min-width: 120px; border-bottom: 1px solid #94a3b8; padding-bottom: 4px; font-size: 14px; text-align: right; }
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
      <div>姓名：${patient?.name || ''} &nbsp; 性别：${patient?.gender || ''} &nbsp; 年龄：${patient?.age || ''}岁</div>
      <div>科室：${patient?.department || ''} &nbsp; 手术：${escapeHtml(surgeryDisplayText || '-')} &nbsp; ${getPatientNoLabel(patient?.patientNo || '')}：${patient?.patientNo || ''}</div>
    </div>
  </div>
  <h1 class="print-title">手 术 记 录</h1>
  <div class="print-body">
    <pre class="print-pre">${contentHtml}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-row">
      <span class="print-signature-label">术者签名：</span>
      <span class="print-signature-img">${signImg ? `<img src="${signImg}" alt="术者签名" />` : ''}</span>
    </div>
    <div class="print-signature-row">
      <span class="print-signature-label">日期：</span>
      <span class="print-signature-value">${dateStr}</span>
    </div>
  </div>
</div>
</body></html>`;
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
            fileName: `手术记录_${dateStr}`,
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

  const printDate = new Date().toLocaleDateString('zh-CN');



  return (
    <>
      <div className="space-y-4">
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <Scissors className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || '未选择'}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><FileText className="w-3 h-3 inline mr-1" />手术记录</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />手术：{surgeryDisplayText || '未填写'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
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
              <Badge variant="default" className="bg-emerald-500">
                手术完成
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

      {/* 手术记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <Scissors className="w-4 h-4 text-red-600" />
            手 术 记 录
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === 'view' ? (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8" style={{ minHeight: '800px' }}>
              <div dangerouslySetInnerHTML={{ __html: buildPrintHtml().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/, '').replace(/<\/body><\/html>$/, '') }} />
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
                     Nailong First People&apos;s Hospital
                   </div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-600">
                <div>姓名：{patient?.name || ''} &nbsp; 性别：{patient?.gender || ''} &nbsp; 年龄：{patient?.age || ''}岁</div>
                <div>科室：{patient?.department || ''} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || ''}</div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">手 术 记 录</h2>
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
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="text-right">
                <SignatureSelect
                  role="doctor"
                  value={signingDoctor || undefined}
                  label="术者签名"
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
                <div className="text-sm text-slate-600 mt-2">2024-01-16 16:30</div>
              </div>
            </div>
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
                 <div className="print-hospital-en">Nailong First People's Hospital</div>
              </div>
            </div>
            <div className="print-patient-info">
              <div>姓名：{patient?.name || '未选择'} &nbsp; 性别：{patient?.gender || '-'} &nbsp; 年龄：{patient?.age || '-'}岁</div>
              <div>科室：{patient?.department || '-'} &nbsp; 手术：{surgeryDisplayText || '-'} &nbsp; {getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</div>
            </div>
          </div>
          <h1 className="print-title">手 术 记 录</h1>
          <div className="print-body">
            <pre className="print-pre">{content}</pre>
          </div>
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">术者签名：</div>
              <div className="print-signature-img">
               {signingDoctor && (
                 <Image
                    src={getSignatureByName(signingDoctor, 'doctor')}
                   alt="术者签名"
                   style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                 />
               )}
              </div>
            </div>
            <div className="print-signature-row">
              <div className="print-signature-label">日期：</div>
              <div className="print-signature-value">{printDate}</div>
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
            padding: 20mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding-bottom: 12px !important;
            margin-bottom: 20px !important;
            border-bottom: 2px solid #334155 !important;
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
          .print-signature-block {
            margin-top: 40px !important;
            padding-top: 16px !important;
            display: flex !important;
            justify-content: flex-end !important;
            gap: 40px !important;
          }
          .print-signature-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
            margin-bottom: 8px !important;
          }
          .print-signature-label {
            font-size: 14px !important;
            color: #475569 !important;
            white-space: nowrap !important;
          }
          .print-signature-img {
            min-width: 100px !important;
            border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important;
            display: flex !important;
            justify-content: flex-end !important;
            height: 44px !important;
            align-items: flex-end !important;
            overflow: hidden !important;
          }
          .print-signature-value {
            min-width: 120px !important;
            border-bottom: 1px solid #94a3b8 !important;
            padding-bottom: 4px !important;
            font-size: 14px !important;
            text-align: right !important;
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
    </>
  );
}
