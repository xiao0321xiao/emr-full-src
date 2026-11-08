import type { EmrDocumentItem } from '../EmrPrintPage';
import type { Patient } from '@client/src/data/patients';
import type { HisInpatient, HisOrder, HisVitalSign, HisNursingRecord } from '@shared/api.interface';
import type { DocTemplate } from '@client/src/data/doc-templates';
import { docTemplates } from '@client/src/data/doc-templates';
import { buildViewDocumentHtml } from './doc-view-html';
import {
  buildEmrDocPrintHtml,
  buildDocContent,
  readDocData,
  buildLongTermOrdersHtml,
  buildTemporaryOrdersHtml,
  buildTemperatureChartHtml,
  buildNursingRecordHtml,
} from './print-templates';
import type {
  MultiDocHtmlItem,
  OrderPrintItem,
  PrintHeaderOptions,
  ParsedDocData,
} from './print-templates';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import { fmtDateCn } from '@client/src/utils/date-format';

// ============================================================
// 工具：将 HisOrder 转换为 OrderPrintItem
// ============================================================

export function hisOrderToPrintItem(o: HisOrder): OrderPrintItem {
  return {
    id: o.id,
    orderType: o.orderType,
    content: o.content,
    dosage: o.dosage,
    frequency: o.frequency,
    route: o.route,
    startTime: o.startTime || o.executedAt || '',
    stopTime: o.stopTime,
    status: o.status,
    doctorName: o.doctorName,
    nurseName: o.nurseName,
    executedAt: o.executedAt,
    remark: o.remark,
    isDiscontinued: o.status === 'stopped' || o.status === 'cancelled',
  };
}

// ============================================================
// 工具：构建患者信息（医嘱单 header 和数组类型文书共用）
// ============================================================

interface PatientInfoForPrint {
  patientName: string;
  gender: string;
  age: string;
  department: string;
  ward: string;
  bedNo: string;
  patientNo: string;
  patientNoLabel: string;
  admissionDate: string;
}

function buildPatientInfo(
  patient: Patient,
  inpatient: HisInpatient | null | undefined,
): PatientInfoForPrint {
  let patientName = patient.name || '';
  let gender = patient.gender || '';
  let ageStr = patient.age ? `${patient.age}岁` : '';
  let department = patient.department || '';
  let ward = patient.ward || '';
  let bedNo = patient.bedNo || '';
  let patientNo = patient.inpatientNo || patient.patientNo || '';
  let admissionDate = patient.admissionDate ? fmtDateCn(patient.admissionDate) : '';

  if (inpatient) {
    patientName = inpatient.patientName || patientName;
    gender = inpatient.gender || gender;
    ageStr = inpatient.age ? `${inpatient.age}岁` : ageStr;
    const deptName = inpatient.currentDeptName || inpatient.admittingDeptName || department;
    department = deptName;
    ward = inpatient.ward || '';
    bedNo = inpatient.bedNo || bedNo;
    patientNo = inpatient.inpatientNo || patientNo;
    admissionDate = inpatient.admissionDate
      ? fmtDateCn(inpatient.admissionDate)
      : admissionDate;
  }

  const patientNoLabel = getPatientNoLabel(patientNo);
  return {
    patientName,
    gender,
    age: ageStr,
    department,
    ward,
    bedNo,
    patientNo,
    patientNoLabel,
    admissionDate,
  };
}

export function buildHeaderOpts(
  patient: Patient,
  inpatient: HisInpatient | null | undefined,
): PrintHeaderOptions {
  const info = buildPatientInfo(patient, inpatient);
  return {
    emblemUrl: '', // 调用方会替换
    hospitalName: '', // 调用方会替换
    hospitalEn: '', // 调用方会替换
    patientName: info.patientName,
    gender: info.gender,
    age: info.age,
    department: info.department,
    ward: info.ward,
    bedNo: info.bedNo,
    patientNo: info.patientNo,
    patientNoLabel: info.patientNoLabel,
  };
}

// ============================================================
// 工具：从 localStorage 读取 DocRecord（含 formData 的完整记录）
// ============================================================

function readDocRecord(storageKey: string): {
  formData?: Record<string, string | string[]>;
  doctorName?: string;
  doctorSigned?: boolean;
  docName?: string;
  docId?: string;
  notes?: unknown[];
  records?: unknown[];
  content?: string;
} | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ============================================================
// 工具：匹配 docTemplate
// ============================================================

function matchTemplate(doc: EmrDocumentItem, record: ReturnType<typeof readDocRecord>): DocTemplate | null {
  // 优先按 docId 匹配
  if (record?.docId) {
    const idNum = Number(record.docId);
    if (!isNaN(idNum)) {
      const tpl = docTemplates.find((t) => t.id === idNum);
      if (tpl) return tpl;
    }
  }
  // 按名称匹配
  const name = doc.name.replace(/（共.*）$/, '').trim();
  const tpl = docTemplates.find((t) => t.name === name);
  if (tpl) return tpl;
  // 模糊匹配：模板名包含文书名 或 文书名包含模板名
  const fuzzy = docTemplates.find(
    (t) => t.name.includes(name) || name.includes(t.name)
  );
  return fuzzy || null;
}

// ============================================================
// 工具：判断是否为数组类型文书（病程记录、会诊记录等）
// ============================================================

function isArrayTypeDoc(doc: EmrDocumentItem, data: ParsedDocData): boolean {
  // 有 notes / records 数组且没有 formData
  if ((data.notes && data.notes.length > 0) || (data.records && data.records.length > 0)) {
    return true;
  }
  // 类型名包含「病程」「记录」「会诊」
  if (/病程|记录|会诊|查房|讨论|交接班|转科/.test(doc.type)) {
    return true;
  }
  return false;
}

// ============================================================
// 主函数：从 EmrDocumentItem 构建 MultiDocHtmlItem
// ============================================================

export interface BuildDocItemOptions {
  doc: EmrDocumentItem;
  patient: Patient;
  inpatient?: HisInpatient | null;
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
}

export function buildDocHtmlItem(opts: BuildDocItemOptions): MultiDocHtmlItem {
  const { doc, patient, inpatient, hospitalName, hospitalEn, emblemUrl } = opts;

  // 医嘱单类型单独处理
  if (doc.type === 'orders_long_term' || doc.type === 'orders_temporary') {
    // 医嘱单走独立的 buildLongTermOrdersHtml / buildTemporaryOrdersHtml
    // 由调用方通过 buildOrdersHtmlItem 处理
    return {
      html: '',
      order: doc.order,
      pageCount: doc.pageCount,
      landscape: true,
      name: doc.name,
    };
  }

  // 先尝试读 DocRecord 格式（含 formData）
  const record = readDocRecord(doc.storageKey);

  // 有 formData 的走 buildViewDocumentHtml
  if (record?.formData && typeof record.formData === 'object' && !Array.isArray(record.formData)) {
    const template = matchTemplate(doc, record);
    if (template) {
      const doctorName = record.doctorName || '';
      const doctorSigned = record.doctorSigned === true;
      const html = buildViewDocumentHtml(
        template,
        record.formData as Record<string, string | string[]>,
        doctorName,
        doctorSigned,
        hospitalName,
        hospitalEn,
      );
      return {
        html,
        order: doc.order,
        pageCount: doc.pageCount,
        landscape: false,
        name: doc.name,
      };
    }
  }

  // 数组类型文书 / 旧格式（notes/records 数组，或单条 content 字符串）
  const parsed = readDocData(doc);

  if (isArrayTypeDoc(doc, parsed)) {
    // 数组类型：用 buildDocContent + buildEmrDocPrintHtml
    const { bodyHtml } = buildDocContent(doc, parsed);
    const info = buildPatientInfo(patient, inpatient);
    const html = buildEmrDocPrintHtml({
      emblemUrl,
      hospitalName,
      hospitalEn,
      title: doc.name.replace(/（共.*）$/, '').trim(),
      titleEn: '',
      patientName: info.patientName,
      gender: info.gender,
      age: info.age,
      department: info.department,
      ward: info.ward,
      bedNo: info.bedNo,
      patientNo: info.patientNo,
      patientNoLabel: info.patientNoLabel,
      admissionDate: info.admissionDate,
      bodyHtml,
    });
    return {
      html,
      order: doc.order,
      pageCount: doc.pageCount,
      landscape: false,
      name: doc.name,
    };
  }

  // 兜底：单条 content 类型（旧格式，没有 formData）
  const { bodyHtml, doctorName, signatureImg, signDate } = buildDocContent(doc, parsed);
  const info = buildPatientInfo(patient, inpatient);
  const html = buildEmrDocPrintHtml({
    emblemUrl,
    hospitalName,
    hospitalEn,
    title: doc.name.replace(/（共.*）$/, '').trim(),
    titleEn: '',
    patientName: info.patientName,
    gender: info.gender,
    age: info.age,
    department: info.department,
    ward: info.ward,
    bedNo: info.bedNo,
    patientNo: info.patientNo,
    patientNoLabel: info.patientNoLabel,
    admissionDate: info.admissionDate,
    bodyHtml,
    doctorName,
    signatureImg,
    signDate,
  });
  return {
    html,
    order: doc.order,
    pageCount: doc.pageCount,
    landscape: false,
    name: doc.name,
  };
}

// ============================================================
// 医嘱单构建（独立函数，因为医嘱数据不从 localStorage 读）
// ============================================================

export function buildOrdersHtmlItems(opts: {
  patient: Patient;
  inpatient?: HisInpatient | null;
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
  longTermOrders?: HisOrder[];
  temporaryOrders?: HisOrder[];
}): MultiDocHtmlItem[] {
  const { patient, inpatient, hospitalName, hospitalEn, emblemUrl, longTermOrders, temporaryOrders } = opts;
  const items: MultiDocHtmlItem[] = [];
  const headerOptsBase = buildHeaderOpts(patient, inpatient);
  const headerOpts = {
    ...headerOptsBase,
    emblemUrl,
    hospitalName,
    hospitalEn,
  };

  if (longTermOrders && longTermOrders.length > 0) {
    const orderItems = longTermOrders.map(hisOrderToPrintItem);
    const html = buildLongTermOrdersHtml(orderItems, headerOpts);
    const pageCount = Math.max(1, Math.ceil(longTermOrders.length / 20));
    items.push({
      html,
      order: 45,
      pageCount,
      landscape: true,
      name: `长期医嘱单（共 ${longTermOrders.length} 条）`,
    });
  }

  if (temporaryOrders && temporaryOrders.length > 0) {
    const orderItems = temporaryOrders.map(hisOrderToPrintItem);
    const html = buildTemporaryOrdersHtml(orderItems, headerOpts);
    const pageCount = Math.max(1, Math.ceil(temporaryOrders.length / 20));
    items.push({
      html,
      order: 46,
      pageCount,
      landscape: true,
      name: `临时医嘱单（共 ${temporaryOrders.length} 条）`,
    });
  }

  return items;
}

// ============================================================
// 体温单 & 护理记录 构建
// ============================================================

export function buildVitalNursingItems(opts: {
  patient: Patient;
  inpatient?: HisInpatient | null;
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
  vitalSigns?: HisVitalSign[];
  nursingRecords?: HisNursingRecord[];
}): MultiDocHtmlItem[] {
  const { patient, inpatient, hospitalName, hospitalEn, emblemUrl, vitalSigns, nursingRecords } = opts;
  const items: MultiDocHtmlItem[] = [];
  const headerOptsBase = buildHeaderOpts(patient, inpatient);
  const headerOpts = {
    ...headerOptsBase,
    emblemUrl,
    hospitalName,
    hospitalEn,
  };

  // 体温单（横版）
  const vitalList = vitalSigns || [];
  const vitalPageCount = Math.max(1, Math.ceil(vitalList.length / 20));
  items.push({
    html: buildTemperatureChartHtml(vitalList, headerOpts),
    order: 47,
    pageCount: vitalPageCount,
    landscape: true,
    name: '体温单',
  });

  // 护理记录单（纵版）
  const nursingList = nursingRecords || [];
  const nursingPageCount = Math.max(1, Math.ceil(nursingList.length / 20));
  items.push({
    html: buildNursingRecordHtml(nursingList, headerOpts),
    order: 48,
    pageCount: nursingPageCount,
    landscape: false,
    name: '护理记录单',
  });

  return items;
}

// ============================================================
// 便捷函数：一次性构建全部 items（文书 + 医嘱）
// ============================================================

export function buildAllDocItems(opts: {
  documents: EmrDocumentItem[];
  patient: Patient;
  inpatient?: HisInpatient | null;
  hospitalName: string;
  hospitalEn: string;
  emblemUrl: string;
  longTermOrders?: HisOrder[];
  temporaryOrders?: HisOrder[];
  vitalSigns?: HisVitalSign[];
  nursingRecords?: HisNursingRecord[];
}): MultiDocHtmlItem[] {
  const { documents, patient, inpatient, hospitalName, hospitalEn, emblemUrl, longTermOrders, temporaryOrders, vitalSigns, nursingRecords } = opts;

  // 非医嘱、非体温/护理类文书
  const docItems = documents
    .filter((d) => d.type !== 'orders_long_term' && d.type !== 'orders_temporary' && d.type !== 'temperature_chart' && d.type !== 'nursing_record')
    .map((doc) =>
      buildDocHtmlItem({ doc, patient, inpatient, hospitalName, hospitalEn, emblemUrl })
    );

  // 医嘱单
  const orderItems = buildOrdersHtmlItems({
    patient,
    inpatient,
    hospitalName,
    hospitalEn,
    emblemUrl,
    longTermOrders,
    temporaryOrders,
  });

  // 体温单 & 护理记录
  const vitalNursingItems = buildVitalNursingItems({
    patient,
    inpatient,
    hospitalName,
    hospitalEn,
    emblemUrl,
    vitalSigns,
    nursingRecords,
  });

  return [...docItems, ...orderItems, ...vitalNursingItems];
}
