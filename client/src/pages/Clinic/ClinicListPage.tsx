import { useState, useEffect, useMemo, useRef } from 'react';
import { DatePicker } from '@client/src/components/ui/date-picker';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Trash2,
  Plus,
  AlertCircle,
  LogIn,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Upload,
  Edit3,
  Download,
  Eye,
  Search,
  ArrowDown,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  listMyClinicRecords,
  deleteClinicRecord,
  batchDeleteClinicRecords,
  adminDeleteClinicRecord,
  adminBatchDeleteClinicRecords,
  createClinicRecord,
} from '@client/src/api/clinic';
import type { ClinicRecord, CreateClinicRecordRequest } from '@shared/api.interface';
import {
  getAllRecords as getLocalRecords,
  deleteRecord as deleteLocalRecord,
  batchDeleteRecords as batchDeleteLocalRecords,
  cleanupOrphanServerRecords,
  type ClinicRecord as LocalClinicRecord,
  syncHisOutpatientToClinicRecords,
  formatPrescriptionDisplay,
  type PrescriptionItem,
} from '@client/src/data/clinic';
import { getClinicDepartmentDisplay as getDepartmentDisplay } from '@client/src/data/departments-extra';
import { getDiagnosisDisplayName, normalizeDiagnosisList } from '@client/src/utils/icd-diagnosis-map';
import { useCustomDiagnoses, buildCustomNameLookup } from '@client/src/hooks/use-custom-diagnoses';
import { formatAge } from '@client/src/utils/format-age';
import { getDrugDisplayName } from '@client/src/utils/drug-name-map';

const PAGE_SIZE = 50;
const PAGE_SIZE_OPTIONS = [20, 50, 100];
/** 拉取服务端记录时的页尺寸（匹配后端 pageSize 上限 50） */
const SERVER_FETCH_PAGE_SIZE = 50;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type MergedRecord = ClinicRecord & { _isLocal?: boolean };

/** 门诊病历统一按“就诊日期”倒序：最近一次在最上面，最早的在最下面。
    就诊日期缺失时退回创建时间，避免历史脏数据被排到列表最前。 */
const recordDateValue = (record: MergedRecord): number => {
  const visit = Date.parse(record.visitDate || '');
  if (!Number.isNaN(visit)) return visit;
  const created = Date.parse(record.createdAt || '');
  return Number.isNaN(created) ? 0 : created;
};

const compareByVisitDateDesc = (a: MergedRecord, b: MergedRecord): number => {
  const diff = recordDateValue(b) - recordDateValue(a);
  if (diff !== 0) return diff;
  const aCreated = Date.parse(a.createdAt || '') || 0;
  const bCreated = Date.parse(b.createdAt || '') || 0;
  return bCreated - aCreated;
};

const formatVisitDate = (value?: string): string => {
  if (!value) return '日期未填';
  const datePart = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : value;
};

const ClinicListPage = () => {
  const navigate = useNavigate();
  const isAdminUser = useMemo(() => {
    try {
      const user = JSON.parse(localStorage.getItem('his_user') || 'null') as { roles?: string[] } | null;
      return Boolean(user?.roles?.includes('admin'));
    } catch {
      return false;
    }
  }, []);
  const adminRecordsHref = useMemo(() => {
    const prefix = typeof window === 'undefined' ? '' : window.location.pathname.split('/clinic/')[0];
    return `${prefix}/admin/clinic/records`;
  }, []);
  const { data: customDiagnoses } = useCustomDiagnoses();
  const customNameLookup = buildCustomNameLookup(customDiagnoses);
  const [allRecords, setAllRecords] = useState<MergedRecord[]>([]);
  const [query, setQuery] = useState('');
  // 表格 1120px 固定列宽，窄屏必须在容器内左右滑动才能看到科室/诊断/状态/操作，
  // 这里按实际是否溢出决定是否给滑动提示，避免宽屏也挂一条没用的提示。
  const tableScrollRef = useRef<HTMLDivElement | null>(null);
  const [tableOverflow, setTableOverflow] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchDeleting, setBatchDeleting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncingSelected, setSyncingSelected] = useState(false);
  const [uploadedToAdminIds, setUploadedToAdminIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(SYNCED_IDS_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  });
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    recordName: '',
    visitDate: '',
    department: '',
    diagnosis: '',
    content: '',
  });

  const UPLOADED_KEY = 'clinic_uploaded_records';
  const HIS_UPLOADED_KEY = 'his_uploaded_medical_records';

  const SYNCED_IDS_KEY = 'his_outpatient_synced_ids';

  // 列表表格是否溢出（窄屏需要横滑才能看到状态/操作）
  useEffect(() => {
    const el = tableScrollRef.current;
    if (!el) return;
    const check = () => setTableOverflow(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    window.addEventListener('resize', check);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', check);
    };
  }, [loading, page, pageSize]);

  const loadRecords = async () => {
    setLoading(true);
    setError(null);
    setIsUnauthorized(false);

    // 增量同步：将 HIS 本地病历同步到 clinic_records，确保 LEKE 列表全部可见
    try {
      const synced = syncHisOutpatientToClinicRecords();
      if (synced > 0) {
        logger.info(`已从 HIS 增量同步 ${synced} 条病历到 LEKE 列表`);
      }
    } catch (e) {
      logger.warn('HIS 病历同步失败', e);
    }

    // 先读本地病历（全部）
    const localRecords: LocalClinicRecord[] = getLocalRecords();

    // 读取手动上传的病历
    let uploadedRecords: MergedRecord[] = [];
    try {
      const raw = localStorage.getItem(UPLOADED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          id: string;
          recordName: string;
          visitDate: string;
          department: string;
          diagnosis: string;
          content: string;
          createdAt: number;
        }>;
        uploadedRecords = parsed.map((r): MergedRecord & { _isUploaded: boolean } => ({
          id: r.id,
          recordNo: r.recordName,
          patientName: '我',
          gender: '',
          age: '',
          phone: '',
          department: r.department,
          departments: [r.department],
          visitDate: r.visitDate,
          chiefComplaint: r.content.slice(0, 50),
          presentIllness: r.content,
          pastHistory: '',
          personalHistory: '',
          familyHistory: '',
          physicalExam: {
            consciousness: [],
            orientation: [],
            perception: [],
            thinking: [],
            emotion: [],
            cognition: [],
            behavior: [],
            general: '',
            notes: '',
          },
          auxiliaryExam: '',
          diagnoses: r.diagnosis
            ? [{ diseaseKey: r.diagnosis, displayName: r.diagnosis } as unknown as import('@shared/api.interface').ClinicRecord['diagnoses'][number]]
            : [],
          nonDrugTreatment: '',
          healthEducation: '',
          prescriptions: [],
          treatmentPlan: [],
          doctorName: '',
          signatureHidden: [],
          userId: '',
          createdAt: new Date(r.createdAt).toISOString(),
          updatedAt: new Date(r.createdAt).toISOString(),
          _isLocal: true,
          _isUploaded: true,
        }));
      }
    } catch {
      uploadedRecords = [];
    }

    const localMerged: MergedRecord[] = localRecords
      .map((r) => ({
        id: r.id,
        recordNo: r.recordNo,
        patientName: r.patientName,
        gender: r.gender,
        age: r.age,
        phone: r.phone,
        department: r.department,
        departments: r.departments || [],
        visitDate: r.visitDate,
        chiefComplaint: r.chiefComplaint,
        presentIllness: r.presentIllness,
        pastHistory: r.pastHistory,
        personalHistory: r.personalHistory,
        familyHistory: r.familyHistory,
        physicalExam: {
          consciousness: r.physicalExam?.consciousness ?? [],
          orientation: r.physicalExam?.orientation ?? [],
          perception: r.physicalExam?.perception ?? [],
          thinking: r.physicalExam?.thinking ?? [],
          emotion: r.physicalExam?.emotion ?? [],
          cognition: r.physicalExam?.cognition ?? [],
          behavior: r.physicalExam?.behavior ?? [],
          general: r.physicalExam?.general ?? '',
          notes: r.physicalExam?.notes ?? '',
        },
        auxiliaryExam: r.auxiliaryExam ?? '',
        diagnoses: (r.diagnoses ?? []).map((d) => ({
          diseaseKey: d.diseaseKey || '',
          displayName: d.customName || d.diseaseKey || '',
          severity: d.severity,
          subtype: d.subtype,
          course: d.course,
          isSuspected: d.isSuspected,
        })),
        nonDrugTreatment: r.nonDrugTreatment,
        healthEducation: r.healthEducation,
        prescriptions: (r.prescriptions ?? []).map((p) => ({
          drugKey: p.drugKey || '',
          drugName: p.customName || p.drugKey || '',
          form: p.form || '',
          specLabel: p.specLabel || '',
          manufacturer: p.manufacturer || '',
          dosage: p.dosageAmount || p.dosage || '',
          frequency: p.frequency || '',
          timeOfDay: p.timing || '',
          route: p.route || '',
          usage: p.usage || '',
          durationDays: p.durationDays ? Number(p.durationDays) : undefined,
          quantity: p.quantity ? Number(p.quantity) : undefined,
          dosageMode: p.dosageMode,
          morningDosage: p.morningDosage,
          noonDosage: p.noonDosage,
          eveningDosage: p.eveningDosage,
          bedtimeDosage: p.bedtimeDosage,
          frequencyPreset: p.frequencyPreset,
        })),
        treatmentPlan: r.treatmentPlan || [],
        doctorName: '',
        signatureHidden: r.signatureHidden || [],
        userId: '',
        createdAt: new Date(r.createdAt).toISOString(),
        updatedAt: new Date(r.createdAt).toISOString(),
        _isLocal: true,
      }));

    try {
      // 全量拉取服务端记录（循环分页拉取直到拿完），再在客户端做统一分页
      const firstResult = await listMyClinicRecords({
        page: 1,
        pageSize: SERVER_FETCH_PAGE_SIZE,
      });
      const allServerItems: ClinicRecord[] = firstResult.items || [];
      const serverTotal = firstResult.total ?? allServerItems.length;

      // 如果总数超过第一页数量，继续拉取剩余页
      if (serverTotal > allServerItems.length) {
        const remainingPages = Math.ceil(serverTotal / SERVER_FETCH_PAGE_SIZE);
        for (let p = 2; p <= remainingPages; p++) {
          try {
            const more = await listMyClinicRecords({
              page: p,
              pageSize: SERVER_FETCH_PAGE_SIZE,
            });
            allServerItems.push(...(more.items || []));
          } catch {
            break;
          }
        }
      }

      // 清理本地缓存中已在服务端不存在的僵尸 UUID 记录
      const serverIds = new Set(allServerItems.map((r) => r.id));
      cleanupOrphanServerRecords(serverIds);

      const localOnly = localMerged.filter((r) => !serverIds.has(r.id));
      // 合并手动上传记录（去重）
      const uploadedOnly = uploadedRecords.filter((r) => !serverIds.has(r.id) && !localOnly.find((l) => l.id === r.id));
      const allLocal = [...uploadedOnly, ...localOnly];
      // 本地记录按ID去重（防止上传记录与本地记录ID冲突）
      const localSeen = new Set<string>();
      const dedupedLocal = allLocal.filter((r) => {
        if (localSeen.has(r.id)) return false;
        localSeen.add(r.id);
        return true;
      });

      // 合并全部记录（服务端全量 + 本地独有），按ID全局去重
      const mergedSeen = new Set<string>();
      const allMerged: MergedRecord[] = [];
      for (const r of dedupedLocal) {
        if (!mergedSeen.has(r.id)) {
          mergedSeen.add(r.id);
          allMerged.push(r);
        }
      }
      for (const r of allServerItems) {
        if (!mergedSeen.has(r.id)) {
          mergedSeen.add(r.id);
          allMerged.push(r);
        }
      }

      // 排序与分页统一在渲染层按“就诊日期倒序”计算
      setAllRecords(allMerged);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logger.warn('加载我的病历失败：未登录（401），仅展示本地数据');
        setIsUnauthorized(true);
        // 未登录也展示本地+上传记录
        const allLocal = [...uploadedRecords, ...localMerged];
        // 按ID去重，避免上传记录与本地记录ID冲突
        const seen = new Set<string>();
        const deduped = allLocal.filter((r) => {
          if (seen.has(r.id)) return false;
          seen.add(r.id);
          return true;
        });
        setAllRecords(deduped);
      } else {
        logger.error('加载我的病历失败', err);
        // 其他错误：仍展示本地+上传记录
        const allLocal = [...uploadedRecords, ...localMerged];
        // 按ID去重，避免上传记录与本地记录ID冲突
        const seen = new Set<string>();
        const deduped = allLocal.filter((r) => {
          if (seen.has(r.id)) return false;
          seen.add(r.id);
          return true;
        });
        setAllRecords(deduped);
        setError(
          axiosErr.response?.data?.error?.message ||
            '当前为离线数据（云端加载失败）',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  // 导出病历为 Word 文档（复用打印 DOM，保证 Word 与打印一致）
  const handleExportWord = async (record: MergedRecord) => {
    const visitDate = record.visitDate ? record.visitDate.slice(0, 10) : new Date().toISOString().slice(0, 10);
    const patientName = record.patientName || '患者';
    const fileName = `门诊病历_${patientName}_${visitDate}`;

    const prelimNormalized = normalizeDiagnosisList(
      (record.preliminaryImpressions || []).map((item: { diseaseKey?: string; diseaseName?: string; displayName?: string; suspected?: boolean; isSuspected?: boolean; customName?: string; name?: string }) => ({
        diseaseKey: item.diseaseKey || '',
        diseaseName: item.diseaseName,
        displayName: item.displayName,
        customName: item.customName,
        name: item.name,
        isSuspected: item.suspected ?? item.isSuspected ?? false,
      })),
      { customNameLookup },
    );
    const preliminaryText = prelimNormalized.length > 0
      ? prelimNormalized.map((item, i) => `${i + 1}. ${item.name}${item.isSuspected ? '？' : ''}`).join('<br/>')
      : '—';

    const diagnosesText = record.diagnoses?.length
      ? normalizeDiagnosisList(record.diagnoses).map((item, i) => {
          return `${i + 1}. ${item.name}${item.isSuspected ? '？' : ''}`;
        }).join('<br/>')
      : '';

    const prescriptionText = record.prescriptions?.length
      ? record.prescriptions.map((p, i) => {
          const customName = (p as { customName?: string }).customName;
          const drugName = customName || getDrugDisplayName(p.drugKey, p.drugName);
          const pAny = p as unknown as Record<string, unknown>;
          const manufacturer = String(p.manufacturer ?? pAny.factory ?? pAny.producer ?? '').trim();
          const spec = String(pAny.specification ?? pAny.spec ?? p.specLabel ?? '').trim();
          const qtyUnit = p.quantityUnit || (p.quantity ? '盒' : '');
          const display = formatPrescriptionDisplay(p as unknown as PrescriptionItem);
          const usageLine = display.usageLineTwoSpaces || '';
          const firstLine =
            `${drugName}` +
            `${manufacturer ? ` [${manufacturer}]` : ''}` +
            `${spec ? `[${spec}]` : ''}` +
            `${p.quantity ? ` X ${p.quantity}${qtyUnit}` : ''}`;
          const lines: string[] = [];
          lines.push(`${i + 1}. ${firstLine}`);
          if (usageLine) lines.push(`&nbsp;&nbsp;&nbsp;&nbsp;用法：${usageLine}`);
          return lines.join('<br/>');
        }).join('<br/>')
      : '无';

    const treatmentText = record.treatmentPlan?.length
      ? record.treatmentPlan.map((t, i) => `${i + 1}. ${t.name}`).join('<br/>')
      : '无';

    // 构造与打印一致的 HTML 结构（宋体、表格、签名线）
    const htmlContent = `
<div style="font-family:'SimSun','宋体',serif;font-size:12pt;line-height:1.8;color:#000;background:#fff;">
  <div style="text-align:center;font-size:18pt;font-weight:bold;letter-spacing:0.3em;margin-bottom:20px;">门（急）诊病历</div>

  <table style="width:100%;border-collapse:collapse;font-size:11pt;border-top:1px solid #333;border-bottom:1px solid #333;">
    <tr>
      <td style="padding:4px 6px;border:1px solid #333;">姓名：${patientName}</td>
      <td style="padding:4px 6px;border:1px solid #333;">年龄：${record.age ? formatAge(record.age, '') : '____'}</td>
      <td style="padding:4px 6px;border:1px solid #333;">性别：${record.gender || '____'}</td>
      <td style="padding:4px 6px;border:1px solid #333;">登记号：${record.recordNo || ''}</td>
    </tr>
    <tr>
      <td colspan="2" style="padding:4px 6px;border:1px solid #333;">就诊科室：${getDepartmentDisplay(record.department, record.departments) || ''}门诊</td>
      <td colspan="2" style="padding:4px 6px;border:1px solid #333;">就诊日期：${visitDate}</td>
    </tr>
  </table>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">主诉：</span>
    <span style="text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.chiefComplaint || ''}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">现病史：</span>
    <span style="text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.presentIllness || ''}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">既往史：</span>
    <span style="text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.pastHistory || ''}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">体格检查：</span>
    <span style="text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.physicalExam?.general || '未见明显异常'}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">辅助检查：</span>
    <span style="text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.auxiliaryExam || ''}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">初步印象：</span>
    <span>${preliminaryText}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">诊断：</span>
    <span>${diagnosesText}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">治疗计划：</span>
    <span style="text-indent:2em;">${treatmentText}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">处方：</span>
    <span style="text-indent:2em;">${prescriptionText}</span>
  </div>

  <div style="margin:8px 0;">
    <span style="display:inline-block;width:90px;text-align:justify;text-align-last:justify;vertical-align:top;">其他处理：</span>
    <span style="text-indent:2em;white-space:pre-wrap;word-break:break-all;">${record.nonDrugTreatment || ''}</span>
  </div>

  <div style="text-align:right;margin-top:30px;line-height:2;">
    医师签名：<span style="display:inline-block;width:130px;border-bottom:1px solid #333;margin-left:6px;">&nbsp;</span>
  </div>
</div>`;

    try {
      const { exportNodeToDocx } = await import('@client/src/utils/export-html-to-docx');
      const tmp = document.createElement('div');
      tmp.innerHTML = htmlContent;
      const root = (tmp.firstElementChild as HTMLElement) || tmp;
      await exportNodeToDocx(root, {
        fileName,
        margins: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
      });
    } catch (err: unknown) {
      logger.error('导出Word失败', err);
      toast.error('导出失败，请稍后重试');
    }
  };

   const handleDelete = async (id: string, isLocal: boolean) => {
    setDeleting(true);
    try {
      if (isLocal) {
        deleteLocalRecord(id);
      } else {
        if (isAdminUser) {
          await adminDeleteClinicRecord(id);
        } else {
          await deleteClinicRecord(id);
        }
        deleteLocalRecord(id);
      }
      setDeleteConfirmId(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      // 乐观更新：立即从完整列表中移除，分页与总数由渲染层自动重算
      setAllRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err: unknown) {
      logger.error('删除病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '删除失败，请稍后重试',
      );
      loadRecords();
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === records.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map((r) => r.id)));
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;
    setBatchDeleting(true);
    try {
      const idList = Array.from(selectedIds);
      const localIds = idList.filter((id) => {
        const rec = records.find((r) => r.id === id);
        return rec?._isLocal;
      });
      const serverIds = idList.filter((id) => {
        const rec = records.find((r) => r.id === id);
        return !rec?._isLocal;
      });

      // 本地记录（含手动上传记录）统一从两个 localStorage key 中删除
      batchDeleteLocalRecords(localIds);
      if (serverIds.length > 0) {
        if (isAdminUser) {
          await adminBatchDeleteClinicRecords(serverIds);
        } else {
          await batchDeleteClinicRecords(serverIds);
        }
        // 云端记录删除后，同步清理本地缓存中的同名副本（如有）
        batchDeleteLocalRecords(serverIds);
      }

      setBatchDeleteOpen(false);
      setSelectedIds(new Set());
      // 乐观更新：立即从完整列表中移除已删记录
      const idSet = new Set(idList);
      setAllRecords((prev) => prev.filter((r) => !idSet.has(r.id)));
    } catch (err: unknown) {
      logger.error('批量删除病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '批量删除失败，请稍后重试',
      );
    } finally {
      setBatchDeleting(false);
    }
  };

  const getMainDiagnosis = (record: MergedRecord): string => {
    if (!record.diagnoses || record.diagnoses.length === 0) {
      return '未诊断';
    }
    const first = record.diagnoses[0];
    return normalizeDiagnosisList([first])[0]?.name || '未诊断';
  };

  // 同步选中的本地病历到后台（一键上传选中）
  const handleSyncSelected = async () => {
    if (selectedIds.size === 0) {
      toast.info('请先勾选要同步的病历');
      return;
    }
    setSyncingSelected(true);
    try {
      const syncedRaw = localStorage.getItem(SYNCED_IDS_KEY);
      const syncedIds = new Set<string>(syncedRaw ? JSON.parse(syncedRaw) : []);

      // 直接从当前列表 records 里取选中且是本地、且未同步的记录
      const toSync = records.filter(
        (r) => r._isLocal && selectedIds.has(r.id) && !syncedIds.has(r.id),
      );

      if (toSync.length === 0) {
        toast.info('选中的病历均已同步，无需重复上传');
        return;
      }

      let successCount = 0;
      let failCount = 0;
      let firstErrorMsg = '';
      const newlySynced: string[] = [];

      for (const rec of toSync) {
        try {
          const diagNames = normalizeDiagnosisList(rec.diagnoses ?? [])
            .map((item) => item.name)
            .filter(Boolean);
          const diagnoses = diagNames.length > 0
            ? diagNames.map((name: string) => ({ diseaseKey: name, displayName: name }))
            : [{ diseaseKey: '未填写', displayName: '未填写' }];
          const planNames = (rec.treatmentPlan ?? [])
            .map((p) => p.name)
            .filter(Boolean);
          const treatmentPlan = planNames.length > 0
            ? planNames.map((name: string, idx: number) => ({ key: `plan_${idx}`, name }))
            : [];
          const presc = (rec.prescriptions ?? []).map((p) => ({
            drugKey: p.drugKey || p.drugName || '',
            drugName: p.drugName || '',
            form: p.form || '',
            specLabel: p.specLabel || '',
            manufacturer: p.manufacturer || '',
            dosage: p.dosage || '',
            frequency: p.frequency || '',
            usage: p.usage || '',
            durationDays: Number(p.durationDays) || 0,
            quantity: Number(p.quantity) || 0,
          }));
          const payload: CreateClinicRecordRequest = {
            recordNo: rec.recordNo || `MZ${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(Math.random() * 9000 + 1000)}`,
            patientName: rec.patientName || '',
            gender: typeof rec.gender === 'string' ? rec.gender : '',
            age: typeof rec.age === 'string' ? rec.age : String(rec.age || ''),
            phone: rec.phone || '',
            visitMethod: rec.visitMethod || '',
            cooperation: rec.cooperation || '',
            occupation: rec.occupation || '',
            education: rec.education || '',
            ethnicity: rec.ethnicity || '',
            nativePlace: rec.nativePlace || '',
            address: rec.address || '',
            department: rec.department || '',
            departments: rec.departments && rec.departments.length > 0 ? rec.departments : [rec.department || ''],
            visitDate: rec.visitDate || '',
            chiefComplaint: rec.chiefComplaint || '',
            presentIllness: rec.presentIllness || '',
            pastHistory: typeof rec.pastHistory === 'string' ? rec.pastHistory : '无',
            personalHistory: rec.personalHistory || '',
            familyHistory: rec.familyHistory || '',
            physicalExam: rec.physicalExam || {
              consciousness: [],
              consciousnessNotes: '',
              orientation: [],
              orientationNotes: '',
              perception: [],
              perceptionNotes: '',
              thinking: [],
              thinkingNotes: '',
              emotion: [],
              emotionNotes: '',
              cognition: [],
              cognitionNotes: '',
              behavior: [],
              behaviorNotes: '',
              general: '',
              notes: '',
            },
            auxiliaryExam: rec.auxiliaryExam || '',
            diagnoses,
            treatmentPlan,
            nonDrugTreatment: rec.nonDrugTreatment || '',
            healthEducation: rec.healthEducation || '',
            prescriptions: presc,
            doctorName: rec.doctorName || '',
          };
          await createClinicRecord(payload);
          successCount += 1;
          newlySynced.push(rec.id);
         } catch (err: unknown) {
           failCount += 1;
           logger.error('同步病历到HIS失败', err, rec.id);
           const axiosErr = err as {
             response?: { status?: number; data?: { error?: { message?: string } } };
             message?: string;
           };
           if (axiosErr.response?.status === 401) {
             setIsUnauthorized(true);
           } else if (!firstErrorMsg) {
             firstErrorMsg =
               axiosErr.response?.data?.error?.message ||
               axiosErr.message ||
               '未知错误';
           }
         }
      }

      if (newlySynced.length > 0) {
        const allSynced = new Set([...syncedIds, ...newlySynced]);
        localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify([...allSynced]));
        setUploadedToAdminIds((prev) => {
          const next = new Set(prev);
          for (const id of newlySynced) next.add(id);
          return next;
        });
      }
       if (failCount === 0 && successCount > 0) {
         toast.success(`已上传到后台，共 ${successCount} 条病历`);
       } else if (successCount > 0) {
         toast.warning(`同步完成：成功 ${successCount} 条，失败 ${failCount} 条${firstErrorMsg ? `（${firstErrorMsg}）` : ''}`);
       } else if (isUnauthorized) {
         toast.error('同步失败：请先登录后再上传病历');
       } else {
         toast.error(`同步失败：${firstErrorMsg || '请稍后重试'}`);
       }
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const id of newlySynced) next.delete(id);
        return next;
      });
     } catch (err: unknown) {
       logger.error('一键同步选中病历失败', err);
       const e = err as { message?: string; response?: { data?: { error?: { message?: string } } } };
       const msg = e.response?.data?.error?.message || e.message || '请稍后重试';
       toast.error(`同步失败：${msg}`);
    } finally {
      setSyncingSelected(false);
    }
  };

  // 同步本地 his_outpatient_records 到后台
  const handleSyncToBackend = async () => {
    try {
      const raw = localStorage.getItem('his_outpatient_records');
      if (!raw) {
        toast.info('暂无可同步的门诊病历');
        return;
      }
      const records = JSON.parse(raw) as Array<{
        id: string;
        patientId: string;
        patientName: string;
        gender: string;
        age: number;
        department: string;
        visitTime: string;
        chiefComplaint: string;
        presentIllness: string;
        pastHistory: {
          diseaseHistory: string;
          surgeryHistory: string;
          transfusionHistory: string;
          allergyHistory: string;
        };
        personalHistory: string;
        familyHistory: string;
        physicalExam: {
          general: string;
          head: string;
          neck: string;
          chest: string;
          abdomen: string;
          extremities: string;
          nervous: string;
        };
        diagnosis: string;
        treatmentOpinion: string;
        treatmentPlan: {
          drug: string;
          surgery: string;
          psychology: string;
          rehab: string;
          other: string | unknown[];
        };
        prescriptions: Array<{
          id: string;
          drugId: string;
          genericName: string;
          brandName: string;
          dosageForm: string;
          spec: string;
          manufacturer: string;
          usage: string;
          dosage: string;
          dosageUnit: string;
          frequency: string;
          days: number;
          quantity: number;
          unit: string;
          price: number;
        }>;
        doctorName: string;
      }>;

      if (!records || records.length === 0) {
        toast.info('暂无可同步的门诊病历');
        return;
      }

      // 读取已同步的 ID 列表，避免重复上传
      const syncedRaw = localStorage.getItem(SYNCED_IDS_KEY);
      const syncedIds = new Set<string>(syncedRaw ? JSON.parse(syncedRaw) : []);

      const toSync = records.filter((r) => !syncedIds.has(r.id));
      if (toSync.length === 0) {
        toast.info('所有病历均已同步，无需重复上传');
        return;
      }

      setSyncing(true);
      let successCount = 0;
      let failCount = 0;
      const newlySynced: string[] = [];

      for (const rec of toSync) {
        try {
          // 将 diagnosis 文本按行解析为诊断数组
          const diagLines = (rec.diagnosis || '')
            .split(/\n|，|；|,|;/)
            .map((s) => s.trim())
            .filter(Boolean);
          const diagnoses = diagLines.length > 0
            ? diagLines.map((line) => ({
                diseaseKey: line,
                displayName: line,
              }))
            : [{ diseaseKey: '未填写', displayName: '未填写' }];

          // 诊疗意见转成 treatmentPlan 数组
          const planLines = (rec.treatmentOpinion || '')
            .split(/\n/)
            .map((s) => s.trim())
            .filter(Boolean);
          const treatmentPlan = planLines.map((line, idx) => ({
            key: `plan_${idx}`,
            name: line,
          }));

          // pastHistory 拼成字符串
          const ph = rec.pastHistory as
            | { diseaseHistory?: string; surgeryHistory?: string; transfusionHistory?: string; allergyHistory?: string }
            | undefined;
          const pastHistoryParts: string[] = [];
          if (ph?.diseaseHistory) pastHistoryParts.push(`既往病史：${ph.diseaseHistory}`);
          if (ph?.surgeryHistory) pastHistoryParts.push(`手术史：${ph.surgeryHistory}`);
          if (ph?.transfusionHistory) pastHistoryParts.push(`输血史：${ph.transfusionHistory}`);
          if (ph?.allergyHistory) pastHistoryParts.push(`过敏史：${ph.allergyHistory}`);
          const pastHistoryStr = pastHistoryParts.join('；') || '';

          // prescriptions 映射
          const prescriptions = (rec.prescriptions || []).map((p) => ({
            drugKey: p.drugId || p.genericName,
            drugName: p.genericName,
            form: p.dosageForm,
            specLabel: p.spec,
            manufacturer: p.manufacturer,
            dosage: `${p.dosage}${p.dosageUnit || ''}`,
            frequency: p.frequency,
            usage: p.usage,
            durationDays: p.days,
            quantity: p.quantity,
          }));

          // physicalExam 映射
          const pe = rec.physicalExam as
            | { general?: string; head?: string; neck?: string; chest?: string; abdomen?: string; extremities?: string; nervous?: string }
            | undefined;
          const physicalExam = {
            consciousness: pe?.general ? ['一般情况：' + pe.general] : [],
            orientation: [] as string[],
            perception: pe?.head ? ['头部：' + pe.head] : [],
            thinking: pe?.neck ? ['颈部：' + pe.neck] : [],
            emotion: pe?.chest ? ['胸部：' + pe.chest] : [],
            cognition: pe?.abdomen ? ['腹部：' + pe.abdomen] : [],
            behavior: pe?.extremities ? ['四肢：' + pe.extremities] : [],
            general: pe?.nervous || '',
            notes: '',
          };

          // 生成 recordNo
          const dateStr = rec.visitTime ? rec.visitTime.slice(0, 10).replace(/-/g, '') : new Date().toISOString().slice(0, 10).replace(/-/g, '');
          const recordNo = `MZ${dateStr}${Math.floor(Math.random() * 9000 + 1000)}`;

          const payload: CreateClinicRecordRequest = {
            recordNo,
            patientName: rec.patientName,
            gender: rec.gender,
            age: String(rec.age),
            phone: '',
            department: rec.department,
            departments: [rec.department],
            visitDate: rec.visitTime,
            chiefComplaint: rec.chiefComplaint || '',
            presentIllness: rec.presentIllness || '',
            pastHistory: pastHistoryStr,
            personalHistory: rec.personalHistory || '',
            familyHistory: rec.familyHistory || '',
            physicalExam,
            auxiliaryExam: '',
            diagnoses,
            treatmentPlan,
            nonDrugTreatment: '',
            healthEducation: '',
            prescriptions,
            doctorName: rec.doctorName || '',
          };

          await createClinicRecord(payload);
          successCount += 1;
          newlySynced.push(rec.id);
        } catch (err: unknown) {
          failCount += 1;
          logger.error('同步单条病历失败', err);
        }
      }

      // 保存已同步 ID
      if (newlySynced.length > 0) {
        const allSynced = new Set([...syncedIds, ...newlySynced]);
        localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify([...allSynced]));
        setUploadedToAdminIds((prev) => {
          const next = new Set(prev);
          for (const id of newlySynced) next.add(id);
          return next;
        });
      }

      if (failCount === 0) {
        toast.success(`已上传到后台，共 ${successCount} 条病历`);
      } else {
        toast.warning(`同步完成：成功 ${successCount} 条，失败 ${failCount} 条`);
      }

      // 刷新列表
      loadRecords();
    } catch (err: unknown) {
      logger.error('同步病历到后台失败', err);
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '同步失败，请稍后重试';
      toast.error(msg);
    } finally {
      setSyncing(false);
    }
  };

  const handleSubmitUpload = async () => {
    if (!uploadForm.recordName.trim()) {
      toast.error('请填写病历名称');
      return;
    }
    if (!uploadForm.visitDate) {
      toast.error('请选择就诊日期');
      return;
    }
    if (!uploadForm.content.trim()) {
      toast.error('请填写病历内容');
      return;
    }

    setUploading(true);
    try {
      const dateStr = uploadForm.visitDate.slice(0, 10).replace(/-/g, '');
      const recordNo = `MZ${dateStr}${Math.floor(Math.random() * 9000 + 1000)}`;
      const diagLines = uploadForm.diagnosis
        .split(/\n|，|；|,|;/)
        .map((s) => s.trim())
        .filter(Boolean);
      const diagnoses = diagLines.length > 0
        ? diagLines.map((line) => ({ diseaseKey: line, displayName: line }))
        : [{ diseaseKey: '未填写', displayName: '未填写' }];

      const payload: CreateClinicRecordRequest = {
        recordNo,
        patientName: uploadForm.recordName.trim(),
        gender: '',
        age: '',
        phone: '',
        department: uploadForm.department.trim() || '未指定科室',
        departments: [uploadForm.department.trim() || '未指定科室'],
        visitDate: uploadForm.visitDate,
        chiefComplaint: uploadForm.recordName.trim(),
        presentIllness: uploadForm.content.trim(),
        pastHistory: '无',
        personalHistory: '',
        familyHistory: '',
        physicalExam: {
          consciousness: [] as string[],
          orientation: [] as string[],
          perception: [] as string[],
          thinking: [] as string[],
          emotion: [] as string[],
          cognition: [] as string[],
          behavior: [] as string[],
          general: '',
          notes: '',
        },
        auxiliaryExam: '',
        diagnoses,
        treatmentPlan: [],
        nonDrugTreatment: '',
        healthEducation: '',
        prescriptions: [],
        doctorName: '',
      };

      const result = await createClinicRecord(payload);

      const newRecord = {
        id: result.id,
        recordName: uploadForm.recordName.trim(),
        visitDate: uploadForm.visitDate,
        department: uploadForm.department.trim() || '未指定科室',
        diagnosis: uploadForm.diagnosis.trim(),
        content: uploadForm.content.trim(),
        createdAt: Date.now(),
        synced: true,
      };

      const existingRaw = localStorage.getItem(UPLOADED_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift(newRecord);
      localStorage.setItem(UPLOADED_KEY, JSON.stringify(existing));

      const syncedRaw = localStorage.getItem(SYNCED_IDS_KEY);
      const syncedIds = syncedRaw ? JSON.parse(syncedRaw) : [];
      syncedIds.push(result.id);
      localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify(syncedIds));
      setUploadedToAdminIds((prev) => new Set(prev).add(result.id));

      toast.success('上传成功，病历已同步至医生工作站');
      setUploadOpen(false);
      setUploadForm({ recordName: '', visitDate: '', department: '', diagnosis: '', content: '' });
      loadRecords();
    } catch (err: unknown) {
      logger.error('上传病历到HIS失败', err);
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message || '上传失败，请稍后重试';
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const list = keyword
      ? allRecords.filter((record) => {
          const diagnosisText = normalizeDiagnosisList(record.diagnoses ?? [])
            .map((item) => item.name)
            .join(' ');
          return [
            record.patientName,
            record.recordNo,
            record.department,
            getDepartmentDisplay(record.department, record.departments),
            diagnosisText,
            record.chiefComplaint,
            record.presentIllness,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(keyword);
        })
      : allRecords;
    return [...list].sort(compareByVisitDateDesc);
  }, [allRecords, query]);

  const total = filteredRecords.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const records = useMemo(
    () => filteredRecords.slice((page - 1) * pageSize, page * pageSize),
    [filteredRecords, page, pageSize],
  );

  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
  }, [query, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <div className="min-h-screen bg-[#f0f7ff]">
      {/* 顶部标题区 */}
      <div
        className="bg-[#1f3b63] text-white shadow-[0_1px_0_rgba(255,255,255,0.08)]"
        style={{ fontFamily: '"SimSun", "宋体", serif' }}
      >
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 md:py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                to="/clinic"
                onClick={(e) => {
                  try {
                    // 正常跳转，React Router 处理
                  } catch (err: unknown) {
                    logger.warn('导航跳转异常', err);
                    e.preventDefault();
                    navigate('/clinic');
                  }
                }}
                className="text-white/65 hover:text-white flex items-center gap-1 text-sm transition-colors"
              >
                ← 返回
              </Link>
              <div className="h-8 w-px bg-white/15" />
              <div className="w-9 h-9 rounded-[3px] bg-white/12 flex items-center justify-center border border-white/15">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <div>
                <h1 className="text-xl md:text-[22px] font-bold tracking-[0.12em]">
                  门诊病历
                </h1>
                <p className="text-[11px] text-white/60 mt-0.5 tracking-wide">
                  按就诊日期倒序 · 最近就诊排在最上方
                </p>
              </div>
            </div>
            <div className="flex items-center gap-5 text-right">
              <div>
                <div className="text-[11px] text-white/55">
                  {query ? '匹配结果' : '全部病历'}
                </div>
                <div className="text-lg font-semibold leading-tight">
                  {loading ? '—' : total}
                  <span className="text-xs font-normal text-white/65 ml-1">份</span>
                </div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <div className="text-[11px] text-white/55">本页显示</div>
                <div className="text-lg font-semibold leading-tight">
                  {loading ? '—' : records.length}
                  <span className="text-xs font-normal text-white/65 ml-1">条</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[1280px] mx-auto px-4 md:px-6 py-5 pb-12">
        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 bg-[#fef2f2] border border-[#feb2b2] rounded-[2px] text-sm text-[#c53030]">
            {error}
          </div>
        )}

        {/* 未登录提示 */}
        {isUnauthorized ? (
          <div className="bg-white border border-[#bee3f8] rounded-[2px] p-6 text-center mb-4">
            <AlertCircle className="w-12 h-12 text-[#cbd5e0] mx-auto mb-3" />
            <p
              className="text-[#4a5568] mb-2 text-base"
              style={{ fontFamily: '"SimSun", "宋体", Georgia, serif' }}
            >
              请先登录以查看云端病历
            </p>
            <p className="text-[#a0aec0] text-sm mb-4">
              {isAdminUser
                ? '当前为管理员账号，患者端病历需要患者本人登录；管理员可进入管理端查看全部病历。'
                : '登录后您的病历数据将安全保存在云端'}
            </p>
            {isAdminUser ? (
              <a
                href={adminRecordsHref}
                className="mr-2 inline-flex items-center gap-1.5 px-5 py-2 bg-[#2f855a] text-white text-sm rounded-[2px] hover:bg-[#276749] transition-colors"
                style={{ fontFamily: '"SimSun", "宋体", serif' }}
              >
                <Shield className="w-4 h-4" />
                进入管理端病历
              </a>
            ) : null}
            <button
              onClick={() => navigate('/user/login')}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#3182ce] text-white text-sm rounded-[2px] hover:bg-[#2c5282] transition-colors"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               <LogIn className="w-4 h-4" />
               去登录
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="bg-white border border-[#bee3f8] rounded-[2px] p-10 text-center">
             <Loader2
               className="w-8 h-8 animate-spin mx-auto mb-3"
               style={{ color: '#3182ce' }}
             />
             <p
               className="text-[#718096]"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
              加载中...
            </p>
          </div>
          ) : (
            <>
          {/* 上传提示 */}
          <div className="mb-3 px-3 py-2 bg-[#f0fff4] border border-[#b7e4c7] rounded-[3px] text-xs text-[#276749] flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>上传的病历将同步至医生工作站和管理员后台，供医师查阅。</span>
          </div>

          {/* 查询与批量操作栏 */}
          <div className="mb-3 bg-white border border-[#d6e4f0] rounded-[3px] shadow-sm">
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 flex-1 min-w-0 basis-full sm:basis-auto">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#4a5568] shrink-0 select-none">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === records.length && records.length > 0}
                    onChange={toggleSelectAll}
                    disabled={records.length === 0}
                    className="w-4 h-4 accent-[#2b6cb0] rounded disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <span>
                    全选
                    {selectedIds.size > 0 && (
                      <span className="text-[#2b6cb0] ml-1">（{selectedIds.size}）</span>
                    )}
                  </span>
                </label>
                <div className="relative w-full max-w-[380px] min-w-0 flex-1 sm:basis-auto">
                  <Search className="w-4 h-4 text-[#a0aec0] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索姓名、登记号、科室或诊断"
                    className="w-full h-8 pl-8 pr-8 text-xs text-[#2d3748] bg-[#f8fbfe] border border-[#cbd5e0] rounded-[3px] outline-none focus:border-[#4299e1] focus:bg-white transition-colors"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#a0aec0] hover:text-[#4a5568] text-sm leading-none"
                      aria-label="清空搜索"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  onClick={handleSyncSelected}
                  disabled={syncingSelected || selectedIds.size === 0}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-[#2b6cb0] rounded-[3px] hover:bg-[#24598f] transition-colors disabled:bg-[#cbd5e0] disabled:cursor-not-allowed"
                >
                  {syncingSelected ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      上传中...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      上传选中
                    </>
                  )}
                </button>
                <button
                  onClick={() => setUploadOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#4a5568] bg-white border border-[#cbd5e0] rounded-[3px] hover:border-[#90cdf4] hover:text-[#2b6cb0] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  手动录入
                </button>
                <button
                  onClick={handleSyncToBackend}
                  disabled={syncing}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#2b6cb0] bg-[#ebf8ff] border border-[#90cdf4] rounded-[3px] hover:bg-[#d6ecfb] transition-colors disabled:bg-[#edf2f7] disabled:text-[#a0aec0] disabled:cursor-not-allowed"
                >
                  {syncing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      同步中...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      同步全部
                    </>
                  )}
                </button>
                <button
                  onClick={() => selectedIds.size > 0 && setBatchDeleteOpen(true)}
                  disabled={selectedIds.size === 0}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#c53030] bg-[#fff5f5] border border-[#feb2b2] rounded-[3px] hover:bg-[#fed7d7] transition-colors disabled:bg-[#f7fafc] disabled:text-[#cbd5e0] disabled:border-[#e2e8f0] disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  批量删除
                </button>
              </div>
            </div>
            <div className="px-4 py-2 border-t border-[#edf2f7] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#718096]">
              <span className="inline-flex items-center gap-1 text-[#2b6cb0]">
                <ArrowDown className="w-3.5 h-3.5" />
                按就诊日期倒序排列，最近就诊在最上方
              </span>
              <span>
                共 <b className="text-[#2d3748]">{total}</b> 份
                {query ? `，匹配“${query}”` : ''}
              </span>
            </div>
          </div>

               {records.length > 0 ? (
              <>
             <div className="bg-white border border-[#d6e4f0] rounded-[3px] shadow-sm overflow-hidden">
               {tableOverflow ? (
                 <div className="px-3 py-1.5 text-[11px] text-[#718096] bg-[#f7fafc] border-b border-[#e6eff8]">
                   表格较宽，可左右滑动查看科室、诊断、状态与操作；点任意一行可直接打开病历
                 </div>
               ) : null}
               <div className="overflow-x-auto" ref={tableScrollRef}>
                 <table className="w-full min-w-[1120px] table-fixed border-collapse">
                   <thead>
                     <tr className="h-10 bg-[#edf4fb] text-[#274c77] text-[12px] font-semibold border-b-2 border-[#2b6cb0]">
                       <th className="w-[44px] text-center px-2">选择</th>
                       <th className="w-[138px] text-center px-3">就诊日期 / 登记号</th>
                       <th className="w-[128px] text-center px-3">患者</th>
                       <th className="w-[128px] text-center px-3">科室</th>
                       <th className="w-[226px] text-center px-3">临床诊断</th>
                       <th className="text-center px-3">主诉</th>
                       <th className="w-[118px] text-center px-3">状态</th>
                       <th className="w-[188px] text-center px-3">操作</th>
                     </tr>
                   </thead>
                   <tbody>
                     {records.map((record: MergedRecord) => {
                       const isUploaded = uploadedToAdminIds.has(record.id);
                       const isManualUpload = Boolean(
                         (record as MergedRecord & { _isUploaded?: boolean })._isUploaded,
                       );
                       const deptText =
                         getDepartmentDisplay(record.department, record.departments) || '—';
                       const ageText = formatAge(record.age, '');
                       const patientMeta = [record.gender, ageText].filter(Boolean).join(' / ');
                       const diagnosisCount = record.diagnoses?.length ?? 0;

                       return (
                         <tr
                           key={record.id}
                           onClick={() => navigate(`/clinic/record/${record.id}`)}
                           className="border-b border-[#e6eff8] last:border-b-0 hover:bg-[#f7fbff] cursor-pointer transition-colors align-top"
                         >
                           <td className="px-2 py-3 text-center">
                             <input
                               type="checkbox"
                               checked={selectedIds.has(record.id)}
                               onChange={() => toggleSelect(record.id)}
                               onClick={(e) => e.stopPropagation()}
                               className="w-4 h-4 accent-[#2b6cb0] rounded cursor-pointer"
                               aria-label={`选择病历 ${record.recordNo}`}
                             />
                           </td>
                           <td className="px-3 py-2.5">
                             <div className="text-[13px] font-semibold text-[#1f3b63] leading-5">
                               {formatVisitDate(record.visitDate)}
                             </div>
                             <div className="text-[11px] text-[#718096] mt-0.5 truncate" title={record.recordNo}>
                               {record.recordNo || '无登记号'}
                             </div>
                           </td>
                           <td className="px-3 py-2.5">
                             <div
                               className="text-[13px] font-semibold text-[#1a202c] truncate"
                               style={{ fontFamily: '"SimSun", "宋体", serif' }}
                               title={record.patientName}
                             >
                               {record.patientName || '未填写'}
                             </div>
                             <div className="text-[11px] text-[#718096] mt-0.5 truncate">
                               {patientMeta || '—'}
                             </div>
                           </td>
                           <td className="px-3 py-2.5">
                             <div className="text-[12px] text-[#4a5568] leading-[1.45] line-clamp-2" title={deptText}>
                               {deptText}
                             </div>
                           </td>
                           <td className="px-3 py-2.5">
                             <div className="text-[12.5px] text-[#2d3748] leading-[1.45] line-clamp-2" title={getMainDiagnosis(record)}>
                               {getMainDiagnosis(record)}
                               {diagnosisCount > 1 && (
                                 <span className="text-[#718096]"> 等{diagnosisCount}项</span>
                               )}
                             </div>
                             {((record.prescriptions?.length ?? 0) > 0 || (record.treatmentPlan?.length ?? 0) > 0) && (
                               <div className="text-[10.5px] text-[#a0aec0] mt-1">
                                 {(record.prescriptions?.length ?? 0) > 0 && `处方 ${record.prescriptions?.length ?? 0}`}
                                 {(record.prescriptions?.length ?? 0) > 0 && (record.treatmentPlan?.length ?? 0) > 0 && ' · '}
                                 {(record.treatmentPlan?.length ?? 0) > 0 && `处理 ${record.treatmentPlan?.length ?? 0}`}
                               </div>
                             )}
                           </td>
                           <td className="px-3 py-2.5">
                             <div className="text-[11.5px] text-[#64748b] leading-[1.5] line-clamp-2" title={record.chiefComplaint || ''}>
                               {record.chiefComplaint || '—'}
                             </div>
                           </td>
                           <td className="px-3 py-2.5">
                             <div className="flex flex-wrap gap-1">
                               {record._isLocal && !isUploaded && (
                                 <span className="text-[10px] text-[#b7791f] bg-[#fefcbf] border border-[#f6e05e] px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                                   未同步
                                 </span>
                               )}
                               {isManualUpload && (
                                 <span className="text-[10px] text-[#2f855a] bg-[#f0fff4] border border-[#9ae6b4] px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                                   手动上传
                                 </span>
                               )}
                               {isUploaded && (
                                 <span className="text-[10px] text-[#2f855a] bg-[#f0fff4] border border-[#9ae6b4] px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                                   已上传
                                 </span>
                               )}
                               {!record._isLocal && !isUploaded && (
                                 <span className="text-[10px] text-[#2b6cb0] bg-[#ebf8ff] border border-[#bee3f8] px-1.5 py-0.5 rounded-sm whitespace-nowrap">
                                   云端
                                 </span>
                               )}
                             </div>
                           </td>
                           <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                             {deleteConfirmId === record.id ? (
                               <div className="flex items-center justify-center gap-1">
                                 <button
                                   onClick={() => handleDelete(record.id, !!record._isLocal)}
                                   disabled={deleting}
                                   className="text-[11px] text-white bg-[#c53030] px-2 py-1 rounded-[2px] hover:bg-[#9b2c2c] disabled:opacity-60"
                                 >
                                   确认删除
                                 </button>
                                 <button
                                   onClick={() => setDeleteConfirmId(null)}
                                   className="text-[11px] text-[#718096] px-1.5 py-1 rounded-[2px] hover:bg-[#edf2f7]"
                                 >
                                   取消
                                 </button>
                               </div>
                             ) : (
                               <div className="flex items-center justify-center gap-1">
                                 <button
                                   onClick={() => navigate(`/clinic/record/${record.id}`)}
                                   className="w-7 h-7 flex items-center justify-center rounded-[3px] text-[#2b6cb0] hover:bg-[#ebf8ff] transition-colors"
                                   title="查看详情"
                                   aria-label="查看详情"
                                 >
                                   <Eye className="w-4 h-4" />
                                 </button>
                                 <button
                                   onClick={() => navigate(`/clinic/consult/${record.id}`)}
                                   className="w-7 h-7 flex items-center justify-center rounded-[3px] text-[#dd6b20] hover:bg-[#fffaf0] transition-colors"
                                   title="重新编辑"
                                   aria-label="重新编辑"
                                 >
                                   <Edit3 className="w-4 h-4" />
                                 </button>
                                 <button
                                   onClick={() => navigate(`/clinic/record/${record.id}#assessments`)}
                                   className="w-7 h-7 flex items-center justify-center rounded-[3px] text-[#2b6cb0] hover:bg-[#ebf8ff] transition-colors"
                                   title="测评报告"
                                   aria-label="测评报告"
                                 >
                                   <FileText className="w-4 h-4" />
                                 </button>
                                 <button
                                   onClick={() => handleExportWord(record)}
                                   className="w-7 h-7 flex items-center justify-center rounded-[3px] text-[#2f855a] hover:bg-[#f0fff4] transition-colors"
                                   title="导出Word"
                                   aria-label="导出Word"
                                 >
                                   <Download className="w-4 h-4" />
                                 </button>
                                 <button
                                   onClick={() => setDeleteConfirmId(record.id)}
                                   className="w-7 h-7 flex items-center justify-center rounded-[3px] text-[#c53030] hover:bg-[#fff5f5] transition-colors"
                                   title="删除"
                                   aria-label="删除"
                                 >
                                   <Trash2 className="w-4 h-4" />
                                 </button>
                               </div>
                             )}
                           </td>
                         </tr>
                       );
                     })}
                   </tbody>
                 </table>
               </div>
             </div>

             {/* 分页 */}
            {total > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11.5px] text-[#718096]">
                  第 {page} / {totalPages} 页 · 当前显示 {(page - 1) * pageSize + 1}-
                  {Math.min(page * pageSize, total)} 条，共 {total} 条
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-[11.5px] text-[#718096]">
                    <span>每页</span>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                      aria-label="每页显示条数"
                      className="h-7 border border-[#cbd5e0] rounded-[3px] bg-white px-1.5 text-xs text-[#4a5568] outline-none focus:border-[#2b6cb0]"
                    >
                      {PAGE_SIZE_OPTIONS.map((size) => (
                        <option key={size} value={size}>
                          {size} 条
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page <= 1 || loading}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs border border-[#cbd5e0] rounded-[3px] text-[#4a5568] bg-white hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    上一页
                  </button>
                  <span className="text-xs text-[#718096] px-1">
                    {page} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages || loading}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs border border-[#cbd5e0] rounded-[3px] text-[#4a5568] bg-white hover:bg-[#f7fafc] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    下一页
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* 空状态 */
           <div className="bg-white border border-[#d6e4f0] rounded-[3px] shadow-sm p-12 text-center">
             {query ? (
               <Search className="w-10 h-10 text-[#bee3f8] mx-auto mb-3" />
             ) : (
               <AlertCircle className="w-10 h-10 text-[#bee3f8] mx-auto mb-3" />
             )}
             <p
               className="text-[#4a5568] mb-1.5 text-sm"
               style={{ fontFamily: '"SimSun", "宋体", serif' }}
             >
               {query ? `没有找到与“${query}”匹配的病历` : '还没有病历记录'}
             </p>
             <p className="text-xs text-[#a0aec0] mb-4">
               {query ? '可以尝试姓名、登记号、科室或诊断关键词' : '从门诊新建病历后，会按就诊日期自动汇总到这里'}
             </p>
             {query ? (
               <button
                 onClick={() => setQuery('')}
                 className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2b6cb0] text-white text-xs rounded-[3px] hover:bg-[#24598f] transition-colors"
               >
                 清空搜索条件
               </button>
             ) : (
               <Link
                 to="/clinic"
                 className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2b6cb0] text-white text-xs rounded-[3px] hover:bg-[#24598f] transition-colors"
                 style={{ fontFamily: '"SimSun", "宋体", serif' }}
               >
                <Plus className="w-4 h-4" />
                去 LEKE 门诊新建病历
               </Link>
             )}
          </div>
        )}
      </>
    )}
        </main>

       {/* 手动上传病历对话框 */}
       {uploadOpen && (
         <div
           className="fixed inset-0 flex items-center justify-center z-50"
           style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
           onClick={() => !uploading && setUploadOpen(false)}
         >
           <div
             className="bg-white rounded-lg p-6 mx-4 w-full"
             style={{
               maxWidth: '520px',
               boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
               maxHeight: '90vh',
               overflowY: 'auto',
             }}
             onClick={(e) => e.stopPropagation()}
           >
              <h3 className="text-lg font-bold text-gray-800 mb-3">手动录入新病历</h3>
             <p className="text-xs text-[#718096] mb-4">
               上传的病历将同步至医生工作站和管理员后台，供您的主治医生查阅。
             </p>

             <div className="space-y-3">
               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   病历名称 <span className="text-red-500">*</span>
                 </label>
                 <input
                   type="text"
                   value={uploadForm.recordName}
                   onChange={(e) => setUploadForm({ ...uploadForm, recordName: e.target.value })}
                   placeholder="如：2024年复查报告、门诊初诊病历等"
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   就诊日期 <span className="text-red-500">*</span>
                 </label>
                 <DatePicker
                   value={uploadForm.visitDate}
                   onChange={(val) => setUploadForm({ ...uploadForm, visitDate: val })}
                   placeholder="请选择就诊日期"
                   className="text-sm h-9"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   就诊科室
                 </label>
                 <input
                   type="text"
                   value={uploadForm.department}
                   onChange={(e) => setUploadForm({ ...uploadForm, department: e.target.value })}
                   placeholder="如：精神科、心理科、内科等"
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   诊断
                 </label>
                 <input
                   type="text"
                   value={uploadForm.diagnosis}
                   onChange={(e) => setUploadForm({ ...uploadForm, diagnosis: e.target.value })}
                   placeholder="如：抑郁状态、焦虑障碍等"
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors"
                 />
               </div>

               <div>
                 <label className="block text-sm text-[#4a5568] mb-1">
                   病历内容 <span className="text-red-500">*</span>
                 </label>
                 <textarea
                   value={uploadForm.content}
                   onChange={(e) => setUploadForm({ ...uploadForm, content: e.target.value })}
                   placeholder="请粘贴或输入病历正文内容，包括主诉、现病史、检查结果、诊疗意见等..."
                   rows={8}
                   className="w-full px-3 py-2 text-sm border border-[#cbd5e0] rounded focus:border-[#3182ce] focus:outline-none transition-colors resize-y"
                 />
               </div>
             </div>

             <div className="flex items-center justify-end gap-3 mt-5">
               <button
                 onClick={() => setUploadOpen(false)}
                 disabled={uploading}
                 className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
               >
                 取消
               </button>
               <button
                 onClick={handleSubmitUpload}
                 disabled={uploading}
                 className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#38a169' }}
               >
                 {uploading ? (
                   <>
                     <Loader2 className="w-4 h-4 animate-spin" />
                     上传中...
                   </>
                 ) : (
                   <>
                     <Plus className="w-4 h-4" />
                     提交上传
                   </>
                 )}
               </button>
             </div>
           </div>
         </div>
       )}

       {/* 批量删除确认弹窗 */}
       {batchDeleteOpen && (
         <div
           className="fixed inset-0 flex items-center justify-center z-50"
           style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
           onClick={() => !batchDeleting && setBatchDeleteOpen(false)}
         >
           <div
             className="bg-white rounded-lg p-6 mx-4 w-full"
             style={{
               maxWidth: '400px',
               boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
             }}
             onClick={(e) => e.stopPropagation()}
           >
             <div className="flex items-start gap-3 mb-5">
               <div
                 className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                 style={{ backgroundColor: '#fef2f2' }}
               >
                 <AlertCircle
                   className="w-5 h-5"
                   style={{ color: '#c53030' }}
                 />
               </div>
               <div>
                 <h3 className="text-lg font-bold text-gray-800 mb-1">
                   确认批量删除
                 </h3>
                 <p className="text-[14px] text-gray-600">
                   您将删除选中的 {selectedIds.size} 份病历，删除后无法恢复，确定继续吗？
                 </p>
               </div>
             </div>
             <div className="flex items-center justify-end gap-3">
               <button
                 onClick={() => setBatchDeleteOpen(false)}
                 disabled={batchDeleting}
                 className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
               >
                 取消
               </button>
               <button
                 onClick={handleBatchDelete}
                 disabled={batchDeleting}
                 className="flex items-center gap-2 px-4 py-2 text-[14px] text-white rounded-lg disabled:opacity-50 transition-all hover:opacity-90"
                 style={{ backgroundColor: '#c53030' }}
               >
                 {batchDeleting ? (
                   <>
                     <Loader2 className="w-4 h-4 animate-spin" />
                     删除中...
                   </>
                 ) : (
                   <>
                     <Trash2 className="w-4 h-4" />
                     确认删除
                   </>
                 )}
               </button>
             </div>
           </div>
         </div>
       )}
     </div>
   );
 };

export default ClinicListPage;
