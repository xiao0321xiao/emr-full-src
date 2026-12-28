import { createHospitalCertificate } from '@client/src/api/clinic';
import { createPrescription, sendPrescriptionsToPayment } from '@client/src/api/his';
import { DRUG_SPEC_LIST } from '@client/src/data/drugs';
import { sendConsultMessage, type ConsultThread } from '@client/src/api/portalConsult';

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

/**
 * 医生端移动版「开单」落库：与门诊工作站同一套口径
 * 住院证 → createHospitalCertificate；药品/检查/治疗/手术 → HIS 处方或申请（自动送收费）；
 * 最后把单据摘要作为一条医生消息发进会话，患者端即可看到并可缴费。
 */
export async function submitConsultOrder(params: {
  thread: ConsultThread;
  text: string;
  payload: Record<string, unknown>;
  doctorName: string;
}): Promise<ConsultThread | null> {
  const { thread, text, payload, doctorName } = params;
  const kind = String(payload.kind || '');
  const patientName = thread.patientName;
  const dept = thread.dept || '门诊';
  const doctor = doctorName || thread.doctorName || '医生';

  if (kind === 'cert') {
    const cert = payload.cert as
      | {
          name?: string;
          gender?: string;
          age?: string;
          phone?: string;
          dept?: string;
          ward?: string;
          bed?: string;
          diagnosis?: string;
          condition?: 'normal' | 'urgent' | 'critical';
          daycare?: boolean;
          deposit?: number;
          doctor?: string;
          visitDate?: string;
          note?: string;
        }
      | undefined;
    /* 住院证归属以当前会话患者为准，弹窗姓名只作展示预填 */
    const created = await createHospitalCertificate({
      patientName: thread.patientName,
      patientGender: cert?.gender || undefined,
      patientAge: cert?.age || undefined,
      contactPhone: thread.phone || cert?.phone || undefined,
      preliminaryDiagnosis: cert?.diagnosis || undefined,
      appointmentDepartment: cert?.dept || undefined,
      appointmentWard: cert?.ward || undefined,
      appointmentBed: cert?.bed || undefined,
      outpatientDate: cert?.visitDate || undefined,
      condition: cert?.condition || 'normal',
      isDaycare: Boolean(cert?.daycare),
      depositAmount: Number(cert?.deposit) || 0,
      applyDepartment: cert?.dept || undefined,
      prescribingDoctorName: cert?.doctor || doctor,
      doctorSignature: undefined,
    });
    const withNo = `登记号：${created.registrationNo || '—'}\n${text}`;
    return sendConsultMessage(thread.id, { sender: 'doctor', text: withNo, senderName: doctor });
  }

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
    /* 先落库为草稿，再显式送入收费中心，患者端「门诊缴费」才能看到待缴金额 */
    if (created?.id) {
      try {
        await sendPrescriptionsToPayment([created.id]);
      } catch {
        /* 送收费失败不影响消息下发，医生可到收费处补录 */
      }
    }
  }
  return sendConsultMessage(thread.id, { sender: 'doctor', text, senderName: doctor });
}
