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
import type { CreateClinicRecordRequest, ClinicDiagnosisItem, ClinicPrescriptionItem, ClinicRecord as ApiClinicRecord } from '@shared/api.interface';
import {
  FilePlus,
  User,
  Save,
  CheckCircle,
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
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';

import {
  CLINIC_DEPARTMENTS,
  getClinicDepartmentName,
} from '@client/src/data/departments-extra';

function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text.split('\n').map((line) => `<p>${line || '&nbsp;'}</p>`).join('');
}

function buildRecordHtmlFromClinicRecord(record: ClinicRecord): string {
  const physicalExamStr = typeof record.physicalExam === 'string'
    ? record.physicalExam
    : record.physicalExam
      ? JSON.stringify(record.physicalExam)
      : '';
  const sections = [
    { title: '主诉', content: record.chiefComplaint },
    { title: '现病史', content: record.presentIllness },
    { title: '既往史', content: record.pastHistory },
    { title: '个人史', content: record.personalHistory },
    { title: '家族史', content: record.familyHistory },
    { title: '体格检查', content: physicalExamStr },
    { title: '辅助检查', content: record.auxiliaryExam },
    { title: '治疗方案', content: Array.isArray(record.treatmentPlan) && record.treatmentPlan.length > 0
      ? record.treatmentPlan.map((t) => {
        const ext = t as { type?: string; dosage?: string; usage?: string; frequency?: string };
        const usage = [ext.dosage, ext.usage, ext.frequency].filter(Boolean).join('，');
        return usage ? `${t.name}（${usage}）` : t.name;
      }).join('\n')
      : record.nonDrugTreatment || '' },
  ];
  const hasAny = sections.some((s) => s.content && String(s.content).trim());
  if (!hasAny) return '<p><br></p>';
    return sections
    .map((s) => `<p><strong>【${s.title}】</strong></p>${plainTextToHtml(s.content ? String(s.content) : '')}`)
    .join('');
}

/** 从富文本 HTML 中解析出各章节内容，回填到 ClinicRecord 对应字段 */
function extractRecordFromHtml(html: string, baseRecord: ClinicRecord): ClinicRecord {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const plainText = tempDiv.textContent || tempDiv.innerText || '';
  
  // 按【章节名】分段解析
  const sectionMap: Record<string, string> = {};
  const lines = plainText.split('\n').map((l) => l.trim());
  let currentKey = '';
  let currentContent: string[] = [];
  
  for (const line of lines) {
    const match = line.match(/^【([^】]+)】$/);
    if (match) {
      if (currentKey && currentContent.length > 0) {
        sectionMap[currentKey] = currentContent.join('\n').trim();
      }
      currentKey = match[1];
      currentContent = [];
    } else if (line) {
      currentContent.push(line);
    }
  }
  if (currentKey && currentContent.length > 0) {
    sectionMap[currentKey] = currentContent.join('\n').trim();
  }
  
  // 如果完全没有章节标记，全部当作主诉
  const allText = plainText.trim();
  const hasSections = Object.keys(sectionMap).length > 0;
  
  const chiefComplaint = hasSections
    ? sectionMap['主诉'] || baseRecord.chiefComplaint
    : allText || baseRecord.chiefComplaint;
  
  const result: ClinicRecord = {
    ...baseRecord,
    chiefComplaint,
    presentIllness: sectionMap['现病史'] || baseRecord.presentIllness || '',
    pastHistory: sectionMap['既往史'] || baseRecord.pastHistory || '',
    personalHistory: sectionMap['个人史'] || baseRecord.personalHistory || '',
    familyHistory: sectionMap['家族史'] || baseRecord.familyHistory || '',
    auxiliaryExam: sectionMap['辅助检查'] || sectionMap['辅检'] || baseRecord.auxiliaryExam || '',
    nonDrugTreatment: sectionMap['治疗方案'] || sectionMap['处置计划'] || sectionMap['诊疗意见'] || baseRecord.nonDrugTreatment || '',
  };
  
  // 体格检查：如果有内容则存到 physicalExam.notes
  const pe = sectionMap['体格检查'] || sectionMap['查体'] || '';
  if (pe) {
    result.physicalExam = { ...baseRecord.physicalExam, notes: pe };
  }
  
  // 治疗方案：如果有内容则解析为数组
  const treatText = sectionMap['治疗方案'] || sectionMap['处置计划'] || sectionMap['诊疗意见'] || '';
  if (treatText && !result.treatmentPlan?.length) {
    result.treatmentPlan = treatText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((name) => ({ key: 'general', name, type: 'general' }));
  }
  
  return result;
}

/** 将本地 ClinicRecord 转换为打印函数可接受的共享类型格式（确保 prescriptions.drugName 存在） */
function toPrintRecord(record: ClinicRecord): ApiClinicRecord {
  const apiPrescriptions: ClinicPrescriptionItem[] = (record.prescriptions || []).map((p) => ({
    drugKey: p.drugKey,
    drugName: p.customName || p.drugName || p.drugKey,
    form: p.form,
    specLabel: p.specLabel,
    manufacturer: p.manufacturer,
    dosage: p.dosageAmount || p.dosage || undefined,
    frequency: p.frequency,
    timeOfDay: p.timing,
    route: p.route,
    usage: p.usage,
    durationDays: p.durationDays ? Number(p.durationDays) : undefined,
    quantity: p.quantity ? Number(p.quantity) : undefined,
    dosageMode: p.dosageMode,
    morningDosage: p.morningDosage,
    noonDosage: p.noonDosage,
    eveningDosage: p.eveningDosage,
    bedtimeDosage: p.bedtimeDosage,
    frequencyPreset: p.frequencyPreset,
    remark: p.remark,
  }));
  return { ...record, prescriptions: apiPrescriptions } as unknown as ApiClinicRecord;
}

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
      setRecordHtml(buildRecordHtmlFromClinicRecord(record));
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
    email: '',
    idCard: '',
    address: '',
    department: '',
    departments: [],
    chiefComplaint: '',
  }));
  const [recordHtml, setRecordHtml] = useState('<p><br></p>');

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

  const [showSeal, setShowSeal] = useState(false);
  const [exporting, setExporting] = useState(false);

  // ========== 当前病历记录（预览/打印/导出同源） ==========
  const previewHtml = useMemo(() => {
    if (!selectedPatient) return '';
    const synced = extractRecordFromHtml(recordHtml, record);
    return buildPrintHtml(toPrintRecord(synced));
  }, [selectedPatient, record, recordHtml]);

  // ========== 打印病历 ==========
  const handlePrint = () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    const synced = extractRecordFromHtml(recordHtml, record);
    printClinicRecord(toPrintRecord(synced));
  };

  // ========== 导出图片 ==========
  const handleExportImage = async () => {
    if (!selectedPatient) {
      toast.info('请先选择患者');
      return;
    }
    setExporting(true);
    try {
      await exportClinicRecordImage(toPrintRecord(extractRecordFromHtml(recordHtml, record)));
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
      // 同步更新富文本内容
      const updated = { ...record, ...patch };
      setRecordHtml(buildRecordHtmlFromClinicRecord(updated));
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
  const buildApiPayload = (patientKey: string | undefined, srcRecord: ClinicRecord = record): CreateClinicRecordRequest => {
    const apiDiagnoses: ClinicDiagnosisItem[] = srcRecord.diagnoses?.map((d) => ({
      diseaseKey: d.diseaseKey,
      displayName: d.customName || d.diseaseKey,
      episodeType: d.episodeType,
      severity: d.severity,
      subtype: d.subtype,
      course: d.course,
      specifiers: d.specifiers,
      isSuspected: d.isSuspected,
    })) || [];

    const apiPrescriptions: ClinicPrescriptionItem[] = srcRecord.prescriptions?.map((p) => {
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

    const depts = srcRecord.departments?.length ? srcRecord.departments : (srcRecord.department ? [srcRecord.department] : []);

    return {
      recordNo: srcRecord.recordNo,
      patientKey,
      patientName: srcRecord.patientName,
      gender: srcRecord.gender,
      age: srcRecord.age,
      phone: srcRecord.phone,
      visitMethod: srcRecord.visitMethod,
      cooperation: srcRecord.cooperation,
      occupation: srcRecord.occupation,
      education: srcRecord.education,
      ethnicity: srcRecord.ethnicity,
      nativePlace: srcRecord.nativePlace,
      address: srcRecord.address,
      department: srcRecord.department,
      departments: depts,
      visitDate: srcRecord.visitDate,
      chiefComplaint: srcRecord.chiefComplaint,
      presentIllness: srcRecord.presentIllness,
      pastHistory: srcRecord.pastHistory,
      personalHistory: srcRecord.personalHistory,
      familyHistory: srcRecord.familyHistory,
      physicalExam: srcRecord.physicalExam,
      auxiliaryExam: srcRecord.auxiliaryExam || '',
      auxiliaryExamScales: srcRecord.auxiliaryExamScales,
      diagnoses: apiDiagnoses,
      preliminaryImpressions: srcRecord.preliminaryImpressions,
      treatmentPlan: srcRecord.treatmentPlan,
      nonDrugTreatment: srcRecord.nonDrugTreatment,
      healthEducation: srcRecord.healthEducation,
      prescriptions: apiPrescriptions,
      doctorName: srcRecord.doctorName || '乐可',
      signatureHidden: srcRecord.signatureHidden ?? [],
    };
  };

  const handleSave = async () => {
    if (!selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    // 保存前从富文本提取结构化字段
    const syncedRecord = extractRecordFromHtml(recordHtml, record);
    setRecord(syncedRecord);
    
    const today = new Date().toISOString().slice(0, 10);
    const savedRecord: ClinicRecord = {
      ...syncedRecord,
      id: editingId || syncedRecord.id || `emr_${Date.now()}`,
      recordNo: syncedRecord.recordNo || `MZ${today.replace(/-/g, '')}`,
      visitDate: syncedRecord.visitDate || today,
      doctorName: syncedRecord.doctorName || '乐可',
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

      if (isEditMode) {
        await updateClinicRecord(editingId!, buildApiPayload(patientKey, savedRecord));
        saveRecord(savedRecord);
        toast.success('门诊病历草稿已保存（已同步）');
      } else {
        const result = await createClinicRecord(buildApiPayload(patientKey, savedRecord));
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
    // 提交前从富文本提取结构化字段
    const syncedRecord = extractRecordFromHtml(recordHtml, record);
    setRecord(syncedRecord);
    
    if (!syncedRecord.chiefComplaint || !syncedRecord.diagnoses?.length) {
      toast.error('请填写主诉和诊断');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const savedRecord: ClinicRecord = {
      ...syncedRecord,
      id: editingId || syncedRecord.id || `emr_${Date.now()}`,
      recordNo: syncedRecord.recordNo || `MZ${today.replace(/-/g, '')}`,
      visitDate: syncedRecord.visitDate || today,
      doctorName: syncedRecord.doctorName || '乐可',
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

      if (isEditMode) {
        await updateClinicRecord(editingId!, buildApiPayload(patientKey, savedRecord));
        saveRecord(savedRecord);
        toast.success('门诊病历已提交审核（已同步）');
      } else {
        const result = await createClinicRecord(buildApiPayload(patientKey, savedRecord));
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
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            {/* 诊断区 */}
            <div className="p-4 border-b border-slate-200 space-y-3">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">初步印象</label>
                <IcdSearchInput
                  value={
                    record.preliminaryImpressions?.length
                      ? record.preliminaryImpressions.map((p) => {
                        const ext = p as { displayName?: string; diseaseName?: string; suspected?: boolean };
                        const name = ext.displayName || ext.diseaseName || p.diseaseKey;
                        return `${name}${ext.suspected ? '（疑似）' : ''}`;
                      }).join('\n')
                      : ''
                  }
                  onChange={(val) => {
                    const lines = val.split('\n').map((l) => l.trim()).filter(Boolean);
                    const impressions = lines.map((line) => {
                      const clean = line.replace(/^\d+[.、\s]+/, '').replace(/（疑似）$/, '');
                      const suspected = line.includes('疑似') || line.includes('?') || line.includes('？');
                      return { diseaseKey: clean, diseaseName: clean, displayName: clean, suspected };
                    });
                    setRecord((prev) => ({ ...prev, preliminaryImpressions: impressions }));
                  }}
                  rows={2}
                  icdVersion="all"
                  placeholder="搜索诊断名称或ICD编码，支持疑似标记"
                  className="doc-emr-icd"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">诊断 <span className="text-red-500">*</span></label>
                <IcdSearchInput
                  value={
                    record.diagnoses?.length
                      ? record.diagnoses.map((d, idx) => {
                        const ext = d as { displayName?: string; customName?: string; icd10?: string };
                        const name = ext.customName || ext.displayName || d.diseaseKey;
                        const icd = ext.icd10 ? `（${ext.icd10}）` : '';
                        return `${idx + 1}. ${name}${icd}`;
                      }).join('\n')
                      : ''
                  }
                  onChange={(val) => {
                    const lines = val.split('\n').map((l) => l.trim()).filter(Boolean);
                    const diagnoses = lines.map((line) => {
                      const clean = line.replace(/^\d+[.、\s]+/, '');
                      return { diseaseKey: clean, displayName: clean, customName: clean, isSuspected: false };
                    });
                    setRecord((prev) => ({ ...prev, diagnoses }));
                  }}
                  rows={3}
                  icdVersion="all"
                  placeholder="搜索诊断名称或ICD编码，如：高血压、糖尿病、I10、E11"
                  className="doc-emr-icd"
                />
              </div>
            </div>
            {/* 富文本正文 */}
            <RichTextEditor
              value={recordHtml}
              onChange={setRecordHtml}
              minHeight="600px"
              showTitleBar={false}
            />
          </div>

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
