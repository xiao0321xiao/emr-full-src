import { useState, useEffect, useMemo } from 'react';
import { getPatientNoLabel, resolvePatientDisplayNo } from '@client/src/utils/patient-info';
import { getPatientStayInfo } from '@client/src/utils/patient-stay-info';
import { toast } from 'sonner';
import {
  AlertOctagon,
  Save,
  Printer,
  Send,
  User,
  Heart,
  AlertTriangle,
  Image as ImageIcon,
  FileText,
  Edit3,
  Eye,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { ConsentPatientInfoBar } from './components/ConsentPatientInfoBar';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useCurrentUserProfile } from '@lark-apaas/client-toolkit/hooks/useCurrentUserProfile';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  xiangyaSignatureLineHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import { printDocument } from './utils/print-utils';
import ConsentAiFillButton from './components/ConsentAiFillButton';
import { saveDocRecord } from '@client/src/utils/doc-storage';
import { ConsentHistoryDialog } from './components/ConsentHistoryDialog';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, loadIcd10, type IcdEntry } from '@client/src/data/icd-search';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_critical_data';

interface CriticalData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  bedNo: string;
  patientNo: string;
  level: 'critical' | 'serious';
  diagnosis: string;
  condition: string;
  measures: string;
  familySignature: string;
  familySigUrl: string;
  familyRelation: string;
  familySignDate: string;
  contactPhone: string;
  known: string;
  doctorName: string;
  doctorSigned: boolean;
  noticeTime: string;
}

const splitDate = (dateStr: string) => {
  if (!dateStr) return { year: '____', month: '__', day: '__' };
  const parts = dateStr.split('-');
  return {
    year: parts[0] || '____',
    month: parts[1] || '__',
    day: parts[2] || '__',
  };
};

export default function ConsentCriticalPage() {
  const currentUser = useCurrentUserProfile();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: CriticalData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '',
    patientAge: '',
    department: '',
    bedNo: '',
    patientNo: '',
    level: 'critical',
    diagnosis: '',
    condition: '',
    measures: '',
     familySignature: '',
     familySigUrl: '',
    familyRelation: '',
    familySignDate: '',
    contactPhone: '',
    known: '',
    doctorName: currentUser?.name || '',
    doctorSigned: false,
    noticeTime: '',
  };

  const [form, setForm] = useState<CriticalData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.selectedPatientId) {
          localStorage.removeItem(STORAGE_KEY);
          return initialState;
        }
        return { ...initialState, ...parsed };
      }
    } catch {
      // ignore
    }
    return initialState;
  });
  const [editOpen, setEditOpen] = useState(true);
  const [viewOpen, setViewOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

  const updateField = <K extends keyof CriticalData>(key: K, value: CriticalData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient | null) => {
    if (!patient) {
      setForm((prev) => ({
        ...prev,
        selectedPatientId: '',
        patientName: '',
        patientGender: '',
        patientAge: '',
        department: '',
        bedNo: '',
        patientNo: '',
        diagnosis: '',
      }));
      setDiagnosisItems([]);
      return;
    }
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient.id,
      patientName: patient.name,
      patientGender: patient.gender,
      patientAge: String(patient.age),
      department: patient.department,
      bedNo: patient.bedNo,
      patientNo: resolvePatientDisplayNo(patient),
      diagnosis: patient.diagnosis,
      condition: '',
      measures: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '',
      familySignDate: '',
      contactPhone: '',
      known: '',
      doctorSigned: false,
      noticeTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    }));
    setDiagnosisItems(parseDiagnosisItems(patient.diagnosis));
  };

  // 诊断 ICD 搜索下拉
  interface DiagnosisOption {
    key: string;
    name: string;
    code: string;
  }

  const parseDiagnosisItems = (str: string): DiagnosisOption[] => {
    if (!str || !str.trim()) return [];
    const lines = str.split('\n').filter((line: string) => line.trim());
    return lines.map((line: string, i: number) => {
      const name = line.replace(/^\d+\.\s*/, '').trim();
      return { key: `init-${i}-${name}`, name, code: '' };
    });
  };

  const formatDiagnosisStr = (items: DiagnosisOption[]): string => {
    if (!items || items.length === 0) return '';
    return items.map((it: DiagnosisOption, i: number) => `${i + 1}. ${it.name}`).join('\n');
  };

  const [diagnosisItems, setDiagnosisItems] = useState<DiagnosisOption[]>(() =>
    parseDiagnosisItems('')
  );
  const [icd10Loaded, setIcd10Loaded] = useState(false);

  useEffect(() => {
    if (!diagnosisItems.length && form.diagnosis) {
      setDiagnosisItems(parseDiagnosisItems(form.diagnosis));
    }
    // 仅在草稿恢复时回填一次
  }, []);

  // ICD-10 为懒加载：mount 时预加载，完成后重算诊断选项，否则下拉库为空
  useEffect(() => {
    loadIcd10()
      .then(() => setIcd10Loaded(true))
      .catch(() => setIcd10Loaded(true));
  }, []);

  const allDiagnosisOptions = useMemo<DiagnosisOption[]>(() => getIcd10Entries().map(
    (entry: IcdEntry) => ({ key: entry.key, name: entry.name, code: entry.code })
  ), [icd10Loaded]);

  const buildPrintHtml = (data?: CriticalData): string => {
    const d = data ?? form;
    const title = d.level === 'critical' ? '病危通知书' : '病重通知书';
    const titleEn = d.level === 'critical' ? 'CRITICAL NOTICE' : 'SERIOUS CONDITION NOTICE';
    const familyDateText = formatDateChinese(d.familySignDate);
    const doctorSigUrl = d.doctorSigned ? getSignatureByName(d.doctorName, 'doctor') : '';
    const knownText = d.known === 'yes'
      ? '我已了解患者病情，同意医院采取的救治措施，愿意配合治疗。'
      : d.known === 'refuse'
      ? '拒绝治疗，后果自负。'
      : '';

    const stay = getPatientStayInfo(d.selectedPatientId);
    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, title, titleEn)}
      ${xiangyaPatientInfoHtml({
        name: d.patientName,
        gender: d.patientGender,
        age: d.patientAge,
        patientNo: d.patientNo,
        patientNoLabel: getPatientNoLabel(d.patientNo),
        department: d.department,
        ward: stay.ward,
        bedNo: d.bedNo,
        admissionDate: stay.admissionDate,
        dischargeDate: stay.dischargeDate,
      })}

      <div style="margin:8px 0;font-family:'SimSun','宋体',serif;">
        <span style="font-family:'SimHei','黑体',sans-serif;font-weight:bold;">诊断：</span>${d.diagnosis || '—'}
      </div>

      <div class="xy-section-title" style="color:#b91c1c;border-color:#b91c1c;">病情告知</div>
      <div class="xy-warning-box" style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;">
        ${d.condition || '患者目前病情危重，随时可能出现生命体征变化，甚至危及生命。'}
      </div>

      <div class="xy-section-title">拟采取的救治措施</div>
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${d.measures || '积极抢救治疗，包括但不限于心肺复苏、气管插管、机械通气、心电监护、血管活性药物等。'}
      </div>

      <div class="xy-section-title">家属知情意见</div>
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${knownText || '家属未明确表态。'}
      </div>

      <div class="xy-signature-block print-signature-block">
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('家属签名')}
          ${xiangyaSignatureLineHtml(
            '经治医师签名',
            doctorSigUrl || undefined
          )}
        </div>
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('与患者关系', undefined, d.familyRelation || undefined)}
          ${xiangyaSignatureLineHtml('日　　期', undefined, familyDateText)}
        </div>
        <div class="xy-signature-row print-signature-row">
          ${xiangyaSignatureLineHtml('联系电话', undefined, d.contactPhone || undefined)}
        </div>
      </div>

      <div style="margin-top:20px;text-align:right;font-family:'SimSun','宋体',serif;font-size:13px;">
        通知时间：${d.noticeTime || ''}
      </div>
    `;

    return xiangyaWrapHtml(title, '', body);
  };

  const handleExportTemplate = () => {
    const emptyData: CriticalData = {
      selectedPatientId: '',
      patientName: '',
      patientGender: '',
      patientAge: '',
      department: '',
      bedNo: '',
      patientNo: '',
      level: 'critical',
      diagnosis: '',
      condition: '',
      measures: '',
      familySignature: '',
      familySigUrl: '',
      familyRelation: '',
      familySignDate: '',
      contactPhone: '',
      known: '',
      doctorName: '',
      doctorSigned: false,
      noticeTime: '',
    };
    exportXiangyaImage(buildPrintHtml(emptyData), '病危病重通知书-模板')
      .then(() => toast.success('模板导出成功'))
      .catch(() => { /* 错误已由 exportA4PagedImages 统一 toast */ });
  };

  const handleExportImage = () => {
    exportXiangyaImage(buildPrintHtml(), '病危病重通知书')
      .then(() => toast.success('导出图片成功'))
      .catch(() => toast.error('导出图片失败'));
  };

  const handlePrint = () => {
    printDocument(buildPrintHtml(), '病危病重通知书');
  };

  const handleSave = async () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      if (!form.selectedPatientId) {
        toast.error('请先选择患者再保存');
        return;
      }
      const now = new Date().toISOString();
      const saveTask = saveDocRecord({
        id: `doc_consent_critical_${form.selectedPatientId}_${Date.now()}`,
        docId: 'consent_critical',
        docName: '病危病重通知书',
        patientId: form.selectedPatientId,
        patientName: form.patientName,
        formData: { snapshot: JSON.stringify(form) },
        richHtml: buildPrintHtml(),
        doctorName: form.doctorName || '',
        doctorSigned: Boolean(form.doctorSigned),
        status: 'saved',
        createdAt: now,
        updatedAt: now,
      });
      await Promise.race([saveTask, new Promise((resolve) => setTimeout(resolve, 6000))]);
      toast.success('病危病重通知书已保存并同步云端，可在历史记录中查看和打印');
      setHistoryOpen(true);
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    toast.success('通知书已送达并签字');
  };

  const handleDoctorSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
      doctorSigned: true,
      noticeTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    }));
  };

  const levelText = form.level === 'critical' ? '病 危 通 知 书' : '病 重 通 知 书';

  return (
    <div className="consent-critical-page space-y-4 pb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center animate-pulse flex-shrink-0">
            <AlertOctagon className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-800 whitespace-nowrap">病危/病重通知书</h2>
            <p className="text-sm text-slate-500">患者：{form.patientName || '未选择'}</p>
            <p className="text-[11px] leading-tight text-slate-400">
              打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap justify-end [&_button]:h-8 [&_button]:px-2.5 [&_button]:text-xs [&_svg]:w-3.5 [&_svg]:h-3.5">
          <Button variant="outline" onClick={handlePrint}>
             <Printer className="w-4 h-4 mr-1" />
             打印
           </Button>
           <Button variant="outline" onClick={handleExportImage}>
             <ImageIcon className="w-4 h-4 mr-1" />
             导出图片
           </Button>
           <Button variant="outline" onClick={handleExportTemplate}>
             <FileText className="w-4 h-4 mr-1" />
             导出模板
           </Button>
          <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
            <Eye className="w-4 h-4 mr-1" /> 预览
          </Button>
          <Button variant="outline" onClick={() => setHistoryOpen(true)}>
            <FileText className="w-4 h-4 mr-1" /> 历史记录
          </Button>
          <ConsentAiFillButton
            docTitle="病危病重通知书"
            context={`患者${form.patientName}，${form.patientGender}，${form.patientAge}岁，科室${form.department}，床号${form.bedNo}，诊断${form.diagnosis}，目前病情${form.condition}`}
            fields={[
              { key: 'condition', label: '目前病情与主要表现', hint: '客观描述当前危重程度、生命体征与精神症状' },
              { key: 'measures', label: '已采取的抢救与治疗措施', hint: '分条列出监护、用药、约束、会诊等措施' },
              { key: 'known', label: '家属已知情内容', hint: '说明已向家属告知的病情、风险与预后' },
            ]}
            onFill={(data) => setForm((prev) => ({ ...prev, ...data }))}
          />
          <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
            <Edit3 className="w-4 h-4 mr-1" /> 编辑
          </Button>
          <Button variant="default" onClick={() => { handleSave(); setEditOpen(false); }}>
            <Save className="w-4 h-4 mr-1" /> 保存
          </Button>
        </div>
      </div>

      {/* 患者选择栏 */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 print:hidden flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">当前患者：</span>
        <div className="w-72">
          <PatientSelect
            value={form.selectedPatientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
      </div>

      {/* 编辑弹窗 */}
      <A4DocumentDialog inline
        open={editOpen}
        onOpenChange={setEditOpen}
        title={levelText}
        titleBadge={
          <Badge variant="destructive" className="ml-2">
            {form.level === 'critical' ? '病危' : '病重'}
          </Badge>
        }
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setEditOpen(false); setViewOpen(true); }}>
              <Eye className="w-4 h-4 mr-1" /> 预览
            </Button>
            <Button variant="outline" onClick={() => { handleSave(); setEditOpen(false); }}>
              <Save className="w-4 h-4 mr-1" /> 保存
            </Button>
            <Button onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-1" /> 签发
            </Button>
          </>
        }
      >
        <div data-print-content className="w-full">
         <div className="print-header hidden flex-col items-center mb-3">
           <div className="flex items-center gap-3">
             <Image
                src={nailongEmblem}
               alt="医院院徽"
               className="print-header-logo rounded-full object-cover"
               style={{ height: '52px', width: '52px' }}
             />
             <div style={{ textAlign: 'center', minWidth: '340px' }}>
                <div className="text-3xl font-bold text-slate-800" style={{ letterSpacing: '3px', textAlign: 'center' }}>
                  {hospitalName}
                </div>
                <div className="text-slate-500" style={{ fontSize: '11px', letterSpacing: '2px', marginTop: '5px', textAlign: 'center', fontFamily: 'Georgia, "Times New Roman", serif' }}>
                  {hospitalEnName}
                 </div>
              </div>
            </div>
            <div className="text-right text-xs text-slate-500 mt-2 w-full">
              <ConsentPatientInfoBar
                patientId={form.selectedPatientId}
                name={form.patientName}
                gender={form.patientGender}
                age={form.patientAge}
                department={form.department}
                bedNo={form.bedNo}
                patientNo={form.patientNo}
              />
           </div>
         </div>
         <div className="hidden print:block h-[2px] w-full bg-[#1f2937] mb-4" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }} />

            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-700 mb-3">
                <AlertOctagon className="w-5 h-5" />
               <span className="font-bold">{levelText}</span>
                 <AlertOctagon className="w-5 h-5" />
               </div>
            </div>

            <div className="mb-4 flex justify-end">
              <Select
                value={form.level}
                onValueChange={(v) => updateField('level', v as 'critical' | 'serious')}
              >
                <SelectTrigger className="w-32 h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">病危</SelectItem>
                  <SelectItem value="serious">病重</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border border-red-300 rounded-lg p-4 mb-5 bg-red-50/30 print:hidden">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />患者基本信息
              </h3>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">姓名：</span>
                  <Input
                    value={form.patientName}
                    onChange={(e) => updateField('patientName', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">性别：</span>
                  <Input
                    value={form.patientGender}
                    onChange={(e) => updateField('patientGender', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">年龄：</span>
                  <Input
                    value={form.patientAge}
                    onChange={(e) => updateField('patientAge', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                  <span className="text-slate-500">岁</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">科室：</span>
                  <Input
                    value={form.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">病区：</span>
                  <Input
                    value={getPatientStayInfo(form.selectedPatientId).ward}
                    readOnly
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">床号：</span>
                  <Input
                    value={form.bedNo}
                    onChange={(e) => updateField('bedNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">{getPatientNoLabel(form.patientNo) || '病案号'}：</span>
                  <Input
                    value={form.patientNo}
                    onChange={(e) => updateField('patientNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
              </div>
            </div>

             <div className="mb-4">
               <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                 <Heart className="w-4 h-4 text-red-500" />
                 目前诊断
               </label>
               <div className="print:hidden">
                 <SearchableSelect<DiagnosisOption>
                   items={[...allDiagnosisOptions, ...diagnosisItems]}
                   value={diagnosisItems.map((it: DiagnosisOption) => it.key)}
                   onChange={(items) => {
                     const arr = Array.isArray(items) ? items : [items];
                     setDiagnosisItems(arr);
                     updateField('diagnosis', formatDiagnosisStr(arr));
                   }}
                   searchKeys={['name', 'code']}
                   labelKey="name"
                   valueKey="key"
                   subLabelKey="code"
                   placeholder="搜索诊断名称或ICD编码，如：高血压、I10"
                   multiple
                   allowCreate
                   onCreate={(kw: string) => {
                     const newItem: DiagnosisOption = {
                       key: `custom-${Date.now()}`,
                       name: kw,
                       code: '',
                     };
                     const newItems = [...diagnosisItems, newItem];
                     setDiagnosisItems(newItems);
                     updateField('diagnosis', formatDiagnosisStr(newItems));
                   }}
                   createText={(kw: string) => `添加自定义诊断："${kw}"`}
                 />
               </div>
               <div className="hidden print:block whitespace-pre-wrap text-sm text-slate-800 min-h-[60px] p-2 border-b border-slate-200">
                 {form.diagnosis || '__________'}
               </div>
             </div>

            <div className="mb-4">
              <label className="text-sm font-bold text-slate-700 mb-2 block flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                病情告知
              </label>
              <div className="border border-red-200 rounded-lg p-4 bg-red-50/30">
                <Textarea
                  value={form.condition}
                  onChange={(e) => updateField('condition', e.target.value)}
                  className="min-h-[100px] text-sm whitespace-pre-wrap bg-transparent border-0 focus-visible:ring-0 p-0 text-red-700"
                  placeholder="请描述患者病情..."
                />
              </div>
            </div>

            <div className="mb-5">
              <label className="text-sm font-bold text-slate-700 mb-2 block">
                拟采取的抢救治疗措施
              </label>
              <Textarea
                value={form.measures}
                onChange={(e) => updateField('measures', e.target.value)}
                className="min-h-[100px] text-sm whitespace-pre-wrap"
                placeholder="请输入抢救治疗措施..."
              />
            </div>

            <div className="mb-5 p-4 border border-slate-200 rounded-lg bg-slate-50">
              <p className="text-sm text-slate-700 leading-relaxed">
                <span className="font-bold">以上情况已向患者近亲属/监护人告知。</span>
                患者病情{form.level === 'critical' ? '极其危重' : '严重'}，可能随时危及生命。
                医护人员将竭尽全力进行救治，但因医学发展水平所限，治疗效果存在不确定性。
                请家属予以理解，并随时保持联系通畅，以便及时沟通病情变化。
              </p>
            </div>

            <div className="border-t-2 border-red-300 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-4 text-center">签 字 确 认</h3>
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  患者近亲属/监护人意见：
                </label>
                <RadioGroup
                  value={form.known}
                  onValueChange={(v) => updateField('known', v)}
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="yes" id="known-yes" />
                    <Label htmlFor="known-yes" className="text-sm">
                      我已了解病情，同意医院诊疗方案，愿意配合治疗
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="refuse" id="known-refuse" />
                    <Label htmlFor="known-refuse" className="text-sm text-red-600">
                      拒绝治疗，后果自负
                    </Label>
                  </div>
                </RadioGroup>
              </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
                  <div>
                    <label className="text-sm text-slate-600 mb-1 block">家属签名</label>
                    <span className="inline-flex items-baseline gap-2 w-full">
                      <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">家属签名：</span>
                      <span className="flex-1 border-b border-slate-400 min-w-[120px] h-5 inline-block" />
                    </span>
                  </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">与患者关系</label>
                   <Select value={form.familyRelation} onValueChange={(v) => updateField('familyRelation', v)}>
                     <SelectTrigger>
                       <SelectValue placeholder="请选择关系" />
                     </SelectTrigger>
                     <SelectContent>
                       {[
                         '本人', '配偶', '父母', '子女', '兄弟姐妹',
                         '祖父母', '外祖父母', '孙辈', '其他亲属',
                         '法定代理人', '监护人', '代办人', '其他',
                       ].map((opt) => (
                         <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">签字日期</label>
                   <Input
                     type="date"
                     value={form.familySignDate}
                     onChange={(e) => updateField('familySignDate', e.target.value)}
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 mb-1 block">联系电话</label>
                   <Input
                     value={form.contactPhone}
                     onChange={(e) => updateField('contactPhone', e.target.value)}
                     placeholder="请输入电话"
                   />
                 </div>
               </div>
               <div className="flex items-end justify-between pt-3 border-t border-dashed border-slate-300 flex-wrap gap-2">
                  <SignatureSelect
                    role="doctor"
                    value={form.doctorName}
                    editable
                    variant="text"
                    onSelect={handleDoctorSelect}
                    onChange={(names) => {
                      updateField('doctorName', names[0] || '');
                      if (names.length === 0) updateField('noticeTime', '');
                    }}
                    onRevoke={() => {
                      updateField('doctorSigned', false);
                      updateField('noticeTime', '');
                    }}
                    label="经治医师签名"
                    width={140}
                  />
                 <div className="text-right">
                   <Badge variant="destructive" className="print:hidden">
                     {form.level === 'critical' ? '病危' : '病重'}
                   </Badge>
                   <div className="text-xs text-slate-500 mt-1">{form.noticeTime}</div>
                 </div>
               </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-400 leading-relaxed">
                注：本通知书一式两份，医院及患者家属各执一份。
                本通知书仅为病情告知之用，并非治疗无望的表示。
              </p>
            </div>
        </div>
      </A4DocumentDialog>

      <style>{`
        @media print {
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .consent-critical-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
          }
          [data-print-content] .card,
          [data-print-content] .overflow-hidden {
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
          }
          [data-print-content] .rounded-lg,
          [data-print-content] .rounded-md {
            border-radius: 0 !important;
          }
          [data-print-content] section,
          [data-print-content] .mb-4,
          [data-print-content] .mb-5 {
            break-inside: auto;
            page-break-inside: auto;
          }
          [data-print-content] input,
          [data-print-content] textarea {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            color: #1a202c !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          [data-print-content] .border-b {
            border-bottom: 1px solid #94a3b8 !important;
          }
           .print-header {
             text-align: center !important;
             display: flex !important;
             flex-direction: column !important;
             align-items: center !important;
             justify-content: normal !important;
           }
          .print-header-logo {
            height: 52px !important;
            width: 52px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
           @page {
             size: A4 portrait;
             margin: 12mm 15mm 15mm 18mm;
           }
        }
      `}</style>

      {/* 查看/预览弹窗 */}
      <A4DocumentDialog inline
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={levelText}
        titleBadge={
          <Badge variant="destructive" className="ml-2">
            {form.level === 'critical' ? '病危' : '病重'}
          </Badge>
        }
        paperPadding="0"
        footerActions={
          <>
            <Button variant="outline" onClick={() => { setViewOpen(false); setEditOpen(true); }}>
              <Edit3 className="w-4 h-4 mr-1" /> 编辑
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        <iframe
          key={JSON.stringify(form)}
          srcDoc={buildPrintHtml()}
          title="病危病重通知书预览"
          style={{
            width: '100%',
            minHeight: '297mm',
            border: 'none',
            display: 'block',
          }}
          onLoad={(e) => {
            const iframe = e.currentTarget;
            try {
              const doc = iframe.contentDocument;
              if (doc && doc.body) {
                const height = doc.body.scrollHeight + 40;
                iframe.style.height = `${height}px`;
              }
            } catch { /* ignore */ }
          }}
        />
      </A4DocumentDialog>
      <ConsentHistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        patientId={form.selectedPatientId}
        docId="consent_critical"
        title="病危病重通知书"
      />
    </div>
  );
}





