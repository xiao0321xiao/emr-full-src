import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Pill, Save, Printer, Send, Image as ImageIcon } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import SignatureSelect from '@client/src/components/SignatureSelect';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { useHospitalName } from '@client/src/hooks/useHospitalName';

const STORAGE_KEY = 'consent_narcotics_data';

interface NarcoticsData {
  selectedPatientId: string;
  patientName: string;
  idCardNo: string;
  patientNo: string;
  patientSignature: string;
  guardianName: string;
  guardianRelation: string;
  guardianSignDate: string;
  doctorName: string;
  doctorSigned: boolean;
  signDate: string;
}

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const splitDate = (dateStr: string) => {
  if (!dateStr) return { year: '____', month: '__', day: '__' };
  const parts = dateStr.split('-');
  return {
    year: parts[0] || '____',
    month: parts[1] || '__',
    day: parts[2] || '__',
  };
};

const CLAUSES = [
  '本人已知悉麻精药品具有特殊属性，应严格按照医师处方/医嘱使用，不得擅自调整用药剂量；使用过程中可能产生耐受、身体依赖和成瘾等风险，需按医嘱定期复诊。',
  '本人已知悉麻精药品不得套开。',
  '本人已知悉麻精药品应妥善保管，防止遗失、误用或被他人获取。',
  '本人已知悉过期、未使用的麻精药品以及使用后的废贴、空安瓿等，须交回医疗机构，不得自行处理。',
  '本人已知悉麻精药品仅限本人治疗使用，如将麻精药品转让、赠予、转售或者以其他方式提供给他人使用，涉嫌毒品犯罪，将依法承担严重法律后果。',
  '未成年人开具麻精药品处方，必须取得监护人书面知情同意。',
  '本人已认真阅读并完全理解以上全部内容，清楚知晓麻精药品院外使用的相关规定、安全风险及法律责任，承诺严格遵守各项要求，自愿承担因违规行为产生的一切后果。',
];

export default function ConsentNarcoticsPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const initialState: NarcoticsData = {
    selectedPatientId: '',
    patientName: '',
    idCardNo: '',
    patientNo: '',
    patientSignature: '',
    guardianName: '',
    guardianRelation: '',
    doctorName: '乐可',
    doctorSigned: false,
    signDate: formatDate(new Date()),
    guardianSignDate: '',
  };

  const [form, setForm] = useState<NarcoticsData>(() => {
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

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

  const updateField = <K extends keyof NarcoticsData>(
    key: K,
    value: NarcoticsData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatientChange = (patient: Patient | null) => {
    if (!patient) {
      setForm((prev) => ({
        ...prev,
        selectedPatientId: '',
        patientName: '',
        idCardNo: '',
        patientNo: '',
      }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      selectedPatientId: patient.id,
      patientName: patient.name,
      idCardNo: patient.idCard || '',
      patientNo: patient.patientNo || '',
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportImage = () => {
    const target = document.querySelector('[data-print-content]') as HTMLElement;
    if (!target) {
      toast.error('导出失败：未找到内容');
      return;
    }
    import('html2canvas')
      .then(({ default: html2canvas }) =>
        html2canvas(target, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        })
      )
      .then((canvas) => {
        const link = document.createElement('a');
        link.download = '麻精药品院外使用知情同意书.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        toast.success('导出图片成功');
      })
      .catch(() => toast.error('导出图片失败'));
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      toast.success('知情同意书已保存至本地');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    toast.success('知情同意书已签发');
  };

  const handleDoctorSelect = (person: {
    id: string;
    name: string;
    title: string;
    department: string;
  }) => {
    setForm((prev) => ({
      ...prev,
      doctorName: person.name,
      doctorSigned: true,
    }));
  };

  const signParts = splitDate(form.signDate);

  return (
    <div className="consent-narcotics-page space-y-4 pb-8">
      {/* 顶栏 */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              麻精药品院外使用知情同意书
            </h2>
            <p className="text-sm text-slate-500">
              患者：{form.patientName || '未选择'}
            </p>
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
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            保存
          </Button>
          <Button variant="default" onClick={handleSubmit}>
            <Send className="w-4 h-4 mr-1" />
            签发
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
        <div className="print-header relative mb-5 pb-3 border-b-2 border-slate-700">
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
          <div
            className="font-bold text-slate-800 text-center"
            style={{ fontSize: '22px', margin: '20px 0' }}
          >
            麻醉药品和精神药品院外使用知情同意书
          </div>
        </div>

        {/* 患者信息行 */}
        <div className="mb-4" style={{ fontSize: '14px', lineHeight: 2, fontFamily: '"SimSun", "宋体", serif' }}>
          <div className="flex justify-between gap-6">
            <div className="flex items-baseline flex-1">
              <span className="whitespace-nowrap">患者姓名：</span>
              <Input
                value={form.patientName}
                onChange={(e) =>
                  updateField('patientName', e.target.value)
                }
                className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 font-simsun"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
            <div className="flex items-baseline flex-1">
              <span className="whitespace-nowrap">身份证号：</span>
              <Input
                value={form.idCardNo}
                onChange={(e) =>
                  updateField('idCardNo', e.target.value)
                }
                className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>
          <div className="flex items-baseline mt-2">
            <span className="whitespace-nowrap">
              专用病历编号：
            </span>
            <Input
              value={form.patientNo}
              onChange={(e) => updateField('patientNo', e.target.value)}
              className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
            />
          </div>
        </div>

        {/* 条款区 */}
        <div
          className="mb-6"
          style={{
            fontSize: '14px',
            lineHeight: 2,
            breakInside: 'avoid',
            pageBreakInside: 'avoid',
            fontFamily: '"SimSun", "宋体", serif',
          }}
        >
          {CLAUSES.map((clause, i) => (
            <div key={i} className="mb-1">
              {i + 1}.{clause}
            </div>
          ))}
        </div>

        {/* 签名区 */}
        <div
          className="pt-4"
          style={{
            fontSize: '14px',
            lineHeight: 2,
            breakInside: 'avoid',
            pageBreakInside: 'avoid',
            fontFamily: '"SimSun", "宋体", serif',
          }}
        >
          {/* 第一行：患者签名 + 日期 */}
          <div className="flex justify-between gap-6 mb-3">
            <div className="flex items-baseline flex-1">
              <span className="whitespace-nowrap">患者签名：</span>
              <span className="flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block" />
            </div>
            <div className="flex items-baseline flex-1">
              <span className="whitespace-nowrap">日　　期：</span>
              <span className="flex-1 border-b border-slate-400 min-w-[120px] h-7 inline-block relative">
                <span className="absolute bottom-0 left-1 text-xs">
                  {signParts.year}年{signParts.month}月{signParts.day}日
                </span>
              </span>
            </div>
          </div>

          {/* 第二行：监护人/代办人 */}
          <div className="flex items-baseline mb-3">
            <span className="whitespace-nowrap">监护人/代办人（如适用）：</span>
            <Input
              value={form.guardianName}
              onChange={(e) =>
                updateField('guardianName', e.target.value)
              }
              className="flex-1 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 max-w-[280px]"
              style={{ fontFamily: '"SimSun", "宋体", serif' }}
              placeholder=""
            />
          </div>

          {/* 第三行：与患者关系 + 日期 */}
          <div className="flex justify-between gap-6 mb-3">
            <div className="flex items-baseline flex-1">
              <span className="whitespace-nowrap">与患者关系：</span>
              <Select
                value={form.guardianRelation}
                onValueChange={(v) => updateField('guardianRelation', v)}
              >
                <SelectTrigger
                  className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0"
                  style={{ fontFamily: '"SimSun", "宋体", serif' }}
                >
                  <SelectValue placeholder="请选择" />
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
            <div className="flex items-baseline flex-1">
              <span className="whitespace-nowrap">日　　期：</span>
              <Input
                type="date"
                value={form.guardianSignDate}
                onChange={(e) =>
                  updateField('guardianSignDate', e.target.value)
                }
                className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              />
            </div>
          </div>

          {/* 第四行：经治医师签名 + 日期 */}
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
              <div className="text-xs text-slate-500">
                日　　期：{form.signDate}
              </div>
            </div>
          </div>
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
          .consent-narcotics-page > *:not([data-print-content]) {
            display: none !important;
          }
          [data-print-content] {
            display: block !important;
            max-width: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          [data-print-content] section,
          [data-print-content] .mb-4,
          [data-print-content] .mb-5,
          [data-print-content] .mb-6 {
            break-inside: avoid;
            page-break-inside: auto;
          }
          [data-print-content] input {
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
