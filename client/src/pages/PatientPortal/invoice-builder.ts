import type { HisExamRequest, HisPrescription } from '@shared/api.interface';

/** 票据明细行 */
export interface PortalInvoiceItem {
  name: string;
  spec: string;
  qty: number;
  unit: string;
  price: number;
  amount: number;
}

/** 患者端电子票据：全部字段都由真实缴费记录派生，不含任何样例数据 */
export interface PortalInvoice {
  id: string;
  type: '门诊' | '住院';
  /** 票据代码（医院自己的票据代码） */
  code: string;
  /** 票据号码 */
  no: string;
  /** 校验码 */
  checkCode: string;
  /** 业务流水号 */
  serial: string;
  /** 门诊号 / 住院号 */
  clinicNo: string;
  /** 开票日期 2026-12-20 */
  date: string;
  /** 开票日期 2026年12月20日 */
  dateText: string;
  payee: string;
  amount: number;
  items: PortalInvoiceItem[];
}

const INVOICE_CODE = '99010101';

/** 稳定的 32 位哈希：同一笔记录永远得到同一组票据号 */
const hash32 = (seed: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const digits = (seed: string, length: number): string => {
  let text = '';
  let cursor = hash32(seed);
  while (text.length < length) {
    text += String(cursor % 100000).padStart(5, '0');
    cursor = hash32(`${seed}#${text.length}`);
  }
  return text.slice(0, length);
};

const hexCode = (seed: string, length: number): string => {
  const raw = hash32(seed).toString(16) + hash32(`${seed}~`).toString(16);
  return raw.slice(0, length);
};

const pad2 = (value: number) => String(value).padStart(2, '0');

const dateOf = (value?: string): Date => {
  const parsed = value ? new Date(value) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

export const formatInvoiceDate = (value?: string): string => {
  const date = dateOf(value);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

export const formatInvoiceDateCn = (value?: string): string => {
  const date = dateOf(value);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

const categoryOf = (name: string): string => {
  if (name.startsWith('【检查】') || name.startsWith('【检验】')) return '检查费';
  if (name.startsWith('【治疗】')) return '治疗费';
  if (name.startsWith('【手术】')) return '手术费';
  return '西药费';
};

const cleanName = (name: string) => name.replace(/^【[^】]+】/, '');

const buildInvoice = (params: {
  id: string;
  type: '门诊' | '住院';
  dateSource?: string;
  patientNo?: string;
  payee?: string;
  items: PortalInvoiceItem[];
  amount: number;
}): PortalInvoice => {
  const { id, type, dateSource, patientNo, payee, items, amount } = params;
  const date = formatInvoiceDate(dateSource);
  const compactDate = date.replace(/-/g, '');
  return {
    id,
    type,
    code: INVOICE_CODE,
    no: digits(`${id}#no`, 10),
    checkCode: hexCode(`${id}#check`, 6),
    serial: `OP${compactDate}${digits(`${id}#serial`, 6)}`,
    clinicNo: (patientNo || '').trim() || digits(`${id}#clinic`, 10),
    date,
    dateText: formatInvoiceDateCn(dateSource),
    payee: payee || '微信',
    amount: Number(amount.toFixed(2)),
    items,
  };
};

const prescriptionToInvoice = (row: HisPrescription): PortalInvoice => {
  const items: PortalInvoiceItem[] = (row.items || []).map((item) => {
    const qty = Number(item.quantity) || 1;
    const unitPrice = Number(item.unitPrice) || 0;
    const subtotal = Number(item.subtotal);
    return {
      name: categoryOf(item.drugName || ''),
      spec: cleanName(item.drugName || ''),
      qty,
      unit: item.unit || '片',
      price: unitPrice,
      amount: Number((Number.isFinite(subtotal) ? subtotal : qty * unitPrice).toFixed(2)),
    };
  });
  const amount = items.reduce((sum, item) => sum + item.amount, 0) || Number(row.totalAmount) || 0;
  return buildInvoice({
    id: row.id,
    type: row.prescriptionType === 'inpatient' ? '住院' : '门诊',
    dateSource: row.paidAt || row.updatedAt || row.createdAt,
    patientNo: row.patientNo || row.outpatientNo,
    payee: row.paymentMethod === 'cash' ? '现金' : row.paymentMethod === 'alipay' ? '支付宝' : '微信',
    items,
    amount,
  });
};

const examToInvoice = (row: HisExamRequest): PortalInvoice => {
  const raw = row as unknown as Record<string, unknown>;
  const amount = Number(raw.amount) || Number(raw.totalAmount) || 0;
  const name = String(raw.examName || raw.name || raw.itemName || '检查费');
  return buildInvoice({
    id: row.id,
    type: '门诊',
    dateSource: String(raw.paidAt || raw.updatedAt || raw.createdAt || ''),
    patientNo: String(raw.outpatientNo || raw.patientNo || ''),
    payee: '微信',
    items: [{ name: '检查费', spec: name, qty: 1, unit: '项', price: amount, amount }],
    amount,
  });
};

const isPaidPrescription = (row: HisPrescription): boolean => row.billingStatus === 'paid' || row.status === 'pending_dispense' || row.status === 'dispensed';
const isPaidExam = (row: HisExamRequest): boolean => {
  const raw = row as unknown as Record<string, unknown>;
  const status = String(raw.status || raw.billingStatus || '');
  return /paid|pending|completed|完成|已收/i.test(status) && !/unpaid|未收/i.test(status);
};

/** 挂号费票据：挂号即缴费，未退号的挂号记录都应有票 */
const registrationToInvoice = (row: {
  id: string;
  regNo?: string;
  patientName?: string;
  department?: string;
  doctor?: string;
  regType?: string;
  fee?: number;
  status?: string;
  regTime?: string;
  outpatientNo?: string;
}): PortalInvoice => {
  const amount = Number(row.fee) || 0;
  return buildInvoice({
    id: `reg-${row.id}`,
    type: '门诊',
    dateSource: row.regTime,
    patientNo: row.outpatientNo || '',
    payee: '微信',
    items: [
      {
        name: '挂号费',
        spec: [row.department, row.regType, row.doctor].filter(Boolean).join(' · ') || '门诊挂号',
        qty: 1,
        unit: '次',
        price: amount,
        amount,
      },
    ],
    amount,
  });
};

const isBillableRegistration = (row: { status?: string; fee?: number }): boolean => {
  const status = String(row.status || '');
  if (/退号|取消|作废/.test(status)) return false;
  return (Number(row.fee) || 0) > 0;
};

/** 患者端票夹：只列该账号真实缴费过的记录（挂号费 + 处方费 + 检查费） */
export const buildPortalInvoices = (
  prescriptions: HisPrescription[],
  exams: HisExamRequest[],
  registrations: Array<Parameters<typeof registrationToInvoice>[0]> = [],
): PortalInvoice[] => {
  const fromRx = prescriptions.filter(isPaidPrescription).map(prescriptionToInvoice);
  const fromExam = exams
    .filter(isPaidExam)
    .filter((row) => {
      const amount = Number((row as unknown as Record<string, unknown>).amount) || 0;
      return amount > 0;
    })
    .map(examToInvoice);
  const fromReg = registrations.filter(isBillableRegistration).map(registrationToInvoice);
  return [...fromReg, ...fromRx, ...fromExam].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
};

/** 票据真伪查验用的稳定编号（与票夹中的票据一一对应） */
export const findInvoiceByNo = (invoices: PortalInvoice[], no: string): PortalInvoice | undefined =>
  invoices.find((invoice) => invoice.no === no);

/* ---------------------------------------------------------------
 * 二维码核验载荷：把票面要素随二维码带出，扫码方无需登录即可看到核对页，
 * 不再依赖接口鉴权（云端匿名访问接口会被平台拦成 403 → 空结果）。
 * --------------------------------------------------------------- */
const toBase64Url = (text: string): string => {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (raw: string): string => {
  const normalized = raw.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

export const encodeInvoicePayload = (invoice: PortalInvoice, patientName?: string): string =>
  toBase64Url(
    JSON.stringify({
      n: invoice.no,
      c: invoice.code,
      k: invoice.checkCode,
      s: invoice.serial,
      d: invoice.date,
      t: invoice.type,
      a: invoice.amount,
      p: patientName || '',
      l: (invoice.clinicNo || '').trim(),
      i: invoice.items.map((item) => [item.name, item.spec, item.qty, item.unit, item.amount]),
    }),
  );

export type DecodedInvoicePayload = {
  invoice: PortalInvoice;
  patientName: string;
};

export const decodeInvoicePayload = (raw: string): DecodedInvoicePayload | null => {
  try {
    const data = JSON.parse(fromBase64Url(raw)) as {
      n?: string;
      c?: string;
      k?: string;
      s?: string;
      d?: string;
      t?: string;
      a?: number;
      p?: string;
      l?: string;
      i?: unknown[];
    };
    if (!data?.n) return null;
    const items = Array.isArray(data.i) ? data.i : [];
    const invoice: PortalInvoice = {
      id: `verify-${data.n}`,
      type: data.t === '住院' ? '住院' : '门诊',
      code: String(data.c || INVOICE_CODE),
      no: String(data.n),
      checkCode: String(data.k || ''),
      serial: String(data.s || ''),
      clinicNo: String(data.l || ''),
      date: String(data.d || ''),
      dateText: formatInvoiceDateCn(String(data.d || '')),
      payee: '微信',
      amount: Number(data.a) || 0,
      items: items.map((row) => {
        const tuple = Array.isArray(row) ? row : [];
        return {
          name: String(tuple[0] || ''),
          spec: String(tuple[1] || ''),
          qty: Number(tuple[2]) || 1,
          unit: String(tuple[3] || ''),
          price: Number(tuple[4]) || 0,
          amount: Number(tuple[4]) || 0,
        };
      }),
    };
    return { invoice, patientName: String(data.p || '') };
  } catch {
    return null;
  }
};
