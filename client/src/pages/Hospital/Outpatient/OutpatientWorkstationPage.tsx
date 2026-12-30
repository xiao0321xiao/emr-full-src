import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Activity,
  Building2,
  FileText,
  ImagePlus,
  Inbox,
  Loader2,
  MessageCircle,
  MessageSquareMore,
  RefreshCw,
  Send,
  Settings2,
  UserCog,
  Video,
  X,
  ChevronLeft,
  Power,
} from 'lucide-react';
import {
  listPortalServiceRequests,
  replyPortalServiceRequest,
  getPortalServiceStatus,
  setPortalServiceStatus,
  portalErrorMessage,
  type PortalServiceRequestRecord,
  type PortalServiceStatus,
} from '@client/src/api/patientPortal';
import PortalConfigPage from '@client/src/pages/Hospital/Appointment/PortalConfigPage';
import { portalFieldLabel } from '@client/src/utils/portal-field-labels';
import PortalAccountsPage from '@client/src/pages/Hospital/Appointment/PortalAccountsPage';
import {
  cancelConsultReject,
  getReplyNotifyStatus,
  grantConsultMessages,
  listConsultThreads,
  rejectConsultThread,
  sendConsultMessage,
  recallConsultMessage,
  type ConsultThread,
  type ReplyNotifyStatus,
} from '@client/src/api/portalConsult';
import { createHospitalCertificate, adminListClinicRecords } from '@client/src/api/clinic';
import { createPrescription, sendPrescriptionsToPayment } from '@client/src/api/his';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { formatIsoDateTimeFull } from '@client/src/utils/format-cn-datetime';
import { consultQuota } from '@client/src/utils/consultQuota';
import ConsultOrderComposer from './ConsultOrderComposer';
import { ExamReportDialog, type ExamReportData } from '@client/src/components/ExamReportSheet';

const STATUS_FILTERS = ['全部', '待处理', '已回复'] as const;

/** 回填检查报告的常用检查项目（点一下直接填入报告单） */
const COMMON_EXAM_REPORTS = [
  '血常规（五分类）',
  '肝肾功能',
  '电解质',
  '心电图',
  '腹部彩超',
  '甲状腺彩超',
  '头颅CT',
  '胸部CT',
  '心理量表（SCL-90）',
  '阴茎长度测量',
];

/** 拒诊原因预设短语：点一下填进输入框，医生仍可自行改写或补充 */
const REJECT_REASON_PRESETS = [
  '本次症状需面诊评估，线上无法安全接诊，建议尽快到院就诊',
  '病情复杂，需结合面诊与辅助检查明确诊断，建议到院专科门诊',
  '存在自伤/伤人风险，线上无法保障安全，请立即到院急诊处置',
  '该病种不属于本医生执业范围，建议改约相应专科医师',
  '资料不完整（缺量表/检查结果），建议完善后重新发起咨询',
];

/** 赠送对话次数的快捷档位 */
const GIFT_PRESETS = [5, 10, 20, 50];

/** 药品单价兜底：库存/医保目录缺价时按通用名（再按规格）回本院药品规格库取价，避免处方金额为 0 */
function resolveDrugUnitPrice(drug: Record<string, unknown>): number {
  const direct = Number(drug.price) || 0;
  if (direct > 0) return direct;
  const name = String(drug.genericName || drug.name || '').trim();
  if (!name) return 0;
  const candidates = DRUG_SPEC_LIST.filter((item) => String(item.genericName || '').trim() === name);
  if (candidates.length === 0) return 0;
  const specText = String(drug.spec || '').replace(/\s/g, '');
  const exact = specText ? candidates.find((item) => String(item.spec || '').replace(/\s/g, '') === specText) : undefined;
  const picked = exact || candidates.find((item) => Number(item.price) > 0) || candidates[0];
  return Number(picked?.price) || 0;
}

type TabKey = 'chat' | 'consult' | 'portal-config' | 'portal-accounts';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'chat', label: '图文咨询（患者会话）', icon: <MessageCircle size={18} /> },
  { key: 'consult', label: '在线咨询 / 服务申请', icon: <MessageSquareMore size={18} /> },
  { key: 'portal-config', label: '挂号端配置', icon: <Settings2 size={18} /> },
  { key: 'portal-accounts', label: '挂号端账号管理', icon: <UserCog size={18} /> },
];

const formatTime = (value?: string) => (value ? formatIsoDateTimeFull(value).slice(0, 16) : '—');

type OrderKind = 'drug' | 'advice' | 'treat' | 'surgery' | 'exam' | 'cert';

const ORDER_BUTTONS: { kind: OrderKind; label: string }[] = [
  { kind: 'drug', label: '开药' },
  { kind: 'advice', label: '开医嘱' },
  { kind: 'treat', label: '开治疗' },
  { kind: 'surgery', label: '开手术' },
  { kind: 'exam', label: '开检查' },
  { kind: 'cert', label: '开住院证' },
];


export default function OutpatientWorkstationPage() {
  const [tab, setTab] = useState<TabKey>('chat');
  const [rows, setRows] = useState<PortalServiceRequestRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>('待处理');
  const [keyword, setKeyword] = useState('');
  const [active, setActive] = useState<PortalServiceRequestRecord | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  /* 图文咨询会话（患者端互联网医院发起，医生在此直接对话回复） */
  const [threads, setThreads] = useState<ConsultThread[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [activeThread, setActiveThread] = useState<ConsultThread | null>(null);
  /* 患者剩余可发送条数（默认 20 条，赠送后提高），列表与会话头部都显示 */
  const activeQuota = useMemo(() => consultQuota(activeThread), [activeThread]);
  const [chatInput, setChatInput] = useState('');
  const [chatPreview, setChatPreview] = useState('');
  const [chatImages, setChatImages] = useState<string[]>([]);
  const [chatVideos, setChatVideos] = useState<string[]>([]);
  /* 拒诊：填写原因 → 退号退费 → 邮件告知患者 */
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  /* 赠送对话次数：提高该患者本次图文咨询可发消息条数 */
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftExtra, setGiftExtra] = useState('10');
  const [giftNote, setGiftNote] = useState('');
  const [gifting, setGifting] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  /* 回填检查报告单：给自建账号患者直接填写并发送检查报告 */
  const [reportOpen, setReportOpen] = useState(false);
  const [reportItem, setReportItem] = useState('');
  const [reportFindings, setReportFindings] = useState('');
  const [reportConclusion, setReportConclusion] = useState('');
  const [reportDoctor, setReportDoctor] = useState('');
  const [reportSending, setReportSending] = useState(false);
  /* 报告单预览：点开消息里的「查看报告单」按 A4 版式看 / 打印 / 导出 PDF */
  const [reportView, setReportView] = useState<ExamReportData | null>(null);
  /* 检查项目下拉：直接取本院检查项目库（全部项目），不用自带的一小撮预设 */
  const [reportDropdown, setReportDropdown] = useState(false);
  const [reportCatalog, setReportCatalog] = useState<string[]>([]);
  /* 换会话/收到新消息时自动滚到最新一条，别停在最上面 */
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  /* 右侧患者档案栏：本次/既往量表检查与相关检查 */
  const [sideRecords, setSideRecords] = useState<any[]>([]);
  const sidePatientName = activeThread?.patientName || '';
  useEffect(() => {
    if (tab !== 'chat' || !sidePatientName) {
      setSideRecords([]);
      return;
    }
    let alive = true;
    adminListClinicRecords({ page: 1, pageSize: 20, patientName: sidePatientName } as any)
      .then((res: any) => {
        const rows = Array.isArray(res) ? res : (res?.items || res?.records || []);
        if (alive) setSideRecords(rows);
      })
      .catch(() => {
        if (alive) setSideRecords([]);
      });
    return () => {
      alive = false;
    };
  }, [tab, sidePatientName]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [notifyStatus, setNotifyStatus] = useState<ReplyNotifyStatus | null>(null);
  /* 开单面板：开药/医嘱/治疗/手术/检查/住院证，字段与模拟门诊一致 */
  const [orderKind, setOrderKind] = useState<OrderKind | ''>('');
  const [orderSending, setOrderSending] = useState(false);

  const handleOrderSubmit = async (text: string, payload: Record<string, unknown>) => {
    if (!activeThread) return;
    setOrderSending(true);
    try {
      if (payload.kind === 'cert') {
        const cert = payload.cert as {
          name?: string; gender?: string; age?: string; phone?: string; dept?: string; ward?: string; bed?: string;
          diagnosis?: string; condition?: 'normal' | 'urgent' | 'critical'; daycare?: boolean;
          deposit?: number; doctor?: string; visitDate?: string; note?: string;
        } | undefined;
        /* 住院证归属必须以当前会话的患者为准：弹窗里的姓名只作展示预填，
           一旦残留上一个患者的姓名，开出来的证就会挂到别人名下，患者端永远查不到 */
        const created = await createHospitalCertificate({
          patientName: activeThread.patientName,
          patientGender: cert?.gender || undefined,
          patientAge: cert?.age || undefined,
          contactPhone: activeThread.phone || cert?.phone || undefined,
          preliminaryDiagnosis: cert?.diagnosis || undefined,
          appointmentDepartment: cert?.dept || undefined,
          appointmentWard: cert?.ward || undefined,
          appointmentBed: cert?.bed || undefined,
          outpatientDate: cert?.visitDate || undefined,
          condition: cert?.condition || 'normal',
          isDaycare: Boolean(cert?.daycare),
          depositAmount: Number(cert?.deposit) || 0,
          applyDepartment: cert?.dept || undefined,
          prescribingDoctorName: cert?.doctor || '医生',
          doctorSignature: undefined,
        });
        const withNo = `登记号：${created.registrationNo || '—'}\n${text}`;
        const updated = await sendConsultMessage(activeThread.id, {
          sender: 'doctor',
          text: withNo,
          senderName: '医生',
        });
        if (updated) setActiveThread(updated);
        toast.success('住院证已开具并通知患者');
      } else {
        /* 开单落库：药品→HIS 处方（自动送收费），检查/治疗/手术→HIS 检查申请并送收费，
           这样患者端「门诊缴费」才能看到并可缴费 */
        const kind = String(payload.kind || '');
        const patientName = activeThread.patientName;
        const dept = activeThread.dept || '门诊';
        const doctor = activeThread.doctorName || '医生';
        try {
          const items: Array<Record<string, unknown>> = [];
          if (kind === 'drug') {
            const rows = (payload.drugs as Array<Record<string, unknown>>) || [];
            rows.forEach((row) => {
              const drug = (row.drug || {}) as Record<string, unknown>;
              const qty = Number(row.qty) || 1;
              const unitPrice = resolveDrugUnitPrice(drug);
              if (!drug.name) return;
              items.push({
                drugKey: String(drug.id || ''),
                drugName: String(drug.name),
                specLabel: [drug.spec, drug.packageSpec, drug.manufacturer].filter(Boolean).join(' · '),
                dosage: row.doseValue ? `${String(row.doseValue)}${String(row.doseUnit || '')}` : String(row.dose || ''),
                frequency: String(row.freq || ''),
                route: String(row.route || ''),
                quantity: qty,
                unit: String(row.qtyUnit || drug.unit || '盒'),
                unitPrice,
                subtotal: Number((qty * unitPrice).toFixed(2)),
                durationDays: Number(row.days) || undefined,
                remark: String(row.note || ''),
              });
            });
          }
          if (kind === 'exam') {
            const rows = (payload.exams as Array<Record<string, unknown>>) || [];
            rows.forEach((row) => {
              const price = Number(row.price) || 0;
              items.push({
                drugName: `【检查】${String(row.name || '')}`,
                specLabel: String(payload.examPart || '') || undefined,
                quantity: 1,
                unit: '项',
                unitPrice: price,
                subtotal: price,
              });
            });
          }
          if (kind === 'treat') {
            const rows = (payload.treats as Array<Record<string, unknown>>) || [];
            rows.forEach((row) => {
              const times = Number(row.times) || 1;
              const price = Number(row.price) || 0;
              items.push({
                drugName: `【治疗】${String(row.name || '')}`,
                frequency: String(row.freq || ''),
                quantity: times,
                unit: String(row.unit || '次'),
                unitPrice: price,
                subtotal: Number((times * price).toFixed(2)),
                remark: String(row.note || ''),
              });
            });
          }
          if (kind === 'surgery') {
            const surgery = (payload.surgery || {}) as Record<string, unknown>;
            if (surgery.name) {
              const surgeryPrice = Number(surgery.price) || 0;
              items.push({
                drugName: `【手术】${String(surgery.name)}`,
                quantity: 1,
                unit: '例',
                unitPrice: surgeryPrice,
                subtotal: surgeryPrice,
                remark: [surgery.anesthesia, surgery.surgeon, surgery.anesthetist, surgery.date].filter(Boolean).join(' · '),
              });
            }
          }
          if (items.length) {
            const created = await createPrescription({
              prescriptionType: 'outpatient',
              patientName,
              department: dept,
              prescribingDoctor: doctor,
              items,
            });
            /* 关键：先落库为草稿，再显式送入收费中心（pending_payment），
               患者端「门诊缴费」才能看到待缴金额；autoSendToPayment 会直接置为已缴费并跳过收费 */
            if (created?.id) {
              try {
                const sent = await sendPrescriptionsToPayment([created.id]);
                if (!sent || Number(sent.updatedCount || 0) === 0) {
                  toast.error('处方已开，但未送入收费（请重试或到收费处补录）');
                }
              } catch {
                toast.error('处方已开，但送收费失败，患者端门诊缴费暂时看不到');
              }
            }
          }
        } catch {
          toast.error('单据已发给患者，但写入收费失败，请重试');
        }
        const updated = await sendConsultMessage(activeThread.id, {
          sender: 'doctor',
          text,
          senderName: '医生',
        });
        if (updated) setActiveThread(updated);
        if (kind === 'scale') {
          toast.success('量表已发送，患者点「开始作答」即可在手机上作答');
        } else {
          toast.success('开单已发送给患者，可在患者端门诊缴费中缴费');
        }
      }
      setOrderKind('');
      await loadThreads();
    } catch {
      toast.error('开单发送失败，请稍后重试');
    } finally {
      setOrderSending(false);
    }
  };
  /* 赠送对话次数：给该患者本次图文咨询追加赠送条数并通知患者端 */
  const submitGift = async () => {
    if (!activeThread) return;
    const extra = Math.floor(Number(giftExtra) || 0);
    if (!(extra > 0)) {
      toast.error('请填写要赠送的次数');
      return;
    }
    setGifting(true);
    try {
      const next = await grantConsultMessages(activeThread.id, {
        extra,
        doctorName: activeThread.doctorName || '医生',
        note: giftNote.trim(),
      });
      if (next) setActiveThread(next);
      setGiftOpen(false);
      setGiftNote('');
      await loadThreads();
      toast.success(`已赠送 ${extra} 条对话次数，患者端已同步提示`);
    } catch {
      toast.error('赠送失败，请稍后重试');
    } finally {
      setGifting(false);
    }
  };

  const loadThreads = useCallback(async () => {
    setThreadLoading(true);
    try {
      const list = await listConsultThreads();
      setThreads(list);
      setActiveThread((prev) => (prev ? list.find((item) => item.id === prev.id) || prev : prev));
    } catch {
      toast.error('加载患者会话失败，请确认服务已启动');
    } finally {
      setThreadLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab !== 'chat') return undefined;
    void loadThreads();
    const timer = window.setInterval(() => { void loadThreads(); }, 5000);
    return () => window.clearInterval(timer);
  }, [tab, loadThreads]);

  /* 医生发图/发视频：与患者端一致，图片压缩到长边 900 再转 base64，随消息一起下发 */
  const compressChatImage = (file: File): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const raw = String(reader.result || '');
        const img = new Image();
        img.onload = () => {
          const max = 900;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(raw);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.72));
          } catch {
            resolve(raw);
          }
        };
        img.onerror = () => resolve(raw);
        img.src = raw;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  const pickChatImages = async (files: FileList | null) => {
    const list = Array.from(files || []).filter((file) => /^image\//.test(file.type));
    if (list.length === 0) return;
    const room = Math.max(0, 9 - chatImages.length);
    if (room === 0) {
      toast.error('一次最多发送 9 张图片');
      return;
    }
    const picked = await Promise.all(list.slice(0, room).map((file) => compressChatImage(file)));
    setChatImages((prev) => [...prev, ...picked.filter(Boolean)].slice(0, 9));
  };

  const pickChatVideos = async (files: FileList | null) => {
    const list = Array.from(files || []).filter((file) => /^video\//.test(file.type));
    if (list.length === 0) return;
    const room = Math.max(0, 3 - chatVideos.length);
    if (room === 0) {
      toast.error('一次最多发送 3 个视频');
      return;
    }
    const picked = await Promise.all(list.slice(0, room).map((file) => readFileAsDataUrl(file)));
    setChatVideos((prev) => [...prev, ...picked.filter(Boolean)].slice(0, 3));
  };

  const threadId = activeThread?.id || '';
  const messageCount = activeThread?.messages?.length || 0;
  useLayoutEffect(() => {
    /* 打开会话 / 收到新消息后必须停在最新一条：图片与字体是异步撑高的，反复校正到高度稳定为止 */
    const stuckTo = () => {
      const box = chatScrollRef.current;
      if (!box) return;
      box.scrollTop = box.scrollHeight;
      let node: HTMLElement | null = box.parentElement;
      while (node && node !== document.body) {
        if (node.scrollHeight > node.clientHeight + 4) node.scrollTop = node.scrollHeight;
        node = node.parentElement;
      }
      const scroller = document.scrollingElement as HTMLElement | null;
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 4) scroller.scrollTop = scroller.scrollHeight;
      chatEndRef.current?.scrollIntoView({ block: 'end' });
    };
    let lastHeight = -1;
    let sameCount = 0;
    let ticks = 0;
    const timer = window.setInterval(() => {
      stuckTo();
      const box = chatScrollRef.current;
      const height = box ? box.scrollHeight : 0;
      ticks += 1;
      if (height === lastHeight) sameCount += 1;
      else sameCount = 0;
      lastHeight = height;
      /* 高度连续几轮不变或已校正 25 轮（约 1.5 秒）就收手 */
      if ((sameCount >= 3 && ticks > 6) || ticks >= 25) window.clearInterval(timer);
    }, 60);
    stuckTo();
    const imgs = Array.from(chatScrollRef.current ? chatScrollRef.current.querySelectorAll('img') : []);
    const onLoad = () => stuckTo();
    imgs.forEach((img) => {
      if (!img.complete) img.addEventListener('load', onLoad, { once: true });
    });
    return () => {
      window.clearInterval(timer);
      imgs.forEach((img) => img.removeEventListener('load', onLoad));
    };
  }, [threadId, messageCount]);

  useEffect(() => {
    if (!threadId) {
      setNotifyStatus(null);
      return;
    }
    let cancelled = false;
    getReplyNotifyStatus({ patientNo: activeThread?.patientNo, patientName: activeThread?.patientName })
      .then((res) => { if (!cancelled) setNotifyStatus(res); })
      .catch(() => { if (!cancelled) setNotifyStatus(null); });
    return () => { cancelled = true; };
  }, [threadId, activeThread?.patientNo, activeThread?.patientName]);

  /* 已拒诊：患者端会话已结束（患者不能再发），医生仍可继续发送说明 */
  const threadClosed = /已拒诊/.test(String(activeThread?.status || ''));

  /* 全科停诊：停诊后患者端不能再发图文咨询、不能再预约挂号 */
  const [suspendStatus, setSuspendStatus] = useState<PortalServiceStatus>({ suspended: false, reason: '' });
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [suspendSaving, setSuspendSaving] = useState(false);
  useEffect(() => {
    let cancelled = false;
    getPortalServiceStatus()
      .then((res) => { if (!cancelled) { setSuspendStatus(res); setSuspendReason(res.reason || ''); } })
      .catch(() => { /* 取不到按开诊处理 */ });
    return () => { cancelled = true; };
  }, []);
  const saveSuspend = async (suspended: boolean) => {
    setSuspendSaving(true);
    try {
      const next = await setPortalServiceStatus({ suspended, reason: suspendReason.trim(), updatedBy: '门诊工作站' });
      setSuspendStatus(next);
      setSuspendReason(next.reason || '');
      setSuspendOpen(false);
      toast.success(suspended ? '已设置全院停诊：患者端已暂停图文咨询' : '已恢复开诊：患者端可正常发起图文咨询');
    } catch (error) {
      toast.error(`保存失败：${portalErrorMessage(error, '请稍后重试')}`);
    } finally {
      setSuspendSaving(false);
    }
  };

  const sendChatReply = async () => {
    if (!activeThread) return;
    const text = chatInput.trim();
    if (!text && chatImages.length === 0 && chatVideos.length === 0) {
      toast.error('请输入回复内容，或选择图片/视频');
      return;
    }
    setChatSending(true);
    try {
      const updated = await sendConsultMessage(activeThread.id, {
        sender: 'doctor',
        text,
        ...(chatImages.length ? { images: chatImages } : {}),
        ...(chatVideos.length ? { videos: chatVideos } : {}),
      });
      if (updated) setActiveThread(updated);
      setChatInput('');
      setChatImages([]);
      setChatVideos([]);
      await loadThreads();
      toast.success('已发送，患者端「就诊记录 → 线上问诊」可见');
    } catch {
      toast.error('发送失败，请稍后重试');
    } finally {
      setChatSending(false);
    }
  };

  /* 打开回填报告面板时按需加载本院检查项目库（项目量大，避免拖慢工作台首屏） */
  const openExamReport = () => {
    setReportDoctor(activeThread?.doctorName || '');
    setReportOpen(true);
    if (reportCatalog.length === 0) {
      void import('@client/src/data/exam-items')
        .then((mod) => {
          const names = Array.from(
            new Set(
              mod.EXAM_ITEMS
                .map((item) => String(item.name || '').trim())
                .filter(Boolean),
            ),
          );
          const extra = COMMON_EXAM_REPORTS.filter((name) => !names.includes(name));
          setReportCatalog([...extra, ...names]);
        })
        .catch(() => setReportCatalog(COMMON_EXAM_REPORTS));
    }
  };

  /* 下拉候选：空关键词给前 60 条，有关键词在全库里模糊匹配 */
  const reportOptions = (() => {
    const src = reportCatalog.length ? reportCatalog : COMMON_EXAM_REPORTS;
    const kw = reportItem.trim().toLowerCase();
    if (!kw) return src.slice(0, 60);
    return src.filter((name) => name.toLowerCase().includes(kw)).slice(0, 60);
  })();

  /* 回填检查报告单：把检查项目、所见、结论作为一条报告消息发给患者 */
  const sendExamReport = async () => {
    if (!activeThread) return;
    const item = reportItem.trim();
    if (!item) {
      toast.error('请填写或选择检查项目');
      return;
    }
    if (!reportFindings.trim() && !reportConclusion.trim()) {
      toast.error('请填写检查所见或检查结论');
      return;
    }
    setReportSending(true);
    try {
      const dateStr = new Date().toLocaleDateString('zh-CN');
      const text = [
        `【检查报告单】${item}`,
        `患者：${activeThread.patientName || ''}${activeThread.patientNo ? `（${activeThread.patientNo}）` : ''}`,
        reportFindings.trim() ? `检查所见：${reportFindings.trim()}` : '',
        reportConclusion.trim() ? `检查结论：${reportConclusion.trim()}` : '',
        `报告医师：${reportDoctor.trim() || activeThread.doctorName || '医生'}　报告日期：${dateStr}`,
      ].filter(Boolean).join('\n');
      const updated = await sendConsultMessage(activeThread.id, {
        sender: 'doctor',
        senderName: reportDoctor.trim() || activeThread.doctorName || '医生',
        text,
        report: {
          item,
          findings: reportFindings.trim(),
          conclusion: reportConclusion.trim(),
          doctor: reportDoctor.trim() || activeThread.doctorName || '医生',
          date: dateStr,
          patientName: activeThread.patientName || '',
          patientNo: activeThread.patientNo || '',
          dept: activeThread.dept || '',
        },
      });
      if (updated) setActiveThread(updated);
      setReportOpen(false);
      setReportItem('');
      setReportFindings('');
      setReportConclusion('');
      await loadThreads();
      toast.success('检查报告已发送给患者');
    } catch {
      toast.error('报告发送失败，请稍后重试');
    } finally {
      setReportSending(false);
    }
  };

  /* 撤回自己发出的消息 */
  const recallMessage = async (msgId: string) => {
    if (!activeThread) return;
    try {
      const updated = await recallConsultMessage(activeThread.id, msgId);
      if (updated) setActiveThread(updated);
      await loadThreads();
      toast.success('已撤回');
    } catch {
      toast.error('撤回失败，请稍后重试');
    }
  };

  const submitReject = async () => {
    if (!activeThread) return;
    setRejecting(true);
    try {
      const res = await rejectConsultThread(activeThread.id, {
        reason: rejectReason.trim(),
        doctorName: activeThread.doctorName || '',
        refundFee: true,
      });
      if (res.thread) setActiveThread(res.thread);
      setRejectOpen(false);
      setRejectReason('');
      await loadThreads();
      toast.success(
        res.refunded
          ? `已拒诊，挂号费 ¥${Number(res.fee || 0).toFixed(2)} 已退回，邮件已告知患者`
          : '已拒诊并邮件告知患者（未找到待退费挂号记录）',
      );
    } catch {
      toast.error('拒诊失败，请稍后重试');
    } finally {
      setRejecting(false);
    }
  };

  const submitCancelReject = async () => {
    if (!activeThread) return;
    if (!window.confirm('确定取消拒诊吗？会话将恢复为可继续对话，拒诊时自动退回的挂号单也会恢复为「已挂号」，请到挂号处核对缴费。')) return;
    setRejecting(true);
    try {
      const res = await cancelConsultReject(activeThread.id, { doctorName: activeThread.doctorName || '' });
      if (res.thread) setActiveThread(res.thread);
      await loadThreads();
      toast.success(res.restored ? '已取消拒诊，挂号单已恢复为已挂号' : '已取消拒诊，会话恢复对话');
    } catch {
      toast.error('取消拒诊失败，请稍后重试');
    } finally {
      setRejecting(false);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await listPortalServiceRequests());
    } catch {
      toast.error('加载服务申请失败，请确认本地服务已启动');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'consult') void load();
  }, [tab, load]);

  const view = useMemo(() => {
    const kw = keyword.trim();
    return rows.filter((row) => {
      if (filter !== '全部' && row.status !== filter) return false;
      if (!kw) return true;
      const text = `${row.patientName} ${row.requestNo || ''} ${row.serviceTitle} ${row.phone || ''} ${Object.values(row.values || {}).join(' ')}`;
      return text.includes(kw);
    });
  }, [rows, filter, keyword]);

  const pendingCount = rows.filter((row) => row.status === '待处理').length;

  const openDetail = (row: PortalServiceRequestRecord) => {
    setActive(row);
    setReply(row.reply || '');
  };

  const sendReply = async () => {
    if (!active) return;
    if (!reply.trim()) {
      toast.error('请填写回复内容');
      return;
    }
    setSending(true);
    try {
      const saved = await replyPortalServiceRequest(active.id, { reply: reply.trim(), status: '已回复' });
      setRows((prev) => prev.map((row) => (row.id === saved.id ? saved : row)));
      setActive(saved);
      toast.success('回复已发送，患者端可见');
    } catch {
      toast.error('回复失败，请稍后重试');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <aside className="flex h-screen w-[232px] shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="shrink-0 border-b border-slate-100 px-3 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Activity size={16} />
            </span>
            <div>
              <div className="text-[15px] font-bold text-slate-900">门诊工作站</div>
              <div className="text-[10px] text-slate-500">在线咨询 · 挂号端配置 · 账号管理</div>
            </div>
          </div>
        </div>
        <div className="hide-scrollbar flex-1 overflow-y-auto overscroll-contain px-2 py-2">
          <div className="flex items-center gap-1 px-2 pb-1 text-[12px] font-bold tracking-wide text-slate-500">
            <span className="h-3 w-0.5 rounded bg-blue-500" />
            门诊业务
          </div>
          <nav className="space-y-0.5">
            {TABS.map((item) => (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] transition ${
                  tab === item.key ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="shrink-0 border-t border-slate-200 p-2">
          <Link
            to="/hospital"
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
            title="返回医院导航"
          >
            <Building2 size={16} />
            返回医院导航
          </Link>
        </div>
      </aside>

      <main className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        <div className="border-b border-slate-200 bg-white px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Activity size={20} />
            </span>
            <div className="min-w-0">
              <h1 className="text-[19px] font-bold leading-tight text-slate-900">
                {TABS.find((item) => item.key === tab)?.label}
              </h1>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                挂号端患者提交的在线咨询、医技预约等申请在此查看并回复；挂号端配置与账号管理也已并入本站。
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-4">
        {tab === 'consult' && (
          <div>
            {active === null && (
              <>
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
                    {STATUS_FILTERS.map((item) => (
                      <button
                        key={item}
                        onClick={() => setFilter(item)}
                        className="h-8 min-w-[68px] rounded-md px-3 text-center text-[13.5px] leading-none transition-colors"
                        style={filter === item ? { backgroundColor: '#0d9488', color: '#fff' } : { color: '#4a5568' }}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <input
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder="搜索患者姓名 / 申请单号 / 内容"
                    className="h-9 w-[280px] rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] outline-none focus:border-teal-500"
                  />
                  <button
                    onClick={() => void load()}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-[13.5px] text-slate-600 hover:border-teal-400 hover:text-teal-600"
                  >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />刷新
                  </button>
                  <span className="ml-auto text-[13px] text-slate-500">待处理 {pendingCount} 条 · 共 {rows.length} 条</span>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <table className="w-full text-left text-[13.5px]">
                    <thead className="bg-slate-50 text-[12.5px] text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">申请单号</th>
                        <th className="px-4 py-3 font-medium">服务项目</th>
                        <th className="px-4 py-3 font-medium">患者</th>
                        <th className="px-4 py-3 font-medium">提交时间</th>
                        <th className="px-4 py-3 font-medium">状态</th>
                        <th className="px-4 py-3 text-right font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading && (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                            <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />加载中…
                          </td>
                        </tr>
                      )}
                      {!loading && view.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                            <Inbox className="mr-2 inline h-4 w-4" />暂无服务申请
                          </td>
                        </tr>
                      )}
                      {!loading && view.map((row) => (
                        <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-mono text-[12.5px] text-slate-600">{row.requestNo || row.id.slice(0, 8)}</td>
                          <td className="px-4 py-3 text-slate-800">{row.serviceTitle}</td>
                          <td className="px-4 py-3 text-slate-700">
                            {row.patientName || '—'}
                            {row.phone ? <span className="ml-2 text-[12px] text-slate-400">{row.phone}</span> : null}
                          </td>
                          <td className="px-4 py-3 text-slate-500">{formatTime(row.createdAt)}</td>
                          <td className="px-4 py-3">
                            <span
                              className="rounded-full px-2 py-[2px] text-[12px]"
                              style={row.status === '已回复' ? { backgroundColor: '#e8f8f4', color: '#2a8f80' } : { backgroundColor: '#fff5e6', color: '#b7791f' }}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button onClick={() => openDetail(row)} className="text-[13px] text-teal-600 hover:underline">
                              {row.status === '已回复' ? '查看/追加' : '查看并回复'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {active !== null && (
              <div className="mx-auto max-w-[720px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <div className="text-[16px] font-semibold text-slate-800">{active.serviceTitle}</div>
                    <div className="mt-1 text-[12.5px] text-slate-500">
                      {active.requestNo || active.id} · {active.patientName} · {formatTime(active.createdAt)}
                    </div>
                  </div>
                  <button onClick={() => setActive(null)} className="text-slate-400 hover:text-slate-600" aria-label="返回列表">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="max-h-[52vh] overflow-y-auto px-5 py-4">
                  <div className="text-[13px] font-medium text-slate-700">申请内容</div>
                  <dl className="mt-2 space-y-1.5">
                    {Object.entries(active.values || {}).filter(([, value]) => value).map(([key, value]) => (
                      <div key={key} className="flex gap-2 text-[13.5px] leading-[1.8]">
                        <dt className="w-[92px] shrink-0 text-slate-400">{portalFieldLabel(key)}</dt>
                        <dd className="min-w-0 flex-1 whitespace-pre-wrap text-slate-700">{value}</dd>
                      </div>
                    ))}
                    {Object.keys(active.values || {}).length === 0 && <div className="text-[13px] text-slate-400">（无填写内容）</div>}
                  </dl>
                  {active.reply ? (
                    <div className="mt-4 rounded-lg bg-[#f2fbf9] px-3 py-2 text-[13px] leading-[1.8] text-[#2a8f80]">
                      <div className="font-medium">已回复（{formatTime(active.repliedAt)}）</div>
                      <div className="whitespace-pre-wrap">{active.reply}</div>
                    </div>
                  ) : null}
                  <div className="mt-4">
                    <div className="text-[13px] font-medium text-slate-700">回复内容</div>
                    <textarea
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      rows={4}
                      placeholder="填写回复内容，患者端提交后即可看到"
                      className="mt-2 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3">
                  <button onClick={() => setActive(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-[13.5px] text-slate-600 hover:border-slate-400">
                    返回列表
                  </button>
                  <button
                    onClick={() => void sendReply()}
                    disabled={sending}
                    className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-[13.5px] text-white hover:bg-teal-700 disabled:opacity-60"
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}发送回复
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'chat' && (
          <>
          <div className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${suspendStatus.suspended ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-white'}`}>
            <div className="flex min-w-0 items-center gap-2 text-[13px]">
              <span className={`shrink-0 rounded-full px-2 py-[1px] text-[11.5px] ${suspendStatus.suspended ? 'bg-rose-600 text-white' : 'bg-emerald-50 text-emerald-700'}`}>
                {suspendStatus.suspended ? '全院停诊中' : '正常开诊'}
              </span>
              <span className="min-w-0 truncate text-slate-600">
                {suspendStatus.suspended
                  ? `患者端已暂停图文咨询（挂号、预约照常）${suspendStatus.reason ? `（${suspendStatus.reason}）` : ''}${suspendStatus.updatedAt ? ` · ${formatTime(suspendStatus.updatedAt)}` : ''}`
                  : '患者端可正常发起图文咨询'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => { setSuspendReason(suspendStatus.reason || ''); setSuspendOpen(true); }}
              className={`flex shrink-0 items-center gap-1 rounded-lg border px-3 text-[12.5px] ${suspendStatus.suspended ? 'border-emerald-300 text-emerald-700 hover:border-emerald-500 hover:bg-emerald-50' : 'border-rose-300 text-rose-600 hover:border-rose-500 hover:bg-rose-50'}`}
              style={{ height: 30 }}
            >
              <Power className="h-3.5 w-3.5" />{suspendStatus.suspended ? '恢复开诊' : '全科停诊'}
            </button>
          </div>
          <div className="flex h-[calc(100vh-190px)] min-h-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <aside
              className="flex shrink-0 flex-col overflow-hidden border-r border-slate-200"
              style={{ width: 208, minWidth: 208, maxWidth: 208 }}
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
                <span className="text-[13.5px] font-semibold text-slate-800">患者会话（{threads.length}）</span>
                <button onClick={() => void loadThreads()} className="flex items-center gap-1 text-[12.5px] text-teal-600 hover:underline">
                  <RefreshCw className={`h-3.5 w-3.5 ${threadLoading ? 'animate-spin' : ''}`} />刷新
                </button>
              </div>
              <div className="hide-scrollbar flex-1 overflow-y-auto">
                {threads.length === 0 && (
                  <div className="px-4 py-10 text-center text-[13px] text-slate-400">
                    <Inbox className="mx-auto mb-2 h-5 w-5" />暂无患者图文咨询
                  </div>
                )}
                {threads.map((thread) => {
                  const last = thread.messages && thread.messages.length ? thread.messages[thread.messages.length - 1] : null;
                  const current = activeThread?.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      onClick={() => { setActiveThread(thread); setChatInput(''); }}
                      className={`block w-full overflow-hidden border-b border-slate-100 px-3 py-2.5 text-left transition ${current ? 'bg-teal-50' : 'hover:bg-slate-50'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-slate-800">{thread.patientName || '患者'}</span>
                        <span
                          className="shrink-0 rounded-full px-2 py-[1px] text-[11px]"
                          style={thread.status === '已回复' ? { backgroundColor: '#e8f8f4', color: '#2a8f80' } : { backgroundColor: '#fff5e6', color: '#b7791f' }}
                        >
                          {thread.status || '待回复'}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[12px] text-slate-500">{thread.subject || thread.dept || '图文咨询'}</div>
                      {last && (
                        <div className="mt-0.5 truncate text-[12px] text-slate-400">
                          {last.sender === 'doctor' ? '医生：' : ''}
                          {String(last.text || '').replace(/\s+/g, ' ').slice(0, 60)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="flex min-w-0 flex-1 flex-col">
              {activeThread ? (
                <>
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setActiveThread(null)}
                      className="mr-2 flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[12.5px] text-slate-600 hover:border-slate-300 hover:text-slate-800"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />返回列表
                    </button>
                    <div className="min-w-0">
                      <div className="truncate text-[15px] font-semibold text-slate-800">
                        {activeThread.patientName || '患者'}
                        <span className="ml-2 text-[12.5px] font-normal text-slate-500">{activeThread.patientNo || ''}</span>
                      </div>
                      <div className="mt-0.5 text-[12px] text-slate-500">
                        {activeThread.subject || '图文咨询'} · {activeThread.dept || '精神病学科'} · {formatTime(activeThread.createdAt)} ·{' '}
                        <span className={activeQuota.remain <= 3 ? 'font-medium text-rose-600' : 'font-medium text-teal-700'}>
                          患者剩余 {activeQuota.remain} 条对话次数（已发 {activeQuota.sent}/{activeQuota.limit}）
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-[2px] text-[12px] text-slate-600">{activeThread.status || '待回复'}</span>
                      {(activeThread.status || '') !== '已拒诊' && (
                        <button
                          type="button"
                          onClick={() => { setRejectReason(''); setRejectOpen(true); }}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-[12.5px] text-rose-600 hover:bg-rose-100"
                        >
                          拒诊患者
                        </button>
                      )}
                      {(activeThread.status || '') === '已拒诊' && (
                        <button
                          type="button"
                          disabled={rejecting}
                          onClick={submitCancelReject}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12.5px] text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                        >
                          {rejecting ? '处理中…' : '取消拒诊'}
                        </button>
                      )}
                      {(activeThread.status || '') !== '已拒诊' && (
                        <button
                          type="button"
                          onClick={() => { setGiftExtra('10'); setGiftNote(''); setGiftOpen(true); }}
                          className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1 text-[12.5px] text-teal-700 hover:bg-teal-100"
                        >
                          赠送对话次数
                        </button>
                      )}
                    </div>
                  </div>
                  {notifyStatus ? (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-100 bg-[#f7fbfa] px-4 py-1.5 text-[11.5px] text-slate-500">
                      <span className="text-slate-600">
                        回复通知邮箱：<span className="font-medium text-teal-700">{notifyStatus.email}</span>
                        {notifyStatus.fallback ? '（患者未登记邮箱，转发院方邮箱）' : ''}
                      </span>
                      <span>邮件服务：{notifyStatus.smtpConfigured ? '正常' : '未连接'}</span>
                      {notifyStatus.last ? (
                        <span className={notifyStatus.last.ok ? 'text-teal-700' : 'text-rose-600'}>
                          最近一次：{notifyStatus.last.ok ? '已发出' : `失败（${notifyStatus.last.error || '未知原因'}）`}
                        </span>
                      ) : (
                        <span>最近一次：暂无发送记录</span>
                      )}
                    </div>
                  ) : null}
                  <div ref={chatScrollRef} className="hide-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#f7f9fb] px-4 py-4">
                    <div className="rounded-xl border border-teal-100 bg-white px-3.5 py-3">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-slate-800">患者提交的问诊信息</span>
                        <span className="text-[11.5px] text-slate-400">{activeThread.service || '图文咨询'} · {formatTime(activeThread.createdAt)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[12.5px] text-slate-600">
                        <div>就诊人：{activeThread.patientName || '—'}</div>
                        <div>就诊号：{activeThread.patientNo || '—'}</div>
                        <div>科室：{activeThread.dept || '精神病学科'}</div>
                        <div>手机号：{activeThread.phone || '—'}</div>
                        <div className="col-span-2">预约医生：{activeThread.doctorName || '待分配'}</div>
                      </div>
                      <div className="mt-2 rounded-lg bg-[#f4f8f8] px-3 py-2 text-[13px] leading-[1.7] text-slate-700" style={{ whiteSpace: 'pre-wrap' }}>
                        <span className="mr-1 font-medium text-slate-500">病情描述：</span>
                        {activeThread.symptom || '患者未填写病情描述'}
                      </div>
                    </div>
                    {(activeThread.messages || []).length === 0 && <div className="py-10 text-center text-[13px] text-slate-400">暂无消息</div>}
                    {(activeThread.messages || []).map((msg) => {
                      const mine = msg.sender === 'doctor';
                      return (
                        <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div style={{ maxWidth: '72%' }}>
                            <div className={`mb-1 text-[11px] text-slate-400 ${mine ? 'text-right' : ''}`}>
                              {mine ? '我' : (msg.senderName || activeThread.patientName || '患者')} · {formatIsoDateTimeFull(msg.at).slice(5, 16)}
                            </div>
                            <div
                              className="whitespace-pre-wrap break-words px-3 py-2 text-[13.5px] leading-[1.75]"
                              style={{ borderRadius: 10, background: mine ? '#0d9488' : '#ffffff', color: mine ? '#ffffff' : '#1f2937', border: mine ? 'none' : '1px solid #e8edf2' }}
                            >
                              {msg.image ? (
                                <img
                                  src={msg.image}
                                  alt="对话图片"
                                  onClick={() => setChatPreview(msg.image || '')}
                                  style={{ display: 'block', maxWidth: '100%', borderRadius: 6, cursor: 'zoom-in' }}
                                />
                              ) : null}
                              {Array.isArray(msg.images) && msg.images.length > 0 ? (
                                <div style={{ display: 'grid', gridTemplateColumns: msg.images.length > 1 ? 'repeat(3, 1fr)' : '1fr', gap: 4 }}>
                                  {msg.images.map((src, idx) => (
                                    <img
                                      key={`m-${idx}`}
                                      src={src}
                                      alt={`对话图片${idx + 1}`}
                                      onClick={() => setChatPreview(src)}
                                      style={{ display: 'block', width: '100%', height: msg.images && msg.images.length > 1 ? 68 : 'auto', maxHeight: 200, objectFit: 'cover', borderRadius: 6, background: '#f5f7f9', cursor: 'zoom-in' }}
                                    />
                                  ))}
                                </div>
                              ) : null}
                              {Array.isArray(msg.videos) && msg.videos.length > 0 ? (
                                <div style={{ marginTop: msg.image || (msg.images && msg.images.length) ? 6 : 0 }}>
                                  {msg.videos.map((src, idx) => (
                                    <video
                                      key={`v-${idx}`}
                                      src={src}
                                      controls
                                      playsInline
                                      style={{ display: 'block', width: '100%', maxWidth: 320, borderRadius: 6, background: '#000', marginTop: idx ? 4 : 0 }}
                                    />
                                  ))}
                                </div>
                              ) : null}
                              {msg.text ? <span style={{ display: msg.image || (msg.images && msg.images.length) || (msg.videos && msg.videos.length) ? 'block' : 'inline', marginTop: msg.image || (msg.images && msg.images.length) || (msg.videos && msg.videos.length) ? 6 : 0 }}>{msg.text}</span> : null}
                              {msg.report ? (
                                <button
                                  type="button"
                                  onClick={() => setReportView(msg.report as ExamReportData)}
                                  style={{ display: 'block', width: '100%', marginTop: 8, padding: '6px 10px', borderRadius: 8, background: '#ffffff', color: '#0d9488', fontSize: 12.5, fontWeight: 600, textAlign: 'center' }}
                                >
                                  查看检查报告单 · 打印 / 导出 PDF
                                </button>
                              ) : null}
                            </div>
                            {mine && !(msg as { recalled?: boolean }).recalled ? (
                              <div className="mt-1 text-right">
                                <button
                                  type="button"
                                  onClick={() => void recallMessage(msg.id)}
                                  className="text-[11px] text-slate-400 hover:text-rose-500"
                                >
                                  撤回
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={chatEndRef} />
                  </div>
                  <div className="border-t border-slate-200 px-3 py-2">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {ORDER_BUTTONS.map((item) => (
                        <button
                          key={item.kind}
                          onClick={() => setOrderKind(item.kind)}
                          className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1 text-[13px] text-teal-700 hover:bg-teal-100"
                        >
                          {item.label}
                        </button>
                      ))}
                      <span className="ml-auto text-[11.5px] text-slate-400">开药/医嘱/治疗/手术/检查/住院证均与模拟门诊同规格，开具后下发到患者端</span>
                    </div>
                    {chatImages.length || chatVideos.length ? (
                      <div className="mb-2 flex flex-wrap gap-2">
                        {chatImages.map((src, index) => (
                          <div key={`img-${index}`} className="relative inline-block">
                            <img src={src} alt="待发送图片" style={{ height: 64, borderRadius: 6, border: '1px solid #e6eaee' }} />
                            <button
                              type="button"
                              onClick={() => setChatImages((prev) => prev.filter((_, i) => i !== index))}
                              className="absolute flex items-center justify-center rounded-full bg-black/60 text-white"
                              style={{ width: 18, height: 18, right: -6, top: -6, fontSize: 12, lineHeight: 1 }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        {chatVideos.map((src, index) => (
                          <div key={`video-${index}`} className="relative inline-block">
                            <video src={src} style={{ height: 64, borderRadius: 6, border: '1px solid #e6eaee' }} muted />
                            <button
                              type="button"
                              onClick={() => setChatVideos((prev) => prev.filter((_, i) => i !== index))}
                              className="absolute flex items-center justify-center rounded-full bg-black/60 text-white"
                              style={{ width: 18, height: 18, right: -6, top: -6, fontSize: 12, lineHeight: 1 }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {threadClosed && (
                      <div className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-800">
                        该患者本次图文咨询已被拒诊，患者端已结束（患者不能再发消息）。医生仍可继续发送说明、告知到院事项或补发检查报告。
                      </div>
                    )}
                    <textarea
                      value={chatInput}
                      onChange={(event) => setChatInput(event.target.value)}
                      rows={3}
                      placeholder={threadClosed ? '该患者已拒诊结束，医生仍可继续发送说明（患者只读）' : '输入回复内容，患者端「就诊记录 → 线上问诊」实时可见（Ctrl+Enter 发送；也可直接发图片/视频）'}
                      onKeyDown={(event) => {
                        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') void sendChatReply();
                      }}
                      className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13.5px] outline-none focus:border-teal-500 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                    />
                    <div className="mt-2 flex items-center justify-end gap-2">
                      <div className="mr-auto flex items-center gap-2">
                      <label
                        className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:border-teal-500 hover:text-teal-600"
                        style={{ width: 34, height: 32 }}
                        title="发送图片（可多选，最多 9 张）"
                      >
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          style={{ display: 'none' }}
                          onChange={(event) => {
                            void pickChatImages(event.target.files);
                            event.target.value = '';
                          }}
                        />
                        <ImagePlus className="h-4 w-4" />
                      </label>
                      <label
                        className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:border-teal-500 hover:text-teal-600"
                        style={{ width: 34, height: 32 }}
                        title="发送视频（可多选，不限制大小）"
                      >
                        <input
                          type="file"
                          accept="video/*"
                          multiple
                          style={{ display: 'none' }}
                          onChange={(event) => {
                            void pickChatVideos(event.target.files);
                            event.target.value = '';
                          }}
                        />
                        <Video className="h-4 w-4" />
                      </label>
                      <button
                        type="button"
                        onClick={() => openExamReport()}
                        className="flex shrink-0 items-center gap-1 rounded-lg border border-teal-300 px-2.5 text-[12.5px] text-teal-700 hover:border-teal-500 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
                        style={{ height: 32 }}
                        title="给该患者填写并发送检查报告单"
                      >
                        <FileText className="h-4 w-4" />回填检查报告
                      </button>
                      </div>
                      <button onClick={() => { setChatInput(''); setChatImages([]); setChatVideos([]); }} className="rounded-lg border border-slate-300 px-3 py-1.5 text-[13px] text-slate-600 hover:border-slate-400">清空</button>
                      <button
                        onClick={() => void sendChatReply()}
                        disabled={chatSending}
                        className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-1.5 text-[13.5px] text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {chatSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}发送回复
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center text-slate-400">
                  <MessageCircle className="mb-2 h-8 w-8" />
                  <div className="text-[13.5px]">左侧选择一条患者图文咨询，直接在右侧对话回复</div>
                </div>
              )}
            </section>

            {/* 右侧患者档案栏：历史咨询 + 本次/既往量表 + 既往相关检查 */}
            {activeThread && (
              <aside className="hidden w-[272px] shrink-0 flex-col overflow-hidden border-l border-slate-200 bg-[#f8fafb] xl:flex">
                <div className="border-b border-slate-200 px-3 py-2.5 text-[13px] font-semibold text-slate-800">患者档案 · {activeThread.patientName || '患者'}</div>
                <div className="hide-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3 text-[12.5px] leading-[1.7] text-slate-600">
                  <div>
                    <div className="mb-1 font-medium text-slate-700">历史咨询记录（{threads.filter((item) => item.patientName === activeThread.patientName).length}）</div>
                    {threads.filter((item) => item.patientName === activeThread.patientName).map((item) => (
                      <button
                        key={`side-thread-${item.id}`}
                        type="button"
                        onClick={() => setActiveThread(item)}
                        className={`mb-1 block w-full truncate rounded-md px-2 py-1 text-left ${item.id === activeThread.id ? 'bg-teal-50 text-teal-700' : 'hover:bg-slate-100'}`}
                      >
                        {(item.subject || '图文咨询').slice(0, 14)} · {(item.createdAt || '').slice(5, 10)}
                      </button>
                    ))}
                    {threads.filter((item) => item.patientName === activeThread.patientName).length === 0 && <div className="text-slate-400">暂无历史咨询</div>}
                  </div>
                  <div>
                    <div className="mb-1 font-medium text-slate-700">量表检查</div>
                    {sideRecords.length === 0 && <div className="text-slate-400">暂无量表记录</div>}
                    {sideRecords.slice(0, 8).map((row) => {
                      const scaleNames = (row.scales || row.scaleItems || []).map((item: any) => item?.scaleName || item?.name || item).filter(Boolean);
                      if (scaleNames.length === 0) return null;
                      return (
                        <div key={`side-scale-${row.id}`} className="mb-1.5 rounded-md bg-white px-2 py-1">
                          <div className="text-[11.5px] text-slate-400">{(row.visitDate || row.createdAt || '').slice(0, 10)}</div>
                          <div>{scaleNames.join('、')}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div>
                    <div className="mb-1 font-medium text-slate-700">既往相关检查</div>
                    {sideRecords.length === 0 && <div className="text-slate-400">暂无检查记录</div>}
                    {sideRecords.slice(0, 8).map((row) => {
                      const examNames = (row.examItems || row.examinations || []).map((item: any) => item?.examName || item?.name || item).filter(Boolean);
                      if (examNames.length === 0) return null;
                      return (
                        <div key={`side-exam-${row.id}`} className="mb-1.5 rounded-md bg-white px-2 py-1">
                          <div className="text-[11.5px] text-slate-400">{(row.visitDate || row.createdAt || '').slice(0, 10)}</div>
                          <div>{examNames.join('、')}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </aside>
            )}
          </div>
          </>
        )}

        {suspendOpen ? (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="text-[15.5px] font-semibold text-slate-800">{suspendStatus.suspended ? '恢复开诊' : '全科停诊'}</div>
                <button type="button" onClick={() => setSuspendOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
              </div>
              <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[12.5px] leading-[1.7] text-amber-800">
                {suspendStatus.suspended
                  ? '恢复后患者端立即可正常发起图文咨询。'
                  : '停诊只影响「图文咨询」：患者进入互联网医院会看到暂停提示，不能再提交图文咨询；挂号、预约、缴费、报告等其它功能全部照常。院内门诊工作台、收费、文书不受影响。'}
              </div>
              <div className="mt-3">
                <div className="mb-1 text-[12.5px] text-slate-600">停诊原因（患者端会看到）</div>
                <textarea
                  value={suspendReason}
                  onChange={(event) => setSuspendReason(event.target.value)}
                  rows={3}
                  placeholder="例如：全院设备检修，12月28日全天停诊，请留意开诊通知"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                />
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setSuspendOpen(false)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-[13px] text-slate-600 hover:border-slate-400">取消</button>
                <button
                  type="button"
                  disabled={suspendSaving}
                  onClick={() => void saveSuspend(!suspendStatus.suspended)}
                  className={`rounded-lg px-4 py-1.5 text-[13px] text-white disabled:opacity-60 ${suspendStatus.suspended ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
                >
                  {suspendSaving ? '保存中…' : suspendStatus.suspended ? '确认恢复开诊' : '确认全院停诊'}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {chatPreview ? (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4" onClick={() => setChatPreview('')}>
            <img src={chatPreview} alt="查看图片" style={{ maxWidth: '92vw', maxHeight: '90vh', borderRadius: 8, objectFit: 'contain' }} onClick={(event) => event.stopPropagation()} />
            <button type="button" onClick={() => setChatPreview('')} className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-[18px] text-white" aria-label="关闭">×</button>
          </div>
        ) : null}

        {reportOpen ? (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="text-[15.5px] font-semibold text-slate-800">回填检查报告</div>
                <button type="button" onClick={() => setReportOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
              </div>
              <div className="mt-1 text-[12.5px] text-slate-500">
                患者：{activeThread?.patientName || ''}{activeThread?.patientNo ? `（${activeThread.patientNo}）` : ''} · 填写后以「检查报告单」形式发送到患者端「线上问诊」
              </div>
              <div className="mt-3">
                <div className="mb-1 text-[12.5px] text-slate-600">检查项目<span className="text-rose-500">*</span>（可直接输入任意检查项目名）</div>
                <div className="relative">
                  <input
                    value={reportItem}
                    onChange={(event) => { setReportItem(event.target.value); setReportDropdown(true); }}
                    onFocus={() => setReportDropdown(true)}
                    onBlur={() => setTimeout(() => setReportDropdown(false), 180)}
                    placeholder="输入或选择检查项目（可直接搜索本院全部检查项目）"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                  />
                  {reportDropdown ? (
                    <div className="absolute left-0 right-0 top-full z-[10002] mt-1 max-h-[260px] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                      {reportOptions.length === 0 ? (
                        <div className="px-3 py-3 text-[12.5px] text-slate-400">未匹配到项目，可直接按输入的名称使用</div>
                      ) : (
                        reportOptions.map((name) => (
                          <button
                            key={name}
                            type="button"
                            onMouseDown={(event) => { event.preventDefault(); setReportItem(name); setReportDropdown(false); }}
                            className="block w-full border-b border-slate-100 px-3 py-1.5 text-left text-[12.5px] text-slate-700 last:border-0 hover:bg-teal-50 hover:text-teal-700"
                          >
                            {name}
                          </button>
                        ))
                      )}
                    </div>
                  ) : null}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {COMMON_EXAM_REPORTS.map((name) => {
                    const active = reportItem.trim() === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setReportItem(active ? '' : name)}
                        className={`rounded-full border px-2.5 py-[3px] text-[11.5px] leading-[1.6] ${active ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-teal-300 hover:text-teal-700'}`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-3">
                <div className="mb-1 text-[12.5px] text-slate-600">检查所见</div>
                <textarea
                  value={reportFindings}
                  onChange={(event) => setReportFindings(event.target.value)}
                  rows={3}
                  placeholder="例如：疲软状态下阴茎长度 5.2cm，牵拉长度 9.8cm，外观未见异常。"
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                />
              </div>
              <div className="mt-3">
                <div className="mb-1 text-[12.5px] text-slate-600">检查结论</div>
                <textarea
                  value={reportConclusion}
                  onChange={(event) => setReportConclusion(event.target.value)}
                  rows={2}
                  placeholder="例如：阴茎长度在正常范围内。"
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                />
              </div>
              <div className="mt-3">
                <div className="mb-1 text-[12.5px] text-slate-600">报告医师</div>
                <input
                  value={reportDoctor}
                  onChange={(event) => setReportDoctor(event.target.value)}
                  placeholder="默认带出接诊医生"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-teal-500"
                />
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setReportOpen(false)} className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-[13px] text-slate-600">取消</button>
                <button
                  type="button"
                  onClick={() => void sendExamReport()}
                  disabled={reportSending}
                  className="rounded-lg bg-teal-600 px-4 py-1.5 text-[13px] text-white hover:bg-teal-700 disabled:opacity-60"
                >
                  {reportSending ? '发送中…' : '发送报告给患者'}
                </button>
              </div>
            </div>
          </div>
        ) : null}
        {rejectOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
              <div className="text-[15.5px] font-semibold text-slate-800">拒诊患者</div>
              <div className="mt-1 text-[12.5px] leading-[1.7] text-slate-500">
                拒诊后该患者本次图文咨询结束，对应挂号记录置为「已退号」并全额退费，同时自动发送邮件告知患者拒诊原因与退款说明。
              </div>
              <div className="mt-3">
                <div className="mb-1 text-[12.5px] text-slate-600">拒诊原因（会写进邮件告知患者）</div>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {REJECT_REASON_PRESETS.map((preset) => {
                    const active = rejectReason.trim() === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setRejectReason(active ? '' : preset)}
                        className={`rounded-full border px-2.5 py-[3px] text-[11.5px] leading-[1.6] ${active ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-rose-300 hover:text-rose-600'}`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                  rows={3}
                  placeholder="点上面的原因直接填入，也可以自己改写／补充（例如具体到院科室、预约时间）"
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-rose-400"
                />
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectOpen(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-[13px] text-slate-600"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => void submitReject()}
                  disabled={rejecting}
                  className="rounded-lg bg-rose-600 px-4 py-1.5 text-[13px] text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {rejecting ? '处理中…' : '确认拒诊并退费'}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {giftOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
              <div className="text-[15.5px] font-semibold text-slate-800">赠送患者对话次数</div>
              <div className="mt-1 text-[12.5px] leading-[1.7] text-slate-500">
                图文咨询发送条数不设上限，患者可以一直发送（医生首次回复后 24 小时内有效）。下方赠送只作为额外提示发给患者，不影响可发条数。
                {activeThread ? `已赠送 ${Number(activeThread.giftMessages) || 0} 条。` : ''}
              </div>
              <div className="mt-3">
                <div className="mb-1 text-[12.5px] text-slate-600">赠送条数</div>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {GIFT_PRESETS.map((preset) => {
                    const active = String(preset) === String(giftExtra);
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setGiftExtra(String(preset))}
                        className={`rounded-full border px-3 py-[3px] text-[11.5px] leading-[1.6] ${active ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-teal-300 hover:text-teal-700'}`}
                      >
                        {preset} 条
                      </button>
                    );
                  })}
                </div>
                <input
                  value={giftExtra}
                  onChange={(event) => setGiftExtra(event.target.value.replace(/[^\d]/g, ''))}
                  inputMode="numeric"
                  placeholder="也可以自己填条数"
                  className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-teal-400"
                />
                <textarea
                  value={giftNote}
                  onChange={(event) => setGiftNote(event.target.value)}
                  rows={2}
                  placeholder="给患者留一句话（可不填），例如：这几次问题比较多，多送你几条，慢慢问。"
                  className="mt-2 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-[13px] outline-none focus:border-teal-400"
                />
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGiftOpen(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-[13px] text-slate-600"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => void submitGift()}
                  disabled={gifting}
                  className="rounded-lg bg-teal-600 px-4 py-1.5 text-[13px] text-white hover:bg-teal-700 disabled:opacity-60"
                >
                  {gifting ? '赠送中…' : '确认赠送'}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <ConsultOrderComposer
          open={Boolean(orderKind)}
          kind={(orderKind || 'drug') as OrderKind}
          patient={{
            name: activeThread?.patientName,
            patientNo: activeThread?.patientNo,
            dept: activeThread?.dept,
            doctorName: activeThread?.doctorName,
            phone: activeThread?.phone,
          }}
          submitting={orderSending}
          onClose={() => setOrderKind('')}
          onKindChange={(next) => setOrderKind(next)}
          onSubmit={(text, payload) => void handleOrderSubmit(text, payload)}
        />
        {tab === 'portal-config' && (
          <div>
            <PortalConfigPage embedded />
          </div>
        )}

        {tab === 'portal-accounts' && (
          <div>
            <PortalAccountsPage embedded />
          </div>
        )}
        <ExamReportDialog open={Boolean(reportView)} data={reportView} onClose={() => setReportView(null)} />
        </div>
      </main>
    </div>
  );
}

