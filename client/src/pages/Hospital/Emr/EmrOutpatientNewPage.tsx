import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { resolveAppUrl } from '@lark-apaas/client-toolkit/utils/resolveAppUrl';
import { QRCodeSVG } from 'qrcode.react';
import { updatePatient } from '@client/src/store/patientStore';
import type { Patient } from '@client/src/store/patientStore';
import PatientSelect from '@client/src/components/selectors/PatientSelect';
import { upsertGlobalPatient } from '@client/src/utils/patient-store';
import {
  saveEmrAsClinicRecord,
  getRecordById,
  saveRecord,
  deleteRecord,
} from '@client/src/data/clinic';
import {
  createClinicRecord,
  updateClinicRecord,
} from '@client/src/api/clinic';
import { matchPatient } from '@client/src/api/patient';
import type { CreateClinicRecordRequest, ClinicDiagnosisItem, ClinicPrescriptionItem } from '@shared/api.interface';
import {
  FilePlus,
  User,
  Save,
  CheckCircle,
  Search,
  X,
  Stamp,
  Pencil,
  QrCode,
  ExternalLink,
  Printer,
  Download,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput'; // 保留导入（ICD 搜索功能待后续接入编辑器）
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { DoctorSignature } from '@client/src/components/DoctorSignature';
import { Switch } from '@client/src/components/ui/switch';
import { Image } from '@client/src/components/ui/image';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  buildPrintHtml,
  printClinicRecord,
  exportClinicRecordImage,
} from '@client/src/utils/clinic-print';
import type { ClinicRecord } from '@client/src/data/clinic';
import { createEmptyRecord } from '@client/src/data/clinic';
import ClinicRecordEditor from '@client/src/components/ClinicRecordEditor';
import {
  AUXILIARY_EXAM_CATEGORIES,
  type AuxExamItem,
} from '@client/src/data/auxiliary-exam';
import {
  CLINIC_DEPARTMENTS,
  getClinicDepartmentName,
} from '@client/src/data/departments-extra';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type EmrPatient = Patient;

export default function EmrOutpatientNewPage() {
  const { campusId } = useHospitalName();
  const navigate = useNavigate();
  const [selectedPatient, setSelectedPatient] = useState<EmrPatient | null>(null);
  const [dept, setDept] = useState('gp'); // gp = 全科医学科
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchParams] = useSearchParams();

  // 加载编辑中的记录（editId）
  useEffect(() => {
    const editId = searchParams.get('editId');
    if (!editId) return;
    const record = getRecordById(editId);
    if (record) {
      setEditingId(editId);
      // 回填患者信息
      setSelectedPatient({
        id: record.id,
        name: record.patientName,
        gender: record.gender || '',
        age: Number(record.age) || 0,
        idCard: '',
        phone: record.phone || '',
        patientNo: record.recordNo || '',
      } as EmrPatient);
      // 回填病历数据
      setRecord(record);
      // 回填科室
      if (record.department) {
        const matched = CLINIC_DEPARTMENTS.find(
          (d) => d.name === record.department
        );
        if (matched) setDept(matched.key);
      }
    }
  }, [searchParams]);

  // 心理测评二维码显示状态
  const [showPsychQr, setShowPsychQr] = useState(false);
  // 患者信息编辑弹窗
  const [patientEditOpen, setPatientEditOpen] = useState(false);
  const [patientEditForm, setPatientEditForm] = useState({
    name: '',
    gender: '男',
    age: '',
    birthDate: '',
    address: '',
    occupation: '',
    phone: '',
    email: '',
    idCard: '',
    contactPerson: '',
    contactPhone: '',
    maritalStatus: '未婚',
  });
  const [record, setRecord] = useState<ClinicRecord>(() => createEmptyRecord({
    patientName: '',
    gender: '',
    age: '',
    phone: '',
    idCard: '',
    address: '',
    department: '',
    departments: [],
    chiefComplaint: '',
  }));

  // 根据 selectedPatient / dept 同步 record 中的患者信息
  useEffect(() => {
    if (!selectedPatient) return;
    const p = selectedPatient as unknown as Record<string, unknown>;
    setRecord((prev) => ({
      ...prev,
      patientName: selectedPatient.name,
      gender: selectedPatient.gender || '',
      age: String(selectedPatient.age || ''),
      phone: selectedPatient.phone || '',
      idCard: selectedPatient.idCard || '',
      address: selectedPatient.address || '',
      occupation: (p.occupation as string) || '',
      department: dept ? getClinicDepartmentName(dept) : prev.department,
      departments: dept ? [getClinicDepartmentName(dept)] : prev.departments,
      patientId: selectedPatient.id,
    }));
  }, [selectedPatient, dept]);

  // 开具辅助检查弹窗
  const [auxExamDialogOpen, setAuxExamDialogOpen] = useState(false);
  const [auxExamDraft, setAuxExamDraft] = useState<Record<string, { checked: boolean }>>({});
  const [auxExamDraftCustomNames, setAuxExamDraftCustomNames] = useState<Record<string, string>>({});
  const [auxExamSearch, setAuxExamSearch] = useState('');
  const [auxExamCustomName, setAuxExamCustomName] = useState('');
  const [showSeal, setShowSeal] = useState(false);
  const [exporting, setExporting] = useState(false);

  // ========== 当前病历记录（预览/打印/导出同源） ==========
  const previewHtml = useMemo(() => {
    if (!selectedPatient) return '';
    return buildPrintHtml(record);
  }, [selectedPatient, record]);

  // ========== 打印病历 ==========
  const handlePrint = () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    printClinicRecord(record);
  };

  // ========== 导出图片 ==========
  const handleExportImage = async () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    setExporting(true);
    try {
      await exportClinicRecordImage(record);
      toast.success('图片已导出');
    } catch (e: unknown) {
      logger.error('导出图片失败', e);
      toast.error('导出失败，请稍后重试');
    } finally {
      setExporting(false);
    }
  };

  // ===== 引用模板（去掉前缀 + 字段映射 + 剥离标签）=====

  // ===== 引用模板（去掉前缀 + 字段映射 + 剥离标签）=====
  useEffect(() => {
    try {
      const raw = localStorage.getItem('emr_outpatient_template_quote');
      if (!raw) return;
      const quote = JSON.parse(raw);
      if (!quote?.content) return;
      const c: Record<string, string> = quote.content;

      /** 清洗引用值：去掉【引用自...】前缀 + 去掉字段名前缀（主诉：/现病史：等），支持多行逐行清理 */
      const stripQuoteContent = (text: string): string => {
        if (!text) return '';
        let cleaned = String(text).trim();
        // 去掉首行【引用自...】前缀
        cleaned = cleaned.replace(/^【引用自[^】]*】\s*/, '');
        // 清除任何以"引用"开头的独立行
        cleaned = cleaned
          .split('\n')
          .filter((l: string) => {
            const t = l.trim();
            return !/^引用[自：:从来源]?/.test(t) && !/^【引用[^】]*】/.test(t);
          })
          .join('\n')
          .trim();

        // 逐行去掉常见字段名前缀
        const commonLabels = [
          '主\\s*诉', '现\\s*病\\s*史', '既\\s*往\\s*史', '个\\s*人\\s*史',
          '家\\s*族\\s*史', '体\\s*格\\s*检\\s*查', '初\\s*步\\s*诊\\s*断',
          '初\\s*步\\s*印\\s*象', '诊\\s*断', '治\\s*疗\\s*方\\s*案',
          '处\\s*置\\s*计\\s*划', '诊\\s*疗\\s*意\\s*见', '治\\s*疗\\s*计\\s*划',
          '辅\\s*助\\s*检\\s*查', '专\\s*科\\s*情\\s*况', '专\\s*科\\s*检\\s*查',
          '诊\\s*疗\\s*计\\s*划',
        ];
        const stripLineLabel = (line: string): string => {
          let l = line;
          for (const label of commonLabels) {
            const re = new RegExp(`^${label}[：:]\\s*`);
            if (re.test(l)) {
              l = l.replace(re, '');
              break;
            }
          }
          return l;
        };

        cleaned = cleaned
          .split('\n')
          .map((line: string) => stripLineLabel(line))
          .join('\n');

        return cleaned.trim();
      };

      const patch: Partial<ClinicRecord> = {};
      const fieldMap: Record<string, keyof ClinicRecord> = {
        chiefComplaint: 'chiefComplaint',
        presentIllness: 'presentIllness',
        pastHistory: 'pastHistory',
        personalHistory: 'personalHistory',
        familyHistory: 'familyHistory',
        auxiliaryExam: 'auxiliaryExam',
        // 中文标签 → 字段的语义映射
        体格检查: 'physicalExam',
        辅助检查: 'auxiliaryExam',
      };

      let appliedCount = 0;
      for (const [srcKey, value] of Object.entries(c)) {
        if (!value) continue;
        const targetKey = fieldMap[srcKey];
        if (!targetKey) continue;
        const cleanVal = stripQuoteContent(value);
        if (!cleanVal) continue;
        const current = String(record[targetKey] ?? '');
        // 按行去重：只追加当前内容中不存在的行
        if (current) {
          const existingLines = current
            .split(/\n+/)
            .map((l: string) => l.trim())
            .filter(Boolean);
          const newLines = cleanVal
            .split(/\n+/)
            .map((l: string) => l.trim())
            .filter(Boolean);
          const uniqueNew = newLines.filter((nl: string) =>
            !existingLines.some((el: string) => el === nl),
          );
          if (uniqueNew.length === 0) continue;
          (patch as Record<string, string>)[targetKey] = [
            ...existingLines,
            ...uniqueNew,
          ].join('\n');
          appliedCount += 1;
        } else {
          (patch as Record<string, string>)[targetKey] = cleanVal;
          appliedCount += 1;
        }
      }

      if (Object.keys(patch).length > 0) {
        setRecord((prev) => ({ ...prev, ...patch }));
      }

      if (quote.templateName) {
        toast.success(`已引用模板：${quote.templateName}（${appliedCount} 个字段）`);
      }
      localStorage.removeItem('emr_outpatient_template_quote');
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleDraftAuxExamItem = (itemKey: string) => {
    setAuxExamDraft((prev) => {
      const existing = prev[itemKey];
      const next = { ...prev };
      next[itemKey] = { checked: !existing?.checked };
      return next;
    });
  };

  const addCustomExamItem = () => {
    if (!auxExamCustomName.trim()) return;
    const rand = Math.random().toString(36).slice(2, 8);
    const customKey = `custom-exam-${rand}`;
    const customName = auxExamCustomName.trim();
    setAuxExamDraft((prev) => ({
      ...prev,
      [customKey]: { checked: true },
    }));
    setAuxExamDraftCustomNames((prev) => ({
      ...prev,
      [customKey]: customName,
    }));
    setAuxExamCustomName('');
  };

  const removeCustomExamItem = (key: string) => {
    setAuxExamDraft((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAuxExamDraftCustomNames((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const selectedAuxDraftItems = useMemo(() => {
    const items: { key: string; name: string; isCustom: boolean }[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        if (auxExamDraft[item.key]?.checked) {
          items.push({ key: item.key, name: item.name, isCustom: false });
        }
      }
    }
    for (const [key, name] of Object.entries(auxExamDraftCustomNames)) {
      if (auxExamDraft[key]?.checked) {
        items.push({ key, name, isCustom: true });
      }
    }
    return items;
  }, [auxExamDraft, auxExamDraftCustomNames]);

  const openAuxExamDialog = () => {
    setAuxExamSearch('');
    setAuxExamCustomName('');
    setAuxExamDialogOpen(true);
  };

  const confirmAuxExamDialog = () => {
    const lines: string[] = [];
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      for (const item of cat.items) {
        if (auxExamDraft[item.key]?.checked) {
          lines.push(`【待查】${item.name}`);
        }
      }
    }
    for (const name of Object.values(auxExamDraftCustomNames)) {
      lines.push(`其他：${name}`);
    }
    if (lines.length > 0) {
      const newText = lines.join('\n');
      setFormData((prev) => ({
        ...prev,
        auxiliaryExam: prev.auxiliaryExam
          ? prev.auxiliaryExam + (prev.auxiliaryExam.endsWith('\n') ? '' : '\n') + newText
          : newText,
      }));
    }
    setAuxExamDialogOpen(false);
  };

  const handleSelectPatient = (patient: EmrPatient | null) => {
    setSelectedPatient(patient);
    if (!patient) return;

    // 回填科室：按 name 匹配 CLINIC_DEPARTMENTS，匹配不上保留默认全科
    const p = patient as unknown as Record<string, unknown>;
    const deptName = (p.department as string) || '';
    if (deptName) {
      const matched = CLINIC_DEPARTMENTS.find((d) => d.name === deptName);
      if (matched) {
        setDept(matched.key);
      }
    }

    // 回填诊断：如果患者有 diagnosis，回填到 record.diagnoses
    const diagnosis = (p.diagnosis as string) || '';
    if (diagnosis) {
      setRecord((prev) => {
        if (prev.diagnoses && prev.diagnoses.length > 0) return prev;
        const diagLines = diagnosis.split(/[、,，\n]/).map((s: string) => s.trim()).filter(Boolean);
        return {
          ...prev,
          diagnoses: diagLines.map((name: string) => ({
            diseaseKey: '',
            displayName: name,
            customName: name,
          })),
        };
      });
    }
  };

  // ===== 打开患者编辑弹窗 =====
  const openPatientEdit = () => {
    if (!selectedPatient) return;
    const p = selectedPatient as unknown as Record<string, unknown>;
    setPatientEditForm({
      name: selectedPatient.name,
      gender: selectedPatient.gender || '男',
      age: String(selectedPatient.age || ''),
      birthDate: (p.birthDate as string) || '',
      address: selectedPatient.address || '',
      occupation: (p.occupation as string) || '',
      phone: selectedPatient.phone || '',
      email: (selectedPatient as { email?: string }).email || '',
      idCard: selectedPatient.idCard || '',
      contactPerson: (p.contactPerson as string) || '',
      contactPhone: (p.contactPhone as string) || '',
      maritalStatus: (p.maritalStatus as string) || '未婚',
    });
    setPatientEditOpen(true);
  };

  const handleSavePatientEdit = async () => {
    if (!selectedPatient) return;
    if (!patientEditForm.name.trim()) {
      toast.error('姓名不能为空');
      return;
    }
    try {
      // TODO: patientApi 暂无 updatePatient 接口，暂时走 patientStore（HIS 侧）兜底
      // 后续接入 patient_master 更新接口后替换为 patientApi.updatePatient(patientKey, data)
      const updated = await updatePatient(selectedPatient.id, {
        name: patientEditForm.name.trim(),
        gender: patientEditForm.gender,
        age: patientEditForm.age,
        birthDate: patientEditForm.birthDate || undefined,
        address: patientEditForm.address || undefined,
        phone: patientEditForm.phone || undefined,
        email: patientEditForm.email || undefined,
        idCard: patientEditForm.idCard || undefined,
      });
      if (updated) {
        // 后端返回字段 + 本地扩展字段（职业/联系人/婚姻状况等）合并，保证弹窗再次打开时数据仍在
        const merged = {
          ...updated,
          occupation: patientEditForm.occupation,
          contactPerson: patientEditForm.contactPerson,
          contactPhone: patientEditForm.contactPhone,
          maritalStatus: patientEditForm.maritalStatus,
        };
        setSelectedPatient(merged as unknown as EmrPatient);
        // 同步更新到全局患者存储，供 PatientSelect 等组件读取
        try {
          upsertGlobalPatient({
            ...(merged as unknown as Parameters<typeof upsertGlobalPatient>[0]),
            source: 'manual',
            visitDate: new Date().toISOString().slice(0, 10),
          });
        } catch {
          /* ignore */
        }
        toast.success('患者信息已更新');
      }
      setPatientEditOpen(false);
    } catch (err) {
      logger.error('更新患者失败', err);
      toast.error('保存失败，请重试');
    }
  };

  // ====== 患者主索引 key 推导：通过 matchPatient 接口匹配 ======
  const derivePatientKey = async (): Promise<string | undefined> => {
    if (!selectedPatient) return undefined;
    try {
      const res = await matchPatient({
        name: selectedPatient.name,
        gender: selectedPatient.gender || undefined,
        age: String(selectedPatient.age || ''),
        phone: selectedPatient.phone || undefined,
        idCard: selectedPatient.idCard || undefined,
        outpatientNo: selectedPatient.patientNo || undefined,
      });
      return res.patient?.patientKey;
    } catch (e) {
      logger.warn('患者主索引匹配失败，将不带 patientKey 保存', e);
      return undefined;
    }
  };

  // ====== 将本地 ClinicRecord 转换为后端 API 请求体 ======
  const buildApiPayload = (patientKey?: string): CreateClinicRecordRequest => {
    const apiDiagnoses: ClinicDiagnosisItem[] = record.diagnoses?.map((d) => ({
      diseaseKey: d.diseaseKey,
      displayName: d.customName || d.diseaseKey,
      episodeType: d.episodeType,
      severity: d.severity,
      subtype: d.subtype,
      course: d.course,
      specifiers: d.specifiers,
      isSuspected: d.isSuspected,
    })) || [];

    const apiPrescriptions: ClinicPrescriptionItem[] = record.prescriptions?.map((p) => {
      let durationDaysNum: number | undefined;
      if (p.durationDays) {
        const n = Number(p.durationDays);
        if (!isNaN(n)) durationDaysNum = n;
      }
      let quantityNum: number | undefined;
      if (p.quantity) {
        const n = Number(p.quantity);
        if (!isNaN(n)) quantityNum = n;
      }
      return {
        drugKey: p.drugKey,
        drugName: p.customName || p.drugKey,
        form: p.form,
        specLabel: p.specLabel,
        manufacturer: p.manufacturer,
        dosage: p.dosageAmount || p.dosage || undefined,
        frequency: p.frequency,
        route: p.route,
        usage: p.usage,
        durationDays: durationDaysNum,
        quantity: quantityNum,
        dosageMode: p.dosageMode,
        morningDosage: p.morningDosage,
        noonDosage: p.noonDosage,
        eveningDosage: p.eveningDosage,
        bedtimeDosage: p.bedtimeDosage,
        frequencyPreset: p.frequencyPreset,
        remark: p.remark,
      };
    }) || [];

    const depts = record.departments?.length ? record.departments : (record.department ? [record.department] : []);

    return {
      recordNo: record.recordNo,
      patientKey,
      patientName: record.patientName,
      gender: record.gender,
      age: record.age,
      phone: record.phone,
      visitMethod: record.visitMethod,
      cooperation: record.cooperation,
      occupation: record.occupation,
      education: record.education,
      ethnicity: record.ethnicity,
      nativePlace: record.nativePlace,
      address: record.address,
      department: record.department,
      departments: depts,
      visitDate: record.visitDate,
      chiefComplaint: record.chiefComplaint,
      presentIllness: record.presentIllness,
      pastHistory: record.pastHistory,
      personalHistory: record.personalHistory,
      familyHistory: record.familyHistory,
      physicalExam: record.physicalExam,
      auxiliaryExam: record.auxiliaryExam || '',
      auxiliaryExamScales: record.auxiliaryExamScales,
      diagnoses: apiDiagnoses,
      preliminaryImpressions: record.preliminaryImpressions,
      treatmentPlan: record.treatmentPlan,
      nonDrugTreatment: record.nonDrugTreatment,
      healthEducation: record.healthEducation,
      prescriptions: apiPrescriptions,
      doctorName: record.doctorName || '乐可',
      signatureHidden: record.signatureHidden ?? [],
    };
  };

  const handleSave = async () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const savedRecord: ClinicRecord = {
      ...record,
      id: editingId || record.id || `emr_${Date.now()}`,
      recordNo: record.recordNo || `MZ${today.replace(/-/g, '')}`,
      visitDate: record.visitDate || today,
      doctorName: record.doctorName || '乐可',
      qcStatus: 'pending',
      status: '草稿',
      updatedAt: Date.now(),
    };

    // 1. 推导 patientKey
    const patientKey = await derivePatientKey();
    if (patientKey) savedRecord.patientKey = patientKey;

    // 2. 优先走后端保存
    try {
      const isEditMode = editingId && UUID_REGEX.test(editingId);
      const payload = buildApiPayload(patientKey);

      if (isEditMode) {
        await updateClinicRecord(editingId!, payload);
        saveRecord(savedRecord);
        toast.success('门诊病历草稿已保存（已同步）');
      } else {
        const result = await createClinicRecord(payload);
        const oldLocalId = savedRecord.id;
        const updatedRecord: ClinicRecord = { ...savedRecord, id: result.id };
        saveRecord(updatedRecord);
        if (oldLocalId && oldLocalId !== result.id) {
          deleteRecord(oldLocalId);
        }
        toast.success('门诊病历草稿已保存（已同步）');
      }
    } catch (err: unknown) {
      logger.error('保存门诊病历到后端失败，降级为本地保存', err);
      saveEmrAsClinicRecord(savedRecord);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      const msg = axiosErr.response?.data?.error?.message || '网络异常';
      toast.warning(`已保存到本地（同步失败：${msg}）`);
    }
    setTimeout(() => navigate('/hospital/emr/outpatient/list'), 500);
  };

  const handleSubmit = async () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (!record.chiefComplaint || !record.diagnoses?.length) {
      toast.error('请填写主诉和诊断');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const savedRecord: ClinicRecord = {
      ...record,
      id: editingId || record.id || `emr_${Date.now()}`,
      recordNo: record.recordNo || `MZ${today.replace(/-/g, '')}`,
      visitDate: record.visitDate || today,
      doctorName: record.doctorName || '乐可',
      qcStatus: 'pending',
      status: '待质控',
      updatedAt: Date.now(),
    };

    // 1. 推导 patientKey
    const patientKey = await derivePatientKey();
    if (patientKey) savedRecord.patientKey = patientKey;

    // 2. 优先走后端保存
    try {
      const isEditMode = editingId && UUID_REGEX.test(editingId);
      const payload = buildApiPayload(patientKey);

      if (isEditMode) {
        await updateClinicRecord(editingId!, payload);
        saveRecord(savedRecord);
        toast.success('门诊病历已提交审核（已同步）');
      } else {
        const result = await createClinicRecord(payload);
        const oldLocalId = savedRecord.id;
        const updatedRecord: ClinicRecord = { ...savedRecord, id: result.id };
        saveRecord(updatedRecord);
        if (oldLocalId && oldLocalId !== result.id) {
          deleteRecord(oldLocalId);
        }
        toast.success('门诊病历已提交审核（已同步）');
      }
    } catch (err: unknown) {
      logger.error('提交门诊病历到后端失败，降级为本地保存', err);
      saveEmrAsClinicRecord(savedRecord);
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      const msg = axiosErr.response?.data?.error?.message || '网络异常';
      toast.warning(`已保存到本地（同步失败：${msg}）`);
    }
    setTimeout(() => navigate('/hospital/emr/outpatient/list'), 500);
  };

  // ===== 心理测评二维码链接 =====
  const psychAssessmentUrl = useMemo(() => {
    if (!selectedPatient) return '';
    const params = new URLSearchParams();
    params.set('patientId', selectedPatient.id);
    params.set('patientName', selectedPatient.name);
    if (selectedPatient.gender) params.set('gender', selectedPatient.gender);
    if (selectedPatient.age) params.set('age', String(selectedPatient.age));
    if (dept) params.set('department', getClinicDepartmentName(dept));
    return resolveAppUrl(`/clinic/assessment-task?${params.toString()}`);
  }, [selectedPatient, dept]);

  // ===== 科室选项 =====
  const departmentOptions = useMemo(
    () => CLINIC_DEPARTMENTS.map((d) => ({ value: d.key, label: d.name })),
    []
  );



  return (
    <>
    <div className="min-h-screen bg-slate-100">
      {/* 顶部工具条 */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[860px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/hospital/emr/outpatient/list')}
              className="h-8 px-2"
              aria-label="返回"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span className="text-sm">返回</span>
            </Button>
            <div className="h-5 w-px bg-slate-200" />
            <div className="min-w-0">
              <div className="text-base font-semibold text-slate-800 truncate">
                门（急）诊病历
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSeal(!showSeal)}
              className={showSeal ? 'bg-red-50 border-red-300 text-red-600 hover:bg-red-100' : ''}
              aria-label={showSeal ? '取消盖章' : '加盖院章'}
            >
              <Stamp className="w-3.5 h-3.5 mr-1" />
              {showSeal ? '已盖章' : '盖章'}
            </Button>
            <div className="w-px h-5 bg-slate-200" />
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-3.5 h-3.5 mr-1" />
              打印
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage} disabled={exporting}>
              <Download className="w-3.5 h-3.5 mr-1" />
              {exporting ? '导出中' : '导出图片'}
            </Button>
            <div className="w-px h-5 bg-slate-200" />
            <Button variant="outline" size="sm" onClick={handleSave}>
              <Save className="w-3.5 h-3.5 mr-1" />
              保存
            </Button>
          </div>
        </div>
      </div>

      {/* 单栏布局：顶部患者信息 + 下方 A4 纸面编辑器 */}
      <div className="py-6 px-4">
        <div className="max-w-[900px] mx-auto space-y-4">
          {/* 患者选择 + 科室选择 + 已选患者信息卡 */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 space-y-4">
            <div className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <FilePlus className="w-5 h-5 text-blue-600" />
              {editingId ? '编辑门诊病历' : '新建门诊病历'}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 患者选择 */}
              <div>
                <label className="text-sm text-slate-600 mb-1.5 block">选择患者 <span className="text-red-500">*</span></label>
                <PatientSelect
                  value={selectedPatient?.id || ''}
                  onChange={(patient) => {
                    handleSelectPatient(patient);
                  }}
                  placeholder="搜索患者姓名、病历号或手机号"
                  patientType="outpatient"
                  allowCreate={true}
                />
              </div>

              {/* 就诊科室 */}
              <div>
                <label className="text-sm text-slate-600 mb-1.5 block">就诊科室</label>
                <ComboboxSelect
                  value={dept}
                  onChange={setDept}
                  options={departmentOptions}
                  placeholder="选择就诊科室"
                  searchPlaceholder="搜索科室名称"
                  allowClear={false}
                  size="default"
                  ariaLabel="就诊科室"
                />
              </div>
            </div>

            {/* 已选患者信息卡 */}
            {selectedPatient && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 text-sm">
                    {selectedPatient.name}
                    <Badge variant="secondary" className="ml-2 text-[10px] align-middle">
                      {selectedPatient.gender || '未知'}
                    </Badge>
                    <span className="text-xs text-slate-500 ml-2">
                      {selectedPatient.age ? `${selectedPatient.age}岁` : ''}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {selectedPatient.phone ? `电话：${selectedPatient.phone}` : '电话：未填写'}
                  </div>
                </div>
                <Badge variant="default" className="bg-emerald-500 flex-shrink-0">已选择</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={openPatientEdit}
                  className="h-7 px-2 text-xs flex-shrink-0"
                >
                  <Pencil className="w-3 h-3 mr-1" />
                  编辑
                </Button>
              </div>
            )}
          </div>

          {/* A4 纸面病历编辑器 */}
          <ClinicRecordEditor
            value={record}
            onChange={setRecord}
            showPatientHeader={false}
            className="rounded-lg overflow-hidden shadow-sm"
          />

          {/* 底部操作区 */}
          <div className="flex justify-end gap-3 pb-6">
            <Button variant="outline" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              保存草稿
            </Button>
            <Button variant="default" onClick={handleSubmit}>
              <CheckCircle className="w-4 h-4 mr-1" />
              提交审核
            </Button>
          </div>
        </div>
      </div>

      {/* 开具辅助检查弹窗 */}
      <Dialog open={auxExamDialogOpen} onOpenChange={setAuxExamDialogOpen}>
        <DialogContent
          className="max-w-3xl max-h-[80vh] flex flex-col p-0 overflow-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="px-5 py-3 border-b border-blue-200 bg-blue-600 text-white">
            <DialogTitle className="text-base text-white">
              开具辅助检查
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-5 py-3 flex flex-col">
            {/* 搜索框 */}
            <div className="mb-3 flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="text"
                  value={auxExamSearch}
                  onChange={(e) => setAuxExamSearch(e.target.value)}
                  placeholder="搜索检查项目（如血常规、心电图、头颅MRI）"
                  className="pl-9"
                />
              </div>
            </div>

            {/* 已选项目 */}
            {selectedAuxDraftItems.length > 0 && (
              <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded text-xs flex-shrink-0">
                <span className="text-blue-700 font-medium">已选 {selectedAuxDraftItems.length} 项：</span>
                <span className="text-slate-700">
                  {selectedAuxDraftItems.map((s) => s.name).join('、')}
                </span>
              </div>
            )}

            {auxExamSearch.trim() ? (
              // 搜索模式：跨分类平铺
              <div className="flex-1 overflow-y-auto">
                {(() => {
                  const q = auxExamSearch.trim().toLowerCase();
                  const matches: { item: AuxExamItem; categoryName: string }[] = [];
                  for (const cat of AUXILIARY_EXAM_CATEGORIES) {
                    for (const item of cat.items) {
                      const matchName = item.name.toLowerCase().includes(q);
                      const matchKey = item.key.toLowerCase().includes(q);
                      const matchCat = cat.name.toLowerCase().includes(q);
                      const matchAlias = (item.aliases || []).some((alias) =>
                        alias.toLowerCase().includes(q),
                      );
                      if (matchName || matchKey || matchCat || matchAlias) {
                        matches.push({ item, categoryName: cat.name });
                      }
                    }
                  }
                  if (matches.length === 0) {
                    return (
                      <p className="text-center text-slate-500 text-sm py-6">
                        未找到匹配的检查项目
                      </p>
                    );
                  }
                  return (
                    <div className="space-y-1.5">
                      {matches.map(({ item, categoryName }) => {
                        const checked = auxExamDraft[item.key]?.checked ?? false;
                        return (
                          <div
                            key={item.key}
                            className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
                            onClick={() => toggleDraftAuxExamItem(item.key)}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDraftAuxExamItem(item.key)}
                              onClick={(e) => e.stopPropagation()}
                              className="w-4 h-4 accent-blue-600 flex-shrink-0 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm text-slate-800 truncate" title={item.name}>
                                {item.name}
                              </div>
                              <div className="text-xs text-slate-400">
                                {categoryName}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            ) : (
              // 分类 tab 模式
              <Tabs defaultValue={AUXILIARY_EXAM_CATEGORIES[0]?.key ?? 'lab'} className="flex-1 flex flex-col">
                <TabsList className="mb-3 bg-slate-100 p-0 rounded-md border border-slate-200 flex-shrink-0 w-auto">
                  {AUXILIARY_EXAM_CATEGORIES.map((cat) => (
                    <TabsTrigger
                      key={cat.key}
                      value={cat.key}
                      className="data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:border-blue-600 px-3 py-1 text-xs rounded-none border-0"
                    >
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <div className="flex-1 overflow-y-auto">
                  {AUXILIARY_EXAM_CATEGORIES.map((cat) => (
                    <TabsContent key={cat.key} value={cat.key} className="mt-0 h-full">
                      <div className="space-y-1.5">
                        {cat.items.map((item: AuxExamItem) => {
                          const checked = auxExamDraft[item.key]?.checked ?? false;
                          return (
                            <div
                              key={item.key}
                              className={`px-3 py-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer ${checked ? 'bg-blue-50 border-blue-200' : ''}`}
                              onClick={() => toggleDraftAuxExamItem(item.key)}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleDraftAuxExamItem(item.key)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-4 h-4 accent-blue-600 flex-shrink-0 cursor-pointer"
                                />
                                <span
                                  className={`text-sm flex-1 truncate ${checked ? 'text-slate-800 font-medium' : 'text-slate-600'}`}
                                  title={item.name}
                                >
                                  {item.name}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </TabsContent>
                  ))}
                </div>
              </Tabs>
            )}

            {/* 自定义检查项 */}
            <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
              <label className="text-xs text-slate-500 block mb-1.5">
                自定义检查项：
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={auxExamCustomName}
                  onChange={(e) => setAuxExamCustomName(e.target.value)}
                  placeholder="检查项目名"
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomExamItem();
                    }
                  }}
                />
                <Button onClick={addCustomExamItem}>
                  添加
                </Button>
              </div>
              {Object.keys(auxExamDraftCustomNames).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {Object.entries(auxExamDraftCustomNames).map(([key, name]) => (
                    <span
                      key={key}
                      className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded inline-flex items-center gap-1"
                    >
                      <span>其他：{name}</span>
                      <button
                        type="button"
                        onClick={() => removeCustomExamItem(key)}
                        className="text-emerald-600/60 hover:text-red-500 flex-shrink-0"
                        aria-label="删除自定义检查项"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 bg-slate-50">
            <Button
              variant="outline"
              onClick={() => setAuxExamDialogOpen(false)}
            >
              取消
            </Button>
            <Button onClick={confirmAuxExamDialog}>
              确认开具
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 患者信息编辑弹窗 */}
      <Dialog open={patientEditOpen} onOpenChange={setPatientEditOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-5 py-3 border-b border-blue-200 bg-blue-600 text-white">
            <DialogTitle className="text-base text-white">编辑患者信息</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">姓名 <span className="text-red-500">*</span></label>
                <Input
                  value={patientEditForm.name}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">性别</label>
                <Select
                  value={patientEditForm.gender}
                  onValueChange={(v) => setPatientEditForm((p) => ({ ...p, gender: v }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="男">男</SelectItem>
                    <SelectItem value="女">女</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">年龄</label>
                <Input
                  value={patientEditForm.age}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, age: e.target.value }))}
                  placeholder="如：35"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">出生日期</label>
                <Input
                  type="date"
                  value={patientEditForm.birthDate}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, birthDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">联系方式</label>
                <Input
                  value={patientEditForm.phone}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="手机号"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">电子邮箱</label>
                <Input
                  value={patientEditForm.email}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="xx@xx.xx"
                  type="email"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">身份证号</label>
              <Input
                value={patientEditForm.idCard}
                onChange={(e) => setPatientEditForm((p) => ({ ...p, idCard: e.target.value }))}
                placeholder="身份证号码"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 mb-1 block">住址</label>
              <Input
                value={patientEditForm.address}
                onChange={(e) => setPatientEditForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="详细地址"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">职业</label>
                <Input
                  value={patientEditForm.occupation}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, occupation: e.target.value }))}
                  placeholder="职业（暂不入库）"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">婚姻状况</label>
                <Select
                  value={patientEditForm.maritalStatus}
                  onValueChange={(v) => setPatientEditForm((p) => ({ ...p, maritalStatus: v }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="未婚">未婚</SelectItem>
                    <SelectItem value="已婚">已婚</SelectItem>
                    <SelectItem value="离异">离异</SelectItem>
                    <SelectItem value="丧偶">丧偶</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-slate-600 mb-1 block">联系人</label>
                <Input
                  value={patientEditForm.contactPerson}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, contactPerson: e.target.value }))}
                  placeholder="联系人姓名"
                />
              </div>
              <div>
                <label className="text-sm text-slate-600 mb-1 block">联系人电话</label>
                <Input
                  value={patientEditForm.contactPhone}
                  onChange={(e) => setPatientEditForm((p) => ({ ...p, contactPhone: e.target.value }))}
                  placeholder="联系人手机号"
                />
              </div>
            </div>
            <p className="text-xs text-slate-400">
              注：职业、婚姻状况、联系人信息为本地编辑字段，部分字段需后端支持后同步。
            </p>
          </div>
          <DialogFooter className="px-5 py-3 border-t border-slate-200 bg-slate-50">
            <Button variant="outline" onClick={() => setPatientEditOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSavePatientEdit}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </>
  );
}
