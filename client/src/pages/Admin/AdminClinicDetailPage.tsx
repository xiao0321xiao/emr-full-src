import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { getDiagnosisWithIcdDisplay, formatPrescriptionDisplay } from '@client/src/data/clinic';
import {
  adminGetClinicRecord,
  adminUpdateClinicRecord,
} from '@client/src/api/clinic';
import type {
  ClinicRecord,
  UpdateClinicRecordRequest,
  ClinicDiagnosisItem,
  ClinicPrescriptionItem,
} from '@shared/api.interface';
import {
  ArrowLeft,
  Pencil,
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Printer,
  Download,
  ThumbsUp,
  Send,
  Undo2,
  X,
  Search,
  Plus,
  Trash2,
} from 'lucide-react';
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
import { getDepartmentDisplayName } from '@client/src/utils/department-map';
import { formatAge } from '@client/src/utils/format-age';
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { AUXILIARY_EXAM_CATEGORIES } from '@client/src/data/auxiliary-exam';
import { parseAuxExamText } from '@client/src/data/clinic';
import type { ParsedAuxExamResult } from '@client/src/data/clinic';
import OutpatientRecordA4 from '@client/src/components/a4-outpatient/OutpatientRecordA4';
import type {
  OutpatientRecordA4Props,
  PrintDiagnosisItem,
  PrintPrescriptionItem,
  NeuroExamItem,
} from '@client/src/components/a4-outpatient/OutpatientRecordA4';
import { Checkbox } from '@client/src/components/ui/checkbox';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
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


const DEPARTMENT_OPTIONS = [
  { value: '精神科', label: '精神科' },
  { value: '心理科', label: '心理科' },
  { value: '儿童精神科', label: '儿童精神科' },
  { value: '内科', label: '内科' },
  { value: '外科', label: '外科' },
  { value: '儿科', label: '儿科' },
  { value: '妇科', label: '妇科' },
  { value: '皮肤科', label: '皮肤科' },
  { value: '眼科', label: '眼科' },
  { value: '耳鼻喉科', label: '耳鼻喉科' },
  { value: '口腔科', label: '口腔科' },
];

interface DoctorItem {
  id: string;
  name: string;
  department: string;
  title: string;
  /** 是否全科室医生：任何科室过滤下都显示 */
  isAllDepartments?: boolean;
}

const DOCTOR_LIST: DoctorItem[] = [
  // 全科室（乐可：所有科室医生 + 所有科室科主任）
  { id: 'd000', name: '乐可', department: '全科医学科', title: '主治医师', isAllDepartments: true },
  // 精神科
  { id: 'd001', name: '乐清', department: '精神科', title: '主任医师' },
  { id: 'd002', name: '乐意', department: '精神科', title: '副主任医师' },
  { id: 'd003', name: '乐康', department: '精神科', title: '主治医师' },
  { id: 'd004', name: '乐安', department: '精神科', title: '主治医师' },
  { id: 'd005', name: '乐平', department: '精神科', title: '住院医师' },
  // 心理科
  { id: 'd006', name: '乐怡', department: '心理科', title: '主任医师' },
  { id: 'd007', name: '乐悦', department: '心理科', title: '副主任医师' },
  { id: 'd008', name: '乐山', department: '心理科', title: '主治医师' },
  { id: 'd009', name: '乐天', department: '心理科', title: '心理治疗师' },
  { id: 'd010', name: '乐明', department: '心理科', title: '主治医师' },
  // 儿童精神科
  { id: 'd011', name: '乐欣', department: '儿童精神科', title: '主任医师' },
  { id: 'd012', name: '乐韵', department: '儿童精神科', title: '副主任医师' },
  // 内科
  { id: 'd013', name: '乐华', department: '内科', title: '主任医师' },
  { id: 'd014', name: '乐荣', department: '内科', title: '副主任医师' },
  { id: 'd015', name: '乐富', department: '内科', title: '主治医师' },
  { id: 'd016', name: '罗红梅', department: '内科', title: '主治医师' },
  // 外科
  { id: 'd017', name: '梁伟强', department: '外科', title: '主任医师' },
  { id: 'd018', name: '谢俊杰', department: '外科', title: '副主任医师' },
  { id: 'd019', name: '宋晓东', department: '外科', title: '主治医师' },
  // 妇儿科
  { id: 'd020', name: '叶秀兰', department: '妇科', title: '主任医师' },
  { id: 'd021', name: '范晓红', department: '妇科', title: '副主任医师' },
  { id: 'd022', name: '许佳怡', department: '儿科', title: '主任医师' },
  { id: 'd023', name: '韩子轩', department: '儿科', title: '主治医师' },
  // 其他科室
  { id: 'd024', name: '冯丽萍', department: '皮肤科', title: '副主任医师' },
  { id: 'd025', name: '董建国', department: '皮肤科', title: '主治医师' },
  { id: 'd026', name: '程晓光', department: '眼科', title: '主任医师' },
  { id: 'd027', name: '曹慧敏', department: '耳鼻喉科', title: '副主任医师' },
  { id: 'd028', name: '田梦琪', department: '口腔科', title: '主治医师' },
];

const AdminClinicDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAdmin, logout } = useAdminAuth();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [record, setRecord] = useState<ClinicRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(() => {
    return searchParams.get('mode') === 'edit';
  });

  // 病历审核状态（本地状态演示用）
  const [recordStatus, setRecordStatus] = useState<'草稿' | '待审核' | '已审核' | '已退回'>('草稿');
  const [returnReason, setReturnReason] = useState('');
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  // 可编辑字段的本地状态
  const [editForm, setEditForm] = useState<UpdateClinicRecordRequest>({});

  // 医生选择器状态
  const [doctorSelectorOpen, setDoctorSelectorOpen] = useState(false);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [exporting, setExporting] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  const [doctorDeptFilter, setDoctorDeptFilter] = useState('');

  // 辅助检查编辑器状态
  const [auxExamState, setAuxExamState] = useState<ParsedAuxExamResult>({
    checked: {},
    customNames: {},
    other: '',
  });
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [scaleDialogOpen, setScaleDialogOpen] = useState(false);
  const [examDialogTab, setExamDialogTab] = useState('');
  const [examDialogSearch, setExamDialogSearch] = useState('');
  const [scaleDialogTab, setScaleDialogTab] = useState('');
  const [scaleDialogSearch, setScaleDialogSearch] = useState('');
  const [dialogSelected, setDialogSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login', { replace: true });
      return;
    }
    if (!id) return;
    fetchRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, id]);

  const fetchRecord = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await adminGetClinicRecord(id);
      setRecord(data);
      // 初始化编辑表单
      setEditForm({
         patientName: data.patientName,
         gender: data.gender,
         age: data.age,
         phone: data.phone,
         department: data.department,
         visitDate: data.visitDate,
         chiefComplaint: data.chiefComplaint,
         presentIllness: data.presentIllness,
         pastHistory: data.pastHistory,
         personalHistory: data.personalHistory,
         familyHistory: data.familyHistory,
         auxiliaryExam: data.auxiliaryExam,
         nonDrugTreatment: data.nonDrugTreatment,
         healthEducation: data.healthEducation,
         doctorName: data.doctorName,
         diagnoses: data.diagnoses ? [...data.diagnoses] : [],
         prescriptions: data.prescriptions ? [...data.prescriptions] : [],
       });
    } catch (err: unknown) {
      logger.error('加载病历详情失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  };

  // 格式化就诊日期为"YYYY年MM月DD日 HH时MM分"
  const formatVisitDate = (dateStr: string): string => {
    const now = new Date();
    const date = new Date(dateStr);
    const baseDate = isNaN(date.getTime()) ? now : date;
    const y = baseDate.getFullYear();
    const m = String(baseDate.getMonth() + 1).padStart(2, '0');
    const d = String(baseDate.getDate()).padStart(2, '0');
    const h = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${y}年${m}月${d}日 ${h}时${min}分`;
  };

  const resolveSignatureUrl = (doctorName: string): string => {
    if (!doctorName) return '';
    return getDoctorSignature(doctorName);
  };

  const resolveHasSignature = (doctorName: string): boolean => {
    if (!doctorName) return false;
    return hasDoctorSignature(doctorName);
  };

  // 纯文本段落
  const textSection = (label: string, text: string, indent: boolean): string => {
    if (!text) return '';
    const cls = indent ? 'section-body indent-text' : 'section-body';
    return `<div class="section">
        <div class="section-label">${label}</div>
        <div class="${cls} whitespace-pre-wrap">${text}</div>
      </div>`;
  };

  // 构建门诊病历 A4 文档 HTML
  const buildPrintHtml = (): string => {
    if (!record) return '<!DOCTYPE html><html><body></body></html>';

    const visitDateStr = formatVisitDate(record.visitDate);

    // 诊断列表 HTML
    const diagnosesHtml = record.diagnoses.length > 0
      ? `<div class="section">
           <div class="section-label">诊  断：</div>
           <div class="section-body number-list">
               ${record.diagnoses.map((item, index) => `<div><span class="diag-num">${index + 1}.</span><span class="diag-name">${getDiagnosisWithIcdDisplay(item)}</span></div>`).join('')}
           </div>
          </div>`
       : '';

    // 诊疗意见 HTML
    const treatmentItems: string[] = [];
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
    const hasTreatmentContent = treatmentItems.length > 0;
    const treatmentHtml = hasTreatmentContent
       ? `<div class="section">
            <div class="section-label">诊 疗 意 见：</div>
            <div class="section-body indent-list">
              ${treatmentItems.join('')}
            </div>
          </div>`
       : '';

    // 体格检查 HTML
    const physicalExam = record.physicalExam || ({} as ClinicRecord['physicalExam']);
    const neuroPsychItems = [
      { label: '意识', items: physicalExam.consciousness, notes: physicalExam.consciousnessNotes },
      { label: '定向力', items: physicalExam.orientation, notes: physicalExam.orientationNotes },
      { label: '感知觉', items: physicalExam.perception, notes: physicalExam.perceptionNotes },
      { label: '思维', items: physicalExam.thinking, notes: physicalExam.thinkingNotes },
      { label: '情感', items: physicalExam.emotion, notes: physicalExam.emotionNotes },
      { label: '认知功能', items: physicalExam.cognition, notes: physicalExam.cognitionNotes },
      { label: '意志行为', items: physicalExam.behavior, notes: physicalExam.behaviorNotes },
    ].filter((item) => (item.items && item.items.length > 0) || item.notes);

    const neuroPsychHtml = neuroPsychItems.length > 0
      ? neuroPsychItems.map((item) => `
        <div class="neuro-item">
          <div>${item.label}：${(item.items || []).join('、') || ''}${item.notes ? ` ${item.notes}` : ''}</div>
        </div>`).join('')
      : '';

    const specialtyExamItems = physicalExam.customSpecialtyExams || [];
    const specialtyExamHtml = specialtyExamItems.length > 0
      ? `<div class="neuro-section">专科检查：</div>
        <div class="neuro-list">${specialtyExamItems.map((item) => `
          <div class="neuro-item">
            <div>${item.name}：${item.result}</div>
          </div>`).join('')}
        </div>`
      : '';

    const hasPhysicalExamContent =
      !!physicalExam.general
      || neuroPsychItems.length > 0
      || specialtyExamItems.length > 0
      || !!physicalExam.notes;

    const physicalExamHtml = hasPhysicalExamContent ? `<div class="section">
      <div class="section-label">体 格 检 查：</div>
      <div class="section-body">
        ${physicalExam.general ? `<div>一般状况：${physicalExam.general}</div>` : ''}
        ${neuroPsychHtml ? `<div class="neuro-section">精神检查：</div>
          <div class="neuro-list">${neuroPsychHtml}</div>` : ''}
        ${specialtyExamHtml}
        ${physicalExam.notes ? `<div class="total-notes">补充说明：${physicalExam.notes}</div>` : ''}
      </div>
    </div>` : '';

    // 辅助检查 HTML
    const auxExamHtml = record.auxiliaryExam
      ? `<div class="section">
           <div class="section-label">辅 助 检 查：</div>
           <div class="section-body">
             <div class="whitespace-pre-wrap">${record.auxiliaryExam}</div>
           </div>
         </div>`
      : '';

    // 处方 HTML
    const prescriptionHtml = record.prescriptions.length > 0
      ? `<div class="section">
             <div class="rx-label">Rx:</div>
             <div class="section-body prescription-list">
             ${record.prescriptions.map((p, index) => {
               const display = formatPrescriptionDisplay(p as any);
               const nameLine =
                 (p.drugName || p.drugKey)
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

    // 医生签名
    const printDoctorNames = (record.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    const printDisplayDoctors = printDoctorNames.length > 0 ? printDoctorNames : ['乐可'];
    const stampAbsUrl = new URL(hospitalStampImg, window.location.href).href;
    const signaturesHtml = `<div class="signatures-row">
        <div class="signatures-flex">
          ${printDisplayDoctors
              .map((name: string, idx: number) => {
                const sigUrl = resolveSignatureUrl(name);
                const sigAbsUrl = sigUrl.startsWith('data:')
                  ? sigUrl
                  : new URL(sigUrl, window.location.href).href;
                const hasSig = resolveHasSignature(name);
                const showSig = hasSig;
                const isLast = idx === printDisplayDoctors.length - 1;
                return `
                  <div class="signature-item">
                    ${isLast
                      ? `<img src="${stampAbsUrl}" class="record-stamp" alt="医院业务专用章"/>`
                      : ''
                    }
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
     </div>`;

    const emblemUrl = new URL(nailongEmblem, window.location.href).href;

    const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${record.recordNo}</title>
  <style>
      @page {
        size: A4 portrait;
        margin: 15mm 18mm 15mm 18mm;
      }
      @page :first {
        margin: 15mm 18mm 15mm 18mm;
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
      text-align: center;
      min-width: 340px;
    }
    .hospital-name {
      font-size: 24pt;
      font-weight: bold;
      color: #1a202c;
      line-height: 1.2;
      margin: 0;
      text-align: center;
      letter-spacing: 3px;
    }
    .hospital-en {
      font-size: 10pt;
      color: #4a5568;
      letter-spacing: 2px;
      font-family: Georgia, serif;
      margin-top: 5px;
      line-height: 1.2;
      text-align: center;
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
      flex-wrap: wrap;
      justify-content: flex-start;
      align-items: flex-start;
      gap: 0 1.5em;
      font-size: 10pt;
      line-height: 1.8;
      padding: 3px 0;
      border-top: 1px solid #2d3748;
      border-bottom: 1px solid #2d3748;
      word-break: break-all;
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
    /* section */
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
    .indent-list > div {
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .number-list {
      padding-left: 0;
    }
    .number-list > div {
      display: flex;
      align-items: baseline;
      gap: 4px;
      padding: 1px 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .number-list .diag-num {
      flex-shrink: 0;
      width: 1.8em;
      text-align: right;
    }
    .number-list .diag-name {
      flex: 1;
      word-break: break-all;
      overflow-wrap: break-word;
    }
    /* 处方 */
    .rx-label {
      font-weight: bold;
      font-size: 12pt;
      margin: 3px 0 1px 0;
      font-family: Georgia, serif;
    }
    .prescription-list {
      padding-left: 2em;
      page-break-inside: auto;
      break-inside: auto;
    }
    .rx-item {
       margin-bottom: 4px;
       break-inside: avoid;
       page-break-inside: avoid;
    }
    .rx-item > div:first-child {
      font-weight: bold;
    }
    .rx-usage {
      padding-left: 2em;
      font-weight: normal;
    }
    .rx-remark {
      padding-left: 2em;
      color: #4a5568;
      font-size: 10.5pt;
      font-weight: normal;
    }
    .neuro-list {
      padding-left: 1.5em;
    }
    .neuro-item {
      margin-bottom: 2px;
    }
    .total-notes {
      margin-top: 4px;
      padding-left: 1.5em;
      font-style: italic;
    }
    /* 签名 */
    .signatures-row {
        margin-top: 20px;
       margin-bottom: 4px;
       padding-bottom: 12mm;
       page-break-inside: avoid;
       break-inside: avoid;
       display: flex;
       justify-content: flex-end;
       width: 100%;
       box-sizing: border-box;
       position: relative;
     }
       .signatures-flex {
          display: flex;
         flex-wrap: wrap;
         justify-content: flex-end;
         gap: 2px 20px;
         max-width: 100%;
          box-sizing: border-box;
       }
       .signature-item {
          display: grid;
         grid-template-columns: 72px 48px 80px;
         gap: 0 4px;
         align-items: center;
         height: 28px;
         width: 204px;
         flex-shrink: 0;
          box-sizing: border-box;
         position: relative;
          z-index: 2;
       }
      .sig-label {
        font-size: 10.5pt;
        color: #1a202c;
        white-space: nowrap;
        text-align: right;
        height: 28px;
         line-height: 28px;
        flex-shrink: 0;
         position: relative;
        z-index: 1;
      }
       .sig-name {
        font-size: 10.5pt;
        color: #1a202c;
        font-weight: 600;
        white-space: nowrap;
        text-align: center;
        height: 28px;
         line-height: 28px;
        flex-shrink: 0;
        position: relative;
        z-index: 1;
        display: inline-block;
      }
       .sig-image-box {
         display: flex;
         align-items: center;
         justify-content: flex-start;
         height: 28px;
          overflow: hidden;
         position: relative;
          z-index: 1;
       }
       .signature-img {
         display: block;
         max-width: 100%;
         height: 20px;
         width: auto;
         object-fit: contain;
          vertical-align: middle;
         background: transparent;
          filter: none;
       }
     .signature-blank {
       height: 28px;
       position: relative;
       z-index: 1;
     }
      .record-stamp {
       position: absolute;
       left: 47%;
       top: 50%;
       transform: translate(-50%, -50%);
       width: 50mm;
       height: 50mm;
       z-index: 0;
       opacity: 0.85;
       pointer-events: none;
       object-fit: contain;
     }
    p {
      orphans: 2;
      widows: 2;
      margin: 0;
    }
    .whitespace-pre-wrap {
      white-space: pre-wrap;
    }
  </style>
</head>
<body>
  <div class="record-header">
    <div class="hospital-row">
      <img src="${emblemUrl}" class="hospital-logo" alt="医院院徽" />
      <div class="hospital-text">
        <div class="hospital-name">${hospitalName}</div>
        <div class="hospital-en">${hospitalEnName}</div>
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
    <span>民${'\u3000\u3000'}族：${record.ethnicity || '____________'}</span>
    <span>职${'\u3000'}业：${record.occupation || '____________'}</span>
    <span>文化程度：${record.education || '____________'}</span>
    <span>籍${'\u3000\u3000\u3000'}贯：${record.nativePlace || '____________'}</span>
    <span>联系电话：${record.phone || '____________'}</span>
    <span class="full-width">住址：${record.address || '________________________________________'}</span>
  </div>
  <div class="patient-row second">
    <span class="dept-cell">就诊科室：${getDepartmentDisplayName(record.department)}门诊</span>
    <span>就诊日期：${visitDateStr}</span>
  </div>

  ${textSection('主　　　诉：', record.chiefComplaint || '', true)}
  ${textSection('现　病　史：', record.presentIllness || '', true)}
  ${textSection('既　往　史：', record.pastHistory || '', true)}
  ${textSection('个　人　史：', record.personalHistory || '', true)}
  ${textSection('家　族　史：', record.familyHistory || '', true)}
  ${physicalExamHtml}
  ${auxExamHtml}
  ${diagnosesHtml}
  ${treatmentHtml}
  ${prescriptionHtml}

  ${signaturesHtml}
<script>
(function() {
  function doPrint() {
    try { window.focus(); window.print(); } catch(e) {}
  }
  if (document.readyState === 'complete') {
    setTimeout(doPrint, 150);
  } else {
    window.addEventListener('load', function() { setTimeout(doPrint, 150); });
  }
})();
<\/script>
</body>
</html>
    `;

    return htmlContent;
  };

  // 打印病历：打开独立打印窗口，完全不受原页面 CSS 影响
  const handlePrint = () => {
    if (!record) return;

    const printWin = window.open('', '_blank', 'width=900,height=1200');
    if (!printWin) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }

    printWin.document.open();
    printWin.document.write(buildPrintHtml());
    printWin.document.close();
  };

  const handleExportImage = async (): Promise<void> => {
    if (!record) return;
    setExporting(true);
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.left = '-9999px';
      iframe.style.top = '0';
      iframe.style.width = '794px';
      iframe.style.height = '1123px';
      iframe.style.visibility = 'hidden';
      iframe.style.pointerEvents = 'none';
      iframe.style.zIndex = '-1';
      document.body.appendChild(iframe);
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc) throw new Error('无法创建打印文档');
        doc.open();
        doc.write(buildPrintHtml());
        doc.close();
        await new Promise<void>((resolve) => {
          iframe.onload = () => resolve();
          setTimeout(() => resolve(), 1000);
        });
        const body = doc.body;
        const { exportA4PagedImages: exportFn } = await import('@client/src/utils/export-a4-image');
        await exportFn(body, { fileName: '门诊病历记录' });
      } finally {
        document.body.removeChild(iframe);
      }
    } catch (e: unknown) {
      logger.error('导出图片失败', e);
      const msg = e instanceof Error ? e.message : '导出图片失败，请稍后重试';
      toast.error(msg);
    } finally {
      setExporting(false);
    }
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    setError('');
    setSaveSuccess(false);
    try {
      // 序列化辅助检查状态为文本后保存
      const auxExamText = serializeAuxExam(auxExamState);
      const saveForm = { ...editForm, auxiliaryExam: auxExamText };
      await adminUpdateClinicRecord(id, saveForm);
      setSaveSuccess(true);
      setIsEditing(false);
      // 重新拉取最新数据
      fetchRecord();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      logger.error('保存病历失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      setError(
        axiosErr.response?.data?.error?.message || '保存失败，请稍后重试',
      );
    } finally {
      setSaving(false);
    }
  };

   const handleEdit = () => {
     if (!record) return;
     setEditForm({
       patientName: record.patientName,
       gender: record.gender,
       age: record.age,
       phone: record.phone,
       department: record.department,
       visitDate: record.visitDate,
       chiefComplaint: record.chiefComplaint,
       presentIllness: record.presentIllness,
       pastHistory: record.pastHistory,
       personalHistory: record.personalHistory,
       familyHistory: record.familyHistory,
       auxiliaryExam: record.auxiliaryExam,
       nonDrugTreatment: record.nonDrugTreatment,
       healthEducation: record.healthEducation,
       doctorName: record.doctorName,
       diagnoses: record.diagnoses ? [...record.diagnoses] : [],
       prescriptions: record.prescriptions ? [...record.prescriptions] : [],
     });
     // 解析辅助检查文本为结构化状态
     const parsed = parseAuxExamText(record.auxiliaryExam || '', AUXILIARY_EXAM_CATEGORIES);
     setAuxExamState(parsed);
     setIsEditing(true);
     setSaveSuccess(false);
   };

  const updateField = (
    field: keyof UpdateClinicRecordRequest,
    value: string,
  ) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  // ===== 辅助检查编辑器 =====
  const GENERAL_PRESET_RESULTS = [
    '正常',
    '未见明显异常',
    '轻度异常',
    '异常',
    '明显异常',
  ];

  // 非心理测评的分类（添加检查弹窗用）
  const examCategories = AUXILIARY_EXAM_CATEGORIES.filter(
    (c) => !c.items.every((item) => item.isScale),
  );
  // 心理测评分类（添加量表弹窗用）
  const scaleCategories = AUXILIARY_EXAM_CATEGORIES.filter((c) =>
    c.items.some((item) => item.isScale),
  );

  // 通过 key 查找检查项信息
  const findExamItemByKey = (
    key: string,
  ): { item: typeof AUXILIARY_EXAM_CATEGORIES[number]['items'][number]; categoryName: string } | null => {
    for (const cat of AUXILIARY_EXAM_CATEGORIES) {
      const item = cat.items.find((it) => it.key === key);
      if (item) {
        return { item, categoryName: cat.name };
      }
    }
    return null;
  };

  // 序列化辅助检查状态为文本（可被 parseAuxExamText 解析）
  const serializeAuxExam = (state: ParsedAuxExamResult): string => {
    const lines: string[] = [];
    // 已选检查项
    for (const [key, info] of Object.entries(state.checked)) {
      if (!info.checked) continue;
      const name = state.customNames[key] || findExamItemByKey(key)?.item.name || key;
      if (info.result) {
        lines.push(`${name}：${info.result}`);
      } else {
        lines.push(`【待查】${name}`);
      }
    }
    // 其他说明
    if (state.other.trim()) {
      lines.push(`其他：${state.other.trim()}`);
    }
    return lines.join('\n');
  };

  // 打开添加检查弹窗
  const openExamDialog = () => {
    const initial = new Set<string>();
    for (const [key, info] of Object.entries(auxExamState.checked)) {
      if (info.checked && !key.startsWith('custom-exam-') && !key.startsWith('scale-')) {
        initial.add(key);
      }
    }
    setDialogSelected(initial);
    if (examCategories.length > 0) {
      setExamDialogTab(examCategories[0].key);
    }
    setExamDialogSearch('');
    setExamDialogOpen(true);
  };

  // 打开添加心理测评弹窗
  const openScaleDialog = () => {
    const initial = new Set<string>();
    for (const [key, info] of Object.entries(auxExamState.checked)) {
      if (info.checked && key.startsWith('scale-')) {
        initial.add(key);
      }
    }
    setDialogSelected(initial);
    if (scaleCategories.length > 0) {
      setScaleDialogTab(scaleCategories[0].key);
    }
    setScaleDialogSearch('');
    setScaleDialogOpen(true);
  };

  // 添加选中的检查项到已选列表
  const addExamItemsFromDialog = (isScale: boolean) => {
    setAuxExamState((prev) => {
      const newChecked = { ...prev.checked };
      // 先移除所有同类的已选项（非custom），再重新添加
      const prefix = isScale ? 'scale-' : '';
      if (!isScale) {
        // 移除所有非 scale、非 custom 的已选项
        for (const key of Object.keys(newChecked)) {
          if (!key.startsWith('scale-') && !key.startsWith('custom-exam-')) {
            if (!dialogSelected.has(key)) {
              // 保留已有的结果信息，只保留选中的
            }
          }
        }
      }
      // 用更简单的策略：dialogSelected 中的都确保存在且 checked=true
      for (const key of dialogSelected) {
        if (!newChecked[key]) {
          newChecked[key] = {
            checked: true,
            result: '',
            examSite: '',
            clinicalPurpose: '',
            clinicalDiagnosis: '',
          };
        } else {
          newChecked[key] = { ...newChecked[key], checked: true };
        }
      }
      // 对于非 custom、同类的项，如果不在 dialogSelected 中且之前是勾选状态，取消勾选
      // 但这样用户之前已编辑好的结果会丢失，所以改为只加不减
      // 用户可以在表格中单独删除
      return { ...prev, checked: newChecked };
    });
    if (isScale) {
      setScaleDialogOpen(false);
    } else {
      setExamDialogOpen(false);
    }
  };

  // 删除已选检查项
  const removeExamItem = (key: string) => {
    setAuxExamState((prev) => {
      const newChecked = { ...prev.checked };
      delete newChecked[key];
      const newCustomNames = { ...prev.customNames };
      delete newCustomNames[key];
      return { ...prev, checked: newChecked, customNames: newCustomNames };
    });
  };

  // 更新检查项结果
  const updateExamResult = (key: string, result: string) => {
    setAuxExamState((prev) => {
      const newChecked = { ...prev.checked };
      if (newChecked[key]) {
        newChecked[key] = { ...newChecked[key], result };
      }
      return { ...prev, checked: newChecked };
    });
  };

  // 获取已选检查项列表（按分类排序）
  const getSelectedExamList = (): { key: string; name: string; categoryName: string; result: string; isScale: boolean; presetResults: string[] }[] => {
    const list: { key: string; name: string; categoryName: string; result: string; isScale: boolean; presetResults: string[] }[] = [];
    for (const [key, info] of Object.entries(auxExamState.checked)) {
      if (!info.checked) continue;
      const found = findExamItemByKey(key);
      const name = auxExamState.customNames[key] || found?.item.name || key;
      const categoryName = found ? found.categoryName : '自定义检查';
      const isScale = found?.item.isScale || false;
      const presetResults = found?.item.presetResults || GENERAL_PRESET_RESULTS;
      list.push({ key, name, categoryName, result: info.result, isScale, presetResults });
    }
    // 按分类名排序，心理测评放最后
    list.sort((a, b) => {
      if (a.isScale && !b.isScale) return 1;
      if (!a.isScale && b.isScale) return -1;
      return a.categoryName.localeCompare(b.categoryName);
    });
    return list;
  };

  // ===== A4 视图数据映射 =====
  const buildA4Content = (rec: ClinicRecord): OutpatientRecordA4Props['content'] => {
    const pe = rec.physicalExam || ({} as ClinicRecord['physicalExam']);

    // 神经精神检查子项
    const neuroExamSource = [
      { label: '意识', items: pe.consciousness, notes: pe.consciousnessNotes },
      { label: '定向力', items: pe.orientation, notes: pe.orientationNotes },
      { label: '感知觉', items: pe.perception, notes: pe.perceptionNotes },
      { label: '思维', items: pe.thinking, notes: pe.thinkingNotes },
      { label: '情感', items: pe.emotion, notes: pe.emotionNotes },
      { label: '认知功能', items: pe.cognition, notes: pe.cognitionNotes },
      { label: '意志行为', items: pe.behavior, notes: pe.behaviorNotes },
    ].filter((item) => (item.items && item.items.length > 0) || item.notes);
    const neuroExam: NeuroExamItem[] = neuroExamSource.map((item) => ({
      label: item.label,
      content:
        (item.items || []).join('、') +
        (item.notes ? ` ${item.notes}` : ''),
    }));

    // 专科检查
    const specialtyExam = (pe.customSpecialtyExams || []).map((item) => ({
      name: item.name,
      result: item.result,
    }));

    // 体格检查汇总文本（一般状况 + 补充说明）
    const peLines: string[] = [];
    if (pe.general) peLines.push(`一般状况：${pe.general}`);
    if (pe.notes) peLines.push(`补充说明：${pe.notes}`);
    const physicalExamText = peLines.length > 0 ? peLines.join('\n') : '';

    // 诊断
    const diagnoses: PrintDiagnosisItem[] = (rec.diagnoses || []).map(
      (d) => ({
        name: d.displayName || d.diseaseKey,
        icd10: d.icd10 || undefined,
        isSuspected: d.isSuspected || false,
      }),
    );

    // 处方
    const prescriptions: PrintPrescriptionItem[] = (rec.prescriptions || []).map(
      (p) => ({
        drugName: p.drugName || p.drugKey,
        spec: p.specLabel || undefined,
        dosageForm: p.form || undefined,
        quantity: p.quantity != null ? String(p.quantity) : undefined,
        usage: p.usage || undefined,
        frequency: p.frequency || undefined,
        days: p.durationDays != null ? p.durationDays : undefined,
        remark: p.remark || undefined,
      }),
    );

    // 诊疗意见（非药物治疗 + 健康教育）
    const treatmentItems: string[] = [];
    if (rec.nonDrugTreatment) treatmentItems.push(rec.nonDrugTreatment);
    if (rec.healthEducation) treatmentItems.push(rec.healthEducation);

    return {
      chiefComplaint: rec.chiefComplaint || undefined,
      presentIllness: rec.presentIllness || undefined,
      pastHistory: rec.pastHistory || undefined,
      personalHistory: rec.personalHistory || undefined,
      familyHistory: rec.familyHistory || undefined,
      physicalExam: physicalExamText || undefined,
      neuroExam: neuroExam.length > 0 ? neuroExam : undefined,
      specialtyExam: specialtyExam.length > 0 ? specialtyExam : undefined,
      auxiliaryExamText: rec.auxiliaryExam || undefined,
      diagnoses: diagnoses.length > 0 ? diagnoses : undefined,
      treatmentItems: treatmentItems.length > 0 ? treatmentItems : undefined,
      prescriptions: prescriptions.length > 0 ? prescriptions : undefined,
      healthEducationNumber: undefined,
    };
  };

  const buildA4Signature = (
    rec: ClinicRecord,
  ): OutpatientRecordA4Props['signature'] => {
    const doctorNames = (rec.doctorName || '')
      .split(/[,，、]/)
      .filter((n) => n && n !== '未设置');
    const displayDoctors = doctorNames.length > 0 ? doctorNames : ['乐可'];
    return {
      doctors: displayDoctors.map((name) => ({
        name,
        signatureUrl: resolveSignatureUrl(name) || undefined,
      })),
      stamped: true,
      date: rec.visitDate,
    };
  };

  if (!isAdmin) return null;

  const inputClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white';
  const textareaClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white resize-vertical';
  const selectClass =
    'w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white appearance-none cursor-pointer';

  const labelClass = 'text-[14px] text-gray-600 font-medium mb-1 block';

   return (
     <div
       className="min-h-screen py-6 px-4 md:px-6 print:py-0 print:px-0"
       style={{ backgroundColor: '#f7fafc' }}
     >
       <style>{`
         @media print {
           body { background: white !important; }
           .print-hide { display: none !important; }
           .print-content {
             box-shadow: none !important;
             border: none !important;
           }
         }
       `}</style>
       <div className="mx-auto" style={{ maxWidth: '960px' }}>
        {/* 顶部操作栏 */}
        <div className="bg-white rounded-lg mb-4 p-4 flex items-center justify-between flex-wrap gap-3 print-hide" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => navigate('/admin/clinic/records')}
              className="flex items-center gap-1 text-[14px] text-gray-600 hover:text-[#3182ce] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回列表
            </button>
            <div className="h-5 w-px bg-gray-200"></div>
            <span className="text-[14px] text-gray-500">病历号：</span>
            <span className="text-[16px] font-bold text-gray-800">
              {record?.recordNo || '-'}
            </span>
            <span className={`text-[12px] px-2 py-0.5 rounded-full font-medium ${
              recordStatus === '已审核'
                ? 'bg-green-100 text-green-700'
                : recordStatus === '待审核'
                  ? 'bg-amber-100 text-amber-700'
                  : recordStatus === '已退回'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-600'
            }`}>
              {recordStatus}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {saveSuccess && (
              <span
                className="flex items-center gap-1 text-[14px]"
                style={{ color: '#2f855a' }}
              >
                <CheckCircle2 className="w-4 h-4" />
                保存成功
              </span>
            )}
            {!isEditing && (
              <>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                  title="打印病历（A4 版式）"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <button
                  onClick={handleExportImage}
                  disabled={exporting}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-[#3182ce] border border-[#3182ce] rounded-md hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="导出病历为图片"
                >
                  <Download className="w-4 h-4" />
                  {exporting ? '导出中...' : '导出图片'}
                </button>
                <div className="h-5 w-px bg-gray-200"></div>
                <button
                  onClick={() => setSubmitDialogOpen(true)}
                  disabled={recordStatus === '待审核' || recordStatus === '已审核'}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-amber-700 border border-amber-300 rounded-md hover:bg-amber-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="提交审核"
                >
                  <Send className="w-4 h-4" />
                  提交审核
                </button>
                <button
                  onClick={() => setApproveDialogOpen(true)}
                  disabled={recordStatus === '已审核'}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-green-700 border border-green-300 rounded-md hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="审核通过"
                >
                  <ThumbsUp className="w-4 h-4" />
                  审核通过
                </button>
                <button
                  onClick={() => {
                    setReturnReason('');
                    setReturnDialogOpen(true);
                  }}
                  disabled={recordStatus === '已退回'}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] text-red-700 border border-red-300 rounded-md hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="退回"
                >
                  <Undo2 className="w-4 h-4" />
                  退回
                </button>
              </>
            )}
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                  className="px-4 py-1.5 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-[14px] text-white rounded-md disabled:opacity-50 transition-all hover:opacity-90"
                  style={{ backgroundColor: '#3182ce' }}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      保存
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                onClick={handleEdit}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-1.5 text-[14px] text-white rounded-md disabled:opacity-50 transition-all hover:opacity-90"
                style={{ backgroundColor: '#3182ce' }}
              >
                <Pencil className="w-4 h-4" />
                编辑
              </button>
            )}
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div
            className="flex items-center gap-2 p-3 rounded-lg mb-4 print-hide"
            style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span className="text-[14px]">{error}</span>
          </div>
        )}

        {/* 审核通过确认弹窗 */}
        {approveDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">确认审核通过</h3>
                <button
                  onClick={() => setApproveDialogOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[14px] text-gray-600 mb-6">
                确定要审核通过这份病历吗？审核通过后病历将标记为「已审核」状态。
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setApproveDialogOpen(false)}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setRecordStatus('已审核');
                    setApproveDialogOpen(false);
                    toast.success('病历已审核通过');
                  }}
                  className="px-4 py-2 text-[14px] text-white rounded-md transition-all hover:opacity-90"
                  style={{ backgroundColor: '#38a169' }}
                >
                  确认通过
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 提交审核确认弹窗 */}
        {submitDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">确认提交审核</h3>
                <button
                  onClick={() => setSubmitDialogOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[14px] text-gray-600 mb-6">
                确定要提交这份病历进入审核流程吗？提交后状态将变为「待审核」。
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setSubmitDialogOpen(false)}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setRecordStatus('待审核');
                    setSubmitDialogOpen(false);
                    toast.success('病历已提交审核');
                  }}
                  className="px-4 py-2 text-[14px] text-white rounded-md transition-all hover:opacity-90"
                  style={{ backgroundColor: '#dd6b20' }}
                >
                  确认提交
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 退回原因填写弹窗 */}
        {returnDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">退回病历</h3>
                <button
                  onClick={() => setReturnDialogOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mb-4">
                <label className="text-[14px] text-gray-600 font-medium mb-2 block">
                  退回原因
                </label>
                <textarea
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="请填写退回原因..."
                  rows={4}
                  className="w-full px-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white resize-vertical"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setReturnDialogOpen(false)}
                  className="px-4 py-2 text-[14px] text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-all"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setRecordStatus('已退回');
                    setReturnDialogOpen(false);
                    toast.success(`病历已退回，原因：${returnReason || '未填写'}`);
                  }}
                  className="px-4 py-2 text-[14px] text-white rounded-md transition-all hover:opacity-90"
                  style={{ backgroundColor: '#c53030' }}
                >
                  确认退回
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 医师签名选择弹窗 */}
        {doctorSelectorOpen && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setDoctorSelectorOpen(false)}
          >
            <div
              className="bg-white rounded-lg w-full max-w-lg overflow-hidden flex flex-col"
              style={{ maxHeight: '80vh' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-800">选择医师</h3>
                <button
                  onClick={() => setDoctorSelectorOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {/* 搜索 + 科室筛选 */}
              <div className="p-4 border-b border-gray-100 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    placeholder="搜索医师姓名..."
                    className="w-full pl-9 pr-3 py-2 text-[14px] border border-gray-300 rounded-md focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] text-gray-500">科室：</span>
                  <button
                    onClick={() => setDoctorDeptFilter('')}
                    className={`px-2.5 py-1 text-[12px] rounded-full transition-all ${
                      !doctorDeptFilter
                        ? 'text-white'
                        : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                    }`}
                    style={{
                      backgroundColor: !doctorDeptFilter ? '#3182ce' : undefined,
                    }}
                  >
                    全部
                  </button>
                  {['精神科', '心理科', '儿童精神科', '内科', '外科', '妇科', '儿科', '皮肤科'].map(
                    (dept) => (
                      <button
                        key={dept}
                        onClick={() => setDoctorDeptFilter(dept)}
                        className={`px-2.5 py-1 text-[12px] rounded-full transition-all ${
                          doctorDeptFilter === dept
                            ? 'text-white'
                            : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                        }`}
                        style={{
                          backgroundColor: doctorDeptFilter === dept ? '#3182ce' : undefined,
                        }}
                      >
                        {dept}
                      </button>
                    ),
                  )}
                </div>
              </div>
              {/* 医生列表 */}
              <div className="flex-1 overflow-y-auto">
                {DOCTOR_LIST.filter((doc) => {
                  const matchSearch = !doctorSearch || doc.name.includes(doctorSearch);
                  const matchDept = !doctorDeptFilter || doc.isAllDepartments || doc.department === doctorDeptFilter;
                  return matchSearch && matchDept;
                }).length === 0 ? (
                  <div className="py-12 text-center text-gray-400 text-[14px]">
                    未找到匹配的医师
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {DOCTOR_LIST.filter((doc) => {
                      const matchSearch = !doctorSearch || doc.name.includes(doctorSearch);
                      const matchDept = !doctorDeptFilter || doc.isAllDepartments || doc.department === doctorDeptFilter;
                      return matchSearch && matchDept;
                    }).map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() => {
                          setEditForm((prev) => ({ ...prev, doctorName: doc.name }));
                          setDoctorSelectorOpen(false);
                          toast.success(`已选择医师：${doc.name}`);
                        }}
                        className={`w-full px-4 py-3 flex items-center justify-between hover:bg-blue-50 transition-colors text-left ${
                          editForm.doctorName === doc.name ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[14px] font-medium flex-shrink-0"
                            style={{ backgroundColor: '#3182ce' }}
                          >
                            {doc.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-[14px] font-medium text-gray-800">
                              {doc.name}
                              <span className="ml-2 text-[12px] text-[#3182ce]">
                                 签名
                              </span>
                            </div>
                            <div className="text-[12px] text-gray-500">
                              {doc.department} · {doc.title}
                            </div>
                          </div>
                        </div>
                        {editForm.doctorName === doc.name && (
                          <CheckCircle2
                            className="w-5 h-5 flex-shrink-0"
                            style={{ color: '#3182ce' }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-3 border-t border-gray-100 flex justify-end gap-2 bg-gray-50">
                <button
                  onClick={() => setDoctorSelectorOpen(false)}
                  className="px-4 py-1.5 text-[13px] text-gray-600 border border-gray-300 rounded-md hover:bg-white transition-all"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setEditForm((prev) => ({ ...prev, doctorName: '' }));
                    setDoctorSelectorOpen(false);
                  }}
                  className="px-4 py-1.5 text-[13px] text-gray-600 border border-gray-300 rounded-md hover:bg-white transition-all"
                >
                  清除选择
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div
            className="bg-white rounded-lg p-16 text-center"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <Loader2
              className="w-8 h-8 animate-spin mx-auto mb-3"
              style={{ color: '#3182ce' }}
            />
            <p className="text-gray-500 text-[14px]">加载中...</p>
          </div>
         ) : record ? (
           !isEditing ? (
             <div
               className="bg-white rounded-lg overflow-hidden print-content py-6 print:py-0"
               style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
             >
               <div
                 className="mx-auto"
                 style={{ width: '794px', maxWidth: '100%' }}
               >
                 <OutpatientRecordA4
                   hospital={{
                     name: hospitalName,
                     enName: hospitalEnName,
                     emblem: nailongEmblem,
                     stamp: hospitalStampImg,
                   }}
                   patient={{
                     name: record.patientName,
                     gender: record.gender,
                     age: record.age ? formatAge(record.age, '') : '',
                     department: getDepartmentDisplayName(record.department),
                     recordNo: record.recordNo,
                     visitDate: record.visitDate,
                     phone: record.phone,
                   }}
                   content={buildA4Content(record)}
                   signature={buildA4Signature(record)}
                 />
               </div>
             </div>
           ) : (
           <div
             ref={printRef}
             className="bg-white rounded-lg overflow-hidden print-content"
             style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
           >
            {/* 患者信息区 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                患者信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>姓名</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.patientName || ''}
                      onChange={(e) =>
                        updateField('patientName', e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.patientName}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>性别</label>
                  {isEditing ? (
                    <ComboboxSelect
                      value={editForm.gender || ''}
                      onChange={(val) => updateField('gender', val)}
                      options={[
                        { value: '男', label: '男' },
                        { value: '女', label: '女' },
                      ]}
                      placeholder="请选择"
                      searchPlaceholder="搜索性别..."
                      allowCustom={false}
                      size="default"
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.gender || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>年龄</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.age || ''}
                      onChange={(e) => updateField('age', e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.age ? formatAge(record.age, '-') : '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>电话</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.phone || ''}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.phone || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>科室</label>
                  {isEditing ? (
                    <ComboboxSelect
                      value={editForm.department || ''}
                      onChange={(val) => updateField('department', val)}
                      options={DEPARTMENT_OPTIONS}
                      placeholder="请选择"
                      searchPlaceholder="搜索科室..."
                      allowCustom={true}
                      size="default"
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2 break-words">
                      {getDepartmentDisplayName(record.department)}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>就诊日期</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editForm.visitDate || ''}
                      onChange={(e) =>
                        updateField('visitDate', e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 py-2">
                      {record.visitDate}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 病史区 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                病史信息
              </h3>
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>主诉</label>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      value={editForm.chiefComplaint || ''}
                      onChange={(e) =>
                        updateField('chiefComplaint', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.chiefComplaint || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>现病史</label>
                  {isEditing ? (
                    <textarea
                      rows={4}
                      value={editForm.presentIllness || ''}
                      onChange={(e) =>
                        updateField('presentIllness', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.presentIllness || '-'}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>既往史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.pastHistory || ''}
                        onChange={(e) =>
                          updateField('pastHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.pastHistory || '-'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass}>个人史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.personalHistory || ''}
                        onChange={(e) =>
                          updateField('personalHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.personalHistory || '-'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass}>家族史</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={editForm.familyHistory || ''}
                        onChange={(e) =>
                          updateField('familyHistory', e.target.value)
                        }
                        className={textareaClass}
                      />
                    ) : (
                      <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                        {record.familyHistory || '-'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 辅助检查 */}
             <div className="p-5 border-b border-gray-100">
               <h3 className="text-[16px] font-bold text-gray-800 mb-3 flex items-center gap-2">
                 <span
                   className="w-1 h-4 rounded-full"
                   style={{ backgroundColor: '#3182ce' }}
                 ></span>
                 辅助检查
               </h3>
               {isEditing ? (
                 <div className="space-y-3">
                   {/* 操作按钮 */}
                   <div className="flex items-center gap-2 flex-wrap">
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={openExamDialog}
                       className="text-[13px]"
                     >
                       <Plus className="w-4 h-4 mr-1" />
                       添加检查
                     </Button>
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={openScaleDialog}
                       className="text-[13px]"
                     >
                       <Plus className="w-4 h-4 mr-1" />
                       添加心理测评
                     </Button>
                   </div>

                   {/* 已选项目表格 */}
                   {getSelectedExamList().length > 0 ? (
                     <div className="border border-gray-200 rounded-md overflow-hidden">
                       <div className="bg-gray-50 border-b border-gray-200 grid grid-cols-12 text-[13px] text-gray-600 font-medium">
                         <div className="col-span-2 px-3 py-2">类型</div>
                         <div className="col-span-4 px-3 py-2">项目名称</div>
                         <div className="col-span-4 px-3 py-2">结果</div>
                         <div className="col-span-2 px-3 py-2 text-center">操作</div>
                       </div>
                       {getSelectedExamList().map((item) => (
                         <div
                           key={item.key}
                           className="grid grid-cols-12 text-[13px] border-b border-gray-100 last:border-b-0 items-center"
                         >
                           <div className="col-span-2 px-3 py-2">
                             <span
                               className={`inline-block px-2 py-0.5 text-[12px] rounded-full ${
                                 item.isScale
                                   ? 'bg-purple-100 text-purple-700'
                                   : 'bg-blue-50 text-blue-700'
                               }`}
                             >
                               {item.categoryName}
                             </span>
                           </div>
                           <div className="col-span-4 px-3 py-2 text-gray-800 font-medium truncate">
                             {item.name}
                           </div>
                           <div className="col-span-4 px-3 py-2">
                             <ComboboxSelect
                               value={item.result}
                               onChange={(val) => updateExamResult(item.key, val)}
                               options={item.presetResults
                                 .filter(Boolean)
                                 .map((r) => ({ value: r, label: r }))}
                               placeholder="待查"
                               allowCustom
                               allowClear
                               clearLabel="清除（恢复待查）"
                               size="sm"
                               ariaLabel={`${item.name}结果`}
                             />
                           </div>
                           <div className="col-span-2 px-3 py-2 text-center">
                             <button
                               onClick={() => removeExamItem(item.key)}
                               className="text-gray-400 hover:text-red-500 transition-colors"
                               aria-label={`删除${item.name}`}
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                           </div>
                         </div>
                       ))}
                     </div>
                   ) : (
                     <div className="text-center py-6 text-[13px] text-gray-400 border border-dashed border-gray-200 rounded-md">
                       暂无检查项，点击上方按钮添加
                     </div>
                   )}

                   {/* 其他说明 */}
                   <div>
                     <label className="text-[13px] text-gray-600 font-medium mb-1 block">
                       其他/补充说明
                     </label>
                     <textarea
                       rows={2}
                       value={auxExamState.other}
                       onChange={(e) =>
                         setAuxExamState((prev) => ({
                           ...prev,
                           other: e.target.value,
                         }))
                       }
                       placeholder="其他需要补充说明的内容"
                       className={textareaClass}
                     />
                   </div>
                 </div>
                ) : (
                  <p className="text-[14px] text-gray-800 leading-relaxed">
                    {(() => {
                      const text = record.auxiliaryExam || '';
                      if (!text.trim()) return '-';
                       const items = text
                         .replace(/；/g, '\n')
                         .replace(/;/g, '\n')
                         .split('\n')
                         .map((l) => l.trim())
                         .filter(Boolean);
                       const noResultNames = items
                         .filter((item: string) => {
                           const idx = item.indexOf('：');
                           return idx === -1 || !item.slice(idx + 1).trim();
                         })
                         .map((item: string) => {
                           const idx = item.indexOf('：');
                           if (idx === -1) return item;
                           return item.slice(0, idx).trim();
                         });
                       return noResultNames.length > 0 ? noResultNames.join('、') : '-';
                    })()}
                  </p>
                )}
              </div>

              {/* 辅助检查结果 */}
             <div className="p-5 border-b border-gray-100">
               <h3 className="text-[16px] font-bold text-gray-800 mb-3 flex items-center gap-2">
                 <span
                   className="w-1 h-4 rounded-full"
                   style={{ backgroundColor: '#3182ce' }}
                 ></span>
                 辅助检查结果
               </h3>
               {isEditing ? null : (
                 <div className="space-y-1">
                   {(() => {
                     const text = record.auxiliaryExam || '';
                     if (!text.trim()) {
                       return <p className="text-[14px] text-gray-800">-</p>;
                     }
                      const items = text
                        .replace(/；/g, '\n')
                        .replace(/;/g, '\n')
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean);
                       const withResult = items.filter((item: string) => {
                         const idx = item.indexOf('：');
                         return idx !== -1 && item.slice(idx + 1).trim() !== '';
                       });
                       if (withResult.length === 0) {
                         return <p className="text-[14px] text-gray-800">-</p>;
                       }
                       return withResult.map((item, i) => (
                         <p key={i} className="text-[14px] text-gray-800 leading-relaxed">
                           {item}
                         </p>
                       ));
                   })()}
                 </div>
               )}
             </div>

            {/* 体格检查（只读） */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                体格检查
                {isEditing && (
                  <span className="text-[12px] text-gray-400 font-normal ml-2">
                    （请在门诊页面编辑）
                  </span>
                )}
              </h3>
              <div className="bg-gray-50 rounded-md p-4">
                <pre className="text-[13px] text-gray-700 whitespace-pre-wrap font-mono">
                  {record.physicalExam
                    ? JSON.stringify(record.physicalExam, null, 2)
                    : '-'}
                </pre>
              </div>
            </div>

             {/* 诊断 */}
             <div className="p-5 border-b border-gray-100">
               <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                 <span
                   className="w-1 h-4 rounded-full"
                   style={{ backgroundColor: '#3182ce' }}
                 ></span>
                 诊断
               </h3>
               {isEditing ? (
                 <div className="space-y-3">
                   {(editForm.diagnoses ?? []).map((d: ClinicDiagnosisItem, idx: number) => (
                     <div key={idx} className="bg-gray-50 rounded-md p-3 space-y-2">
                       <div className="flex items-center gap-2">
                         <span className="text-gray-600 font-medium text-[14px] w-8">{idx + 1}.</span>
                         <input
                           type="text"
                           value={d.displayName || ''}
                           onChange={(e) => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses[idx] = { ...d, displayName: e.target.value };
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           placeholder="诊断名称"
                           className={inputClass}
                         />
                       </div>
                       <div className="flex items-center gap-2 pl-8 flex-wrap">
                         <input
                           type="text"
                           value={d.icd10 || ''}
                           onChange={(e) => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses[idx] = { ...d, icd10: e.target.value };
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           placeholder="ICD-10 编码（选填）"
                           className={`${inputClass} text-[12px] flex-1 min-w-[120px]`}
                         />
                         <input
                           type="text"
                           value={d.icd11 || ''}
                           onChange={(e) => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses[idx] = { ...d, icd11: e.target.value };
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           placeholder="ICD-11 编码（选填）"
                           className={`${inputClass} text-[12px] flex-1 min-w-[120px]`}
                         />
                         <button
                           onClick={() => {
                             const newDiagnoses = [...(editForm.diagnoses ?? [])];
                             newDiagnoses.splice(idx, 1);
                             setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                           }}
                           className="text-red-500 hover:text-red-700 px-2 py-1 text-[12px]"
                         >
                           删除
                         </button>
                       </div>
                     </div>
                   ))}
                   <button
                     onClick={() => {
                       const newDiagnoses = [...(editForm.diagnoses ?? []), { diseaseKey: `dx_${Date.now()}`, displayName: '', icd10: '', icd11: '' }];
                       setEditForm((prev) => ({ ...prev, diagnoses: newDiagnoses }));
                     }}
                     className="w-full py-2 text-[14px] text-[#3182ce] border border-dashed border-[#3182ce]/40 rounded-md hover:bg-blue-50 transition-all"
                   >
                     + 添加诊断
                   </button>
                 </div>
               ) : record.diagnoses && record.diagnoses.length > 0 ? (
                 <div className="space-y-2">
                   {record.diagnoses.map((d) => (
                      <div
                        key={d.diseaseKey}
                        className="bg-gray-50 rounded-md p-3 text-[14px]"
                      >
                        <span className="text-gray-800 font-medium">
                          {getDiagnosisWithIcdDisplay(d)}
                        </span>
                     </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-[14px] text-gray-400">暂无诊断</p>
               )}
             </div>

             {/* 处方 */}
             <div className="p-5 border-b border-gray-100">
               <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                 <span
                   className="w-1 h-4 rounded-full"
                   style={{ backgroundColor: '#3182ce' }}
                 ></span>
                 处方
               </h3>
               {isEditing ? (
                 <div className="space-y-3">
                   {(editForm.prescriptions ?? []).length === 0 ? (
                     <p className="text-[14px] text-gray-400 py-4 text-center">暂无处方药品</p>
                   ) : (
                     <div className="space-y-3">
                       {(editForm.prescriptions ?? []).map((p: ClinicPrescriptionItem, idx: number) => (
                         <div key={idx} className="bg-gray-50 rounded-md p-3">
                           <div className="flex items-center justify-between mb-2">
                             <span className="text-gray-800 font-medium text-[14px]">
                               {idx + 1}. {p.drugName}
                             </span>
                             <button
                               onClick={() => {
                                 const newPrescs = [...(editForm.prescriptions ?? [])];
                                 newPrescs.splice(idx, 1);
                                 setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                               }}
                               className="text-red-500 hover:text-red-700 text-[12px]"
                             >
                               删除
                             </button>
                           </div>
                           <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[12px]">
                             <div>
                               <label className="text-gray-500">用法</label>
                               <input
                                 type="text"
                                 value={p.usage || ''}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, usage: e.target.value };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                             <div>
                               <label className="text-gray-500">用量</label>
                               <input
                                 type="text"
                                 value={p.dosage || ''}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, dosage: e.target.value };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                             <div>
                               <label className="text-gray-500">频次</label>
                               <input
                                 type="text"
                                 value={p.frequency || ''}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, frequency: e.target.value };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                             <div>
                               <label className="text-gray-500">数量</label>
                               <input
                                 type="text"
                                 value={String(p.quantity ?? '')}
                                 onChange={(e) => {
                                   const newPrescs = [...(editForm.prescriptions ?? [])];
                                   newPrescs[idx] = { ...p, quantity: Number(e.target.value) || 0 };
                                   setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                                 }}
                                 className={`${inputClass} text-[12px] py-1`}
                               />
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                   <button
                     onClick={() => {
                       const newPrescs = [...(editForm.prescriptions ?? []), {
                         drugKey: `presc_${Date.now()}`,
                         drugName: '新药品',
                         form: '',
                         specLabel: '',
                         manufacturer: '',
                         usage: '口服',
                         dosage: '',
                         frequency: '每日1次',
                         durationDays: 7,
                         quantity: 1,
                         dosageMode: 'simple' as const,
                       }];
                       setEditForm((prev) => ({ ...prev, prescriptions: newPrescs }));
                     }}
                     className="w-full py-2 text-[14px] text-[#3182ce] border border-dashed border-[#3182ce]/40 rounded-md hover:bg-blue-50 transition-all"
                   >
                     + 添加药品
                   </button>
                 </div>
               ) : record.prescriptions && record.prescriptions.length > 0 ? (
                 <div className="bg-gray-50 rounded-md p-4">
                   <pre className="text-[13px] text-gray-700 whitespace-pre-wrap font-mono">
                     {JSON.stringify(record.prescriptions, null, 2)}
                   </pre>
                 </div>
               ) : (
                 <p className="text-[14px] text-gray-400">暂无处方</p>
               )}
             </div>

            {/* 诊疗意见 */}
            <div className="p-5 border-b border-gray-100">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                诊疗意见
              </h3>
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>非药物治疗</label>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={editForm.nonDrugTreatment || ''}
                      onChange={(e) =>
                        updateField('nonDrugTreatment', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.nonDrugTreatment || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>健康教育</label>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={editForm.healthEducation || ''}
                      onChange={(e) =>
                        updateField('healthEducation', e.target.value)
                      }
                      className={textareaClass}
                    />
                  ) : (
                    <p className="text-[14px] text-gray-800 whitespace-pre-wrap">
                      {record.healthEducation || '-'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 医生信息 */}
            <div className="p-5">
              <h3 className="text-[16px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span
                  className="w-1 h-4 rounded-full"
                  style={{ backgroundColor: '#3182ce' }}
                ></span>
                医生信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div>
                   <label className={labelClass}>医生姓名</label>
                   {isEditing ? (
                     <div>
                       <button
                         type="button"
                         onClick={() => {
                           setDoctorSearch('');
                           setDoctorDeptFilter('');
                           setDoctorSelectorOpen(true);
                         }}
                         className="w-full px-3 py-2 text-[14px] text-left border border-gray-300 rounded-md hover:border-[#3182ce] focus:outline-none focus:border-[#3182ce] focus:ring-1 focus:ring-[#3182ce]/30 bg-white transition-all"
                       >
                         {editForm.doctorName ? (
                           <span className="flex items-center justify-between">
                             <span className="text-gray-800">{editForm.doctorName}</span>
                              <span className="text-[12px] text-[#3182ce] ml-2">签名</span>
                           </span>
                         ) : (
                           <span className="text-gray-400">未设置（点击选择医师）</span>
                         )}
                       </button>
                     </div>
                   ) : (
                     <p className="text-[14px] text-gray-800 py-2">
                       {record.doctorName || '-'}
                     </p>
                   )}
                 </div>
                <div>
                  <label className={labelClass}>创建时间</label>
                  <p className="text-[14px] text-gray-800 py-2">
                    {record.createdAt || '-'}
                  </p>
                </div>
                <div>
                  <label className={labelClass}>更新时间</label>
                  <p className="text-[14px] text-gray-800 py-2">
                    {record.updatedAt || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
           )
       ) : (
          <div
            className="bg-white rounded-lg p-16 text-center"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <AlertTriangle
              className="w-10 h-10 mx-auto mb-3"
              style={{ color: '#dd6b20' }}
            />
            <p className="text-gray-500 text-[14px]">未找到该病历记录</p>
          </div>
        )}

        {/* 添加检查弹窗 */}
        <Dialog open={examDialogOpen} onOpenChange={setExamDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>添加检查项目</DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索检查项目名称..."
                  value={examDialogSearch}
                  onChange={(e) => setExamDialogSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            {examCategories.length > 0 && (
              <Tabs value={examDialogTab} onValueChange={setExamDialogTab} className="flex-1 flex flex-col min-h-0">
                <TabsList className="flex-wrap h-auto">
                  {examCategories.map((cat) => (
                    <TabsTrigger key={cat.key} value={cat.key} className="text-[13px] py-1.5">
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {examCategories.map((cat) => (
                  <TabsContent key={cat.key} value={cat.key} className="flex-1 min-h-0 overflow-y-auto mt-2">
                    <div className="space-y-1">
                      {cat.items
                        .filter((item) => {
                          if (!examDialogSearch.trim()) return true;
                          const q = examDialogSearch.toLowerCase();
                          if (item.name.toLowerCase().includes(q)) return true;
                          if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                          return false;
                        })
                        .map((item) => (
                          <label
                            key={item.key}
                            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <Checkbox
                              checked={dialogSelected.has(item.key)}
                              onCheckedChange={(checked) => {
                                setDialogSelected((prev) => {
                                  const next = new Set(prev);
                                  if (checked) {
                                    next.add(item.key);
                                  } else {
                                    next.delete(item.key);
                                  }
                                  return next;
                                });
                              }}
                            />
                            <span className="text-[14px] text-gray-800 flex-1">{item.name}</span>
                          </label>
                        ))}
                      {cat.items.filter((item) => {
                        if (!examDialogSearch.trim()) return true;
                        const q = examDialogSearch.toLowerCase();
                        if (item.name.toLowerCase().includes(q)) return true;
                        if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                        return false;
                      }).length === 0 && (
                        <div className="text-center py-8 text-[13px] text-gray-400">
                          未找到匹配的检查项目
                        </div>
                      )}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            )}
            <DialogFooter className="pt-3 border-t border-gray-100">
              <Button variant="outline" onClick={() => setExamDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={() => addExamItemsFromDialog(false)} style={{ backgroundColor: '#3182ce' }}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 添加心理测评弹窗 */}
        <Dialog open={scaleDialogOpen} onOpenChange={setScaleDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>添加心理测评量表</DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索量表名称..."
                  value={scaleDialogSearch}
                  onChange={(e) => setScaleDialogSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            {scaleCategories.length > 0 && (
              <Tabs value={scaleDialogTab} onValueChange={setScaleDialogTab} className="flex-1 flex flex-col min-h-0">
                <TabsList className="flex-wrap h-auto">
                  {scaleCategories.map((cat) => (
                    <TabsTrigger key={cat.key} value={cat.key} className="text-[13px] py-1.5">
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {scaleCategories.map((cat) => (
                  <TabsContent key={cat.key} value={cat.key} className="flex-1 min-h-0 overflow-y-auto mt-2">
                    <div className="space-y-1">
                      {cat.items
                        .filter((item) => {
                          if (!scaleDialogSearch.trim()) return true;
                          const q = scaleDialogSearch.toLowerCase();
                          if (item.name.toLowerCase().includes(q)) return true;
                          if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                          return false;
                        })
                        .map((item) => (
                          <label
                            key={item.key}
                            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <Checkbox
                              checked={dialogSelected.has(item.key)}
                              onCheckedChange={(checked) => {
                                setDialogSelected((prev) => {
                                  const next = new Set(prev);
                                  if (checked) {
                                    next.add(item.key);
                                  } else {
                                    next.delete(item.key);
                                  }
                                  return next;
                                });
                              }}
                            />
                            <span className="text-[14px] text-gray-800 flex-1">{item.name}</span>
                          </label>
                        ))}
                      {cat.items.filter((item) => {
                        if (!scaleDialogSearch.trim()) return true;
                        const q = scaleDialogSearch.toLowerCase();
                        if (item.name.toLowerCase().includes(q)) return true;
                        if (item.aliases?.some((a) => a.toLowerCase().includes(q))) return true;
                        return false;
                      }).length === 0 && (
                        <div className="text-center py-8 text-[13px] text-gray-400">
                          未找到匹配的量表
                        </div>
                      )}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            )}
            <DialogFooter className="pt-3 border-t border-gray-100">
              <Button variant="outline" onClick={() => setScaleDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={() => addExamItemsFromDialog(true)} style={{ backgroundColor: '#3182ce' }}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminClinicDetailPage;
