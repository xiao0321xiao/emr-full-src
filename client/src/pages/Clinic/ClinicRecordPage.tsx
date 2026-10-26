import {
  useState,
  useRef,
  useEffect,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Printer, Download, AlertCircle, LogIn } from 'lucide-react';
import { toPng } from 'html-to-image';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  HeadingLevel,
  ImageRun,
  convertInchesToTwip,
  TableLayoutType,
} from 'docx';
import { diseases } from '@client/src/data/encyclopedia';
import { medications } from '@client/src/data/medications';
import { GENERAL_MEDS_BY_KEY } from '@client/src/data/general-medications';
import { getRecordById, saveRecord, getDiagnosisDisplay, deleteRecord, type ClinicRecord, type DiagnosisItem, type TreatmentPlanItem, formatPrescriptionDisplay, formatTreatmentPlanDisplay, extractScaleKeysFromText, convertScaleDetailsToChinese } from '@client/src/data/clinic';
import { getClinicDepartmentDisplay as getDepartmentDisplay } from '@client/src/data/departments-extra';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';
import { getDrugDisplayName } from '@client/src/utils/drug-name-map';
import { formatAge } from '@client/src/utils/format-age';
import type { ClinicAssessmentResult } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { getClinicRecord } from '@client/src/api/clinic';
import { getAssessmentsByClinicRecordId } from '@client/src/api';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { QRCodeSVG } from 'qrcode.react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ErrorBoundary } from '@client/src/components/ErrorBoundary';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ErrorType = 'notFound' | 'unauthorized' | 'serverError';

/** 1mm = 96/25.4 px（CSS 参考像素） */
const MM_TO_PX = 96 / 25.4;

/** A4 纸张规格 */
const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const PAGE_PADDING_TOP_MM = 18;
const PAGE_PADDING_BOTTOM_MM = 20;
const PAGE_PADDING_SIDE_MM = 18;

/** 正文内容区尺寸（仅用于宽度参考，高度由内容自适应） */
const CONTENT_WIDTH_PX = (PAGE_WIDTH_MM - PAGE_PADDING_SIDE_MM * 2) * MM_TO_PX;

const BODY_FONT_SIZE_PX = 13;
const BODY_LINE_HEIGHT = 1.6;

/** 段落块之间的间距 */
const SECTION_GAP_PX = 4;
/** 抬头与正文之间的间距 */
const HEADER_GAP_PX = 6;

const RECORD_TEXT_STYLE: CSSProperties = {
  fontFamily: '"SimSun", "宋体", "SimHei", Georgia, serif',
  color: '#1a202c',
  lineHeight: BODY_LINE_HEIGHT,
  fontSize: `${BODY_FONT_SIZE_PX}px`,
};



interface RecordSection {
  key: string;
  node: ReactNode;
}



// 格式化就诊日期为"YYYY年MM月DD日 HH时MM分"
const formatVisitDate = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const baseDate = isNaN(date.getTime()) ? now : date;
  const y = baseDate.getFullYear();
  const m = String(baseDate.getMonth() + 1).padStart(2, '0');
  const d = String(baseDate.getDate()).padStart(2, '0');
  // 时分取当前时间（就诊时分）
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${y}年${m}月${d}日 ${h}时${min}分`;
};

// 格式化打印时间
const formatPrintTime = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
};

const getDiseaseName = (item: DiagnosisItem | { diseaseKey: string; displayName?: string; customName?: string }): string => {
  if (item.customName) return item.customName;
  if ((item as { displayName?: string }).displayName) {
    return (item as { displayName: string }).displayName;
  }
  const d = diseases[item.diseaseKey];
  const baseName = d?.icdDiagnosisName || d?.name;
  return getDiagnosisDisplay(item as DiagnosisItem, baseName || getDiagnosisDisplayName(item.diseaseKey));
};

const ClinicRecordPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // 屏幕端病历卡片容器（用于展示）
  const recordRef = useRef<HTMLDivElement>(null);
  // 打印/导出专用流式容器（连续内容，无分页卡片）
  const printRef = useRef<HTMLDivElement>(null);
  const [record, setRecord] = useState<ClinicRecord | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [signatureVisible, setSignatureVisible] = useState<Record<string, boolean>>({});
  const [assessmentResults, setAssessmentResults] = useState<ClinicAssessmentResult[]>([]);

  const { doctors: doctorList } = useDoctors();
  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState<ErrorType | null>(null);

  // 医生姓名 → 签名 URL 映射（优先使用后端 signatureUrl，fallback 到本地生成）
  const signatureMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const doc of doctorList) {
      if (doc.signatureData) {
        map[doc.name] = doc.signatureData;
      }
    }
    return map;
  }, [doctorList]);

  const resolveSignatureUrl = (doctorName: string): string => {
    if (!doctorName) return '';
    return signatureMap[doctorName] || getDoctorSignature(doctorName);
  };

  const resolveHasSignature = (doctorName: string): boolean => {
    if (!doctorName) return false;
    return Boolean(signatureMap[doctorName]) || hasDoctorSignature(doctorName);
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setErrorType(null);

    // 先查本地 localStorage
    const local = getRecordById(id);
    if (local) {
      setRecord(local);
      setLoading(false);
      return;
    }

    // 本地没有，尝试从后端 API 获取
    // 非 uuid 格式的 id 直接跳过 API 调用
    if (!UUID_REGEX.test(id)) {
      setErrorType('notFound');
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const serverRecord = await getClinicRecord(id);
        if (cancelled) return;
        if (serverRecord) {
          // 同步到本地，方便下次打开
          const localRecord = convertApiToLocal(serverRecord);
          saveRecord(localRecord);
          setRecord(localRecord);
        } else {
          setErrorType('notFound');
        }
      } catch (err: unknown) {
        logger.warn('从后端获取病历失败', err);
        if (cancelled) return;

        const axiosErr = err as {
          response?: { status?: number };
        };
        const status = axiosErr.response?.status;

        // 再次检查本地（可能并发写入）
        const localRetry = getRecordById(id);
        if (localRetry) {
          setRecord(localRetry);
          return;
        }

        if (status === 401) {
          setErrorType('unauthorized');
        } else if (status === 404) {
          deleteRecord(id);
          setErrorType('notFound');
        } else {
          setErrorType('serverError');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // 获取测评结果
  useEffect(() => {
    if (!record?.id) return;
    // 非 uuid 格式的 id（本地临时 id）不打后端
    if (!UUID_REGEX.test(record.id)) return;
    let cancelled = false;
    (async () => {
      try {
        const results = await getAssessmentsByClinicRecordId(record.id);
        if (cancelled) return;
        setAssessmentResults(results || []);
      } catch (err: unknown) {
        logger.warn('获取病历测评结果失败', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [record?.id]);

  // 解析术者/医生姓名：如果存的是ID/编号，则从医生列表反查姓名
  const resolveSurgeonName = (surgeon: string | undefined): string => {
    if (!surgeon) return '';
    // 如果是中文名（两到三个字），直接返回
    if (/^[\u4e00-\u9fa5]{2,4}$/.test(surgeon)) return surgeon;
    // 否则尝试按ID查找医生
    const doc = doctorList.find((d) => d.id === surgeon || d.empNo === surgeon);
    if (doc) return doc.name;
    // 都找不到时原样返回
    return surgeon;
  };

  // 医生签名列表（支持多医生 MDT）
  const displayDoctors = useMemo<string[]>(() => {
    const names = (record?.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    return names.length > 0 ? names : ['乐可'];
  }, [record?.doctorName]);

  // 初始化每位医生的签名显示状态：从record.signatureHidden读取持久化状态
  useEffect(() => {
    const hidden = new Set(record?.signatureHidden ?? []);
    const initial: Record<string, boolean> = {};
    for (const name of displayDoctors) {
      initial[name] = resolveHasSignature(name) && !hidden.has(name);
    }
    setSignatureVisible(initial);
  }, [displayDoctors, doctorList, record?.signatureHidden]);

  // 切换单个医生签名显示状态
  const toggleSignature = (name: string): void => {
    setSignatureVisible((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // 后端 ClinicRecord → 本地 ClinicRecord 格式转换（全字段兜底，避免旧数据字段缺失导致白屏）
  const convertApiToLocal = (apiRecord: import('@shared/api.interface').ClinicRecord): ClinicRecord => {
    const safeExam = (apiRecord.physicalExam as unknown) as Record<string, unknown>;
    const safeDiagnoses = Array.isArray(apiRecord.diagnoses) ? apiRecord.diagnoses : [];
    const safePrescriptions = Array.isArray(apiRecord.prescriptions) ? apiRecord.prescriptions : [];
    const safeTreatmentPlan = Array.isArray(
      (apiRecord as { treatmentPlan?: unknown }).treatmentPlan,
    )
      ? ((apiRecord as { treatmentPlan: { key: string; name: string; details?: string; type?: string; surgeryDate?: string; anesthesia?: string; surgeon?: string }[] })
          .treatmentPlan as { key: string; name: string; details?: string; type?: string; surgeryDate?: string; anesthesia?: string; surgeon?: string }[])
      : [];

    return {
      id: apiRecord.id ?? '',
      recordNo: apiRecord.recordNo ?? '',
      visitDate: apiRecord.visitDate ?? '',
      department: apiRecord.department ?? '',
      departments: Array.isArray(apiRecord.departments) ? apiRecord.departments : [],
      patientName: apiRecord.patientName ?? '',
      gender: apiRecord.gender ?? '',
      age: apiRecord.age ?? '',
      phone: apiRecord.phone ?? '',
      visitMethod: apiRecord.visitMethod ?? '',
      cooperation: apiRecord.cooperation ?? '',
      occupation: apiRecord.occupation ?? '',
      ethnicity: apiRecord.ethnicity ?? '',
      nativePlace: apiRecord.nativePlace ?? '',
      address: apiRecord.address ?? '',
      chiefComplaint: apiRecord.chiefComplaint ?? '',
      presentIllness: apiRecord.presentIllness ?? '',
      pastHistory: apiRecord.pastHistory ?? '',
      personalHistory: apiRecord.personalHistory ?? '',
      familyHistory: apiRecord.familyHistory ?? '',
      physicalExam: {
        consciousness: Array.isArray(safeExam.consciousness) ? safeExam.consciousness as string[] : [],
        consciousnessNotes: typeof safeExam.consciousnessNotes === 'string' ? safeExam.consciousnessNotes : '',
        orientation: Array.isArray(safeExam.orientation) ? safeExam.orientation as string[] : [],
        orientationNotes: typeof safeExam.orientationNotes === 'string' ? safeExam.orientationNotes : '',
        perception: Array.isArray(safeExam.perception) ? safeExam.perception as string[] : [],
        perceptionNotes: typeof safeExam.perceptionNotes === 'string' ? safeExam.perceptionNotes : '',
        thinking: Array.isArray(safeExam.thinking) ? safeExam.thinking as string[] : [],
        thinkingNotes: typeof safeExam.thinkingNotes === 'string' ? safeExam.thinkingNotes : '',
        emotion: Array.isArray(safeExam.emotion) ? safeExam.emotion as string[] : [],
        emotionNotes: typeof safeExam.emotionNotes === 'string' ? safeExam.emotionNotes : '',
        cognition: Array.isArray(safeExam.cognition) ? safeExam.cognition as string[] : [],
        cognitionNotes: typeof safeExam.cognitionNotes === 'string' ? safeExam.cognitionNotes : '',
        behavior: Array.isArray(safeExam.behavior) ? safeExam.behavior as string[] : [],
        behaviorNotes: typeof safeExam.behaviorNotes === 'string' ? safeExam.behaviorNotes : '',
        general: typeof safeExam.general === 'string' ? safeExam.general : '',
        notes: typeof safeExam.notes === 'string' ? safeExam.notes : '',
      },
      auxiliaryExam: apiRecord.auxiliaryExam ?? '',
      diagnoses: safeDiagnoses.map((d) => ({
        diseaseKey: d.diseaseKey ?? '',
        severity: d.severity,
        subtype: d.subtype,
        course: d.course,
        isSuspected: d.isSuspected ?? false,
        specifiers: [],
        customName:
          (d.diseaseKey?.startsWith('custom-user-') || d.diseaseKey?.startsWith('icd10:') || d.diseaseKey?.startsWith('icd11:')) && d.displayName
            ? d.displayName
            : undefined,
        customIcd10: d.icd10,
      })),
      preliminaryDiagnoses: (() => {
        const raw = (apiRecord as { preliminaryDiagnoses?: unknown }).preliminaryDiagnoses;
        if (!Array.isArray(raw)) return [];
        return raw.map((d: { diseaseKey?: string; displayName?: string; icd10?: string; isSuspected?: boolean; severity?: string; subtype?: string; course?: string }) => ({
          diseaseKey: d.diseaseKey ?? '',
          severity: d.severity,
          subtype: d.subtype,
          course: d.course,
          isSuspected: d.isSuspected ?? false,
          specifiers: [],
          customName:
            (d.diseaseKey?.startsWith('custom-user-') || d.diseaseKey?.startsWith('icd10:') || d.diseaseKey?.startsWith('icd11:')) && d.displayName
              ? d.displayName
              : undefined,
          customIcd10: d.icd10,
        }));
      })(),
      preliminaryImpressions: Array.isArray((apiRecord as { preliminaryImpressions?: unknown }).preliminaryImpressions)
        ? ((apiRecord as { preliminaryImpressions: { diseaseKey?: string; diseaseName?: string; suspected?: boolean }[] }).preliminaryImpressions.map((p) => ({
            diseaseKey: p.diseaseKey ?? '',
            diseaseName: p.diseaseName ?? '',
            suspected: p.suspected ?? false,
          })))
        : [],
      prescriptions: safePrescriptions.map((p) => ({
        drugKey: p.drugKey ?? '',
        form: p.form,
        specLabel: p.specLabel,
        manufacturer: p.manufacturer,
        dosageAmount: p.dosage ?? '',
        frequency: p.frequency ?? '',
        timing: p.timeOfDay,
        route: p.route,
        durationDays: p.durationDays ? String(p.durationDays) : '',
        quantity: p.quantity ? String(p.quantity) : '1',
        dosage: '',
        duration: p.durationDays ? `${p.durationDays}天` : '',
        dosageMode: ((p as { dosageMode?: string }).dosageMode ?? 'simple') as 'simple' | 'flexible',
        morningDosage: (p as { morningDosage?: string }).morningDosage,
        noonDosage: (p as { noonDosage?: string }).noonDosage,
        eveningDosage: (p as { eveningDosage?: string }).eveningDosage,
        bedtimeDosage: (p as { bedtimeDosage?: string }).bedtimeDosage,
        frequencyPreset: (p as { frequencyPreset?: string }).frequencyPreset,
        remark: (p as { remark?: string }).remark ?? '',
        customName:
          p.drugKey?.startsWith('custom-drug-') && p.drugName
            ? p.drugName
            : undefined,
      })),
      treatmentPlan: safeTreatmentPlan.map((t) => {
        // 兜底推导 type：若后端未返回或值异常，按 key 规则推断
        let itemType: TreatmentPlanItem['type'] = 'general';
        const rawType = (t as { type?: string }).type;
        if (rawType === 'surgery' || rawType === 'general' || rawType === 'assessment') {
          itemType = rawType;
        } else if (t.key && t.key.startsWith('surgery-')) {
          itemType = 'surgery';
        } else if (t.key === 'psychological-assessment') {
          itemType = 'assessment';
        }
        const extra = t as { refused?: boolean; surgeryCode?: string; department?: string };
        return {
          key: t.key ?? '',
          name: t.name ?? '',
          details: t.details ?? '',
          type: itemType,
          surgeryDate: (t as { surgeryDate?: string }).surgeryDate ?? '',
          anesthesia: (t as { anesthesia?: string }).anesthesia ?? '',
          surgeon: (t as { surgeon?: string }).surgeon ?? '',
          refused: Boolean(extra.refused),
          surgeryCode: extra.surgeryCode ?? '',
          department: extra.department ?? '',
        };
      }),
      nonDrugTreatment: apiRecord.nonDrugTreatment ?? '',
      healthEducation: apiRecord.healthEducation ?? '',
      doctorName: (apiRecord as { doctorName?: string }).doctorName ?? '乐可',
      signatureHidden: (apiRecord as { signatureHidden?: string[] }).signatureHidden ?? [],
      createdAt: apiRecord.createdAt ? new Date(apiRecord.createdAt).getTime() : Date.now(),
    };
  };

  // 病历内容段落块（不可拆分的最小单元，超长文本已预先分块）
  const sections = useMemo<RecordSection[]>(() => {
    if (!record) return [];
    const list: RecordSection[] = [];

    const neuroPsychItems = [
      { label: '意识', items: record.physicalExam.consciousness, notes: record.physicalExam.consciousnessNotes },
      { label: '定向力', items: record.physicalExam.orientation, notes: record.physicalExam.orientationNotes },
      { label: '感知觉', items: record.physicalExam.perception, notes: record.physicalExam.perceptionNotes },
      { label: '思维', items: record.physicalExam.thinking, notes: record.physicalExam.thinkingNotes },
      { label: '情感', items: record.physicalExam.emotion, notes: record.physicalExam.emotionNotes },
      { label: '认知功能', items: record.physicalExam.cognition, notes: record.physicalExam.cognitionNotes },
      { label: '意志行为', items: record.physicalExam.behavior, notes: record.physicalExam.behaviorNotes },
    ].filter((item) => item.items.length > 0 || item.notes);

    // 生命体征（体格检查第一行）
    const vitalSignsParts: string[] = [];
    if (record.physicalExam.general) {
      vitalSignsParts.push(`一般状况：${record.physicalExam.general}`);
    }
    const vitalSigns = vitalSignsParts.length > 0
      ? vitalSignsParts.join('；')
      : '心率：80次/分；血压：120/80mmHg；呼吸：18次/分；脉搏：80次/分';

    const pushTextSection = (
      key: string,
      label: string,
      text: string,
      labelOnOwnLine: boolean,
    ): void => {
      list.push({
        key,
        node: labelOnOwnLine ? (
          <div className="record-section">
            <p>
              <span className="inline-block">{label}</span>
            </p>
            <p className="pl-10 whitespace-pre-wrap indent-8">{text}</p>
          </div>
        ) : (
          <p className="record-section whitespace-pre-wrap">
            <span className="inline-block">{label}</span>
            {text}
          </p>
        ),
      });
    };

    // 主诉
    pushTextSection('chiefComplaint', '主　　诉：', record.chiefComplaint || '', false);

    // 现病史
    pushTextSection('presentIllness', '现　病　史：', record.presentIllness || '', true);

    // 既往史
    pushTextSection('pastHistory', '既　往　史：', record.pastHistory || '', false);

    // 个人史
    pushTextSection('personalHistory', '个　人　史：', record.personalHistory || '', false);

    // 家族史
    pushTextSection('familyHistory', '家　族　史：', record.familyHistory || '', false);

    // 体格检查
    list.push({
      key: 'physicalExam',
      node: (
        <div>
          <p>
            <span className="inline-block">体 格 检 查：</span>
          </p>
          <p className="pl-10 whitespace-pre-wrap">
            {vitalSigns}
          </p>
          <p className="pl-10 whitespace-pre-wrap">
             神经精神检查：{neuroPsychItems.length > 0 ? '' : '未见明显异常'}
           </p>
           {neuroPsychItems.map((item) => (
             <div key={item.label} className="pl-16">
               <p className="whitespace-pre-wrap">
                 {item.label}：{item.items.join('、') || '未查'}
               </p>
               {item.notes && (
                 <p className="whitespace-pre-wrap text-[#4a5568] pl-8">
                   补充说明：{item.notes}
                 </p>
               )}
             </div>
           ))}
           {record.physicalExam.notes && (
             <p className="pl-10 whitespace-pre-wrap">
               补充说明：{record.physicalExam.notes}
             </p>
           )}
        </div>
      ),
    });

    // 辅助检查结果（按行去重，同名项保留完整名称版本）
    const dedupAuxExam = (text: string): string => {
      if (!text) return text;
      const lines = text.split('\n').filter((l) => l.trim());
      const seen = new Map<string, { name: string; line: string; nameLen: number }>();
      for (const line of lines) {
        const idx = line.indexOf('：');
        if (idx === -1) {
          seen.set(line, { name: line, line, nameLen: line.length });
          continue;
        }
        const name = line.slice(0, idx).trim();
        const shortKey = name.replace(/（.*?）/g, '').trim().toLowerCase();
        const existing = seen.get(shortKey);
        if (!existing || name.length > existing.nameLen) {
          seen.set(shortKey, { name, line, nameLen: name.length });
        }
      }
      return Array.from(seen.values()).map((v) => v.line).join('\n');
    };
    // 辅助检查结果：支持心理测评量表项显示扫码二维码
     const auxExamText = dedupAuxExam(record.auxiliaryExam) || '无';
     const auxExamLines = auxExamText.split('\n').filter((l) => l.trim());
     const auxScaleKeys = extractScaleKeysFromText(record.auxiliaryExam || '');
     list.push({
       key: 'auxiliaryExam',
       node: (
         <div className="record-section">
           <p>
             <span className="inline-block">辅助检查结果：</span>
           </p>
           <div className="pl-10 space-y-1">
             {auxExamLines.map((line, i) => (
               <p key={i} className="whitespace-pre-wrap indent-8">
                 {line}
               </p>
             ))}
              {auxScaleKeys.length > 0 && (
                <div className="flex items-center gap-4 mt-2 ml-6">
                  {(() => {
                    const params = new URLSearchParams({
                      scales: auxScaleKeys.join(','),
                    });
                    if (record.patientName) params.set('name', record.patientName);
                    if (record.gender) params.set('gender', record.gender);
                    if (record.age) params.set('age', String(record.age));
                    if (record.department) params.set('department', record.department);
                    const batchUrl = resolveAppUrl(
                      `/clinic/assessment-task?${params.toString()}`,
                    );
                   return (
                     <div className="text-center" style={{ width: '96px' }}>
                       <QRCodeSVG
                         value={batchUrl}
                         size={96}
                         level="M"
                         includeMargin={false}
                       />
                       <p
                         className="text-xs mt-1"
                         style={{ fontSize: '11px', lineHeight: 1.3 }}
                       >
                         扫码完成全部测评
                       </p>
                     </div>
                   );
                 })()}
               </div>
             )}
           </div>
         </div>
       ),
     });

    // 初步印象
    if (record.preliminaryDiagnoses.length > 0) {
      list.push({
        key: 'preliminaryDiagnoses',
        node: (
          <div>
            <p>
              {/* eslint-disable-next-line no-irregular-whitespace */}
              <span className="inline-block">初步印象：</span>
            </p>
            <div className="pl-10 space-y-0.5">
              {record.preliminaryDiagnoses.map((item, index) => (
                <p key={item.diseaseKey + index}>
                  {index + 1}. {getDiseaseName(item)}
                  {item.isSuspected && '（疑似）'}
                </p>
              ))}
            </div>
          </div>
        ),
      });
    }

    // 诊断
    if (record.diagnoses.length > 0) {
      list.push({
        key: 'diagnoses',
        node: (
          <div>
            <p>
              {/* eslint-disable-next-line no-irregular-whitespace */}
              <span className="inline-block">诊　　断：</span>
            </p>
            <div className="pl-10 space-y-0.5">
              {record.diagnoses.map((item, index) => (
                <p key={item.diseaseKey + index}>
                  {index + 1}. {getDiseaseName(item)}
                </p>
              ))}
            </div>
          </div>
        ),
      });
    }

    // 诊疗意见
    if (record.treatmentPlan.length > 0 || record.nonDrugTreatment || record.healthEducation) {
      list.push({
        key: 'treatment',
        node: (
          <div>
            <p>
              <span className="inline-block">诊 疗 意 见：</span>
            </p>
            <div className="pl-10 space-y-0.5">
              {record.treatmentPlan.length > 0 && (
                <>
                  {record.treatmentPlan.filter((t) => t.key !== 'psychological-assessment' && t.type !== 'surgery').length > 0 && (
                    <p>
                      治疗计划：{record.treatmentPlan
                        .filter((t) => t.key !== 'psychological-assessment' && t.type !== 'surgery')
                        .map((t) => (
                          <span
                            key={t.key}
                            className={t.refused ? 'text-[#c53030] line-through' : ''}
                          >
                            {t.name}{t.refused ? '（患者拒绝）' : ''}
                          </span>
                        ))
                        .reduce<ReactNode[]>((acc, el, i) => {
                          if (i > 0) acc.push(<span key={`sep-${i}`}>、</span>);
                          acc.push(el);
                          return acc;
                        }, [])}
                    </p>
                  )}
                  {record.treatmentPlan.filter((t) => t.type === 'surgery').length > 0 && (
                    <p>
                      手术：{record.treatmentPlan
                        .filter((t) => t.type === 'surgery')
                        .map((s) => {
                          const detailParts: string[] = [];
                          if (s.surgeryDate) detailParts.push(s.surgeryDate);
                          if (s.anesthesia) detailParts.push(s.anesthesia);
                          if (s.surgeon) detailParts.push(`术者：${resolveSurgeonName(s.surgeon)}`);
                          const baseText = detailParts.length > 0
                            ? `${s.name}（${detailParts.join('，')}）`
                            : s.name;
                          const displayText = s.refused
                            ? `（患者拒绝）${baseText}`
                            : baseText;
                          return (
                            <span
                              key={s.key}
                              className={s.refused ? 'text-[#c53030] line-through' : ''}
                            >
                              {displayText}
                            </span>
                          );
                        })
                        .reduce<ReactNode[]>((acc, el, i) => {
                          if (i > 0) acc.push(<span key={`sep-${i}`}>、</span>);
                          acc.push(el);
                          return acc;
                        }, [])}
                    </p>
                  )}
                  {(() => {
                    const psychItem = record.treatmentPlan.find((t) => t.key === 'psychological-assessment');
                    if (!psychItem?.details) return null;
                    const refused = psychItem.refused;
                    return (
                      <>
                        <p className={refused ? 'text-[#c53030] line-through' : ''}>
                          心理测评：
                          {psychItem.details ? convertScaleDetailsToChinese(psychItem.details) : ''}
                          {refused ? '（患者拒绝）' : ''}
                        </p>
                      {assessmentResults.length > 0 ? (
                        <div className="ml-10 mt-1 text-[#1a202c] text-sm space-y-0.5">
                          {assessmentResults.map((r) => {
                            const dateStr = r.createdAt
                              ? new Date(r.createdAt).toISOString().slice(0, 10)
                              : '';
                            return (
                              <div key={r.id}>
                                {r.scaleName}：总分{r.totalScore}，{r.resultLevel}，{dateStr}
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                      <div className="flex items-center gap-4 mt-2 ml-10">
                        {(() => {
                          const details = record.treatmentPlan.find((t) => t.key === 'psychological-assessment')?.details || '';
                           const scaleKeys = extractScaleKeysFromText(details);
                          if (scaleKeys.length === 0) return null;
                          const params2 = new URLSearchParams({
                            scales: scaleKeys.join(','),
                          });
                          if (record.patientName) params2.set('name', record.patientName);
                          if (record.gender) params2.set('gender', record.gender);
                          if (record.age) params2.set('age', String(record.age));
                          if (record.department) params2.set('department', record.department);
                          const batchUrl2 = resolveAppUrl(`/clinic/assessment-task?${params2.toString()}`);
                          return (
                            <div className="text-center" style={{ width: '96px' }}>
                              {assessmentResults.length === 0 && (
                                <p className="text-[#718096] text-sm mb-1">待测评</p>
                              )}
                              <QRCodeSVG
                                value={batchUrl2}
                                size={96}
                                level="M"
                                includeMargin={false}
                              />
                              <p className="text-xs mt-1" style={{ fontSize: '11px', lineHeight: 1.3 }}>
                                扫码完成全部测评
                              </p>
                            </div>
                          );
                        })()}
                       </div>
                     </>
                   );
                  })()}
                </>
              )}
              {record.nonDrugTreatment && (
                <p className="whitespace-pre-wrap">
                  {record.nonDrugTreatment}
                </p>
              )}
              {record.healthEducation && (
                <p className="whitespace-pre-wrap">
                  {record.healthEducation}
                </p>
              )}
            </div>
          </div>
        ),
      });
    }

    // Rx 处方
    if (record.prescriptions.length > 0) {
      list.push({
        key: 'prescriptions',
        node: (
          <div>
            <p>
              <span className="inline-block font-bold" style={{ fontFamily: 'Georgia, serif' }}>
                Rx：
              </span>
            </p>
            <div className="pl-6 space-y-1.5 mt-1">
              {record.prescriptions.map((p, index) => {
                const med = medications[p.drugKey];
                const genMed = GENERAL_MEDS_BY_KEY[p.drugKey];
                const display = formatPrescriptionDisplay(p, med);
                 const drugName = p.customName || med?.genericName || genMed?.name || getDrugDisplayName(p.drugKey);
                const nameLine = drugName
                  + (p.manufacturer ? `[${p.manufacturer}]` : '')
                  + (p.specLabel ? `[${p.specLabel}]` : '')
                  + ` X ${p.quantity || '1'}${p.specLabel && p.specLabel.includes('瓶') ? '瓶' : p.specLabel && p.specLabel.includes('支') ? '支' : p.specLabel && p.specLabel.includes('板') ? '板' : p.specLabel && p.specLabel.includes('袋') ? '袋' : '盒'}`;
                 return (
                   <div key={index}>
                     <p>
                       {index + 1}. {nameLine}
                     </p>
                     {p.remark && (
                       <p className="pl-6 text-[#4a5568] text-sm">
                         （{p.remark}）
                       </p>
                     )}
                     <p className="pl-6">
                       用法：{display.usageLine}
                     </p>
                   </div>
                 );
              })}
            </div>
          </div>
        ),
      });
    }

    return list;
  }, [record]);

  // 打印病历：打开独立打印窗口，完全不受原页面 CSS 影响
  const handlePrint = () => {
    if (!record) return;

    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      logger.warn('打印窗口被浏览器拦截');
      // 兜底：如果被拦截，回退到直接打印
      window.print();
      return;
    }

    const visitDateStr = formatVisitDate(record.visitDate);
    const printTimeStr = formatPrintTime();

    // 初步印象 HTML
    const preliminaryDiagnosesHtml = record.preliminaryDiagnoses.length > 0
      ? `<div class="section">
           <div class="section-label">初步印象：</div>
           <div class="section-body indent-list">
             ${record.preliminaryDiagnoses.map((item, index) => `
               <div>${index + 1}. ${getDiseaseName(item)}${item.isSuspected ? '（疑似）' : ''}</div>
             `).join('')}
           </div>
         </div>`
      : '';

    // 诊断列表 HTML
    const diagnosesHtml = record.diagnoses.length > 0
      ? `<div class="section">
           <div class="section-label">诊  断：</div>
           <div class="section-body indent-list">
             ${record.diagnoses.map((item, index) => `
               <div>${index + 1}. ${getDiseaseName(item)}</div>
             `).join('')}
           </div>
         </div>`
      : '';

    // 诊疗意见 HTML
    const treatmentItems: string[] = [];
    const nonSurgical = record.treatmentPlan.filter(
      (t) => t.key !== 'psychological-assessment' && t.type !== 'surgery',
    );
    if (nonSurgical.length > 0) {
      treatmentItems.push(
        `<div>治疗计划：${nonSurgical.map((t) => {
          const cls = t.refused ? ' class="refused-item"' : '';
          const suffix = t.refused ? '（患者拒绝）' : '';
          return `<span${cls}>${t.name}${suffix}</span>`;
        }).join('、')}</div>`,
      );
    }
    const surgeries = record.treatmentPlan.filter((t) => t.type === 'surgery');
    if (surgeries.length > 0) {
      treatmentItems.push(
        `<div>手术：${surgeries
          .map((s) => {
            const parts: string[] = [];
            if (s.surgeryDate) parts.push(s.surgeryDate);
            if (s.anesthesia) parts.push(s.anesthesia);
            if (s.surgeon) parts.push(`术者：${resolveSurgeonName(s.surgeon)}`);
            const base = parts.length > 0 ? `${s.name}（${parts.join('，')}）` : s.name;
            const display = s.refused ? `（患者拒绝）${base}` : base;
            const cls = s.refused ? ' class="refused-item"' : '';
            return `<span${cls}>${display}</span>`;
          })
          .join('、')}</div>`,
      );
    }
    if (record.nonDrugTreatment) {
      treatmentItems.push(
        `<div class="whitespace-pre-wrap">${record.nonDrugTreatment}</div>`,
      );
    }
    if (record.healthEducation) {
      treatmentItems.push(
        `<div class="whitespace-pre-wrap">${record.healthEducation}</div>`,
      );
    }

     // 心理测评 + 二维码 + 测评结果
     const psychItem = record.treatmentPlan.find(
       (t) => t.key === 'psychological-assessment',
     );
       let psychAssessmentHtml = '';
        let qrCodeHtml = '';
        if (psychItem?.details) {
          const details = convertScaleDetailsToChinese(psychItem.details);
          const psychRefused = psychItem.refused;
          const psychCls = psychRefused ? ' class="refused-item"' : '';
          const psychSuffix = psychRefused ? '（患者拒绝）' : '';
          // 测评结果追加
          let resultLines = '';
          if (assessmentResults.length > 0 && !psychRefused) {
            resultLines = assessmentResults
              .map((r) => {
                const dateStr = r.createdAt
                  ? new Date(r.createdAt).toISOString().slice(0, 10)
                  : '';
                return `<div class="psych-result-item">${r.scaleName}：总分${r.totalScore}，${r.resultLevel}，${dateStr}</div>`;
              })
              .join('');
          }

         // 识别量表
         const scaleKeys = extractScaleKeysFromText(details);

         // 生成二维码 SVG 字符串（嵌入心理测评条目内部，紧跟详情下方）
          if (scaleKeys.length > 0) {
            const printParams = new URLSearchParams({
              scales: scaleKeys.join(','),
            });
            if (record.patientName) printParams.set('name', record.patientName);
            if (record.gender) printParams.set('gender', record.gender);
            if (record.age) printParams.set('age', String(record.age));
            if (record.department) printParams.set('department', record.department);
            const batchUrl = resolveAppUrl(`/clinic/assessment-task?${printParams.toString()}`);
           const qrSvgString = renderToStaticMarkup(
             <QRCodeSVG
               value={batchUrl}
               size={80}
               level="M"
               includeMargin={false}
             />,
           );
           qrCodeHtml = `
              <div class="treatment-qr">
                ${qrSvgString}
                 <div class="treatment-qr-text">扫码完成全部测评</div>
              </div>
            `;
         }

          // 心理测评条目：详情 + 结果 + 二维码（二维码换行显示在文字下方左侧）
          psychAssessmentHtml = `<div><span${psychCls}>心理测评：${details}${psychSuffix}</span>${resultLines ? `<div class="psych-results">${resultLines}</div>` : ''}<div class="qr-line-break">${qrCodeHtml}</div></div>`;
       }

     // 处方 HTML
    const prescriptionHtml = record.prescriptions.length > 0
      ? `<div class="section">
             <div class="rx-label">Rx:</div>
           <div class="section-body prescription-list">
             ${record.prescriptions.map((p, index) => {
               const med = medications[p.drugKey];
               const display = formatPrescriptionDisplay(p, med);
                const drugName = p.customName || med?.genericName || GENERAL_MEDS_BY_KEY[p.drugKey]?.name || getDrugDisplayName(p.drugKey);
                 const nameLine = drugName
                   + (p.manufacturer ? `[${p.manufacturer}]` : '')
                   + (p.specLabel ? `[${p.specLabel}]` : '')
                   + ` X ${p.quantity || '1'}${p.specLabel && p.specLabel.includes('瓶') ? '瓶' : p.specLabel && p.specLabel.includes('支') ? '支' : p.specLabel && p.specLabel.includes('板') ? '板' : p.specLabel && p.specLabel.includes('袋') ? '袋' : '盒'}`;
               return `
                  <div class="rx-item">
                    <div>${index + 1}. ${nameLine}</div>
                    ${p.remark ? `<div class="rx-remark">（${p.remark}）</div>` : ''}
                    <div class="rx-usage">用法：${display.usageLine}</div>
                  </div>
                `;
             }).join('')}
           </div>
         </div>`
      : '';

    // 纯文本段落
    const textSection = (label: string, text: string, indent: boolean): string => {
      if (!text) return '';
      const cls = indent ? 'section-body indent-text' : 'section-body';
      return `<div class="section">
        <div class="section-label">${label}</div>
        <div class="${cls} whitespace-pre-wrap">${text}</div>
      </div>`;
    };

    // 体格检查
    const neuroPsychHtmlItems = [
      { label: '意识', items: record.physicalExam.consciousness, notes: record.physicalExam.consciousnessNotes },
      { label: '定向力', items: record.physicalExam.orientation, notes: record.physicalExam.orientationNotes },
      { label: '感知觉', items: record.physicalExam.perception, notes: record.physicalExam.perceptionNotes },
      { label: '思维', items: record.physicalExam.thinking, notes: record.physicalExam.thinkingNotes },
      { label: '情感', items: record.physicalExam.emotion, notes: record.physicalExam.emotionNotes },
      { label: '认知功能', items: record.physicalExam.cognition, notes: record.physicalExam.cognitionNotes },
      { label: '意志行为', items: record.physicalExam.behavior, notes: record.physicalExam.behaviorNotes },
    ].filter((item) => item.items.length > 0 || item.notes);

    const neuroPsychHtml = neuroPsychHtmlItems.length > 0
      ? neuroPsychHtmlItems.map((item) => `
        <div class="neuro-item">
          <div>${item.label}：${item.items.join('、') || '未查'}</div>
          ${item.notes ? `<div class="neuro-notes">补充说明：${item.notes}</div>` : ''}
        </div>`).join('')
      : '<div>未见明显异常</div>';

    const vitalSigns = record.physicalExam.general
      ? `一般状况：${record.physicalExam.general}`
      : '心率：80次/分；血压：120/80mmHg；呼吸：18次/分；脉搏：80次/分';

    const physicalExamHtml = `<div class="section">
      <div class="section-label">体 格 检 查：</div>
      <div class="section-body indent-text">
        <div>${vitalSigns}</div>
        <div class="neuro-section">神经精神检查：</div>
        <div class="neuro-list">${neuroPsychHtml}</div>
        ${record.physicalExam.notes ? `<div class="total-notes">补充说明：${record.physicalExam.notes}</div>` : ''}
      </div>
    </div>`;

    // 医生签名（支持多医生 MDT）——右对齐，三列 grid，单行紧凑布局
    const printDoctorNames = (record.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    const printDisplayDoctors = printDoctorNames.length > 0 ? printDoctorNames : ['乐可'];
     const signaturesHtml = `<div class="signatures-row">
       <div class="signatures-wrap">
         <div class="signatures-grid">
           ${printDisplayDoctors
              .map((name: string, idx: number) => {
                const sigUrl = resolveSignatureUrl(name);
                const sigAbsUrl = sigUrl.startsWith('data:')
                  ? sigUrl
                  : new URL(sigUrl, window.location.href).href;
                const hasSig = resolveHasSignature(name);
               const visible = signatureVisible[name] !== false;
               const showSig = hasSig && visible;
               const total = printDisplayDoctors.length;
                const lastRowCount = total % 3 === 0 ? 3 : total % 3;
                const isLastRow = idx >= total - lastRowCount;
                const colStart = (3 - lastRowCount + 1) + (idx - (total - lastRowCount));
                const itemStyle = isLastRow && total % 3 !== 0 ? `grid-column-start: ${colStart};` : '';
                return `
                  <div class="signature-item" style="${itemStyle}">
                    <span class="sig-label">医师签名：</span>
                    <span class="sig-name">${name}</span>
                     ${showSig
                       ? `<span class="sig-image-box">
                           <img src="${sigAbsUrl}" class="signature-img" alt="${name} 签名"/>
                         </span>`
                       : `<span class="signature-blank"></span>`
                     }
                  </div>`;
             })
             .join('')}
         </div>
       </div>
     </div>`;

    const dedupAuxExam = (text: string): string => {
      if (!text) return text;
      const lines = text.split('\n').filter((l) => l.trim());
      const seen = new Map<string, { name: string; line: string; nameLen: number }>();
      for (const line of lines) {
        const idx = line.indexOf('：');
        if (idx === -1) {
          seen.set(line, { name: line, line, nameLen: line.length });
          continue;
        }
        const name = line.slice(0, idx).trim();
        const shortKey = name.replace(/（.*?）/g, '').trim().toLowerCase();
        const existing = seen.get(shortKey);
        if (!existing || name.length > existing.nameLen) {
          seen.set(shortKey, { name, line, nameLen: name.length });
        }
      }
       return Array.from(seen.values()).map((v) => v.line).join('\n');
     };

     // 辅助检查量表二维码：统一放到诊疗意见区域，不放抬头
     const auxExamPrintText = dedupAuxExam(record.auxiliaryExam) || '无';
     const auxExamScaleKeys = extractScaleKeysFromText(record.auxiliaryExam || '');
     let auxExamQrHtml = '';
     if (auxExamScaleKeys.length > 0 && !qrCodeHtml) {
       // 诊疗意见处没有心理测评二维码时，辅助检查的量表二维码放到诊疗意见区
       const auxBatchUrl = resolveAppUrl(
         `/clinic/assessment-task?scales=${auxExamScaleKeys.join(',')}`,
       );
       const auxQrSvg = renderToStaticMarkup(
         <QRCodeSVG value={auxBatchUrl} size={80} level="M" includeMargin={false} />,
       );
       auxExamQrHtml = `
          <div class="treatment-qr">
            ${auxQrSvg}
            <div class="treatment-qr-text">扫码完成全部测评</div>
          </div>
        `;
     }

     // 诊疗意见中的二维码：心理测评二维码已嵌入 psychAssessmentHtml 内部（紧跟详情下方）
     // 辅助检查二维码仅在没有心理测评时放在诊疗意见区底部
     const hasTreatmentContent = treatmentItems.length > 0 || psychAssessmentHtml || !!auxExamQrHtml;
     const treatmentHtml = hasTreatmentContent
       ? `<div class="section">
            <div class="section-label">诊 疗 意 见：</div>
            <div class="section-body indent-list">
              ${treatmentItems.join('')}
              ${psychAssessmentHtml}
              ${qrCodeHtml ? '' : auxExamQrHtml}
            </div>
          </div>`
       : '';

      const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${record.recordNo}</title>
  <style>
     @page {
       size: A4 portrait;
       margin: 15mm 18mm;
     }
     * {
       box-sizing: border-box;
     }
     html, body {
       margin: 0;
       padding: 0;
       height: auto;
       min-height: auto;
     }
     body {
       font-family: "SimSun", "宋体", "PingFang SC", "Microsoft YaHei", sans-serif;
       font-size: 10.5pt;
       line-height: 1.6;
       color: #1a202c;
       -webkit-print-color-adjust: exact;
       print-color-adjust: exact;
       background: #fff;
     }
    /* 抬头 */
    .record-header {
      margin-bottom: 4px;
      break-after: avoid;
      page-break-after: avoid;
      position: relative;
    }
    .hospital-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
    }
    .hospital-logo {
      height: 70px;
      width: 70px;
      flex-shrink: 0;
      border-radius: 50%;
      object-fit: cover;
    }
    .hospital-text {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .hospital-name {
      font-size: 24pt;
      font-weight: bold;
      color: #1a202c;
      line-height: 1.2;
      margin: 0;
    }
    .hospital-en {
      font-size: 10pt;
      color: #4a5568;
      letter-spacing: 0.12em;
      font-family: Georgia, serif;
      margin-top: 4px;
      line-height: 1.2;
      text-align: center;
    }
    .header-qr {
      position: absolute;
      top: 0;
      right: 0;
      text-align: center;
    }
    .header-qr svg {
      width: 70px;
      height: 70px;
      display: block;
    }
    .header-qr-text {
      font-size: 8pt;
      color: #4a5568;
      margin-top: 2px;
      letter-spacing: 0.05em;
    }
    .record-title {
      text-align: center;
      font-size: 18pt;
      font-weight: bold;
      letter-spacing: 0.3em;
      color: #1a202c;
      margin-top: 8px;
    }
    /* 患者信息 */
    .patient-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      font-size: 10pt;
      line-height: 1.3;
      padding: 3px 0;
      border-top: 1px solid #2d3748;
      border-bottom: 1px solid #2d3748;
    }
    .patient-row.second {
      border-top: none;
    }
    .patient-row span {
      white-space: normal;
      word-break: break-all;
      line-height: 1.5;
    }
    .patient-row .dept-cell {
      flex: 1;
      min-width: 0;
      white-space: normal;
      word-break: break-all;
      overflow-wrap: break-word;
      line-height: 1.5;
    }
    .patient-extra {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 2px 16px;
      font-size: 10pt;
      line-height: 1.5;
      padding: 4px 0;
      border-bottom: 1px solid #2d3748;
    }
    .patient-extra .full-width {
      grid-column: 1 / -1;
    }
    /* section — 默认允许跨页，但标题不与正文分离 */
     .section {
       margin-bottom: 6px;
       page-break-inside: auto;
       break-inside: auto;
     }
     .section-label,
     .section > div:first-child {
       page-break-after: avoid;
       break-after: avoid;
     }
     .section-label {
       font-weight: normal;
       color: #1a202c;
       display: inline-block;
       margin-bottom: 2px;
     }
     h1, h2, h3, h4 {
       page-break-after: avoid;
       break-after: avoid;
       page-break-inside: avoid;
       break-inside: avoid;
     }
     table {
       page-break-inside: avoid;
       break-inside: avoid;
     }
    .section-body {
      font-size: 10.5pt;
      color: #1a202c;
      line-height: 1.35;
    }
    .indent-text {
      text-indent: 2em;
    }
    .indent-list {
      padding-left: 2em;
    }
    /* 列表条目内不拆分 */
    .indent-list > div {
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    /* 处方 */
    .rx-label {
      font-weight: bold;
      font-size: 12pt;
      margin: 3px 0 1px 0;
      font-family: Georgia, serif;
    }
    .prescription-list {
      padding-left: 1.5em;
    }
    .rx-item {
      margin-bottom: 2px;
    }
    .rx-usage {
      padding-left: 2em;
    }
    .rx-remark {
      padding-left: 2em;
      color: #4a5568;
      font-size: 10.5pt;
    }
    .neuro-list {
      padding-left: 1.5em;
    }
    .neuro-item {
      margin-bottom: 2px;
    }
    .neuro-notes {
      padding-left: 2em;
      color: #4a5568;
      font-size: 10.5pt;
    }
    .total-notes {
      margin-top: 4px;
      font-style: italic;
    }
    /* 患者拒绝项目 */
    .refused-item {
      color: #c53030;
      text-decoration: line-through;
    }
     /* 签名 —— 外层右对齐，内层 grid 3 列紧凑布局，从右向左填充 */
     .signatures-row {
       margin-top: 12px;
       margin-bottom: 4px;
       page-break-inside: avoid;
       break-inside: avoid;
       display: flex;
       justify-content: flex-end;
       width: 100%;
     }
     .signatures-wrap {
       display: inline-block;
       text-align: left;
     }
       .signatures-grid {
         display: grid;
         grid-template-columns: repeat(3, 270px);
         gap: 2px 16px;
         align-items: center;
         justify-content: end;
       }
       .signature-item {
         display: grid;
         grid-template-columns: 68px 46px 150px;
         gap: 0 6px;
         align-items: center;
         width: 270px;
       }
      .sig-label {
        font-size: 10.5pt;
        color: #1a202c;
        text-align: right;
        height: 26px;
        line-height: 26px;
      }
      .sig-name {
        font-size: 10.5pt;
        color: #1a202c;
        font-weight: 600;
        text-align: center;
        height: 26px;
        line-height: 26px;
      }
       .sig-image-box {
         display: flex;
         align-items: center;
         justify-content: flex-start;
         height: 26px;
         min-width: 0;
       }
       .signature-img {
         display: block;
         max-width: 100%;
         max-height: 100%;
         width: auto;
         height: auto;
         object-fit: contain;
         flex-shrink: 1;
         vertical-align: middle;
         transform: none;
         border: none;
         border-bottom: none;
         background: transparent;
         filter: none;
       }
     .sig-e-label {
       font-size: 8pt;
       color: #999;
       flex-shrink: 0;
     }
     .signature-blank {
       display: inline-block;
       width: 100px;
       height: 24px;
       vertical-align: middle;
       border-bottom: none;
       border: none;
     }
     .psych-results {
       padding-left: 2em;
       margin-top: 2px;
     }
      .psych-result-item {
        padding: 1px 0;
        color: #1a202c;
      }
    /* 避免孤行 */
    p {
      orphans: 2;
      widows: 2;
      margin: 0;
    }
    .whitespace-pre-wrap {
      white-space: pre-wrap;
    }
     /* 二维码换行容器：确保在文字下方单独一行左对齐 */
     .qr-line-break {
       display: block;
       margin-top: 6px;
       text-align: left;
     }
     /* 心理测评二维码：诊疗意见左下角，左对齐单独一行 */
     .treatment-qr {
       display: inline-block;
       vertical-align: top;
       text-align: center;
       margin-right: 12px;
       margin-top: 4px;
       margin-bottom: 2px;
     }
    .treatment-qr svg {
      width: 64px;
      height: 64px;
      display: block;
    }
    .treatment-qr-text {
      font-size: 9pt;
      color: #4a5568;
      margin-top: 2px;
    }
  </style>
</head>
<body>
  <div class="record-header">
    <div class="hospital-row">
      <img src="${nailongEmblem}" class="hospital-logo" alt="医院院徽" />
      <div class="hospital-text">
        <div class="hospital-name">奶龙国第一人民医院</div>
        <div class="hospital-en">NAILONG FIRST PEOPLE'S HOSPITAL</div>
      </div>
    </div>
     <div class="record-title">门（急）诊病历</div>
  </div>

  <div class="patient-row">
    <span>姓名：${record.patientName || '____________'}</span>
    <span>年龄：${record.age ? formatAge(record.age, '') : '________'}</span>
    <span style="white-space: nowrap;">性别：${record.gender || '____'}</span>
    <span>登记号：${record.recordNo}</span>
  </div>
  <div class="patient-extra">
    <span>就诊方式：${record.visitMethod || '____________'}</span>
    <span>查体合作度：${record.cooperation || '____________'}</span>
    <span>职业：${record.occupation || '____________'}</span>
    <span>民族：${record.ethnicity || '____________'}</span>
    <span>籍贯：${record.nativePlace || '____________'}</span>
    <span class="full-width">住址：${record.address || '________________________________________'}</span>
  </div>
    <div class="patient-row second">
      <span class="dept-cell">就诊科室：${getDepartmentDisplay(record.department, record.departments)}门诊</span>
      <span>就诊日期：${visitDateStr}</span>
    </div>

  ${textSection('主　　诉：', record.chiefComplaint, true)}
  ${textSection('现　病　史：', record.presentIllness, true)}
  ${textSection('既　往　史：', record.pastHistory, true)}
  ${textSection('个　人　史：', record.personalHistory, true)}
  ${textSection('家　族　史：', record.familyHistory, true)}
  ${physicalExamHtml}
   ${textSection('辅助检查结果：', auxExamPrintText || '无', true)}
  ${preliminaryDiagnosesHtml}
  ${diagnosesHtml}
  ${treatmentHtml}
     ${prescriptionHtml}

     ${signaturesHtml}
   </body>
 </html>
    `;

    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();

    // 等待内容和字体加载后打印
    const tryPrint = (): void => {
      if (printWin.closed) return;
      try {
        printWin.focus();
        printWin.print();
      } catch (e) {
        logger.warn('打印窗口打印失败', e);
      }
    };

    // 等一帧让 DOM 渲染，再等字体
    let onloadTimer: ReturnType<typeof setTimeout> | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let hasPrinted = false;

    const cleanupAndClose = (): void => {
      if (onloadTimer) {
        clearTimeout(onloadTimer);
        onloadTimer = null;
      }
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      try {
        printWin.removeEventListener('afterprint', closeAfterPrint);
      } catch (_e) {
        // ignore
      }
      try {
        printWin.close();
      } catch (_e) {
        // ignore
      }
    };

    // 打印完成后关闭窗口
    const closeAfterPrint = (): void => {
      if (hasPrinted) return;
      hasPrinted = true;
      cleanupAndClose();
    };
    printWin.addEventListener('afterprint', closeAfterPrint);

    printWin.onload = () => {
      onloadTimer = setTimeout(tryPrint, 300);
    };
    // 兜底：onload 可能因资源问题不触发
    fallbackTimer = setTimeout(() => {
      if (!printWin.closed) {
        tryPrint();
      }
    }, 1500);
  };

   const preloadImagesToDataUrl = async (root: HTMLElement): Promise<void> => {
     const imgs = root.querySelectorAll('img');
     const promises: Promise<void>[] = [];
     imgs.forEach((img: HTMLImageElement) => {
       if (!img.src || img.src.startsWith('data:')) return;
       promises.push(
         fetch(img.src)
           .then((res) => res.blob())
           .then((blob) => new Promise<string>((resolve, reject) => {
             const reader = new FileReader();
             reader.onload = () => resolve(reader.result as string);
             reader.onerror = reject;
             reader.readAsDataURL(blob);
           }))
           .then((dataUrl: string) => {
             img.src = dataUrl;
             if (img.srcset) img.srcset = '';
           })
           .catch((err: unknown) => {
             logger.warn('预加载图片失败，跳过该图', img.src, err);
           })
       );
     });
     await Promise.all(promises);
   };

   const handleExportImage = async (): Promise<void> => {
     const node = printRef.current;
     if (!node) return;
     setExporting(true);
     setExportError(null);

     const parentNode = node.parentNode;
     const nextSibling = node.nextSibling;
     const prevStyle = node.getAttribute('style') || '';

     const overlay = document.createElement('div');
     overlay.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;';
     const loadingText = document.createElement('div');
     loadingText.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:14px;color:#4a5568;z-index:100000;';
     loadingText.textContent = '正在生成图片...';
     document.body.appendChild(overlay);
     document.body.appendChild(loadingText);

     try {
       overlay.appendChild(node);
       node.style.setProperty('display', 'block', 'important');
       node.style.setProperty('position', 'relative', 'important');
       node.style.setProperty('left', 'auto', 'important');
       node.style.setProperty('top', 'auto', 'important');
       node.style.setProperty('visibility', 'visible', 'important');
       node.style.setProperty('opacity', '1', 'important');
       node.style.setProperty('z-index', '1', 'important');
       node.style.setProperty('pointer-events', 'none', 'important');
       node.style.setProperty('clip-path', 'none', 'important');
       node.style.setProperty('max-width', 'none', 'important');
       node.style.setProperty('transform', 'none', 'important');
       node.style.setProperty('filter', 'none', 'important');
       node.style.setProperty('height', 'auto', 'important');
       node.style.setProperty('overflow', 'visible', 'important');
       node.style.setProperty('width', '210mm', 'important');
       node.style.setProperty('padding', '18mm 18mm', 'important');
       node.style.setProperty('margin', '0', 'important');
       node.style.setProperty('background-color', '#ffffff', 'important');
       node.style.setProperty('box-sizing', 'border-box', 'important');
       node.style.setProperty('color', '#1a202c', 'important');

       if (typeof document !== 'undefined' && document.fonts) {
         try {
           await document.fonts.ready;
         } catch (fontErr: unknown) {
           logger.warn('等待字体加载失败', fontErr);
         }
       }

       await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
       await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
       await new Promise<void>((resolve) => setTimeout(resolve, 200));

       if (!node.innerText || node.innerText.trim().length < 5) {
         logger.warn('导出图片前检测到内容为空，再等 300ms 重试');
         await new Promise<void>((resolve) => setTimeout(resolve, 300));
       }

       const width = node.offsetWidth;
       const height = node.offsetHeight;
       if (width < 100 || height < 100) {
         throw new Error(`容器尺寸异常: ${width}x${height}`);
       }

       loadingText.textContent = '正在处理图片资源...';
       try {
         await preloadImagesToDataUrl(node);
       } catch (imgErr: unknown) {
         logger.warn('图片预加载部分失败，继续导出', imgErr);
       }

       const pixelRatio = Math.min(2, width > 0 ? 2480 / width : 2);
       const options = {
         backgroundColor: '#ffffff',
         cacheBust: false,
         pixelRatio,
         imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
         onImageErrorHandler: (event: Event) => {
           logger.warn('导出图片时图片加载失败', event);
         },
       };

       let dataUrl = '';
       let lastError: unknown = null;
       try {
         dataUrl = await toPng(node, options);
       } catch (firstErr: unknown) {
         lastError = firstErr;
         logger.warn('导出图片首次失败，用 pixelRatio=1.5 降级重试', firstErr);
         await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
         try {
           dataUrl = await toPng(node, { ...options, pixelRatio: 1.5 });
         } catch (secondErr: unknown) {
           lastError = secondErr;
           logger.warn('导出图片降级重试也失败，最后用 skipAutoScale 尝试', secondErr);
           try {
             dataUrl = await toPng(node, {
               ...options,
               pixelRatio: 1,
               skipAutoScale: true,
               skipFonts: true,
             });
           } catch (thirdErr: unknown) {
             lastError = thirdErr;
             logger.error('导出图片所有重试均失败', thirdErr);
             throw thirdErr;
           }
         }
       }

       if (!dataUrl || dataUrl.length < 1000) {
         throw new Error('导出图片数据为空或过小');
       }

        const fullImg = document.createElement('img');
        await new Promise<void>((resolveImg, rejectImg) => {
          fullImg.onload = () => resolveImg();
          fullImg.onerror = () => rejectImg(new Error('图片加载失败，无法分页'));
          fullImg.src = dataUrl;
        });

        const imgWidth = fullImg.naturalWidth;
        const imgHeight = fullImg.naturalHeight;
        const pageHeight = Math.round(imgWidth * (297 / 210));
        const paddingY = Math.round(imgWidth * (18 / 210));
        const paddingX = Math.round(imgWidth * (15 / 210));
        const contentHeight = pageHeight - paddingY * 2;
        const contentWidth = imgWidth - paddingX * 2;

        const workCanvas = document.createElement('canvas');
        workCanvas.width = imgWidth;
        workCanvas.height = imgHeight;
        const workCtx = workCanvas.getContext('2d');
        if (!workCtx) throw new Error('Canvas 上下文创建失败');
        workCtx.drawImage(fullImg, 0, 0);

        const isBlankRow = (y: number): boolean => {
          if (y < 0 || y >= imgHeight) return true;
          try {
            const rowData = workCtx.getImageData(paddingX, y, contentWidth, 1).data;
            for (let i = 0; i < rowData.length; i += 4) {
              const r = rowData[i];
              const g = rowData[i + 1];
              const b = rowData[i + 2];
              const a = rowData[i + 3];
              if (a > 10 && (r < 250 || g < 250 || b < 250)) {
                return false;
              }
            }
            return true;
          } catch {
            return false;
          }
        };

        const findBreakPoint = (startY: number, targetEndY: number): number => {
          if (targetEndY >= imgHeight) return imgHeight;
          let y = Math.min(targetEndY, imgHeight - 1);
          const minY = startY + Math.round(contentHeight * 0.6);
          let foundBlank = false;
          let bestBlank = y;
          let run = 0;
          const minBlankRun = Math.max(3, Math.round(imgWidth * 0.003));
          while (y >= minY) {
            if (isBlankRow(y)) {
              run += 1;
              if (run >= minBlankRun && !foundBlank) {
                bestBlank = y + 1;
                foundBlank = true;
                break;
              }
            } else {
              run = 0;
            }
            y -= 1;
          }
          if (foundBlank) return bestBlank;
          return targetEndY;
        };

        const pageBreaks: Array<{ start: number; end: number }> = [];
        let currentStart = 0;
        let safety = 0;
        while (currentStart < imgHeight && safety < 100) {
          safety += 1;
          const rawEnd = currentStart + contentHeight;
          if (rawEnd >= imgHeight) {
            pageBreaks.push({ start: currentStart, end: imgHeight });
            break;
          }
          const breakY = findBreakPoint(currentStart, rawEnd);
          if (breakY <= currentStart) {
            pageBreaks.push({ start: currentStart, end: Math.min(currentStart + contentHeight, imgHeight) });
            currentStart += contentHeight;
          } else {
            pageBreaks.push({ start: currentStart, end: breakY });
            currentStart = breakY;
          }
        }

        const totalPages = pageBreaks.length;

        loadingText.textContent = `正在生成第 1 / ${totalPages} 页...`;

        for (let pageIdx = 0; pageIdx < totalPages; pageIdx += 1) {
          const { start: srcStartY, end: srcEndY } = pageBreaks[pageIdx];
          const actualHeight = srcEndY - srcStartY;

          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = imgWidth;
          pageCanvas.height = pageHeight;
          const ctx = pageCanvas.getContext('2d');
          if (!ctx) throw new Error('Canvas 上下文创建失败');

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, imgWidth, pageHeight);

          let destY = paddingY;
          if (pageIdx === 0) {
            destY = paddingY;
          }

          ctx.drawImage(
            fullImg,
            0, srcStartY, imgWidth, actualHeight,
            0, destY, imgWidth, actualHeight,
          );

          const pageDataUrl = pageCanvas.toDataURL('image/png');
          const pageLink = document.createElement('a');
          const pageNum = pageIdx + 1;
          pageLink.download = `第${pageNum}张A4.png`;
          pageLink.href = pageDataUrl;
          document.body.appendChild(pageLink);
          pageLink.click();
          document.body.removeChild(pageLink);

          if (pageIdx < totalPages - 1) {
            loadingText.textContent = `正在生成第 ${pageIdx + 2} / ${totalPages} 页...`;
          }

          if (pageIdx < totalPages - 1) {
            await new Promise<void>((r) => setTimeout(r, 300));
          }
        }
     } catch (e: unknown) {
       logger.error('导出图片失败', e);
       let errMsg = '导出图片失败，请稍后重试或使用打印功能保存';
       if (e instanceof Error && e.message) {
         errMsg = `导出失败：${e.message}`;
       }
       setExportError(errMsg);
     } finally {
       if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
       if (loadingText.parentNode) loadingText.parentNode.removeChild(loadingText);
       node.setAttribute('style', prevStyle);
       if (parentNode) {
         if (nextSibling) {
           parentNode.insertBefore(node, nextSibling);
         } else {
           parentNode.appendChild(node);
         }
       }
       setExporting(false);
     }
   };

   // 导出 Word 文档：结构与屏幕显示一致
   const handleExportWord = async (): Promise<void> => {
     if (!record) return;
     setExporting(true);
     setExportError(null);
     try {
       const children: (Paragraph | Table)[] = [];

       // ========== 医院名称 + 标题 ==========
       children.push(
         new Paragraph({
           alignment: AlignmentType.CENTER,
           children: [
             new TextRun({
               text: '奶龙国第一人民医院',
               bold: true,
               size: 48,
               color: '1a202c',
             }),
           ],
           spacing: { after: 60 },
         }),
       );
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: '奶龙国第一人民医院',
                size: 24,
                color: '4a5568',
                font: 'SimSun',
              }),
            ],
            spacing: { after: 200 },
         }),
       );

       // 大标题：门（急）诊病历
       children.push(
         new Paragraph({
           alignment: AlignmentType.CENTER,
           heading: HeadingLevel.HEADING_1,
           children: [
             new TextRun({
               text: '门（急）诊病历',
               bold: true,
               size: 48,
             }),
           ],
           spacing: { after: 80 },
           border: {
             bottom: { style: BorderStyle.SINGLE, size: 12, color: '2d3748' },
           },
         }),
       );

       // ========== 患者信息行 ==========
       const infoRow1 = new TableRow({
         children: [
           new TableCell({
             width: { size: 25, type: WidthType.PERCENTAGE },
             children: [
               new Paragraph({
                 children: [new TextRun({ text: `姓名：${record.patientName || '____________'}` })],
               }),
             ],
           }),
           new TableCell({
             width: { size: 25, type: WidthType.PERCENTAGE },
             children: [
               new Paragraph({
                  children: [new TextRun({ text: `年龄：${record.age ? formatAge(record.age, '') : '________'}` })],
               }),
             ],
           }),
           new TableCell({
             width: { size: 25, type: WidthType.PERCENTAGE },
             children: [
               new Paragraph({
                 children: [new TextRun({ text: `性别：${record.gender || '____'}` })],
               }),
             ],
           }),
           new TableCell({
             width: { size: 25, type: WidthType.PERCENTAGE },
             children: [
               new Paragraph({
                 children: [new TextRun({ text: `登记号：${record.recordNo || ''}` })],
               }),
             ],
           }),
         ],
       });

        const deptText = getDepartmentDisplay(record.department, record.departments);
        const infoRow2 = new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              columnSpan: 2,
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `科别：${deptText || '__________'}` })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              columnSpan: 2,
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `就诊日期：${formatVisitDate(record.visitDate || '')}` })],
                }),
              ],
            }),
          ],
        });

         // ========== 患者扩展信息行 ==========
         const infoRow3 = new TableRow({
          children: [
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `就诊方式：${record.visitMethod || '__________'}` })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `查体合作度：${record.cooperation || '__________'}` })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `职业：${record.occupation || '__________'}` })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: '' })],
                }),
              ],
            }),
          ],
        });

        const infoRow4 = new TableRow({
          children: [
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `民\u3000\u3000族：${record.ethnicity || '__________'}` })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              columnSpan: 2,
              children: [
                new Paragraph({
                   children: [new TextRun({ text: `籍\u3000\u3000\u3000贯：${record.nativePlace || '____________________'}` })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: '' })],
                }),
              ],
            }),
          ],
        });

        const infoRow5 = new TableRow({
          children: [
            new TableCell({
              width: { size: 100, type: WidthType.PERCENTAGE },
              columnSpan: 4,
              children: [
                new Paragraph({
                  children: [new TextRun({ text: `住址：${record.address || '________________________________________'}` })],
                }),
              ],
            }),
          ],
        });

        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            layout: TableLayoutType.FIXED,
             rows: [infoRow1, infoRow2, infoRow3, infoRow4, infoRow5],
             borders: {
               top: { style: BorderStyle.SINGLE, size: 8, color: '2d3748' },
               bottom: { style: BorderStyle.SINGLE, size: 8, color: '2d3748' },
              left: { style: BorderStyle.NONE, size: 0 },
              right: { style: BorderStyle.NONE, size: 0 },
              insideHorizontal: { style: BorderStyle.NONE, size: 0 },
              insideVertical: { style: BorderStyle.NONE, size: 0 },
            },
          }),
        );

        children.push(new Paragraph({ spacing: { after: 120 } }));

        // ========== 五史
       const addTextSection = (label: string, text: string, indent = true): void => {
         children.push(
           new Paragraph({
             children: [
               new TextRun({ text: label, bold: false }),
               new TextRun({ text: text || '无', break: indent ? 0 : 0 }),
             ],
             spacing: { after: 60, line: 360 },
             indent: indent ? { firstLine: convertInchesToTwip(0.3) } : undefined,
           }),
         );
       };

       addTextSection('主　　诉：', record.chiefComplaint || '', false);
       addTextSection('现　病　史：', record.presentIllness || '无');
       addTextSection('既　往　史：', record.pastHistory || '无', false);
       addTextSection('个　人　史：', record.personalHistory || '无', false);
       addTextSection('家　族　史：', record.familyHistory || '无', false);

       // ========== 体格检查 ==========
       const neuroPsychWordItems = [
         { label: '意识', items: record.physicalExam.consciousness, notes: record.physicalExam.consciousnessNotes },
         { label: '定向力', items: record.physicalExam.orientation, notes: record.physicalExam.orientationNotes },
         { label: '感知觉', items: record.physicalExam.perception, notes: record.physicalExam.perceptionNotes },
         { label: '思维', items: record.physicalExam.thinking, notes: record.physicalExam.thinkingNotes },
         { label: '情感', items: record.physicalExam.emotion, notes: record.physicalExam.emotionNotes },
         { label: '认知功能', items: record.physicalExam.cognition, notes: record.physicalExam.cognitionNotes },
         { label: '意志行为', items: record.physicalExam.behavior, notes: record.physicalExam.behaviorNotes },
       ].filter((item) => item.items.length > 0 || item.notes);

       const vitalSigns = record.physicalExam.general
         ? `一般状况：${record.physicalExam.general}`
         : '心率：80次/分；血压：120/80mmHg；呼吸：18次/分；脉搏：80次/分';

       children.push(
         new Paragraph({
           children: [new TextRun({ text: '体 格 检 查：' })],
           spacing: { after: 40 },
         }),
       );
       children.push(
         new Paragraph({
           children: [new TextRun({ text: vitalSigns })],
           spacing: { after: 40, line: 360 },
           indent: { firstLine: convertInchesToTwip(0.3) },
         }),
       );
       children.push(
         new Paragraph({
           children: [new TextRun({ text: '神经精神检查：' })],
           spacing: { after: 40, line: 360 },
           indent: { firstLine: convertInchesToTwip(0.3) },
         }),
       );
       if (neuroPsychWordItems.length === 0) {
         children.push(
           new Paragraph({
             children: [new TextRun({ text: '未见明显异常' })],
             spacing: { after: 40, line: 360 },
             indent: { left: convertInchesToTwip(0.6) },
           }),
         );
       } else {
         neuroPsychWordItems.forEach((item) => {
           children.push(
             new Paragraph({
               children: [new TextRun({ text: `${item.label}：${item.items.join('、') || '未查'}` })],
               spacing: { after: 20, line: 360 },
               indent: { left: convertInchesToTwip(0.6) },
             }),
           );
           if (item.notes) {
             children.push(
               new Paragraph({
                 children: [new TextRun({ text: `补充说明：${item.notes}`, color: '666666' })],
                 spacing: { after: 20, line: 360 },
                 indent: { left: convertInchesToTwip(0.9) },
               }),
             );
           }
         });
       }
        if (record.physicalExam.notes) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: `补充说明：${record.physicalExam.notes}` })],
              spacing: { after: 60, line: 360 },
              indent: { firstLine: convertInchesToTwip(0.3) },
            }),
          );
        }

       // ========== 辅助检查 ==========
       if (record.auxiliaryExam) {
         children.push(
           new Paragraph({
             children: [new TextRun({ text: '辅 助 检 查：' })],
             spacing: { after: 40 },
           }),
         );
         record.auxiliaryExam.split('\n').filter((l) => l.trim()).forEach((line) => {
           children.push(
             new Paragraph({
               children: [new TextRun({ text: line })],
               spacing: { after: 40, line: 360 },
               indent: { firstLine: convertInchesToTwip(0.3) },
             }),
           );
         });
       }

       // ========== 初步印象 ==========
       if (record.preliminaryDiagnoses.length > 0) {
         children.push(
           new Paragraph({
             children: [new TextRun({ text: '初步印象：' })],
             spacing: { after: 40 },
           }),
         );
         record.preliminaryDiagnoses.forEach((d, idx) => {
           const name = getDiseaseName(d);
           const suffix = d.isSuspected ? '（疑似）' : '';
           children.push(
             new Paragraph({
               children: [new TextRun({ text: `${idx + 1}. ${name}${suffix}` })],
               spacing: { after: 40, line: 360 },
               indent: { firstLine: convertInchesToTwip(0.3) },
             }),
           );
         });
       }

       // ========== 诊断 ==========
       if (record.diagnoses.length > 0) {
         children.push(
           new Paragraph({
             children: [new TextRun({ text: '诊　　断：' })],
             spacing: { after: 40 },
           }),
         );
         record.diagnoses.forEach((d, idx) => {
           const name = getDiseaseName(d);
           children.push(
             new Paragraph({
               children: [new TextRun({ text: `${idx + 1}. ${name}` })],
               spacing: { after: 40, line: 360 },
               indent: { firstLine: convertInchesToTwip(0.3) },
             }),
           );
         });
       }

       // ========== 治疗计划 ==========
       const nonSurgeryPlans = record.treatmentPlan.filter(
         (t) => t.key !== 'psychological-assessment' && t.type !== 'surgery',
       );
       if (nonSurgeryPlans.length > 0) {
         children.push(
           new Paragraph({
             children: [
               new TextRun({ text: '治疗计划：' }),
               ...nonSurgeryPlans.flatMap((t, idx) => {
                 const runs: TextRun[] = [];
                 if (idx > 0) runs.push(new TextRun({ text: '、' }));
                 const suffix = t.refused ? '（患者拒绝）' : '';
                 runs.push(new TextRun({ text: `${t.name}${suffix}` }));
                 return runs;
               }),
             ],
             spacing: { after: 60, line: 360 },
           }),
         );
       }

       // ========== 手术 ==========
       const surgeryItems = record.treatmentPlan.filter((t) => t.type === 'surgery');
       if (surgeryItems.length > 0) {
         children.push(
           new Paragraph({
             children: [
               new TextRun({ text: '手术：' }),
               ...surgeryItems.flatMap((s, idx) => {
                 const runs: TextRun[] = [];
                 if (idx > 0) runs.push(new TextRun({ text: '、' }));
                 const parts: string[] = [];
                 if (s.surgeryDate) parts.push(s.surgeryDate);
                 if (s.anesthesia) parts.push(s.anesthesia);
                 if (s.surgeon) parts.push(`术者：${resolveSurgeonName(s.surgeon)}`);
                 const base = parts.length > 0 ? `${s.name}（${parts.join('，')}）` : s.name;
                 const display = s.refused ? `（患者拒绝）${base}` : base;
                 runs.push(new TextRun({ text: display }));
                 return runs;
               }),
             ],
             spacing: { after: 60, line: 360 },
           }),
         );
       }

       if (record.nonDrugTreatment) {
         children.push(
           new Paragraph({
             children: [new TextRun({ text: record.nonDrugTreatment })],
             spacing: { after: 60, line: 360 },
             indent: { firstLine: convertInchesToTwip(0.3) },
           }),
         );
       }

       if (record.healthEducation) {
         children.push(
           new Paragraph({
             children: [new TextRun({ text: record.healthEducation })],
             spacing: { after: 60, line: 360 },
             indent: { firstLine: convertInchesToTwip(0.3) },
           }),
         );
       }

       // ========== Rx 处方 ==========
       if (record.prescriptions.length > 0) {
         children.push(
           new Paragraph({
             children: [
               new TextRun({
                 text: 'Rx：',
                 bold: true,
                 font: 'Georgia',
               }),
             ],
             spacing: { before: 120, after: 60 },
           }),
         );
         record.prescriptions.forEach((p, index) => {
           const med = medications[p.drugKey];
           const display = formatPrescriptionDisplay(p, med);
            const drugName = p.customName || med?.genericName || GENERAL_MEDS_BY_KEY[p.drugKey]?.name || getDrugDisplayName(p.drugKey);
           const unit = p.specLabel && p.specLabel.includes('瓶') ? '瓶'
             : p.specLabel && p.specLabel.includes('支') ? '支'
             : p.specLabel && p.specLabel.includes('板') ? '板'
             : p.specLabel && p.specLabel.includes('袋') ? '袋'
             : '盒';
           const nameLine = drugName
             + (p.manufacturer ? `[${p.manufacturer}]` : '')
             + (p.specLabel ? `[${p.specLabel}]` : '')
             + ` X ${p.quantity || '1'}${unit}`;
           children.push(
             new Paragraph({
               children: [new TextRun({ text: `${index + 1}. ${nameLine}` })],
               spacing: { after: 20, line: 360 },
               indent: { left: convertInchesToTwip(0.3) },
             }),
           );
           if (p.remark) {
             children.push(
               new Paragraph({
                 children: [new TextRun({ text: `（${p.remark}）`, color: '666666' })],
                 spacing: { after: 20, line: 360 },
                 indent: { left: convertInchesToTwip(0.6) },
               }),
             );
           }
           children.push(
             new Paragraph({
               children: [new TextRun({ text: `用法：${display.usageLine}` })],
               spacing: { after: 60, line: 360 },
               indent: { left: convertInchesToTwip(0.6) },
             }),
           );
         });
       }

       // ========== 医师签名栏 ==========
       children.push(
         new Paragraph({
           alignment: AlignmentType.RIGHT,
           children: [
             new TextRun({ text: '医师签名：__________' }),
           ],
           spacing: { before: 360, after: 0 },
         }),
       );

       // ========== 构建文档 ==========
       const doc = new Document({
         sections: [
           {
             properties: {
               page: {
                 size: {
                   width: convertInchesToTwip(8.27), // A4 width
                   height: convertInchesToTwip(11.69), // A4 height
                 },
                 margin: {
                   top: convertInchesToTwip(1), // 2.54cm ≈ 1in
                   bottom: convertInchesToTwip(0.79), // 2cm
                   left: convertInchesToTwip(0.79), // 2cm
                   right: convertInchesToTwip(0.79), // 2cm
                 },
               },
             },
             children,
           },
         ],
       });

       const blob = await Packer.toBlob(doc);
       const url = URL.createObjectURL(blob);
       const link = document.createElement('a');
       link.href = url;
       link.download = `病历单_${record.recordNo || ''}.docx`;
       document.body.appendChild(link);
       link.click();
       document.body.removeChild(link);
       URL.revokeObjectURL(url);
     } catch (e: unknown) {
       logger.error('导出Word失败', e);
       setExportError('导出Word失败，请稍后重试');
     } finally {
       setExporting(false);
     }
   };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafbfc]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-16 text-center">
          <p className="text-[#718096] text-base">加载中...</p>
        </div>
      </div>
    );
  }

  if (!record || errorType) {
    let title = '未找到该病历';
    let subtitle = '该病历可能已被删除或不存在';
    let actionLabel = '返回我的病历';
    let showLogin = false;

    if (errorType === 'unauthorized') {
      title = '请先登录后查看';
      subtitle = '登录后可查看您保存的云端病历';
      actionLabel = '去登录';
      showLogin = true;
    } else if (errorType === 'serverError') {
      title = '加载失败';
      subtitle = '服务器暂时不可用，请稍后重试';
      actionLabel = '返回我的病历';
    }

    return (
      <div className="min-h-screen bg-[#f0f7ff]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-16 text-center">
          <div className="bg-white border border-[#bee3f8] rounded-[2px] p-10 inline-block">
            <AlertCircle className="w-12 h-12 text-[#bee3f8] mx-auto mb-4" />
            <p className="text-[#4a5568] text-base mb-2" style={{ fontFamily: '"SimSun", "宋体", serif' }}>
              {title}
            </p>
            <p className="text-[#a0aec0] text-sm mb-6">
              {subtitle}
            </p>
            {showLogin ? (
              <button
                onClick={() => navigate('/user/login')}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#3182ce] text-white text-sm rounded-[2px] hover:bg-[#2c5282] transition-colors"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <LogIn className="w-4 h-4" />
                {actionLabel}
              </button>
            ) : (
              <button
                onClick={() => navigate('/clinic/my-records')}
                className="mt-4 text-black text-sm hover:underline"
              >
              {actionLabel}
            </button>
           )}
          </div>
         </div>
       </div>
     );
   }

   const visitDateFormatted = formatVisitDate(record.visitDate);

   // 抬头 + 患者信息
  const headerNode = (
    <div>
      <div className="relative">
        <div className="flex items-center justify-center">
          <div className="flex items-center gap-3">
             <Image
               src={nailongEmblem}
               alt="医院院徽"
               className="rounded-full object-cover"
               style={{ height: '70px', width: '70px' }}
             />
            <div>
              <h1
                className="font-bold leading-tight"
                style={{
                  fontSize: '30px',
                  color: '#1a202c',
                }}
              >
                奶龙国第一人民医院
              </h1>
              <p
                className="leading-tight mt-1 whitespace-nowrap"
                style={{
                  fontSize: '12px',
                  color: '#4a5568',
                  letterSpacing: '0.14em',
                  fontFamily: 'Georgia, serif',
                  textAlign: 'center',
                }}
              >
                NAILONG FIRST PEOPLE'S HOSPITAL
              </p>
            </div>
          </div>
        </div>

        {/* 中间大标题 */}
        <div className="text-center mt-3">
          <h2
            className="font-bold tracking-[0.3em]"
            style={{
              fontSize: '24px',
              color: '#1a202c',
            }}
          >
            门（急）诊病历
          </h2>
        </div>
      </div>

      {/* 患者信息第一行 */}
      <div
        className="mt-2 py-1.5 border-t border-b"
        style={{ borderColor: '#2d3748' }}
      >
        <div className="flex items-center justify-between text-sm">
          <span>
            姓名：{record.patientName || '____________'}
          </span>
          <span>
             年龄：{record.age ? formatAge(record.age, '') : '________'}
          </span>
          <span>
            性别：{record.gender || '____'}
          </span>
          <span>
            登记号：{record.recordNo}
          </span>
        </div>
      </div>

       {/* 患者信息第二行：扩展信息 */}
       <div
         className="py-1.5 border-b"
         style={{ borderColor: '#2d3748' }}
       >
         <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-sm">
           <span>就诊方式：{record.visitMethod || '____________'}</span>
           <span>查体合作度：{record.cooperation || '____________'}</span>
           <span>职业：{record.occupation || '____________'}</span>
             <span>民{'\u3000\u3000'}族：{record.ethnicity || '____________'}</span>
             <span>籍{'\u3000\u3000\u3000'}贯：{record.nativePlace || '____________'}</span>
           <span className="col-span-2">住址：{record.address || '________________________________________'}</span>
         </div>
       </div>

       {/* 患者信息第三行：科室 + 就诊日期 */}
      <div
        className="py-1.5 border-b"
        style={{ borderColor: '#2d3748' }}
      >
        <div className="flex justify-between items-start text-sm gap-3">
          <span className="flex-1 min-w-0 break-all whitespace-normal leading-relaxed">就诊科室：{getDepartmentDisplay(record.department, record.departments)}门诊</span>
          <span className="flex-shrink-0">就诊日期：{visitDateFormatted}</span>
        </div>
      </div>
    </div>
  );

  const pageStyle: CSSProperties = {
    ...RECORD_TEXT_STYLE,
    position: 'relative',
    width: `${PAGE_WIDTH_MM}mm`,
    minHeight: `${PAGE_HEIGHT_MM}mm`,
    padding: `${PAGE_PADDING_TOP_MM}mm ${PAGE_PADDING_SIDE_MM}mm ${PAGE_PADDING_BOTTOM_MM}mm ${PAGE_PADDING_SIDE_MM}mm`,
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '100%',
  };

  return (
    <ErrorBoundary
      fallback={
        <div className="min-h-screen bg-[#f7fafc] flex items-center justify-center p-6">
          <div className="bg-white rounded-lg shadow-sm p-6 max-w-md text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#1a202c] mb-2">
              页面加载异常
            </h2>
            <p className="text-sm text-[#4a5568] mb-5">
              数据格式不兼容或加载失败，请返回列表重试
            </p>
            <Link
              to="/clinic/my-records"
              className="inline-flex items-center justify-center h-9 px-4 bg-[#3182ce] text-white rounded text-sm hover:bg-[#2b6cb0]"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              返回病历列表
            </Link>
          </div>
        </div>
      }
    >
      <div className="min-h-screen bg-[#f0f7ff] print:bg-white">
       {/* 顶部操作栏（打印时隐藏） */}
       <div className="bg-[#2c5282] text-white sticky top-0 z-10 print:hidden shadow-sm">
         <div className="max-w-[960px] mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <Link
                 to="/hospital"
                 onClick={(e) => {
                   try {
                     // 正常 React Router 导航
                   } catch (err: unknown) {
                     logger.warn('导航跳转异常', err);
                     e.preventDefault();
                     navigate('/hospital');
                   }
                 }}
                 className="text-white/70 hover:text-white flex items-center gap-1 text-sm transition-colors"
               >
                 ← 返回医院导航
               </Link>
              <span className="text-white/30">|</span>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-1 text-white/90 hover:text-white transition-colors text-sm"
                aria-label="返回"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">返回</span>
              </button>
              <span className="text-sm text-white/70">
               病历号：{record.recordNo}
             </span>
           </div>
           <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                 <button
                  onClick={() => {
                    const allOn = displayDoctors.every(
                      (n: string) => signatureVisible[n],
                    );
                    const next: Record<string, boolean> = {};
                    for (const name of displayDoctors) {
                      next[name] = !allOn;
                    }
                    setSignatureVisible(next);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors"
                >
                  {displayDoctors.every((n: string) => signatureVisible[n])
                    ? '取消全部签名'
                    : '全部电子签名'}
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white border border-white/30 rounded-[2px] hover:bg-white/10 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <button
                 onClick={handleExportImage}
                 disabled={exporting}
                 className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-[#3182ce] border border-white/20 rounded-[2px] hover:bg-[#2a6bb0] transition-colors disabled:opacity-60"
               >
                 <Download className="w-4 h-4" />
                 {exporting ? '导出中...' : '导出图片'}
               </button>
                 <button
                  onClick={handleExportWord}
                  disabled={exporting}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-[#3182ce] border border-white/20 rounded-[2px] hover:bg-[#2a6bb0] transition-colors disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  导出Word
                </button>
             </div>
            {exportError && (
              <span className="text-xs text-[#c53030]">{exportError}</span>
            )}
          </div>
        </div>
      </div>

      {/* A4 病历单（流式单页）- 屏幕端展示，打印时隐藏 */}
       <main className="py-6 md:py-8 px-4 print:hidden">
         <div
           ref={recordRef}
           className="record-pages-container mx-auto flex flex-col items-center"
           style={{ width: `${PAGE_WIDTH_MM}mm`, maxWidth: '100%' }}
         >
           <div
             className="a4-page bg-white shadow-md print:shadow-none border border-[#bee3f8] print:border-0"
             style={pageStyle}
           >
             {headerNode}

             <div
               style={{
                 display: 'flex',
                 flexDirection: 'column',
                 gap: `${SECTION_GAP_PX}px`,
                 marginTop: `${HEADER_GAP_PX}px`,
               }}
             >
               {sections.map((section) => (
                 <div
                   key={section.key}
                   className="record-section"
                   style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
                 >
                   {section.node}
                 </div>
               ))}
                 {/* 医师签名：grid 3列右对齐，单行紧凑，可点击切换 */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginTop: '16px',
                        paddingTop: '8px',
                        marginBottom: '12px',
                        breakInside: 'avoid',
                        pageBreakInside: 'avoid',
                      }}
                    >
                    <div
                       style={{
                         display: 'grid',
                         gridTemplateColumns: 'repeat(3, 270px)',
                         gap: '2px 16px',
                         alignItems: 'center',
                         justifyContent: 'end',
                       }}
                     >
                       {displayDoctors.map((name: string, idx: number) => {
                         const hasSig = resolveHasSignature(name);
                         const visible = signatureVisible[name] !== false;
                         const showSig = hasSig && visible;
                          const total = displayDoctors.length;
                          const lastRowCount = total % 3 === 0 ? 3 : total % 3;
                          const isLastRow = idx >= total - lastRowCount;
                          const colStart = (3 - lastRowCount + 1) + (idx - (total - lastRowCount));
                          return (
                             <div
                               key={name}
                               role="button"
                               tabIndex={0}
                               aria-label={`${name} 签名，点击${showSig ? '隐藏' : '显示'}`}
                               onClick={() => toggleSignature(name)}
                               onKeyDown={(e) => {
                                 if (e.key === 'Enter' || e.key === ' ') {
                                   e.preventDefault();
                                   toggleSignature(name);
                                 }
                               }}
                               style={{
                                 display: 'grid',
                                 gridTemplateColumns: '68px 46px 150px',
                                 gap: '0 6px',
                                 alignItems: 'center',
                                 whiteSpace: 'nowrap',
                                 height: '40px',
                                 lineHeight: 1,
                                 cursor: 'pointer',
                                 userSelect: 'none',
                                 padding: '0 2px',
                                 borderRadius: '2px',
                                 border: '1px dashed transparent',
                                 transition: 'border-color 0.15s, background-color 0.15s',
                                 width: '270px',
                                ...(isLastRow && total % 3 !== 0 ? { gridColumnStart: colStart } : {}),
                             }}
                               onMouseEnter={(e) => {
                                 e.currentTarget.style.borderColor = '#cbd5e0';
                                 e.currentTarget.style.backgroundColor = '#f7fafc';
                               }}
                               onMouseLeave={(e) => {
                                 e.currentTarget.style.borderColor = 'transparent';
                                 e.currentTarget.style.backgroundColor = 'transparent';
                               }}
                             >
                               <span
                                 style={{
                                   fontSize: '13px',
                                   color: '#1a202c',
                                   textAlign: 'right',
                                 }}
                               >
                                 医师签名：
                               </span>
                               <span
                                 style={{
                                   fontSize: '13px',
                                   color: '#1a202c',
                                   fontWeight: 600,
                                   textAlign: 'center',
                                 }}
                               >
                                 {name}
                               </span>
                               {showSig ? (
                                   <span
                                       style={{
                                         display: 'flex',
                                         alignItems: 'center',
                                         justifyContent: 'flex-start',
                                         height: '36px',
                                         pointerEvents: 'none',
                                         minWidth: 0,
                                         flexShrink: 1,
                                       }}
                                     >
                                      <Image
                                        src={resolveSignatureUrl(name)}
                                        alt={`${name} 签名`}
                                        style={{
                                          display: 'block',
                                          maxWidth: '100%',
                                          maxHeight: '36px',
                                          width: 'auto',
                                          height: 'auto',
                                          objectFit: 'contain',
                                          flexShrink: 1,
                                          backgroundColor: 'transparent',
                                          transform: 'none',
                                          border: 'none',
                                          borderBottom: 'none',
                                          pointerEvents: 'none',
                                        }}
                                     />
                                    <span
                                      style={{
                                        fontSize: '10px',
                                        color: '#999',
                                        marginLeft: '2px',
                                        flexShrink: 0,
                                      }}
                                    >
                                      （电子签名）
                                    </span>
                                  </span>
                               ) : (
                                 <span
                                   style={{
                                     display: 'inline-block',
                                     width: '100%',
                                     height: '24px',
                                     verticalAlign: 'middle',
                                     borderBottom: 'none',
                                   }}
                                 />
                               )}
                             </div>
                           );
                         })}
                       </div>
                    </div>
              </div>
           </div>
         </div>

          {/* 底部说明 */}
          <div className="max-w-[210mm] mx-auto mt-4 text-center text-xs text-[#a0aec0]">
            <p>
              本病历由「模拟门诊」生成。
              <Link
                to="/clinic"
                 className="text-black hover:underline ml-1"
              >
                再体验一次 →
              </Link>
            </p>
          </div>
        </main>

       {/* 打印/导出专用流式容器：屏幕端隐藏，供 html-to-image 导出长图使用 */}
         <div
           ref={printRef}
           aria-hidden="true"
           style={{
             ...RECORD_TEXT_STYLE,
             display: 'none',
             position: 'absolute',
             top: 0,
             left: 0,
             width: '210mm',
             padding: '18mm 18mm',
             boxSizing: 'border-box',
             backgroundColor: '#ffffff',
             visibility: 'hidden',
             pointerEvents: 'none',
             zIndex: -1,
             height: 0,
             overflow: 'hidden',
           }}
         >
          {headerNode}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: `${SECTION_GAP_PX}px`,
              marginTop: `${HEADER_GAP_PX}px`,
            }}
          >
            {sections.map((section) => (
              <div key={`export-${section.key}`}>
                {section.node}
              </div>
            ))}
          </div>
           {/* 医师签名：grid 3列右对齐，单行紧凑布局 */}
           <div
               style={{
                 display: 'flex',
                 justifyContent: 'flex-end',
                 marginTop: '12px',
                 paddingTop: '8px',
               }}
             >
                 <div
                   style={{
                     display: 'grid',
                     gridTemplateColumns: 'repeat(3, 270px)',
                     gap: '2px 16px',
                     alignItems: 'center',
                     justifyContent: 'end',
                   }}
                 >
                    {displayDoctors.map((name: string, idx: number) => {
                      const hasSig = resolveHasSignature(name);
                      const visible = signatureVisible[name] !== false;
                     const showSig = hasSig && visible;
                     const total = displayDoctors.length;
                     const isSecondRow = total >= 4 && total <= 5 && idx >= 3;
                     const secondRowCount = total - 3;
                 const colStart = idx - total + 4;
                     return (
                       <div
                         key={name}
                         style={{
                           display: 'grid',
                           gridTemplateColumns: '68px 46px 150px',
                           gap: '0 6px',
                           alignItems: 'center',
                           whiteSpace: 'nowrap',
                           height: '40px',
                           lineHeight: 1,
                           direction: 'ltr',
                           width: '270px',
                           ...(isSecondRow && total <= 5 ? { gridColumnStart: colStart } : {}),
                         }}
                       >
                        <span
                          style={{
                            fontSize: '13px',
                            color: '#1a202c',
                            textAlign: 'right',
                          }}
                        >
                          医师签名：
                        </span>
                        <span
                          style={{
                            fontSize: '13px',
                            color: '#1a202c',
                            fontWeight: 600,
                            textAlign: 'center',
                          }}
                        >
                          {name}
                        </span>
                        {showSig ? (
                         <span
                             style={{
                               display: 'flex',
                               alignItems: 'center',
                               justifyContent: 'flex-start',
                               height: '36px',
                               minWidth: 0,
                               flexShrink: 1,
                             }}
                           >
                               <Image
                                 src={resolveSignatureUrl(name)}
                                 alt={`${name} 签名`}
                                 style={{
                                   display: 'block',
                                   maxWidth: '100%',
                                   maxHeight: '36px',
                                   width: 'auto',
                                   height: 'auto',
                                   flexShrink: 1,
                                   objectFit: 'contain',
                                   backgroundColor: 'transparent',
                                   transform: 'none',
                                   border: 'none',
                                   borderBottom: 'none',
                                 }}
                               />
                             <span
                               style={{
                                 fontSize: '10px',
                                 color: '#999',
                                 marginLeft: '2px',
                                 flexShrink: 0,
                               }}
                             >
                               （电子签名）
                             </span>
                           </span>
                        ) : (
                          <span
                            style={{
                              display: 'inline-block',
                              width: '100%',
                              height: '24px',
                              verticalAlign: 'middle',
                              borderBottom: 'none',
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
             </div>
          </div>
      </div>
      </ErrorBoundary>
  );
};

export default ClinicRecordPage;
