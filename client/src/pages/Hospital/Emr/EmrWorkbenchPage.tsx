import { useState, useMemo, useRef, useEffect } from 'react';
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
  type GlobalPatient,
} from '@client/src/utils/patient-store';
import { toast } from 'sonner';
import { listDocumentRecords } from '@client/src/api/his';
import { docTemplates } from '@client/src/data/doc-templates';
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
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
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
  const [nativeMode, setNativeMode] = useState(
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('native') === '1'
  );
  const [nativeHtml, setNativeHtml] = useState('');
  const [nativeDocName, setNativeDocName] = useState('');
  const nativeDocRef = useRef<{ id: string | number; name: string } | null>(null);
  const topBarHeight = 56;
  /* 本地端直接使用本机已下载的 HM Editor 源码（3071 本地演示页）；线上环境保留官方演示站兜底 */
  const isLocalHost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const editorSrc = isLocalHost
    ? 'http://127.0.0.1:3071/hmEditor/demo/index.html'
    : 'https://editor.huimei.com/#/demo';

  useEffect(() => {
    const pts = readPatients();
    const ipPts = pts.filter((p) => p.patientType === '住院');
    setPatients(ipPts.length > 0 ? ipPts : pts.slice(0, 8));
    if (pts.length > 0) {
      setSelectedPatientId(pts[0].id);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listDocumentRecords({ page: 1, pageSize: 200 })
      .then((res) => {
        if (!active) return;
        const mapTemplateKey = (typeName: string) => {
          if (typeName.includes('入院')) return 'admission_note';
          if (typeName.includes('首次病程')) return 'course_first';
          if (typeName.includes('病案首页')) return 'ip_overview';
          if (typeName.includes('出院')) return 'discharge_summary';
          return 'admission_note';
        };
        setRecords((res?.items ?? []).map((item) => ({
          id: item.id,
          templateName: item.typeName,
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

  const patientBridgeInfo = useMemo(() => {
    if (!currentPatient) return {};
    return {
      name: currentPatient.name,
      gender: currentPatient.gender,
      age: String(currentPatient.age ?? ''),
      department: currentPatient.department,
      dept: currentPatient.department,
      ward: currentPatient.ward,
      bedNo: currentPatient.bedNo,
      inpatientNo: currentPatient.inpatientNo || currentPatient.patientNo,
      patientNo: currentPatient.patientNo,
      admissionDate: currentPatient.admissionDate,
      dischargeDate: currentPatient.dischargeDate,
      idCard: currentPatient.idCard,
      address: currentPatient.address,
    };
  }, [currentPatient]);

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
        (p.inpatientNo || '').toLowerCase().includes(kw)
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
        doctorName: currentPatient.doctor || '',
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

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = (e.data || {}) as Record<string, unknown>;
      const type = typeof d.type === 'string' ? d.type : '';
      if (type === 'emr:ready') {
        setBridgeReady(true);
        setNativeMode(false);
        sendBridgeMessage({ type: 'emr:templates', templates: bridgeTemplates });
        sendBridgeMessage({ type: 'emr:patient', patient: patientBridgeInfo });
        return;
      }
      if (type === 'emr:needTemplate') {
        const tpl = docTemplates.find((t) => String(t.id) === String(d.id || ''));
        if (!tpl) return;
        currentDocRef.current = { id: tpl.id, name: tpl.name };
        const html = generateFullDocumentHtml(tpl, {
          name: patientBridgeInfo.name,
          gender: patientBridgeInfo.gender,
          age: patientBridgeInfo.age,
          inpatientNo: patientBridgeInfo.inpatientNo,
          dept: patientBridgeInfo.dept,
          ward: patientBridgeInfo.ward,
          bedNo: patientBridgeInfo.bedNo,
          admissionDate: patientBridgeInfo.admissionDate,
          dischargeDate: patientBridgeInfo.dischargeDate,
        });
        sendBridgeMessage({ type: 'emr:template', id: tpl.id, name: tpl.name, html });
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
        void saveDocHtml(typeof d.html === 'string' ? d.html : '');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [bridgeTemplates, patientBridgeInfo, saveDocHtml]);

  useEffect(() => {
    sendBridgeMessage({ type: 'emr:patient', patient: patientBridgeInfo });
  }, [patientBridgeInfo]);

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

  /* 内置富文本内核：点本院文书 → 用结构化模板生成整份文书 HTML 放进画布 */
  const handleNativeTemplateClick = (tpl: { id: number; name: string }) => {
    const full = docTemplates.find((t) => t.id === tpl.id);
    if (!full) return;
    nativeDocRef.current = { id: full.id, name: full.name };
    setNativeDocName(full.name);
    setNativeHtml(
      generateFullDocumentHtml(full, {
        name: patientBridgeInfo.name,
        gender: patientBridgeInfo.gender,
        age: patientBridgeInfo.age,
        inpatientNo: patientBridgeInfo.inpatientNo,
        dept: patientBridgeInfo.dept,
        ward: patientBridgeInfo.ward,
        bedNo: patientBridgeInfo.bedNo,
        admissionDate: patientBridgeInfo.admissionDate,
        dischargeDate: patientBridgeInfo.dischargeDate,
      })
    );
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
      if (nativeMode) {
        nativeDocRef.current = {
          id: doc.docId || record?.docId || recordId,
          name: doc.docName || record?.templateName || '已保存文书',
        };
        setNativeDocName(nativeDocRef.current.name);
        setNativeHtml(doc.richHtml);
        toast.success('已打开已保存文书');
        return;
      }
      currentDocRef.current = { id: doc.docId || record?.docId || recordId, name: doc.docName || record?.templateName || '已保存文书' };
      sendBridgeMessage({
        type: 'emr:loadHtml',
        html: doc.richHtml,
        code: doc.docId,
        name: currentDocRef.current.name,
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
  const rightWidth = rightCollapsed ? 0 : 320;

  return (
    <TooltipProvider delayDuration={200}>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          background: '#f3f5f7',
          zIndex: 50,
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
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSave}
                  className="gap-1.5 h-8"
                >
                  <Save size={14} />
                  保存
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
                  打印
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
                  导出图片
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
                      退出全屏
                    </>
                  ) : (
                    <>
                      <Maximize2 size={14} />
                      全屏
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
                  关闭工作台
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
                    <RichTextEditor value={nativeHtml} onChange={setNativeHtml} />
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
              minWidth: rightCollapsed ? 0 : 320,
              maxWidth: rightCollapsed ? 0 : 320,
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
    </TooltipProvider>
  );
}
