import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Save,
  Printer,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  X,
  FolderOpen,
  File,
  User,
  BedDouble,
  Home,
  CheckCircle2,
  Clock,
  Stethoscope,
  Scissors,
  ClipboardList,
  HeartPulse,
  UserCheck,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { ScrollArea } from '@client/src/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@client/src/components/ui/tooltip';
import { Badge } from '@client/src/components/ui/badge';
import { Separator } from '@client/src/components/ui/separator';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  getAllGlobalPatients as readPatients,
  syncGlobalPatientsFromApi,
  type GlobalPatient,
} from '@client/src/utils/patient-store';
import { toast } from 'sonner';
import { listDocumentRecords } from '@client/src/api/his';
import { listDocRecords } from '@client/src/api/emr-docs';
import { searchAssessments } from '@client/src/api';
import { aiChat, getAiHealth, type AiMessage } from '@client/src/api/ai';
import { sanitizeNarrativeIdentity, dedupeNarrativeBlocks } from '@client/src/utils/ai-doc-writer';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import { docTemplates } from '@client/src/data/doc-templates';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { generateFullDocumentHtml } from '@client/src/utils/doc-template-html';
import { saveDocRecord, getDocRecord } from '@client/src/utils/doc-storage';
import RichTextEditor from '@client/src/components/RichTextEditor';

interface TemplateGroup {
  key: string;
  name: string;
  icon: React.ReactNode;
  templates: TemplateItem[];
}

interface TemplateItem {
  key: string;
  name: string;
  type: string;
}

interface RecordItem {
  id: string;
  docId?: string;
  templateName: string;
  templateKey: string;
  patientName: string;
  status: 'draft' | 'completed';
  updatedAt: string;
}

const TEMPLATE_GROUPS: TemplateGroup[] = [
  {
    key: 'inpatient',
    name: '住院病人病历',
    icon: <Home size={14} />,
    templates: [
      { key: 'ip_overview', name: '住院病案首页', type: 'inpatient' },
      { key: 'ip_admission', name: '入院记录', type: 'inpatient' },
      { key: 'ip_discharge', name: '出院记录', type: 'inpatient' },
      { key: 'ip_death', name: '死亡记录', type: 'inpatient' },
      { key: 'ip_24h_in_out', name: '24小时入出院记录', type: 'inpatient' },
    ],
  },
  {
    key: 'admission',
    name: '入院记录',
    icon: <FileText size={14} />,
    templates: [
      { key: 'admission_note', name: '入院记录', type: 'admission' },
      { key: 'admission_again', name: '再次入院记录', type: 'admission' },
      { key: 'admission_24h', name: '24小时内入院记录', type: 'admission' },
    ],
  },
  {
    key: 'course',
    name: '病程记录',
    icon: <ScrollText size={14} />,
    templates: [
      { key: 'course_daily', name: '日常病程记录', type: 'course' },
      { key: 'course_first', name: '首次病程记录', type: 'course' },
      { key: 'course_superior', name: '上级医师查房记录', type: 'course' },
      { key: 'course_difficult', name: '疑难病例讨论记录', type: 'course' },
      { key: 'course_preop', name: '术前小结', type: 'course' },
      { key: 'course_postop', name: '术后首次病程记录', type: 'course' },
      { key: 'course_rescue', name: '抢救记录', type: 'course' },
    ],
  },
  {
    key: 'surgery',
    name: '手术记录',
    icon: <Scissors size={14} />,
    templates: [
      { key: 'surgery_record', name: '手术记录', type: 'surgery' },
      { key: 'surgery_apply', name: '手术申请单', type: 'surgery' },
      { key: 'surgery_safety', name: '手术安全核查表', type: 'surgery' },
    ],
  },
  {
    key: 'discharge',
    name: '出院记录',
    icon: <ClipboardList size={14} />,
    templates: [
      { key: 'discharge_summary', name: '出院记录', type: 'discharge' },
      { key: 'discharge_death', name: '死亡记录', type: 'discharge' },
      { key: 'discharge_24h', name: '24小时内出院记录', type: 'discharge' },
    ],
  },
  {
    key: 'nursing',
    name: '护理表单',
    icon: <HeartPulse size={14} />,
    templates: [
      { key: 'nursing_admission', name: '入院护理评估单', type: 'nursing' },
      { key: 'nursing_record', name: '护理记录单', type: 'nursing' },
      { key: 'nursing_temp', name: '体温单', type: 'nursing' },
      { key: 'nursing_execute', name: '医嘱执行单', type: 'nursing' },
    ],
  },
];


export default function EmrWorkbenchPage() {
  const navigate = useNavigate();
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(() => typeof window !== 'undefined' && window.innerWidth < 900);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('admission_note');
  const [selectedGroupName, setSelectedGroupName] = useState<string>('入院记录');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [selectedRecordIds, setSelectedRecordIds] = useState<Set<string>>(new Set());
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(['inpatient', 'admission', 'course', 'surgery', 'discharge', 'nursing'])
  );
  const [patients, setPatients] = useState<GlobalPatient[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const currentDocRef = useRef<{ id: string | number; name: string } | null>(null);
  /* 线上环境 HM 演示站没有桥接脚本：等待握手超时后自动切到内置富文本内核，
     保证云端也能选本院 309 份文书、编辑、保存、打印，而不是一个空编辑器。 */
  const [bridgeReady, setBridgeReady] = useState(false);
  const [nativeMode, setNativeMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    const host = window.location.hostname;
    const queryNative = new URLSearchParams(window.location.search).get('native') === '1';
    // 线上没有可用的 HMEditor 桥接时直接用内置内核；本地仍优先用 3071 源码编辑器
    return queryNative || host !== 'localhost' && host !== '127.0.0.1';
  });
  const [nativeHtml, setNativeHtml] = useState('');
  const [nativeDocName, setNativeDocName] = useState('');
  const autoDocId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('doc') || '' : '';
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const aiContextHtmlRef = useRef('');
  const aiCtxRidRef = useRef('');
  /** 该患者全部已保存病历 + 测评结果，AI 撰写时作为既往资料一并送入 */
  const aiPatientHistoryRef = useRef('');
  const [aiHistoryLoading, setAiHistoryLoading] = useState(false);
  const [aiHistoryStats, setAiHistoryStats] = useState({ docs: 0, assessments: 0 });
  const nativeDocRef = useRef<{ id: string | number; name: string } | null>(null);
  const topBarHeight = 56;
  /* 本地端直接使用本机已下载的 HM Editor 源码（3071 本地演示页）；线上环境保留官方演示站兜底 */
  const isLocalHost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const editorSrc = isLocalHost
    ? 'http://127.0.0.1:3071/hmEditor/demo/index.html'
    : 'https://editor.huimei.com/#/demo';

  useEffect(() => {
    const applyPatients = () => {
      const pts = readPatients();
      const ipPts = pts.filter((p) => p.patientType === '住院');
      const opPts = pts.filter((p) => p.patientType !== '住院');
      const patientKey = (p: GlobalPatient) => `${p.name || ''}|${p.gender || ''}|${p.age ?? ''}`;
      const inpatientKeys = new Set(ipPts.map(patientKey));
      const seenIds = new Set<string>();
      const deduped = [...ipPts, ...opPts].filter((p) => {
        if (!p.id || seenIds.has(p.id)) return false;
        if (!ipPts.includes(p) && inpatientKeys.has(patientKey(p))) return false;
        seenIds.add(p.id);
        return true;
      });
      setPatients(deduped.slice(0, 20));
      if (deduped.length > 0) {
        setSelectedPatientId((ipPts[0] || deduped[0]).id);
      }
    };
    applyPatients();
    void syncGlobalPatientsFromApi().catch(() => undefined).then(applyPatients);
  }, []);

  useEffect(() => {
    let alive = true;
    getAiHealth()
      .then((h) => { if (alive) setAiEnabled(Boolean(h?.enabled)); })
      .catch(() => { if (alive) setAiEnabled(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let active = true;
    listDocumentRecords({ page: 1, pageSize: 200 })
      .then((res) => {
        if (!active) return;
        const mapTemplateKey = (typeNameRaw: unknown) => {
          const typeName = typeof typeNameRaw === 'string' ? typeNameRaw : '';
          if (typeName.includes('入院')) return 'admission_note';
          if (typeName.includes('首次病程')) return 'course_first';
          if (typeName.includes('病案首页')) return 'ip_overview';
          if (typeName.includes('出院')) return 'discharge_summary';
          return 'admission_note';
        };
        setRecords((res?.items ?? []).map((item) => ({
          id: item.id,
          templateName: item.typeName || '未命名文书',
          templateKey: mapTemplateKey(item.typeName),
          patientName: item.patientName,
          status: 'completed' as const,
          updatedAt: item.createdAt ? item.createdAt.slice(0, 16).replace('T', ' ') : '—',
        })));
      })
      .catch(() => { if (active) setRecords([]); });
    return () => { active = false; };
  }, []);

  const currentTemplate = useMemo(() => {
    for (const g of TEMPLATE_GROUPS) {
      const t = g.templates.find((t) => t.key === selectedTemplateKey);
      if (t) return t;
    }
    return null;
  }, [selectedTemplateKey]);

  const bridgeTemplates = useMemo(
    () => docTemplates.map((t) => ({ id: String(t.id), cat: t.cat, name: t.name })),
    []
  );

  const currentPatient = useMemo(
    () => patients.find((pt) => pt.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const dutyDoctorName = useMemo(() => {
    try {
      const raw = window.localStorage.getItem('his_duty_doctor');
      if (raw) {
        const saved = JSON.parse(raw) as { name?: string };
        if (saved?.name?.trim()) return saved.name.trim();
      }
    } catch {
      // 值班医生缓存不可用时使用默认医生
    }
    return DEFAULT_DOCTORS[0]?.name || '乐可';
  }, []);

  const patientBridgeInfo = useMemo(() => {
    if (!currentPatient) return {};
    const outpatientNo = currentPatient.outpatientNo || currentPatient.outpatientNos?.[0] || '';
    const primaryNo = currentPatient.patientType === '门诊'
      ? (outpatientNo || currentPatient.patientNo)
      : (currentPatient.inpatientNo || outpatientNo || currentPatient.patientNo);
    return {
      name: currentPatient.name,
      gender: currentPatient.gender,
      age: String(currentPatient.age ?? ''),
      department: currentPatient.department,
      dept: currentPatient.department,
      ward: currentPatient.ward,
      bedNo: currentPatient.bedNo,
      inpatientNo: currentPatient.inpatientNo || primaryNo,
      outpatientNo,
      patientNo: primaryNo,
      patientType: currentPatient.patientType,
      diagnosis: currentPatient.diagnosis,
      admissionDate: currentPatient.admissionDate,
      dischargeDate: currentPatient.dischargeDate,
      visitDate: currentPatient.admissionDate,
      idCard: currentPatient.idCard,
      phone: currentPatient.phone,
      address: currentPatient.address,
      doctorName: (currentPatient as { doctor?: string }).doctor || dutyDoctorName,
    };
  }, [currentPatient, dutyDoctorName]);

  const openTemplateInRichEditor = (tpl: { id: number; name: string }) => {
    const full = docTemplates.find((item) => item.id === tpl.id);
    if (!full) return;
    currentDocRef.current = { id: full.id, name: full.name };
    const richPatient = {
      name: patientBridgeInfo.name,
      gender: patientBridgeInfo.gender,
      age: patientBridgeInfo.age,
      dept: patientBridgeInfo.dept || patientBridgeInfo.department,
      department: patientBridgeInfo.department || patientBridgeInfo.dept,
      ward: patientBridgeInfo.ward,
      bedNo: patientBridgeInfo.bedNo,
      inpatientNo: patientBridgeInfo.inpatientNo,
      inpatientNos: currentPatient?.inpatientNos || [],
      outpatientNo: patientBridgeInfo.outpatientNo,
      outpatientNos: currentPatient?.outpatientNos || [],
      patientNo: patientBridgeInfo.patientNo,
      patientType: patientBridgeInfo.patientType,
      diagnosis: patientBridgeInfo.diagnosis,
      admissionDate: patientBridgeInfo.admissionDate,
      dischargeDate: patientBridgeInfo.dischargeDate,
      visitDate: patientBridgeInfo.visitDate,
      idCard: patientBridgeInfo.idCard,
      phone: patientBridgeInfo.phone,
      address: patientBridgeInfo.address,
      doctorName: patientBridgeInfo.doctorName,
    };
    const html = generateFullDocumentHtml(full, richPatient);
    nativeDocRef.current = { id: full.id, name: full.name };
    setNativeDocName(full.name);
    setNativeHtml(html);
    sendBridgeMessage({ type: 'emr:template', id: full.id, name: full.name, html });
  };

  /* 内置富文本内核（线上兜底）用：本院 309 份文书按分类分组 */
  const nativeGroups = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, Array<{ id: number; name: string }>>();
    for (const t of docTemplates) {
      if (!map.has(t.cat)) {
        map.set(t.cat, []);
        order.push(t.cat);
      }
      map.get(t.cat)!.push({ id: t.id, name: t.name });
    }
    return order.map((cat) => ({ cat, items: map.get(cat) || [] }));
  }, []);

  useEffect(() => {
    if (isLocalHost) return;
    if (bridgeReady) return;
    const timer = window.setTimeout(() => setNativeMode(true), 6000);
    return () => window.clearTimeout(timer);
  }, [isLocalHost, bridgeReady]);

  /* 内置内核首次进入时把 309 份文书的分类全部展开，避免用户以为没加载 */
  useEffect(() => {
    if (!nativeMode) return;
    setExpandedGroups(new Set(nativeGroups.map((g) => g.cat)));
  }, [nativeMode, nativeGroups]);

  /* 从模板管理器/文书列表带 doc=id 进入时，内置内核也直接在富文本画布打开，不跳填空表单 */
  useEffect(() => {
    if (!nativeMode || !autoDocId) return;
    const tpl = docTemplates.find((t) => String(t.id) === String(autoDocId));
    if (tpl) openTemplateInRichEditor(tpl);
  }, [nativeMode, autoDocId, openTemplateInRichEditor]);

  /* 内置内核打印：只输出 A4 画布，隐藏工具栏、文书树、患者面板，避免打印到工作台外壳 */
  useEffect(() => {
    if (!nativeMode) return;
    const style = document.createElement('style');
    style.id = 'emr-native-print-style';
    style.textContent = `
      @media print {
        body * { visibility: hidden !important; }
        .emr-native-canvas, .emr-native-canvas * { visibility: visible !important; }
        .emr-native-canvas {
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          min-height: 0 !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .emr-native-docname { display: none !important; }
        @page { size: A4 portrait; margin: 10mm; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, [nativeMode]);

  const filteredPatients = useMemo(() => {
    if (!searchKeyword.trim()) return patients;
    const kw = searchKeyword.toLowerCase();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(kw) ||
        (p.patientNo || '').toLowerCase().includes(kw) ||
        (p.inpatientNo || '').toLowerCase().includes(kw) ||
        (p.outpatientNo || '').toLowerCase().includes(kw)
    );
  }, [patients, searchKeyword]);

  const patientRecords = useMemo(() => {
    if (!selectedPatientId) return [];
    const p = patients.find((pt) => pt.id === selectedPatientId);
    if (!p) return [];
    return records.filter((r) => r.patientName === p.name);
  }, [selectedPatientId, patients]);

  const saveDocHtml = async (html: string, docArg?: { id: string | number; name: string } | null) => {
    const doc = docArg || currentDocRef.current;
    if (!doc) {
      toast.warning('请先在左侧文书树中选择文书');
      return;
    }
    if (!currentPatient) {
      toast.warning('请先选择患者');
      return;
    }
    if (!html.trim()) {
      toast.warning('编辑器内容为空，未保存');
      return;
    }
    try {
      const now = new Date().toISOString();
      const saved = await saveDocRecord({
        id: `doc_${doc.id}_${Date.now()}`,
        docId: String(doc.id),
        docName: doc.name,
        patientId: currentPatient.id,
        patientName: currentPatient.name,
        formData: {},
        richHtml: html,
        doctorName: currentPatient.doctor || dutyDoctorName,
        doctorSigned: false,
        status: 'saved',
        createdAt: now,
        updatedAt: now,
      });
      setRecords((prev) => [
        {
          id: saved.id,
          docId: saved.docId,
          templateName: saved.docName,
          templateKey: `doc_${doc.id}`,
          patientName: saved.patientName || currentPatient.name,
          status: 'completed',
          updatedAt: saved.updatedAt ? saved.updatedAt.slice(0, 16).replace('T', ' ') : '—',
        },
        ...prev,
      ]);
      toast.success('文书已保存到当前患者名下');
    } catch (err) {
      console.error('保存文书失败', err);
      toast.error('保存失败，请重试');
    }
  };

  const sendBridgeMessage = (message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(message, '*');
  };

  const stripAiHtml = (html: string) => String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 300)
    .join('\n');

  const aiStorageKey = () => `emr_ai_chat_${String(currentDocRef.current?.id || 'current')}`;

  const loadAiHistory = () => {
    try {
      const raw = window.localStorage.getItem(aiStorageKey());
      const parsed = raw ? (JSON.parse(raw) as AiMessage[]) : [];
      setAiMessages(parsed.filter((m) => m.role === 'user' || m.role === 'assistant'));
    } catch {
      setAiMessages([]);
    }
  };

  const persistAiHistory = (messages: AiMessage[]) => {
    try {
      window.localStorage.setItem(aiStorageKey(), JSON.stringify(messages));
    } catch {
      // 历史记录仅作本地草稿缓存，写入失败不影响对话
    }
  };

  const clearAiHistory = () => {
    setAiMessages([]);
    persistAiHistory([]);
  };

  const requestAiContext = () => {
    if (nativeMode) {
      aiContextHtmlRef.current = nativeHtml;
      return;
    }
    const rid = `aiCtx_${Date.now()}`;
    aiCtxRidRef.current = rid;
    sendBridgeMessage({ type: 'emr:getHtml', rid });
  };

  /**
   * 读取该患者全部历史资料：
   * 1) 已保存的全部病历文书（入院记录、首次病程、日常病程、出院小结等）
   * 2) 全部量表测评结果（分数、分级、诊断与建议）
   * AI 撰写入院记录时必须能引用已经写好的病程，否则只会空写。
   */
  const loadPatientHistoryContext = async () => {
    const p = currentPatient;
    if (!p) {
      aiPatientHistoryRef.current = '';
      setAiHistoryStats({ docs: 0, assessments: 0 });
      return;
    }
    setAiHistoryLoading(true);
    const blocks: string[] = [];
    let docCount = 0;
    let assessmentCount = 0;
    try {
      const res = await listDocRecords({ patientId: p.id });
      const items = [...(res?.items || [])].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      for (const item of items.slice(0, 16)) {
        let rec = item;
        if (!rec.richHtml) {
          try {
            rec = (await getDocRecord(item.id)) || item;
          } catch {
            rec = item;
          }
        }
        const text = stripAiHtml(rec?.richHtml || '').replace(/\s+/g, ' ').trim();
        if (!text) continue;
        const date = String(rec.updatedAt || item.updatedAt || '').slice(0, 10);
        blocks.push(`【${rec.docName || item.docName || '病历文书'}｜${date}】\n${text.slice(0, 1400)}`);
        docCount += 1;
        if (blocks.join('\n\n').length > 18000) break;
      }
    } catch (error) {
      logger.warn('[AI] 读取历史病历失败', error);
    }
    try {
      const res = await searchAssessments({ userName: p.name, pageSize: 20 });
      const items = res?.items || [];
      for (const a of items.slice(0, 12)) {
        const date = String(a.createdAt || '').slice(0, 10);
        const factorText = a.factorScores && Object.keys(a.factorScores).length > 0
          ? `；因子分：${Object.entries(a.factorScores).map(([k, v]) => `${k} ${v}`).join('、')}`
          : '';
        blocks.push(
          `【量表测评｜${date}】${a.scaleName}：总分 ${a.totalScore ?? '—'}，分级 ${a.resultLevel || '—'}，结论 ${a.resultDiagnosis || '—'}，建议 ${a.resultSuggestion || '—'}${factorText}`
        );
        assessmentCount += 1;
      }
    } catch (error) {
      logger.warn('[AI] 读取历史测评失败', error);
    }
    aiPatientHistoryRef.current = blocks.join('\n\n').slice(0, 20000);
    setAiHistoryStats({ docs: docCount, assessments: assessmentCount });
    setAiHistoryLoading(false);
  };

  const openAiDialog = () => {
    loadAiHistory();
    requestAiContext();
    void loadPatientHistoryContext();
    setAiOpen(true);
  };

  const buildAiUserPrompt = (input: string) => {
    const docName = currentDocRef.current?.name || nativeDocName || '当前文书';
    const patientLine = [
      `患者：${patientBridgeInfo.name || '未填写'}，${patientBridgeInfo.gender || ''}，${patientBridgeInfo.age || ''}`,
      patientBridgeInfo.department || patientBridgeInfo.dept ? `科室：${patientBridgeInfo.department || patientBridgeInfo.dept}` : '',
      patientBridgeInfo.ward ? `病区：${patientBridgeInfo.ward}` : '',
      patientBridgeInfo.bedNo ? `床号：${patientBridgeInfo.bedNo}` : '',
      patientBridgeInfo.diagnosis ? `诊断：${patientBridgeInfo.diagnosis}` : '',
      patientBridgeInfo.doctorName ? `医师：${patientBridgeInfo.doctorName}` : '',
    ].filter(Boolean).join('；');
    const existingText = stripAiHtml(aiContextHtmlRef.current || nativeHtml).slice(0, 5000);
    const historyText = aiPatientHistoryRef.current.slice(0, 16000);
    return [
      `当前文书：${docName}`,
      patientLine,
      historyText ? `【该患者既往全部病历与测评资料（写当前文书必须据此保持连续、不得重复或矛盾；入院记录必须写清病程中已经出现的症状变化、用药与检查结果）】\n${historyText}` : '',
      existingText ? `现有正文（仅供理解上下文，不要整段照抄，更不要复述其中身份表头）：\n${existingText}` : '',
      `本次只处理用户要求的题目/分节/字段；不要补写其他未要求的分节。写作要求：${input}`,
    ].filter(Boolean).join('\n\n');
  };

  const handleAiSend = async () => {
    const input = aiInput.trim();
    if (!input || aiLoading) return;
    if (aiHistoryLoading) {
      toast.info('正在读取该患者的历史病历与测评，请稍候再发送');
      return;
    }
    setAiLoading(true);
    const nextUser: AiMessage = { role: 'user', content: input };
    const nextMessages = [...aiMessages, nextUser];
    setAiMessages(nextMessages);
    setAiInput('');
    try {
      const system = [
        '你是医院电子病历写作助手。只输出可直接写入当前文书的中文病历内容；只处理用户本次指定的题目/分节/字段，不撰写其他分节或其他字段，不复述表头身份信息，不输出标题、签名区、Markdown 代码围栏或“以下是”之类的解释。',
        '必须先通读用户提供的“该患者既往全部病历与测评资料”，把其中已记录的起病、症状演变、病程变化、用药调整、检查结果、量表分数与诊断结论作为事实依据写进当前文书；不得装作用户没写过病程而重新空写，也不得与既往记录矛盾。既往资料未提到的检查结果、诊断或用药不得编造。',
        '身份、编号、日期、签名等短字段只输出该字段所需值；病史、经过、记录、意见等叙事/正文类内容应完整、具体，默认不少于 5300 汉字，分段落充分展开；叙事正文只用“患者”指代，不要复述姓名、性别、年龄、床号、住院号、科室、病区或诊断全称。',
        '保持病历客观、规范；不得编造未提供的检查结果、诊断或用药；不确定的内容用“待补充”。',
      ].join('\n');
      const messages: AiMessage[] = [
        ...nextMessages.slice(0, -1),
        { role: 'user', content: buildAiUserPrompt(input) },
      ];
      const countHan = (text: string) => (text.match(/[\u4e00-\u9fff]/g) || []).length;
      const narrative = /病史|现病史|既往史|个人史|家族史|经过|病程|讨论|会诊|意见|小结|护理|评估|检查所见|查体|诊断依据|鉴别诊断|备注|补充/.test(input);
      const workingMessages = [...messages];
      let reply = '';
      for (let round = 0; round < 4; round += 1) {
        const res = await aiChat({ system, messages: workingMessages, temperature: 0.25, maxTokens: 16000 });
        const rawReply = cleanDocMarkdown(stripThink(res.reply || ''));
        const part = sanitizeNarrativeIdentity(rawReply, currentPatient);
        reply = round === 0 ? part : `${reply}\n${part}`;
        workingMessages.push({ role: 'assistant', content: part });
        const han = countHan(reply);
        if (!narrative || han >= 5300 || round === 3) break;
        workingMessages.push({
          role: 'user',
          content: `继续围绕当前题目续写：当前正文约 ${han} 个汉字，需补足到不少于 5300 个汉字；请换用尚未展开的角度补充，不要重复上文已写段落，不要新增其他分节，不要复述表头身份信息，不要输出标题或签名区。`,
        });
      }
      reply = dedupeNarrativeBlocks(reply);
      if (!reply) throw new Error('AI 未返回内容');
      const nextAll = [...nextMessages, { role: 'assistant' as const, content: reply }];
      setAiMessages(nextAll);
      persistAiHistory(nextAll);
    } catch (err) {
      console.error('AI 对话失败', err);
      toast.error(err instanceof Error ? err.message : 'AI 生成失败，请检查本地模型是否启动');
    } finally {
      setAiLoading(false);
    }
  };

  const escapeAiHtml = (text: string) => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const insertAiReply = (text: string) => {
    const content = text.trim();
    if (!content) return;
    if (nativeMode) {
      const paragraphs = content.split(/\n+/).filter(Boolean)
        .map((line) => `<p>${escapeAiHtml(line)}</p>`)
        .join('');
      setNativeHtml((prev) => `${prev}${paragraphs}`);
    } else {
      sendBridgeMessage({ type: 'emr:aiInsert', text: content });
    }
    toast.success('AI 内容已追加到当前文书');
  };

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = (e.data || {}) as Record<string, unknown>;
      const type = typeof d.type === 'string' ? d.type : '';
      if (type === 'emr:ready') {
        setBridgeReady(true);
        // 线上远端 HMEditor 虽然能握手，但不会按 doc 参数打开指定文书，
        // 表格/列宽也由第三方 iframe 控制。线上固定用内置内核，保证 309 份文书可选中、可套用统一版式。
        setNativeMode(!isLocalHost);
        sendBridgeMessage({ type: 'emr:templates', templates: bridgeTemplates });
        if (Object.keys(patientBridgeInfo).length > 0) {
          sendBridgeMessage({ type: 'emr:patient', patient: patientBridgeInfo });
        }
        const autoTpl = autoDocId ? docTemplates.find((t) => String(t.id) === String(autoDocId)) : undefined;
        if (autoTpl) openTemplateInRichEditor(autoTpl);
        return;
      }
      if (type === 'emr:needTemplate') {
        const requestedId = String(d.id || '');
        const requestedName = String(d.name || '').trim();
        const tpl =
          docTemplates.find((t) => String(t.id) === requestedId) ||
          (requestedName ? docTemplates.find((t) => t.name === requestedName) : undefined) ||
          (requestedName ? docTemplates.find((t) => t.name.includes(requestedName) || requestedName.includes(t.name)) : undefined);
        if (!tpl) {
          logger.warn('[EMR] 未匹配到文书模板', { requestedId, requestedName });
          toast.error(`未找到文书：${requestedName || requestedId}`);
          return;
        }
        openTemplateInRichEditor(tpl);
        return;
      }
      if (type === 'emr:loaded') {
        const loadedName = typeof d.name === 'string' ? d.name.trim() : '';
        if (loadedName) {
          const loadedCode = typeof d.tpl === 'string' && d.tpl.trim() ? d.tpl.trim() : loadedName;
          currentDocRef.current = { id: loadedCode, name: loadedName };
        }
        return;
      }
      if (type === 'emr:html') {
        const rid = typeof d.rid === 'string' ? d.rid : '';
        if (rid.startsWith('aiCtx_') && rid === aiCtxRidRef.current) {
          aiContextHtmlRef.current = typeof d.html === 'string' ? d.html : '';
          return;
        }
        void saveDocHtml(typeof d.html === 'string' ? d.html : '');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [bridgeTemplates, patientBridgeInfo, saveDocHtml, openTemplateInRichEditor, autoDocId]);

  useEffect(() => {
    if (Object.keys(patientBridgeInfo).length === 0) return;
    sendBridgeMessage({ type: 'emr:patient', patient: patientBridgeInfo });
  }, [patientBridgeInfo]);

  useEffect(() => {
    if (docTemplates.length === 0) return;
    if (!nativeMode && !bridgeReady) return;
    if (currentDocRef.current) return;
    const defaultTpl = docTemplates.find((t) => t.name === '入院记录') || docTemplates[0];
    if (defaultTpl) openTemplateInRichEditor(defaultTpl);
  }, [bridgeReady, nativeMode, docTemplates, openTemplateInRichEditor]);

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleTemplateClick = (group: TemplateGroup, tpl: TemplateItem) => {
    setSelectedTemplateKey(tpl.key);
    setSelectedGroupName(group.name);
  };

  /* 内置富文本内核：点本院文书 → 在当前富文本画布打开模板 HTML，不再跳转填空式表单 */
  const handleNativeTemplateClick = (tpl: { id: number; name: string }) => {
    openTemplateInRichEditor(tpl);
  };

  const handlePatientClick = (patient: GlobalPatient) => {
    setSelectedPatientId(patient.id);
    setSelectedRecordIds(new Set());
  };

  const toggleRecordSelect = (recId: string) => {
    setSelectedRecordIds((prev) => {
      const next = new Set(prev);
      if (next.has(recId)) {
        next.delete(recId);
      } else {
        next.add(recId);
      }
      return next;
    });
  };

  const handleNewRecord = () => {
    if (!selectedPatientId) {
      toast.warning('请先选择患者');
      return;
    }
    const p = patients.find((pt) => pt.id === selectedPatientId);
    if (currentTemplate) {
      toast.success(`已为 ${p?.name} 新建「${currentTemplate.name}」`);
    }
  };

  const handleOpenRecord = async () => {
    if (selectedRecordIds.size === 0) {
      toast.warning('请先勾选要打开的记录');
      return;
    }
    const recordId = Array.from(selectedRecordIds)[0];
    const record = records.find((r) => r.id === recordId);
    try {
      const doc = await getDocRecord(recordId);
      if (!doc?.richHtml) {
        toast.warning('该记录没有可打开的编辑器内容');
        return;
      }
      const recordDocId = doc.docId || record?.docId || recordId;
      const recordName = doc.docName || record?.templateName || '已保存文书';
      const richHtml = doc.richHtml || (doc as { rich_html?: string }).rich_html || '';
      if (!richHtml) {
        navigate(`/hospital/emr/center/${recordDocId}/${recordId}`);
        toast.success('已打开已保存文书');
        return;
      }
      currentDocRef.current = { id: recordDocId, name: recordName };
      nativeDocRef.current = { id: recordDocId, name: recordName };
      setNativeDocName(recordName);
      setNativeHtml(richHtml);
      sendBridgeMessage({
        type: 'emr:loadHtml',
        html: richHtml,
        code: `DOC_${recordDocId}`,
        name: recordName,
      });
      toast.success('已打开已保存文书');
    } catch (err) {
      console.error('打开已保存文书失败', err);
      toast.error('打开文书失败，请重试');
    }
  };

  const handleSave = () => {
    if (!selectedPatientId) {
      toast.warning('请先选择患者');
      return;
    }
    if (nativeMode) {
      if (!nativeDocRef.current) {
        toast.warning('请先在左侧选择文书模板');
        return;
      }
      void saveDocHtml(nativeHtml, nativeDocRef.current);
      return;
    }
    if (!currentDocRef.current) {
      toast.warning('请先在左侧文书树中选择文书');
      return;
    }
    sendBridgeMessage({ type: 'emr:getHtml', rid: Date.now() });
  };

  const handlePrint = () => {
    if (nativeMode) {
      window.print();
      return;
    }
    sendBridgeMessage({ type: 'emr:print', mode: 'print' });
  };

  const handleExportImage = () => {
    setExportDialogOpen(true);
  };

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const handleClose = () => {
    window.history.back();
  };

  const leftWidth = leftCollapsed ? 0 : 220;
  const embeddedHm = isLocalHost && !nativeMode;
  const compactTopbar = embeddedHm && !isFullscreen;
  const rightPanelWidth = embeddedHm ? 260 : 320;
  const rightWidth = rightCollapsed ? 0 : rightPanelWidth;

  return (
    <TooltipProvider delayDuration={200}>
      <div
        style={{
          position: 'relative',
          inset: 'auto',
          width: '100%',
          height: '100%',
          minHeight: '100%',
          background: '#f3f5f7',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
        }}
      >
        {/* 顶部标题栏 */}
        <div
          style={{
            height: topBarHeight,
            minHeight: topBarHeight,
            background: '#ffffff',
            borderBottom: '1px solid #e4e7ed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
            zIndex: 10,
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Stethoscope size={20} style={{ color: '#2b6cb0' }} />
            <span
              style={{
                fontSize: '16px',
                fontWeight: 600,
                color: '#1f2937',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              住院病人病历 · 电子病历编辑器
            </span>
            {currentTemplate && (
              <>
                <span style={{ color: '#d1d5db' }}>|</span>
                <Badge
                  variant="outline"
                  style={{
                    background: '#eff6ff',
                    color: '#2b6cb0',
                    borderColor: '#bfdbfe',
                    fontWeight: 500,
                  }}
                >
                  {currentTemplate.name}
                </Badge>
              </>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {aiEnabled && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={openAiDialog}
                    className="gap-1.5 h-8"
                  >
                    <Sparkles size={14} />
                    {!compactTopbar && 'AI 对话'}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>打开 AI 病历写作对话，保留本次文书历史对话</TooltipContent>
              </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSave}
                  className="gap-1.5 h-8"
                >
                  <Save size={14} />
                  {!compactTopbar && '保存'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>保存当前文书</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  className="gap-1.5 h-8"
                >
                  <Printer size={14} />
                  {!compactTopbar && '打印'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>打印文书</TooltipContent>
            </Tooltip>
            {!nativeMode && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportImage}
                  className="gap-1.5 h-8"
                >
                  <ImageIcon size={14} />
                  {!compactTopbar && '导出图片'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>导出为图片</TooltipContent>
            </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleFullscreen}
                  className="gap-1.5 h-8"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 size={14} />
                      {!compactTopbar && '退出全屏'}
                    </>
                  ) : (
                    <>
                      <Maximize2 size={14} />
                      {!compactTopbar && '全屏'}
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isFullscreen ? '退出全屏' : '全屏显示'}
              </TooltipContent>
            </Tooltip>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="gap-1.5 h-8 text-slate-600 hover:text-red-600 hover:bg-red-50"
                >
                  <X size={14} />
                  {!compactTopbar && '关闭工作台'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>关闭并返回</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* 主体三区布局 */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            overflow: 'hidden',
            minHeight: 0,
          }}
        >
          {/* 左侧模板树（本地源码版编辑器自带模板树，故本地环境隐藏避免重复） */}
          <div
            style={{
              width: leftWidth,
              minWidth: leftCollapsed ? 0 : 220,
              maxWidth: leftCollapsed ? 0 : 220,
              transition: 'width 0.2s ease, min-width 0.2s ease',
              background: '#ffffff',
              borderRight: '1px solid #e4e7ed',
              overflow: 'hidden',
              display: isLocalHost && !nativeMode ? 'none' : 'flex',
              flexDirection: 'column',
            }}
          >
            {!leftCollapsed && (
              <>
                <div
                  style={{
                    padding: '12px 14px',
                    borderBottom: '1px solid #f0f2f5',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#606266',
                    letterSpacing: '0.5px',
                  }}
                >
                  <FolderOpen size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
                  病历模板
                </div>
                <ScrollArea style={{ flex: 1 }}>
                  {nativeMode ? (
                    <div style={{ padding: '6px 0' }}>
                      {nativeGroups.map((group) => (
                        <div key={group.cat}>
                          <button
                            onClick={() => toggleGroup(group.cat)}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '8px 14px',
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#303133',
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            {expandedGroups.has(group.cat) ? (
                              <ChevronRight size={12} style={{ transform: 'rotate(90deg)', color: '#909399' }} />
                            ) : (
                              <ChevronRight size={12} style={{ color: '#909399' }} />
                            )}
                            <span>{group.cat}</span>
                            <span
                              style={{
                                marginLeft: 'auto',
                                fontSize: '11px',
                                color: '#909399',
                                background: '#f5f7fa',
                                padding: '1px 6px',
                                borderRadius: '8px',
                              }}
                            >
                              {group.items.length}
                            </span>
                          </button>
                          {expandedGroups.has(group.cat) && (
                            <div style={{ paddingLeft: '22px' }}>
                              {group.items.map((tpl) => (
                                <button
                                  key={tpl.id}
                                  onClick={() => handleNativeTemplateClick(tpl)}
                                  style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '6px 10px 6px 6px',
                                    fontSize: '12.5px',
                                    color: nativeDocName === tpl.name ? '#2b6cb0' : '#606266',
                                    background: nativeDocName === tpl.name ? '#ecf5ff' : 'transparent',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  <FileText size={12} style={{ flexShrink: 0, color: '#a0aec0' }} />
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {tpl.name}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                  <div style={{ padding: '6px 0' }}>
                    {TEMPLATE_GROUPS.map((group) => (
                      <div key={group.key}>
                        <button
                          onClick={() => toggleGroup(group.key)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#303133',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'none',
                            boxShadow: 'none',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#303133';
                            e.currentTarget.style.boxShadow = 'none';
                            e.currentTarget.style.transform = 'none';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#303133';
                            e.currentTarget.style.boxShadow = 'none';
                            e.currentTarget.style.transform = 'none';
                          }}
                        >
                          {expandedGroups.has(group.key) ? (
                            <ChevronRight size={12} style={{ transform: 'rotate(90deg)', color: '#909399' }} />
                          ) : (
                            <ChevronRight size={12} style={{ color: '#909399' }} />
                          )}
                          <span style={{ color: '#2b6cb0' }}>{group.icon}</span>
                          <span>{group.name}</span>
                          <span
                            style={{
                              marginLeft: 'auto',
                              fontSize: '11px',
                              color: '#909399',
                              background: '#f5f7fa',
                              padding: '1px 6px',
                              borderRadius: '8px',
                            }}
                          >
                            {group.templates.length}
                          </span>
                        </button>
                        {expandedGroups.has(group.key) && (
                          <div style={{ paddingLeft: '22px' }}>
                            {group.templates.map((tpl) => (
                              <button
                                key={tpl.key}
                                onClick={() => handleTemplateClick(group, tpl)}
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '6px 10px 6px 6px',
                                  fontSize: '12.5px',
                                  color:
                                    selectedTemplateKey === tpl.key
                                      ? '#2b6cb0'
                                      : '#606266',
                                  background: 'transparent',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  margin: '1px 6px 1px 0',
                                  transition: 'none',
                                  boxShadow: 'none',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color =
                                    selectedTemplateKey === tpl.key
                                      ? '#2b6cb0'
                                      : '#606266';
                                  e.currentTarget.style.boxShadow = 'none';
                                  e.currentTarget.style.transform = 'none';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color =
                                    selectedTemplateKey === tpl.key
                                      ? '#2b6cb0'
                                      : '#606266';
                                  e.currentTarget.style.boxShadow = 'none';
                                  e.currentTarget.style.transform = 'none';
                                }}
                              >
                                <File size={12} style={{ flexShrink: 0 }} />
                                <span
                                  style={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {tpl.name}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  )}
                </ScrollArea>
              </>
            )}
          </div>

          {/* 左折叠按钮 */}
          <button
            onClick={() => setLeftCollapsed((prev) => !prev)}
            style={{
              width: '16px',
              flexShrink: 0,
              border: 'none',
              background: '#ffffff',
              borderRight: '1px solid #e4e7ed',
              cursor: 'pointer',
              display: isLocalHost && !nativeMode ? 'none' : 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#909399',
            }}
            title={leftCollapsed ? '展开模板列表' : '收起模板列表'}
          >
            {leftCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
          </button>

          {/* 中间编辑器区 */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              position: 'relative',
              overflow: 'hidden',
              background: '#eceff3',
            }}
          >
            {/* 编辑器画布外框（模拟A4纸在区域内） */}
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* 本地源码编辑器（3071）整页嵌入；线上无桥接时改用内置富文本内核 */}
              {nativeMode ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    overflow: 'auto',
                    background: '#eceff3',
                    padding: '16px 0',
                  }}
                >
                  <div
                    style={{
                      width: '794px',
                      margin: '0 auto',
                      background: '#fff',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
                      minHeight: '1123px',
                    }}
                    className="emr-native-canvas"
                  >
                    {nativeDocName && (
                      <div
                        className="emr-native-docname"
                        style={{
                          padding: '8px 12px 0',
                          fontSize: '12px',
                          color: '#909399',
                          borderBottom: '1px dashed #e5e7eb',
                          marginBottom: '6px',
                        }}
                      >
                        正在编辑：{nativeDocName}
                      </div>
                    )}
                    <RichTextEditor
                      value={nativeHtml}
                      onChange={setNativeHtml}
                      enableAi={aiEnabled}
                      aiDocName={nativeDocName}
                      aiPatient={patientBridgeInfo}
                    />
                  </div>
                </div>
              ) : (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  overflow: 'hidden',
                }}
              >
                <iframe
                  ref={iframeRef}
                  src={editorSrc}
                  title="电子病历编辑器"
                  allow="clipboard-read; clipboard-write; fullscreen"
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    display: 'block',
                  }}
                />
              </div>
              )}
            </div>
          </div>

          {/* 右折叠按钮 */}
          <button
            onClick={() => setRightCollapsed((prev) => !prev)}
            style={{
              width: '16px',
              flexShrink: 0,
              border: 'none',
              background: '#ffffff',
              borderLeft: '1px solid #e4e7ed',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#909399',
            }}
            title={rightCollapsed ? '展开患者面板' : '收起患者面板'}
          >
            {rightCollapsed ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
          </button>

          {/* 右侧患者与记录面板（本地源码版编辑器自带关联患者，故本地环境隐藏避免重复） */}
          <div
            style={{
              width: rightWidth,
              minWidth: rightCollapsed ? 0 : rightPanelWidth,
              maxWidth: rightCollapsed ? 0 : rightPanelWidth,
              transition: 'width 0.2s ease, min-width 0.2s ease',
              background: '#ffffff',
              borderLeft: '1px solid #e4e7ed',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {!rightCollapsed && (
              <>
                {/* 患者搜索 */}
                <div style={{ padding: '12px 14px', borderBottom: '1px solid #f0f2f5' }}>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#606266',
                      letterSpacing: '0.5px',
                      marginBottom: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <User size={14} />
                    选择患者
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={14}
                      style={{
                        position: 'absolute',
                        left: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#909399',
                      }}
                    />
                    <Input
                      placeholder="搜索姓名/住院号"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      style={{
                        paddingLeft: '32px',
                        height: '32px',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                </div>

                {/* 患者列表 */}
                <ScrollArea style={{ maxHeight: '200px', minHeight: '120px' }}>
                  {filteredPatients.length === 0 ? (
                    <div
                      style={{
                        padding: '20px',
                        textAlign: 'center',
                        fontSize: '12px',
                        color: '#909399',
                      }}
                    >
                      未找到匹配患者
                    </div>
                  ) : (
                    filteredPatients.map((patient) => (
                      <button
                        key={patient.id}
                        onClick={() => handlePatientClick(patient)}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          textAlign: 'left',
                          border: 'none',
                          background:
                            selectedPatientId === patient.id
                              ? '#ecf5ff'
                              : 'transparent',
                          borderBottom: '1px solid #f5f7fa',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '14px',
                              fontWeight: 500,
                              color: '#303133',
                            }}
                          >
                            {patient.name}
                          </span>
                          <Badge
                            variant="outline"
                            style={{
                              fontSize: '10px',
                              padding: '0 6px',
                              height: '18px',
                              background:
                                patient.gender === '男' ? '#eff6ff' : '#fdf2f8',
                              color: patient.gender === '男' ? '#2b6cb0' : '#be185d',
                              borderColor:
                                patient.gender === '男' ? '#bfdbfe' : '#fbcfe8',
                            }}
                          >
                            {patient.gender}
                          </Badge>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '11.5px',
                            color: '#909399',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <BedDouble size={11} />
                            {patient.bedNo || '-'}床
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <UserCheck size={11} />
                            {patient.age || '-'}岁
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: '11px',
                            color: '#c0c4cc',
                            fontFamily: 'monospace',
                          }}
                        >
                          {patient.inpatientNo || patient.patientNo || ''}
                        </div>
                      </button>
                    ))
                  )}
                </ScrollArea>

                {/* 文书记录列表 */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: 0,
                    borderTop: '1px solid #f0f2f5',
                  }}
                >
                  <div
                    style={{
                      padding: '10px 14px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#606266',
                      letterSpacing: '0.5px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={14} />
                      可写文书清单
                    </div>
                    {selectedRecordIds.size > 0 && (
                      <span style={{ fontSize: '11px', color: '#2b6cb0', fontWeight: 400 }}>
                        已选 {selectedRecordIds.size} 份
                      </span>
                    )}
                  </div>
                  <ScrollArea style={{ flex: 1, minHeight: 0 }}>
                    {!selectedPatientId ? (
                      <div
                        style={{
                          padding: '30px 20px',
                          textAlign: 'center',
                          fontSize: '12px',
                          color: '#c0c4cc',
                        }}
                      >
                        请先选择患者
                      </div>
                    ) : patientRecords.length === 0 ? (
                      <div
                        style={{
                          padding: '20px 14px',
                          fontSize: '12px',
                          color: '#909399',
                        }}
                      >
                        该患者暂无历史记录，点击下方按钮新建
                      </div>
                    ) : (
                      patientRecords.map((rec) => (
                        <label
                          key={rec.id}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            padding: '10px 14px',
                            borderBottom: '1px solid #f5f7fa',
                            cursor: 'pointer',
                            userSelect: 'none',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedRecordIds.has(rec.id)}
                            onChange={() => toggleRecordSelect(rec.id)}
                            style={{ marginTop: '2px', flexShrink: 0 }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                color: '#303133',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <span
                                style={{
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {rec.templateName}
                              </span>
                              <Badge
                                variant="outline"
                                style={{
                                  fontSize: '10px',
                                  padding: '0 6px',
                                  height: '16px',
                                  flexShrink: 0,
                                  background:
                                    rec.status === 'completed'
                                      ? '#f0fdf4'
                                      : '#fef3c7',
                                  color:
                                    rec.status === 'completed'
                                      ? '#15803d'
                                      : '#b45309',
                                  borderColor:
                                    rec.status === 'completed'
                                      ? '#bbf7d0'
                                      : '#fde68a',
                                }}
                              >
                                {rec.status === 'completed' ? '已完成' : '草稿'}
                              </Badge>
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginTop: '4px',
                                fontSize: '11px',
                                color: '#909399',
                              }}
                            >
                              <Clock size={11} />
                              <span>{rec.updatedAt}</span>
                            </div>
                          </div>
                        </label>
                      ))
                    )}
                  </ScrollArea>
                </div>

                {/* 底部操作按钮 */}
                <div
                  style={{
                    padding: '12px 14px',
                    borderTop: '1px solid #e4e7ed',
                    display: 'flex',
                    gap: '8px',
                    background: '#fafbfc',
                  }}
                >
                  <Button
                    size="sm"
                    onClick={handleNewRecord}
                    className="gap-1 flex-1 h-8"
                  >
                    <Plus size={14} />
                    新建记录
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleOpenRecord}
                    className="gap-1 flex-1 h-8"
                    disabled={selectedRecordIds.size === 0}
                  >
                    <CheckCircle2 size={14} />
                    打开已有
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {exportDialogOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.45)',
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setExportDialogOpen(false)}
        >
          <div
            style={{
              width: 460,
              maxWidth: '92vw',
              background: '#fff',
              borderRadius: 12,
              padding: 20,
              boxShadow: '0 20px 45px rgba(15,23,42,0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b' }}>导出文书图片</div>
            <div style={{ marginTop: 12, fontSize: 13, color: '#64748b', lineHeight: 1.7 }}>
              工作台内嵌的富文本编辑器为第三方独立站点，受浏览器跨域安全策略限制，系统无法直接截取画布生成图片。
              可通过以下任一方式导出：
            </div>
            <div style={{ marginTop: 10, fontSize: 13, color: '#334155', lineHeight: 1.9 }}>
              1. 点击下方按钮，在独立窗口打开编辑器，使用编辑器自带的导出/打印功能保存为图片或 PDF；<br />
              2. 如需整屏留档，可使用系统截图（Win + Shift + S）后保存。
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}>
              <Button size="sm" variant="outline" onClick={() => setExportDialogOpen(false)}>
                关闭
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  window.open(editorSrc, '_blank', 'noopener');
                  setExportDialogOpen(false);
                }}
              >
                打开独立编辑器
              </Button>
            </div>
          </div>
        </div>
      )}
      {aiOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.45)',
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => { if (!aiLoading) setAiOpen(false); }}
        >
          <div
            style={{
              width: 640,
              maxWidth: '92vw',
              height: '78vh',
              background: '#fff',
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 45px rgba(15,23,42,0.25)',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid #e4e7ed',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 600, color: '#1e293b' }}>
                <Sparkles size={16} />
                AI 病历对话
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Button variant="outline" size="sm" onClick={clearAiHistory} disabled={aiLoading || aiMessages.length === 0}>
                  清空记录
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { if (!aiLoading) setAiOpen(false); }}>
                  <X size={14} />
                </Button>
              </div>
            </div>

            <div
              style={{
                padding: '6px 18px',
                fontSize: 12,
                color: aiHistoryLoading ? '#b45309' : '#64748b',
                background: '#f8fafc',
                borderBottom: '1px solid #eef2f7',
              }}
            >
              {aiHistoryLoading
                ? '正在读取该患者全部历史病历与测评资料…'
                : `已载入该患者历史病历 ${aiHistoryStats.docs} 份 · 测评 ${aiHistoryStats.assessments} 项`}
            </div>

            <div
              style={{
                flex: 1,
                overflow: 'auto',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                background: '#f8fafc',
              }}
            >
              {aiMessages.length === 0 && (
                <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13, marginTop: 36 }}>
                  可直接描述需要补写的章节，例如：根据患者现有病史补写今天的日常病程记录，包含主诉、查体、处理意见。
                </div>
              )}
              {aiMessages.map((msg, idx) => (
                <div
                  key={`${msg.role}-${idx}`}
                  style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      fontSize: 13,
                      lineHeight: 1.7,
                      whiteSpace: 'pre-wrap',
                      color: msg.role === 'user' ? '#fff' : '#1e293b',
                      background: msg.role === 'user' ? '#2563eb' : '#fff',
                      border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                    }}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'assistant' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => insertAiReply(msg.content)}
                      style={{ alignSelf: 'flex-start' }}
                    >
                      插入到当前文书
                    </Button>
                  )}
                </div>
              ))}
              {aiLoading && (
                <div style={{ alignSelf: 'flex-start', color: '#64748b', fontSize: 13 }}>AI 正在撰写…</div>
              )}
            </div>

            <div style={{ padding: '12px 18px 14px', borderTop: '1px solid #e4e7ed', background: '#fff' }}>
              <textarea
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void handleAiSend();
                }}
                placeholder="输入写作要求，Ctrl/⌘ + Enter 发送；历史对话会保留在本文书中"
                style={{
                  width: '100%',
                  minHeight: 72,
                  resize: 'none',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  padding: '10px 12px',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>AI 内容为辅助草稿，插入后请医师核对修改再保存。</span>
                <Button size="sm" onClick={() => void handleAiSend()} disabled={aiLoading || !aiInput.trim()}>
                  {aiLoading ? '生成中…' : '发送'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </TooltipProvider>
  );
}
