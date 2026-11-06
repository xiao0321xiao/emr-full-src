import { useState, useEffect, useRef } from 'react';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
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
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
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
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  xiangyaSignatureLineHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import { logger } from '@lark-apaas/client-toolkit/logger';
import SearchableSelect from '@client/src/components/SearchableSelect';
import { getIcd10Entries, type IcdEntry } from '@client/src/data/icd-search';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import html2canvas from 'html2canvas';

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';
const STORAGE_KEY = 'consent_critical_data';

interface CriticalData {
  selectedPatientId: string;
  patientName: string;
  patientGender: string;
  patientAge: string;
  department: string;
  ward: string;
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
  const { hospitalName, hospitalEnName } = useHospitalName();
  const printContentRef = useRef<HTMLDivElement>(null);

  const initialState: CriticalData = {
    selectedPatientId: '',
    patientName: '',
    patientGender: '男',
    patientAge: '',
  department: '',
  ward: '',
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
    known: 'yes',
    doctorName: '乐可',
    doctorSigned: false,
    noticeTime: new Date().toLocaleString('zh-CN', { hour12: false }),
  };

  const [form, setForm] = useState<CriticalData>(() => {
    if (typeof window === 'undefined') return initialState;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...initialState, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return initialState;
  });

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

  const allDiagnosisOptions: DiagnosisOption[] = getIcd10Entries().map(
    (entry: IcdEntry) => ({ key: entry.key, name: entry.name, code: entry.code })
  );

  // 初始化默认患者（雷琪媛）
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!form.selectedPatientId) {
      try {
        const globalRaw = localStorage.getItem('emr_selected_patient');
        if (globalRaw) {
          const p = JSON.parse(globalRaw);
          if (p && p.id) {
            handlePatientChange(p);
            return;
          }
        }
      } catch { /* ignore */ }
      // 默认：雷琪媛 - 住院患者
      const defaultPatient: Patient = {
        id: 'default-lei-qiyuan',
        patientNo: 'ZY2206104954',
        inpatientNo: 'ZY2206104954',
        name: '雷琪媛',
        gender: '女',
        age: '17',
        phone: '13800138002',
        idCard: '110102200905151234',
        address: '北京市海淀区中关村大街1号',
        department: '精神心理科',
        ward: '精神心理科一病区',
        bedNo: '006',
        patientType: '住院',
        admissionDate: '2026-10-25T09:15:00+08:00',
        diagnosis: '抑郁发作；焦虑状态；性别烦躁；睡眠障碍；进食障碍',
        status: 'active',
      };
      handlePatientChange(defaultPatient);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        patientGender: '男',
        patientAge: '',
  department: '',
  ward: '',
  bedNo: '',
        patientNo: '',
        diagnosis: '',
      }));
      setDiagnosisItems([]);
      return;
    }
    setForm({
      ...form,
      selectedPatientId: patient.id,
      patientName: patient.name,
      patientGender: patient.gender,
      patientAge: String(patient.age),
      department: patient.department,
      ward: patient.ward,
      bedNo: patient.bedNo,
      patientNo: patient.patientNo,
      diagnosis: patient.diagnosis,
    });
    setDiagnosisItems(parseDiagnosisItems(patient.diagnosis));
  };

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

    const body = `
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, title, titleEn)}
      <div style="border-bottom: 2px solid #1a365d; margin-bottom: 12px;"></div>
      ${xiangyaPatientInfoHtml({
        name: d.patientName,
        gender: d.patientGender,
        age: d.patientAge,
        patientNo: d.patientNo,
        patientNoLabel: getPatientNoLabel(d.patientNo),
        department: d.department,
        bedNo: d.bedNo,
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
  ward: '',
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
    const dateStr = new Date().toISOString().slice(0, 10);
    exportXiangyaImage(buildPrintHtml(emptyData), `病危病重通知书-模板_${dateStr}`)
      .then(() => toast.success('模板导出成功'))
      .catch((err: unknown) => {
        logger.error('导出模板失败', err);
        toast.error('导出失败');
      });
  };

  const handleExportImage = () => {
    const el = printContentRef.current;
    if (!el) {
      toast.error('导出失败：内容未就绪');
      return;
    }
    html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: el.scrollWidth,
    })
      .then((canvas) => {
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        const dateStr = new Date().toISOString().slice(0, 10);
        const fileName = `${form.patientName || '患者'}_病危病重通知书_${dateStr}.png`;
        a.download = fileName;
        a.click();
        toast.success('导出图片成功');
      })
      .catch((err: unknown) => {
        logger.error('导出图片失败', err);
        toast.error('导出图片失败，请稍后重试');
      });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      toast.success('通知书已保存至本地');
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
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center animate-pulse">
            <AlertOctagon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">病危/病重通知书</h2>
            <p className="text-sm text-slate-500">患者：{form.patientName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-400 max-w-[200px] text-right leading-tight">
            打印时请在浏览器打印设置中关闭「页眉和页脚」选项，以获得最佳打印效果
          </div>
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
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" /> 保存
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" /> 签发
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

      {/* A4 纸张：页内直接渲染 */}
      <div
        ref={printContentRef}
        className="mx-auto bg-white border border-slate-300 shadow-sm print:border-0 print:shadow-none"
        data-print-content
        style={{
          width: '210mm',
          maxWidth: '100%',
          minHeight: '297mm',
          padding: '15mm 18mm',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
         <div className="print-header relative mb-4 pb-3 border-b-2 border-slate-700">
           <div className="flex items-center justify-center gap-[6px] w-full relative">
             <Image
               src={nailongEmblem}
               alt="院徽"
               className="rounded-full object-cover flex-shrink-0 block"
               style={{ width: '67px', height: '67px', minWidth: '67px', minHeight: '67px' }}
             />
             <div
               className="flex flex-col items-stretch justify-center flex-shrink-0"
               style={{ width: `${Math.max(280, hospitalName.length * 24 + 24)}px`, minWidth: `${Math.max(280, hospitalName.length * 24 + 24)}px` }}
             >
               <div
                 className="font-bold text-black"
                 style={{
                   fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
                   fontSize: '24px',
                   letterSpacing: '2px',
                   lineHeight: 1.25,
                   textAlign: 'justify',
                   textAlignLast: 'justify',
                   width: '100%',
                   whiteSpace: 'nowrap',
                   height: '30px',
                 }}
               >
                 {hospitalName}
               </div>
               <div
                 className="text-black"
                 style={{
                   fontFamily: "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif",
                   fontSize: '13px',
                   fontWeight: 600,
                   fontStyle: 'italic',
                   letterSpacing: '1.5px',
                   wordSpacing: '0.18em',
                   lineHeight: 1.25,
                   marginTop: '1px',
                   textAlign: 'justify',
                   textAlignLast: 'justify',
                   textJustify: 'inter-word',
                   width: '100%',
                   whiteSpace: 'nowrap',
                   height: '18px',
                 }}
               >
                 {hospitalEnName}
               </div>
             </div>
           </div>
           {/* 文书标题 */}
           <div
             style={{
               fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
               fontSize: '20px',
               fontWeight: 'bold',
               letterSpacing: '0.15em',
               color: '#b91c1c',
               textAlign: 'center',
               marginTop: '10px',
               marginBottom: '6px',
               lineHeight: 1.3,
             }}
           >
             {levelText}
           </div>
         </div>

        {/* 患者信息栏（横线下方，两行横排分散对齐） */}
        <div
          className="mb-4"
          style={{
            width: '100%',
            fontSize: '12.5px',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', flexWrap: 'nowrap' }}>
            <span style={{ whiteSpace: 'nowrap' }}>姓名：{form.patientName || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>性别：{form.patientGender || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>年龄：{form.patientAge ? `${form.patientAge}岁` : '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>科室：{form.department || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>病区：{form.ward || '—'}</span>
            <span style={{ whiteSpace: 'nowrap' }}>床号：{form.bedNo || '—'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '12px', marginTop: '2px', flexWrap: 'nowrap' }}>
            <span style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(form.patientNo)}：{form.patientNo || '—'}</span>
            <span style={{ whiteSpace: 'nowrap', flex: 1, textAlign: 'right' }}>诊断：{form.diagnosis || '—'}</span>
          </div>
        </div>

            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-700">
                <AlertOctagon className="w-5 h-5" />
               <span className="font-bold">{form.level === 'critical' ? '病危' : '病重'}</span>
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
                  <span className="text-slate-500 flex-shrink-0">床号：</span>
                  <Input
                    value={form.bedNo}
                    onChange={(e) => updateField('bedNo', e.target.value)}
                    className="h-7 text-sm font-medium border-0 border-b border-slate-200 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 flex-shrink-0">病案号：</span>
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
                   items={allDiagnosisOptions}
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
                    onRevoke={() => updateField('doctorSigned', false)}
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
            break-inside: avoid;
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
             margin-bottom: 16px !important;
             padding-bottom: 12px !important;
             border-bottom: 2px solid #334155 !important;
           }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
           @page {
              size: A4 portrait;
             margin: 15mm;
           }
        }
      `}</style>
    </div>
  );
}
