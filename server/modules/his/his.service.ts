import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, ilike, count, sql } from 'drizzle-orm';
import {
  hisDepartments,
  hisCampuses,
  hisBeds,
  hisInpatients,
  hisOrders,
  hisProgressNotes,
  hisVitalSigns,
  hisNursingRecords,
  hisDrugInventory,
  hisPharmacyDispenses,
  hisExaminationRequests,
  hisFeeRecords,
  hisDeposits,
  hisTransfers,
  hisDischargeSummaries,
  hisInpatientRecordsHome,
} from '@server/database/schema';
import type {
  CreateHisInpatientRequest,
  DischargeRequest,
  TransferRequest,
  CreateHisOrderRequest,
  CreateHisProgressNoteRequest,
  CreateHisVitalSignRequest,
  CreateHisNursingRecordRequest,
  CreatePharmacyDispenseRequest,
  CreateExamRequestRequest,
  UpdateExamResultRequest,
  CreateFeeRecordRequest,
  CreateDepositRequest,
  HisDepartment,
  HisCampus,
  HisBed,
  HisInpatient,
  HisInpatientListResponse,
  HisOrder,
  HisProgressNote,
  HisVitalSign,
  HisNursingRecord,
  HisDrugInventory,
  HisPharmacyDispense,
  HisExamRequest,
  HisFeeRecord,
  HisDeposit,
  HisDischargeSummary,
  HisInpatientRecordHome,
  HisStatisticsOverview,
} from '@shared/api.interface';

function toNum(v: unknown): number {
  return v === null || v === undefined || v === '' ? 0 : Number(v);
}
function toStr(v: unknown): string {
  return v === null || v === undefined ? '' : String(v);
}
function toDateStr(v: unknown): string | undefined {
  if (v === null || v === undefined) return undefined;
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

@Injectable()
export class HisService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async listCampuses(): Promise<HisCampus[]> {
    const rows = await this.db.select().from(hisCampuses).orderBy(hisCampuses.code);
    return rows as unknown as HisCampus[];
  }

  async listDepartments(deptType?: string): Promise<HisDepartment[]> {
    const rows = deptType
      ? await this.db.select().from(hisDepartments).where(eq(hisDepartments.deptType, deptType))
      : await this.db.select().from(hisDepartments);
    return rows as unknown as HisDepartment[];
  }

  async listBeds(deptId?: string, status?: string): Promise<HisBed[]> {
    const conditions = [];
    if (deptId) conditions.push(eq(hisBeds.deptId, deptId));
    if (status) conditions.push(eq(hisBeds.status, status));
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await this.db
      .select({
        bed: hisBeds,
        deptName: hisDepartments.name,
      })
      .from(hisBeds)
      .leftJoin(hisDepartments, eq(hisBeds.deptId, hisDepartments.id))
      .where(where)
      .orderBy(hisBeds.bedNo);
    return rows.map((row) => ({
      ...(row.bed as unknown as HisBed),
      deptName: row.deptName ?? '',
    }));
  }

  async listInpatients(params: {
    page: number;
    pageSize: number;
    patientName?: string;
    deptId?: string;
    status?: string;
  }): Promise<HisInpatientListResponse> {
    const conditions = [];
    if (params.patientName) conditions.push(ilike(hisInpatients.patientName, `%${params.patientName}%`));
    if (params.deptId) conditions.push(eq(hisInpatients.currentDeptId, params.deptId));
    if (params.status) conditions.push(eq(hisInpatients.status, params.status));
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await this.db
      .select({
        ip: hisInpatients,
        deptName: hisDepartments.name,
        bedNo: hisBeds.bedNo,
      })
      .from(hisInpatients)
      .leftJoin(hisDepartments, eq(hisInpatients.currentDeptId, hisDepartments.id))
      .leftJoin(hisBeds, eq(hisInpatients.bedId, hisBeds.id))
      .where(where)
      .orderBy(desc(hisInpatients.admissionDate))
      .limit(params.pageSize)
      .offset((params.page - 1) * params.pageSize);

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(hisInpatients)
      .where(where);

    return {
      items: rows.map((row) => {
        const ip = row.ip as any;
        return {
          ...ip,
          admissionDate: toDateStr(ip.admissionDate),
          dischargeDate: toDateStr(ip.dischargeDate),
          totalCost: toNum(ip.totalCost),
          depositPaid: toNum(ip.depositPaid),
          currentDeptName: row.deptName ?? '',
          admittingDeptName: row.deptName ?? '',
          bedNo: row.bedNo ?? '',
        } as HisInpatient;
      }),
      total: Number(total),
      page: params.page,
      pageSize: params.pageSize,
    };
  }

  async getInpatient(id: string): Promise<HisInpatient> {
    const rows = await this.db
      .select({
        ip: hisInpatients,
        currentDeptName: hisDepartments.name,
        bedNo: hisBeds.bedNo,
      })
      .from(hisInpatients)
      .leftJoin(hisDepartments, eq(hisInpatients.currentDeptId, hisDepartments.id))
      .leftJoin(hisBeds, eq(hisInpatients.bedId, hisBeds.id))
      .where(eq(hisInpatients.id, id));
    if (rows.length === 0) throw new NotFoundException('患者不存在');
    const { ip, currentDeptName, bedNo } = rows[0];
    const raw = ip as any;
    return {
      ...raw,
      admissionDate: toDateStr(raw.admissionDate),
      dischargeDate: toDateStr(raw.dischargeDate),
      totalCost: toNum(raw.totalCost),
      depositPaid: toNum(raw.depositPaid),
      currentDeptName: currentDeptName ?? '',
      admittingDeptName: currentDeptName ?? '',
      bedNo: bedNo ?? '',
    } as HisInpatient;
  }

  async admitInpatient(dto: CreateHisInpatientRequest): Promise<{ id: string; inpatientNo: string }> {
    const inpatientNo = `ZY${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 100).toString().padStart(2, '0')}`;
    const [result] = await this.db
      .insert(hisInpatients)
      .values({
        inpatientNo,
        patientName: dto.patientName,
        gender: dto.gender,
        age: String(dto.age ?? ''),
        phone: dto.phone,
        idCard: dto.idCard,
        address: dto.address,
        clinicRecordId: dto.clinicRecordId,
        admittingDeptId: dto.admittingDeptId ?? (dto as any).deptId,
        currentDeptId: dto.admittingDeptId ?? (dto as any).deptId,
        bedId: dto.bedId,
        diagnosis: dto.diagnosis,
        nursingGrade: dto.nursingGrade ?? dto.nursingLevel,
        dietType: dto.dietType,
        admissionDate: new Date(),
        status: 'admitted',
        depositPaid: dto.prepaidDeposit ? dto.prepaidDeposit.toString() : undefined,
      })
      .returning({ id: hisInpatients.id, inpatientNo: hisInpatients.inpatientNo });

    if (dto.bedId) {
      await this.db.update(hisBeds).set({ status: 'occupied' }).where(eq(hisBeds.id, dto.bedId));
    }
    return { id: result.id, inpatientNo: result.inpatientNo };
  }

  async dischargeInpatient(id: string, dto: DischargeRequest): Promise<void> {
    const ip = await this.getInpatient(id);
    const hospitalDays = ip.admissionDate
      ? Math.max(1, Math.ceil((new Date(dto.dischargeDate).getTime() - new Date(ip.admissionDate).getTime()) / 86400000))
      : 0;

    await this.db.transaction(async (tx) => {
      await tx.update(hisInpatients).set({
        status: 'discharged',
        dischargeDate: new Date(dto.dischargeDate),
        dischargeDiagnosis: dto.dischargeDiagnosis,
        daysHospitalized: hospitalDays,
      }).where(eq(hisInpatients.id, id));

      if (ip.bedId) {
        await tx.update(hisBeds).set({ status: 'empty' }).where(eq(hisBeds.id, ip.bedId));
      }

      const [existing] = await tx.select().from(hisDischargeSummaries).where(eq(hisDischargeSummaries.inpatientId, id));
      if (existing) {
        await tx.update(hisDischargeSummaries).set({
          dischargeDiagnosis: dto.dischargeDiagnosis,
          dischargeOrder: dto.dischargeOrder,
          dischargeMedications: dto.dischargeMedications,
          hospitalDays,
          dischargeDate: new Date(dto.dischargeDate),
        }).where(eq(hisDischargeSummaries.inpatientId, id));
      } else {
        await tx.insert(hisDischargeSummaries).values({
          inpatientId: id,
          dischargeDiagnosis: dto.dischargeDiagnosis,
          dischargeOrder: dto.dischargeOrder,
          dischargeMedications: dto.dischargeMedications,
          hospitalDays,
          dischargeDate: new Date(dto.dischargeDate),
        });
      }
    });
  }

  async transferInpatient(id: string, dto: TransferRequest): Promise<void> {
    const ip = await this.getInpatient(id);
    await this.db.transaction(async (tx) => {
      if (dto.type === 'dept_transfer' && dto.toDeptId) {
        await tx.update(hisInpatients).set({
          currentDeptId: dto.toDeptId,
          bedId: null,
        }).where(eq(hisInpatients.id, id));
        if (ip.bedId) {
          await tx.update(hisBeds).set({ status: 'empty' }).where(eq(hisBeds.id, ip.bedId));
        }
      }
      if (dto.type === 'bed_transfer' && dto.toBedId) {
        if (ip.bedId) {
          await tx.update(hisBeds).set({ status: 'empty' }).where(eq(hisBeds.id, ip.bedId));
        }
        await tx.update(hisBeds).set({ status: 'occupied' }).where(eq(hisBeds.id, dto.toBedId));
        await tx.update(hisInpatients).set({ bedId: dto.toBedId }).where(eq(hisInpatients.id, id));
      }
      await tx.insert(hisTransfers).values({
        inpatientId: id,
        transferType: dto.type,
        fromDeptId: ip.currentDeptId,
        toDeptId: dto.toDeptId,
        fromBedId: ip.bedId,
        toBedId: dto.toBedId,
        reason: dto.reason,
        transferTime: new Date(),
      });
    });
  }

  async listOrders(inpatientId?: string, status?: string, orderType?: string): Promise<HisOrder[]> {
    const conditions = [];
    if (inpatientId) conditions.push(eq(hisOrders.inpatientId, inpatientId));
    if (status) conditions.push(eq(hisOrders.status, status));
    if (orderType) conditions.push(eq(hisOrders.orderType, orderType));
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await this.db
      .select({
        order: hisOrders,
        patientName: hisInpatients.patientName,
        bedNo: hisBeds.bedNo,
      })
      .from(hisOrders)
      .leftJoin(hisInpatients, eq(hisOrders.inpatientId, hisInpatients.id))
      .leftJoin(hisBeds, eq(hisInpatients.bedId, hisBeds.id))
      .where(where)
      .orderBy(desc(hisOrders.createdAt))
      .limit(200);

    return rows.map((row) => {
      const o = row.order as any;
      return {
        ...o,
        startTime: toDateStr(o.startTime),
        stopTime: toDateStr(o.stopTime),
        executedAt: toDateStr(o.executedAt),
        patientName: row.patientName ?? '',
        bedNo: row.bedNo ?? '',
      } as HisOrder;
    });
  }

  async createOrder(dto: CreateHisOrderRequest & { type?: string; category?: string; itemName?: string; notes?: string }): Promise<{ id: string }> {
    const orderType = (dto.orderType ?? dto.type ?? 'long_term') as 'long_term' | 'temporary';
    const orderCategory = (dto.orderCategory ?? dto.category ?? 'drug') as string;
    const content = dto.content ?? dto.itemName ?? '';
    const status = orderType === 'long_term' ? 'active' : 'pending';
    const [result] = await this.db
      .insert(hisOrders)
      .values({
        inpatientId: dto.inpatientId,
        orderType,
        orderCategory,
        content,
        dosage: dto.dosage,
        frequency: dto.frequency,
        route: dto.route,
        doctorName: dto.doctorName,
        remark: dto.remark ?? dto.notes,
        status,
        startTime: new Date(),
      })
      .returning({ id: hisOrders.id });
    return { id: result.id };
  }

  async executeOrder(id: string, nurseName: string): Promise<void> {
    const result = await this.db
      .update(hisOrders)
      .set({ status: 'executed', nurseName, executedAt: new Date() })
      .where(eq(hisOrders.id, id))
      .returning({ id: hisOrders.id });
    if (result.length === 0) throw new NotFoundException('医嘱不存在');
  }

  async stopOrder(id: string): Promise<void> {
    const result = await this.db
      .update(hisOrders)
      .set({ status: 'stopped', stopTime: new Date() })
      .where(eq(hisOrders.id, id))
      .returning({ id: hisOrders.id });
    if (result.length === 0) throw new NotFoundException('医嘱不存在');
  }

  async listProgressNotes(inpatientId: string): Promise<HisProgressNote[]> {
    const rows = await this.db
      .select()
      .from(hisProgressNotes)
      .where(eq(hisProgressNotes.inpatientId, inpatientId))
      .orderBy(desc(hisProgressNotes.noteTime));
    return rows.map((row) => {
      const r = row as any;
      return { ...r, noteTime: toDateStr(r.noteTime) } as HisProgressNote;
    });
  }

  async createProgressNote(dto: CreateHisProgressNoteRequest): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(hisProgressNotes)
      .values({
        inpatientId: dto.inpatientId,
        noteType: dto.noteType,
        title: dto.title,
        content: dto.content,
        doctorName: dto.doctorName,
        noteTime: dto.noteTime ? new Date(dto.noteTime) : new Date(),
      })
      .returning({ id: hisProgressNotes.id });
    return { id: result.id };
  }

  async listVitalSigns(inpatientId: string, date?: string): Promise<HisVitalSign[]> {
    const conditions = [eq(hisVitalSigns.inpatientId, inpatientId)];
    if (date) conditions.push(eq(hisVitalSigns.recordDate, date));
    const rows = await this.db
      .select()
      .from(hisVitalSigns)
      .where(and(...conditions))
      .orderBy(hisVitalSigns.recordTime);
    return rows.map((row) => {
      const r = row as any;
      return {
        ...r,
        temperature: r.temperature ? Number(r.temperature) : undefined,
        bloodPressureSystolic: r.bloodPressureSystolic ? Number(r.bloodPressureSystolic) : undefined,
        bloodPressureDiastolic: r.bloodPressureDiastolic ? Number(r.bloodPressureDiastolic) : undefined,
        height: r.height ? Number(r.height) : undefined,
        weight: r.weight ? Number(r.weight) : undefined,
      } as HisVitalSign;
    });
  }

  async createVitalSign(dto: CreateHisVitalSignRequest): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(hisVitalSigns)
      .values({
        inpatientId: dto.inpatientId,
        recordDate: dto.recordDate,
        recordTime: dto.recordTime,
        temperature: dto.temperature?.toString(),
        pulse: dto.pulse,
        respiration: dto.respiration,
        bloodPressureSystolic: dto.bloodPressureSystolic,
        bloodPressureDiastolic: dto.bloodPressureDiastolic,
        height: dto.height?.toString(),
        weight: dto.weight?.toString(),
        painScore: dto.painScore,
        nurseName: dto.nurseName,
        remark: dto.remark,
      })
      .returning({ id: hisVitalSigns.id });
    return { id: result.id };
  }

  async listNursingRecords(inpatientId: string): Promise<HisNursingRecord[]> {
    const rows = await this.db
      .select()
      .from(hisNursingRecords)
      .where(eq(hisNursingRecords.inpatientId, inpatientId))
      .orderBy(desc(hisNursingRecords.recordTime));
    return rows.map((row) => {
      const r = row as any;
      return { ...r, recordTime: toDateStr(r.recordTime) } as HisNursingRecord;
    });
  }

  async createNursingRecord(dto: CreateHisNursingRecordRequest): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(hisNursingRecords)
      .values({
        inpatientId: dto.inpatientId,
        recordType: dto.recordType,
        content: dto.content,
        intakeAmount: dto.intakeAmount,
        outputAmount: dto.outputAmount,
        nurseName: dto.nurseName,
        recordTime: new Date(dto.recordTime),
      })
      .returning({ id: hisNursingRecords.id });
    return { id: result.id };
  }

  async listDrugInventory(keyword?: string, lowStockOnly?: boolean): Promise<HisDrugInventory[]> {
    const conditions = [];
    if (keyword) conditions.push(ilike(hisDrugInventory.drugName, `%${keyword}%`));
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = where
      ? await this.db.select().from(hisDrugInventory).where(where).orderBy(hisDrugInventory.drugName)
      : await this.db.select().from(hisDrugInventory).orderBy(hisDrugInventory.drugName);
    let list = rows.map((row) => {
      const r = row as any;
      return { ...r, unitPrice: toNum(r.unitPrice) } as HisDrugInventory;
    });
    if (lowStockOnly) list = list.filter((d) => d.quantity <= d.lowStockThreshold);
    return list;
  }

  async listDispenses(status?: string): Promise<HisPharmacyDispense[]> {
    const where = status ? eq(hisPharmacyDispenses.status, status) : undefined;
    const rows = await this.db
      .select()
      .from(hisPharmacyDispenses)
      .where(where)
      .orderBy(desc(hisPharmacyDispenses.createdAt))
      .limit(200);
    return rows.map((row) => {
      const r = row as any;
      return { ...r, dispensedAt: toDateStr(r.dispensedAt) } as HisPharmacyDispense;
    });
  }

  async createDispense(dto: CreatePharmacyDispenseRequest): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(hisPharmacyDispenses)
      .values({
        dispenseType: dto.dispenseType,
        clinicRecordId: dto.clinicRecordId,
        inpatientId: dto.inpatientId,
        orderId: dto.orderId,
        drugName: dto.drugName,
        specLabel: dto.specLabel,
        quantity: dto.quantity,
        unit: dto.unit,
        status: 'pending',
      })
      .returning({ id: hisPharmacyDispenses.id });
    return { id: result.id };
  }

  async dispenseDrug(id: string, pharmacistName: string): Promise<void> {
    const result = await this.db
      .update(hisPharmacyDispenses)
      .set({ status: 'dispensed', pharmacistName, dispensedAt: new Date() })
      .where(eq(hisPharmacyDispenses.id, id))
      .returning({ id: hisPharmacyDispenses.id });
    if (result.length === 0) throw new NotFoundException('发药单不存在');
  }

  async listExamRequests(requestType?: string, status?: string, inpatientId?: string): Promise<HisExamRequest[]> {
    const conditions = [];
    if (requestType) conditions.push(eq(hisExaminationRequests.requestType, requestType));
    if (status) conditions.push(eq(hisExaminationRequests.status, status));
    if (inpatientId) conditions.push(eq(hisExaminationRequests.inpatientId, inpatientId));
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await this.db
      .select({
        exam: hisExaminationRequests,
        patientName: hisInpatients.patientName,
      })
      .from(hisExaminationRequests)
      .leftJoin(hisInpatients, eq(hisExaminationRequests.inpatientId, hisInpatients.id))
      .where(where)
      .orderBy(desc(hisExaminationRequests.createdAt))
      .limit(200);

    return rows.map((row) => {
      const e = row.exam as any;
      return {
        ...e,
        resultTime: toDateStr(e.resultTime),
        patientName: row.patientName ?? '',
      } as HisExamRequest;
    });
  }

  async createExamRequest(dto: CreateExamRequestRequest): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(hisExaminationRequests)
      .values({
        requestType: dto.requestType,
        inpatientId: dto.inpatientId,
        clinicRecordId: dto.clinicRecordId,
        examItem: dto.examItem,
        examCategory: dto.examCategory,
        clinicalIndication: dto.clinicalIndication,
        orderingDoctor: dto.orderingDoctor,
        departmentTo: dto.departmentTo,
        status: 'pending',
      })
      .returning({ id: hisExaminationRequests.id });
    return { id: result.id };
  }

  async updateExamResult(id: string, dto: UpdateExamResultRequest): Promise<void> {
    const result = await this.db
      .update(hisExaminationRequests)
      .set({
        result: dto.result,
        resultDoctor: dto.resultDoctor,
        resultTime: new Date(),
        status: 'resulted',
      })
      .where(eq(hisExaminationRequests.id, id))
      .returning({ id: hisExaminationRequests.id });
    if (result.length === 0) throw new NotFoundException('申请单不存在');
  }

  async listFeeRecords(sourceType?: string, inpatientId?: string, feeType?: string): Promise<HisFeeRecord[]> {
    const conditions = [];
    if (sourceType) conditions.push(eq(hisFeeRecords.sourceType, sourceType));
    if (inpatientId) conditions.push(eq(hisFeeRecords.inpatientId, inpatientId));
    if (feeType) conditions.push(eq(hisFeeRecords.feeType, feeType));
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await this.db
      .select()
      .from(hisFeeRecords)
      .where(where)
      .orderBy(desc(hisFeeRecords.createdAt))
      .limit(200);
    return rows.map((row) => {
      const r = row as any;
      return {
        ...r,
        amount: toNum(r.amount),
        paidAt: toDateStr(r.paidAt),
      } as HisFeeRecord;
    });
  }

  async createFeeRecord(dto: CreateFeeRecordRequest): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(hisFeeRecords)
      .values({
        feeType: dto.feeType,
        sourceType: dto.sourceType,
        clinicRecordId: dto.clinicRecordId,
        inpatientId: dto.inpatientId,
        itemName: dto.itemName,
        amount: dto.amount.toString(),
        quantity: dto.quantity ?? 1,
        unit: dto.unit,
        paymentMethod: dto.paymentMethod,
        cashierName: dto.cashierName,
        remark: dto.remark,
        status: 'paid',
        paidAt: new Date(),
      })
      .returning({ id: hisFeeRecords.id });
    if (dto.inpatientId && dto.sourceType === 'inpatient') {
      await this.db.execute(sql`
        UPDATE his_inpatients SET total_cost = COALESCE(total_cost, 0) + ${dto.amount}::numeric WHERE id = ${dto.inpatientId}
      `);
    }
    return { id: result.id };
  }

  async listDeposits(inpatientId: string): Promise<HisDeposit[]> {
    const rows = await this.db
      .select()
      .from(hisDeposits)
      .where(eq(hisDeposits.inpatientId, inpatientId))
      .orderBy(desc(hisDeposits.createdAt));
    return rows.map((row) => {
      const r = row as any;
      return {
        ...r,
        amount: toNum(r.amount),
        createdAt: toDateStr(r.createdAt) ?? '',
      } as HisDeposit;
    });
  }

  async createDeposit(dto: CreateDepositRequest): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(hisDeposits)
      .values({
        inpatientId: dto.inpatientId,
        amount: dto.amount.toString(),
        paymentMethod: dto.paymentMethod,
        transactionType: dto.transactionType,
        cashierName: dto.cashierName,
        remark: dto.remark,
      })
      .returning({ id: hisDeposits.id });

    const delta = dto.transactionType === 'deposit' ? dto.amount : -dto.amount;
    await this.db.execute(sql`
      UPDATE his_inpatients SET deposit_paid = COALESCE(deposit_paid, 0) + ${delta}::numeric WHERE id = ${dto.inpatientId}
    `);
    return { id: result.id };
  }

  async getDischargeSummary(inpatientId: string): Promise<HisDischargeSummary | null> {
    const rows = await this.db
      .select()
      .from(hisDischargeSummaries)
      .where(eq(hisDischargeSummaries.inpatientId, inpatientId));
    if (rows.length === 0) return null;
    const r = rows[0] as any;
    return {
      ...r,
      dischargeDate: toDateStr(r.dischargeDate),
    } as HisDischargeSummary;
  }

  async getInpatientRecordHome(inpatientId: string): Promise<HisInpatientRecordHome | null> {
    const rows = await this.db
      .select()
      .from(hisInpatientRecordsHome)
      .where(eq(hisInpatientRecordsHome.inpatientId, inpatientId));
    if (rows.length === 0) return null;
    const r = rows[0] as any;
    return {
      ...r,
      admissionDate: toDateStr(r.admissionDate),
      dischargeDate: toDateStr(r.dischargeDate),
      hospitalCost: toNum(r.hospitalCost),
      operations: r.operations ?? [],
    } as HisInpatientRecordHome;
  }

  async upsertInpatientRecordHome(inpatientId: string, data: Partial<HisInpatientRecordHome>): Promise<void> {
    const ip = await this.getInpatient(inpatientId);
    const [existing] = await this.db.select().from(hisInpatientRecordsHome)
      .where(eq(hisInpatientRecordsHome.inpatientId, inpatientId));
    const payload = {
      patientName: ip.patientName,
      gender: ip.gender,
      age: ip.age,
      phone: ip.phone,
      idCard: ip.idCard,
      address: ip.address,
      hospitalDays: ip.daysHospitalized,
      admittingDept: ip.admittingDeptName,
      dischargingDept: ip.currentDeptName,
      bedNo: ip.bedNo,
      admissionDiagnosis: ip.diagnosis,
      dischargeDiagnosis: ip.dischargeDiagnosis,
      ...data,
    } as any;
    if (ip.admissionDate) payload.admissionDate = new Date(ip.admissionDate);
    if (ip.dischargeDate) payload.dischargeDate = new Date(ip.dischargeDate);
    if (ip.totalCost !== undefined) payload.hospitalCost = ip.totalCost.toString();
    if (data.operations) payload.operations = JSON.stringify(data.operations);
    if (existing) {
      await this.db.update(hisInpatientRecordsHome)
        .set(payload)
        .where(eq(hisInpatientRecordsHome.inpatientId, inpatientId));
    } else {
      await this.db.insert(hisInpatientRecordsHome).values({
        inpatientId,
        ...payload,
      });
    }
  }

  // HIS 统计概览数据聚合：汇总今日运营核心指标与科室收入排行
  // 所有"今日"数据按自然日（00:00 ~ 次日 00:00）统计，使用半开区间避免重复/遗漏
  async getStatisticsOverview(): Promise<HisStatisticsOverview> {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const tomorrow = new Date(today.getTime() + 86400000);
    const tomorrowStr = tomorrow.toISOString().slice(0, 10);

    // 总床位数：统计所有床位记录
    const [{ totalBeds }] = await this.db
      .select({ totalBeds: count() })
      .from(hisBeds);

    // 已占用床位数：状态为 occupied 的床位
    const [{ occupiedBeds }] = await this.db
      .select({ occupiedBeds: count() })
      .from(hisBeds)
      .where(eq(hisBeds.status, 'occupied'));

    // 今日出院人数：状态为 discharged 且出院日期在今天范围内
    const [{ todayDischarges }] = await this.db
      .select({ todayDischarges: count() })
      .from(hisInpatients)
      .where(and(
        eq(hisInpatients.status, 'discharged'),
        sql`${hisInpatients.dischargeDate} >= ${todayStr}::timestamp`,
        sql`${hisInpatients.dischargeDate} < ${tomorrowStr}::timestamp`,
      ));

    // 今日门诊人次：sourceType=outpatient 的收费记录数（含挂号、检查、药品等）
    const [{ todayOutpatientVisits }] = await this.db
      .select({ todayOutpatientVisits: count() })
      .from(hisFeeRecords)
      .where(and(
        eq(hisFeeRecords.sourceType, 'outpatient'),
        sql`${hisFeeRecords.paidAt} >= ${todayStr}::timestamp`,
        sql`${hisFeeRecords.paidAt} < ${tomorrowStr}::timestamp`,
      ));

    // 今日挂号人次：feeType=registration 的收费记录数
    const [{ todayRegistrations }] = await this.db
      .select({ todayRegistrations: count() })
      .from(hisFeeRecords)
      .where(and(
        eq(hisFeeRecords.feeType, 'registration'),
        sql`${hisFeeRecords.paidAt} >= ${todayStr}::timestamp`,
        sql`${hisFeeRecords.paidAt} < ${tomorrowStr}::timestamp`,
      ));

    // 今日总收入：所有已支付收费记录的金额合计
    const [{ todayRev }] = await this.db
      .select({ todayRev: sql<number>`COALESCE(SUM(amount::numeric), 0)` })
      .from(hisFeeRecords)
      .where(and(
        eq(hisFeeRecords.status, 'paid'),
        sql`${hisFeeRecords.paidAt} >= ${todayStr}::timestamp`,
        sql`${hisFeeRecords.paidAt} < ${tomorrowStr}::timestamp`,
      ));

    // 科室收入排行（Top 10）：通过住院记录关联科室，按收入降序
    // 门诊收费无科室关联的不计入科室排行
    const deptRows = await this.db
      .select({
        deptName: hisDepartments.name,
        revenue: sql<number>`COALESCE(SUM(${hisFeeRecords.amount}::numeric), 0)`,
      })
      .from(hisFeeRecords)
      .leftJoin(hisInpatients, eq(hisFeeRecords.inpatientId, hisInpatients.id))
      .leftJoin(hisDepartments, eq(hisInpatients.currentDeptId, hisDepartments.id))
      .where(eq(hisFeeRecords.status, 'paid'))
      .groupBy(hisDepartments.name)
      .orderBy(sql`COALESCE(SUM(${hisFeeRecords.amount}::numeric), 0) DESC`)
      .limit(10);

    // 床位使用率：占用床位 / 总床位 × 100%，保留 1 位小数
    const occupancy = Number(totalBeds) > 0
      ? ((Number(occupiedBeds) / Number(totalBeds)) * 100).toFixed(1) + '%'
      : '0%';

    return {
      todayRegistrations: Number(todayRegistrations),
      todayOutpatientVisits: Number(todayOutpatientVisits),
      todayDischarges: Number(todayDischarges),
      occupiedBeds: Number(occupiedBeds),
      totalBeds: Number(totalBeds),
      bedOccupancyRate: occupancy,
      todayRevenue: Number(todayRev ?? 0),
      deptRevenueRanking: deptRows
        .filter((r) => r.deptName)
        .map((r) => ({ deptName: r.deptName as string, revenue: Number(r.revenue) })),
    };
  }
}
