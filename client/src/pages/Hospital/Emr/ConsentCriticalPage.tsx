import { useState, useEffect, useRef } from 'react';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  AlertOctagon,
  Printer,
  Image as ImageIcon,
  FileText,
  Save,
  Send,
  User,
  Heart,
  AlertTriangle,
} from 'lucide-react';
import {
  BilingualTitle,
  buildBilingualTitleHtml,
  EMR_SECTION_TITLE_CSS,
  SECTION_EN_MAP,
} from './utils/section-titles';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  RadioGroup,
  RadioGroupItem,
} from '@client/src/components/ui/radio-group';
import { Label } from '@client/src/components/ui/label';
import SignatureSelect from '@client/src/components/SignatureSelect';
import SignatureBlock from '@client/src/components/SignatureBlock';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import ConsentHeader from '@client/src/components/consent/ConsentHeader';
import {
  xiangyaWrapHtml,
  xiangyaHeaderHtml,
  xiangyaPatientInfoHtml,
  formatDateChinese,
  exportXiangyaImage,
} from '@client/src/utils/xiangya-print';
import { printConsent } from '@client/src/utils/consent-print';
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

// 空值占位下划线（6 个字符长度）
const EMPTY_UNDERLINE = '________';

export default function ConsentCriticalPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const printContentRef = useRef<HTMLDivElement>(null);

  const initialState: CriticalData = {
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

  // 从 EMR 全局上下文加载已选患者（无默认患者）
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
        patientGender: '',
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
      ${xiangyaHeaderHtml(hospitalName, hospitalEnName, '', '')}
      <div style="border-bottom: 2px solid #1a365d; margin-bottom: 12px;"></div>
      ${buildBilingualTitleHtml(title, titleEn, 1)}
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

      ${buildBilingualTitleHtml('病情告知', 'CONDITION NOTIFICATION', 2)}
      <div class="xy-warning-box" style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;">
        ${d.condition || '患者目前病情危重，随时可能出现生命体征变化，甚至危及生命。'}
      </div>

      ${buildBilingualTitleHtml('拟采取的救治措施', 'PROPOSED TREATMENT MEASURES', 2)}
      <div style="white-space:pre-wrap;font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${d.measures || '积极抢救治疗，包括但不限于心肺复苏、气管插管、机械通气、心电监护、血管活性药物等。'}
      </div>

      ${buildBilingualTitleHtml('家属知情意见', 'FAMILY INFORMED CONSENT', 2)}
      <div style="font-family:'SimSun','宋体',serif;line-height:1.9;">
        ${knownText || '家属未明确表态。'}
      </div>

      <div style="display:flex;justify-content:space-between;gap:24px;margin-top:28px;page-break-inside:avoid;">
        <div style="display:inline-block;">
          <div style="display:flex;align-items:flex-end;margin-bottom:14px;">
            <span style="width:80px;flex-shrink:0;text-align:right;padding-right:4px;font-family:'SimHei','黑体',sans-serif;font-size:14px;font-weight:bold;white-space:nowrap;line-height:40px;color:#000;">家属签名：</span>
            <span style="width:180px;flex-shrink:0;height:40px;position:relative;border-bottom:1px solid #94a3b8;display:flex;align-items:center;justify-content:center;">
              ${d.familySignature ? `<span style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-family:'SimSun','宋体',serif;font-size:14px;color:#000;white-space:nowrap;">${d.familySignature}</span>` : ''}
            </span>
          </div>
          <div style="display:flex;align-items:flex-end;">
            <span style="width:80px;flex-shrink:0;text-align:right;padding-right:4px;font-family:'SimHei','黑体',sans-serif;font-size:14px;font-weight:bold;white-space:nowrap;line-height:40px;color:#000;">与患者关系：</span>
            <span style="width:180px;flex-shrink:0;height:40px;position:relative;border-bottom:1px solid #94a3b8;display:flex;align-items:center;justify-content:center;">
              ${d.familyRelation ? `<span style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-family:'SimSun','宋体',serif;font-size:13px;color:#000;white-space:nowrap;">${d.familyRelation}</span>` : ''}
            </span>
          </div>
        </div>
        <div style="display:inline-block;">
          <div style="display:flex;align-items:flex-end;margin-bottom:14px;">
            <span style="width:90px;flex-shrink:0;text-align:right;padding-right:4px;font-family:'SimHei','黑体',sans-serif;font-size:14px;font-weight:bold;white-space:nowrap;line-height:40px;color:#000;">经治医师签名：</span>
            <span style="width:180px;flex-shrink:0;height:40px;position:relative;border-bottom:1px solid #94a3b8;display:flex;align-items:center;justify-content:center;">
              ${doctorSigUrl ? `<img src="${doctorSigUrl}" style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);max-width:80%;max-height:34px;width:auto;height:auto;object-fit:contain;background:transparent;pointer-events:none;" alt="经治医师签名"/>` : d.doctorName ? `<span style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-family:'SimSun','宋体',serif;font-size:14px;color:#000;white-space:nowrap;">${d.doctorName}</span>` : ''}
            </span>
          </div>
          <div style="display:flex;align-items:flex-end;">
            <span style="width:90px;flex-shrink:0;text-align:right;padding-right:4px;font-family:'SimHei','黑体',sans-serif;font-size:14px;font-weight:bold;white-space:nowrap;line-height:40px;color:#000;">日　期：</span>
            <span style="width:180px;flex-shrink:0;height:40px;position:relative;border-bottom:1px solid #94a3b8;display:flex;align-items:center;justify-content:center;">
              ${familyDateText ? `<span style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-family:'SimSun','宋体',serif;font-size:13px;color:#000;white-space:nowrap;">${familyDateText}</span>` : ''}
            </span>
          </div>
        </div>
      </div>

      <div style="margin-top:20px;text-align:right;font-family:'SimSun','宋体',serif;font-size:13px;">
        通知时间：${d.noticeTime || ''}
      </div>
    `;

    return xiangyaWrapHtml(title, EMR_SECTION_TITLE_CSS, body);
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
    const target = document.querySelector('[data-print-content]') as HTMLElement;
    if (!target) {
      toast.error('导出失败：内容未就绪');
      return;
    }
    html2canvas(target, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: target.scrollWidth,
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
    if (!printContentRef.current) return;
    printConsent(printContentRef.current);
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

  // 段落式可编辑：保存内容
  const handleConditionBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    updateField('condition', e.currentTarget.innerText || '');
  };

  const handleMeasuresBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    updateField('measures', e.currentTarget.innerText || '');
  };

  const getSectionEn = (cn: string): string | undefined => {
    return SECTION_EN_MAP[cn];
  };

  return (
    <div className="consent-page consent-critical-page space-y-4 pb-8">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center animate-pulse">
            <AlertOctagon className="w-5 h-5 text-white" />
          </div>
          <div>
            <BilingualTitle level={1} cn="病危病重通知书" />
            <p className="text-sm text-slate-500">患者：{form.patientName || '未选择'}</p>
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
        {/* 页眉：院徽 + 中英文院名 + 文书标题 + 分隔线 */}
        <ConsentHeader
          hospitalCnName={hospitalName}
          hospitalEnName={hospitalEnName}
          titleCn="病危病重通知书"
          titleEn={getSectionEn('病危病重通知书')}
        />

        {/* 患者信息栏（横线下方，两行横排左对齐） */}
        <div
          className="mb-4 consent-patient-info"
          style={{
            width: '100%',
            fontSize: '12.5px',
            fontFamily: 'SimSun, 宋体, serif',
            color: '#000',
            textAlign: 'left',
          }}
        >
          <div className="info-row" style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '24px', flexWrap: 'wrap' }}>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>姓名：{form.patientName || EMPTY_UNDERLINE}</span>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>性别：{form.patientGender || EMPTY_UNDERLINE}</span>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>年龄：{form.patientAge ? `${form.patientAge}岁` : EMPTY_UNDERLINE}</span>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>科室：{form.department || EMPTY_UNDERLINE}</span>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>病区：{form.ward || EMPTY_UNDERLINE}</span>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>床号：{form.bedNo || EMPTY_UNDERLINE}</span>
          </div>
          <div className="info-row" style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', width: '100%', lineHeight: '1.7', gap: '24px', marginTop: '2px', flexWrap: 'wrap' }}>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>{getPatientNoLabel(form.patientNo)}：{form.patientNo || EMPTY_UNDERLINE}</span>
            <span className="info-item" style={{ whiteSpace: 'nowrap' }}>诊断：{form.diagnosis || EMPTY_UNDERLINE}</span>
          </div>
        </div>

        {/* 病危/病重标识 + 级别选择 */}
        <div className="text-left mb-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-700">
            <AlertOctagon className="w-5 h-5" />
            <span className="font-bold">{form.level === 'critical' ? '病危' : '病重'}</span>
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div className="mt-2 print:hidden">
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
        </div>

        {/* 患者基本信息编辑区（仅编辑态显示） */}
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

        {/* 诊断 section */}
        <div className="mb-4 text-left">
          <BilingualTitle level={2} cn="诊断" en={getSectionEn('诊断')} />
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
          <div
            className="consent-paragraph no-indent whitespace-pre-wrap text-sm text-slate-800 min-h-[40px]"
            style={{
              fontFamily: '"SimSun", "宋体", serif',
              fontSize: '14px',
              lineHeight: '1.8',
            }}
          >
            {form.diagnosis || EMPTY_UNDERLINE}
          </div>
        </div>

        {/* 病情告知 section */}
        <div className="mb-4 text-left">
          <BilingualTitle level={2} cn="病情告知" en={getSectionEn('病情告知')} />
          <div className="border border-red-200 rounded-lg p-4 bg-red-50/30 print:border-0 print:bg-transparent print:p-0">
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={handleConditionBlur}
              className="consent-editable min-h-[100px] text-sm whitespace-pre-wrap text-red-700 outline-none"
              style={{
                fontFamily: '"SimSun", "宋体", serif',
                fontSize: '14px',
                lineHeight: '1.8',
                borderBottom: '1px dashed #cbd5e0',
              }}
              data-placeholder="请描述患者病情..."
            >
              {form.condition}
            </div>
          </div>
        </div>

        {/* 拟采取的抢救治疗措施 section */}
        <div className="mb-5 text-left">
          <BilingualTitle level={2} cn="拟采取的救治措施" en={getSectionEn('拟采取的救治措施')} />
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={handleMeasuresBlur}
            className="consent-editable min-h-[100px] text-sm whitespace-pre-wrap outline-none"
            style={{
              fontFamily: '"SimSun", "宋体", serif',
              fontSize: '14px',
              lineHeight: '1.8',
              borderBottom: '1px dashed #cbd5e0',
            }}
            data-placeholder="请输入抢救治疗措施..."
          >
            {form.measures}
          </div>
        </div>

        {/* 告知说明 */}
        <div className="mb-5 p-4 border border-slate-200 rounded-lg bg-slate-50 print:border-0 print:bg-transparent print:p-0">
          <p className="text-sm text-slate-700 leading-relaxed" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
            <span className="font-bold consent-risk-label">以上情况已向患者近亲属/监护人告知。</span>
            患者病情{form.level === 'critical' ? '极其危重' : '严重'}，可能随时危及生命。
            医护人员将竭尽全力进行救治，但因医学发展水平所限，治疗效果存在不确定性。
            请家属予以理解，并随时保持联系通畅，以便及时沟通病情变化。
          </p>
        </div>

        {/* 签字确认区 */}
        <div className="border-t-2 border-red-300 pt-5 mt-4">
          <BilingualTitle level={2} cn="签字确认" />
          <div className="mb-4 print-opinion-group">
            <label className="text-sm font-medium text-slate-700 mb-2 block print:hidden">
              患者近亲属/监护人意见：
            </label>
            <RadioGroup
              value={form.known}
              onValueChange={(v) => updateField('known', v)}
              className="flex gap-6 flex-wrap"
            >
              <div className="flex items-center gap-2 radio-option-row">
                <RadioGroupItem value="yes" id="known-yes" />
                <Label htmlFor="known-yes" className="text-sm">
                  我已了解病情，同意医院诊疗方案，愿意配合治疗
                </Label>
              </div>
              <div className="flex items-center gap-2 radio-option-row">
                <RadioGroupItem value="refuse" id="known-refuse" />
                <Label htmlFor="known-refuse" className="text-sm text-red-600">
                  拒绝治疗，后果自负
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* 编辑态：家属信息填写区（仅屏幕显示） */}
          <div className="border border-slate-200 rounded-lg p-4 mb-4 bg-slate-50/50 print:hidden">
            <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <User className="w-4 h-4" />家属及签字信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 flex-shrink-0 w-20">家属签名：</span>
                <Input
                  value={form.familySignature}
                  onChange={(e) => updateField('familySignature', e.target.value)}
                  placeholder="请输入家属姓名"
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 flex-shrink-0 w-20">与患者关系：</span>
                <Select value={form.familyRelation} onValueChange={(v) => updateField('familyRelation', v)}>
                  <SelectTrigger className="h-8 text-sm">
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
              <div className="flex items-center gap-2">
                <span className="text-slate-500 flex-shrink-0 w-20">签字日期：</span>
                <Input
                  type="date"
                  value={form.familySignDate}
                  onChange={(e) => updateField('familySignDate', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 flex-shrink-0 w-20">联系电话：</span>
                <Input
                  value={form.contactPhone}
                  onChange={(e) => updateField('contactPhone', e.target.value)}
                  placeholder="请输入电话"
                  className="h-8 text-sm"
                />
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-dashed border-slate-300">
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
            </div>
          </div>

          {/* 签名展示区（屏幕 + 打印 双态共用） */}
          <div className="flex justify-between items-end flex-wrap gap-4 print-signature-area">
            <SignatureBlock
              label1="家属签名："
              label2="与患者关系："
              value1={form.familySignature}
              value2={form.familyRelation}
              lineWidth={200}
              labelWidth={90}
            />
            <div style={{ textAlign: 'right' }}>
              <SignatureBlock
                label1="经治医师签名："
                label2="日　期："
                value1={form.doctorName}
                signatureUrl={form.doctorSigned ? getSignatureByName(form.doctorName, 'doctor') : ''}
                value2={formatDateChinese(form.familySignDate)}
                lineWidth={200}
                labelWidth={110}
              />
              <div className="text-xs text-slate-500 mt-2 print:hidden">{form.noticeTime}</div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-400 leading-relaxed" style={{ textAlign: 'left' }}>
            注：本通知书一式两份，医院及患者家属各执一份。
            本通知书仅为病情告知之用，并非治疗无望的表示。
          </p>
        </div>
      </div>

      <style>{`
        .consent-editable {
          cursor: text;
          transition: border-color 0.2s;
        }
        .consent-editable:focus {
          border-bottom: 2px solid #3182ce !important;
          outline: none;
        }
        .consent-editable:empty::before {
          content: attr(data-placeholder);
          color: #a0aec0;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
