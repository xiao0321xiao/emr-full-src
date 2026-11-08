import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
  OnModuleInit,
} from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, ilike, or, and, sql, inArray } from 'drizzle-orm';
import {
  patientMaster,
  patientReassignLogs,
  docRecords,
  hisInpatients,
  hisProgressNotes,
  hisDepartments,
  hisBeds,
} from '@server/database/schema';
import type {
  PatientMaster,
  PatientMatchRequest,
  PatientMatchResponse,
  PatientCreateRequest,
  PatientHistoryItem,
  PatientHistoryResponse,
  PatientReassignRequest,
  PatientReassignLog,
  ProgressNoteDetail,
} from '@shared/api.interface';

function extractPostgresErrorCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth += 1) {
    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === 'string') return code;
    current = cause;
  }
  return undefined;
}

const PROGRESS_NOTE_TYPE_NAME_MAP: Record<string, string> = {
  daily_progress: '日常病程记录',
  first_progress: '首次病程记录',
  ward_round: '上级医师查房记录',
  pre_op_summary: '术前小结',
  difficult_case_discussion: '疑难病例讨论记录',
  shift_handover: '交接班记录',
  transfer: '转科记录',
  discharge: '出院记录',
  death: '死亡记录',
  pre_op_discussion: '术前讨论记录',
  post_op_first: '术后首次病程记录',
  consultation: '会诊记录',
  rescue: '抢救记录',
  death_discussion: '死亡病例讨论记录',
};

function getProgressNoteDocName(noteType: string, title: string | null): string {
  if (title && title.trim().length > 0) {
    return title.trim();
  }
  return PROGRESS_NOTE_TYPE_NAME_MAP[noteType] ?? '病程记录';
}

function getProgressNoteDocCategory(_noteType: string): string {
  // 所有病程记录都归到"住院文书"大类
  return '住院文书';
}

const DOC_TYPE_CODE_MAP: Record<string, string> = {
  '入院记录': 'RY01',
  '首次病程记录': 'BY01',
  '日常病程记录': 'BY02',
  '上级医师查房记录': 'BY03',
  '疑难病例讨论记录': 'BY04',
  '术前小结': 'SS01',
  '术前讨论记录': 'SS02',
  '手术记录': 'SS03',
  '术后首次病程记录': 'SS04',
  '麻醉记录': 'MZ01',
  '会诊记录': 'HZ01',
  '转科记录': 'ZK01',
  '出院记录': 'CY01',
  '死亡记录': 'SW01',
  '门诊病历': 'MZ02',
  '急诊病历': 'JZ01',
  '同意书': 'TY01',
  'consent': 'TY01',
  '手术申请': 'SSSQ',
  '检查申请': 'JCSQ',
  '检验申请': 'JYSQ',
  'assessment': 'LB01',
  '量表': 'LB01',
  '病案首页': 'BA01',
  '长期医嘱': 'YZ01',
  '临时医嘱': 'YZ02',
  '体温单': 'TWD1',
  '护理记录': 'HL01',
  '住院证': 'ZYZ1',
};

function getDocTypeCode(docTypeCode: string): string {
  if (/^[A-Z]{2}\d{2}$/.test(docTypeCode)) {
    return docTypeCode;
  }
  for (const [keyword, code] of Object.entries(DOC_TYPE_CODE_MAP)) {
    if (docTypeCode.includes(keyword)) {
      return code;
    }
  }
  return 'QT01';
}

function getDocCategory(docId: string): string {
  const inpatientKeywords = [
    '入院记录', '首次病程记录', '日常病程记录', '上级医师查房记录',
    '疑难病例讨论记录', '术前小结', '术前讨论记录', '手术记录',
    '术后首次病程记录', '麻醉记录', '会诊记录', '转科记录',
    '出院记录', '死亡记录',
  ];
  const outpatientKeywords = ['门诊病历', '急诊病历', '模拟门诊病历'];
  const consentKeywords = ['同意书', 'consent'];
  const surgeryKeywords = ['手术申请'];
  const examKeywords = ['检查申请', '检验申请'];
  const scaleKeywords = ['assessment', '量表'];
  const medicalRecordKeywords = ['病案首页'];
  const orderKeywords = ['长期医嘱', '临时医嘱'];
  const nursingKeywords = ['体温单', '护理记录'];
  const admissionKeywords = ['住院证'];

  if (inpatientKeywords.some((k: string) => docId.includes(k))) return '住院文书';
  if (outpatientKeywords.some((k: string) => docId.includes(k))) return '门诊文书';
  if (consentKeywords.some((k: string) => docId.includes(k))) return '知情同意';
  if (surgeryKeywords.some((k: string) => docId.includes(k))) return '手术麻醉';
  if (examKeywords.some((k: string) => docId.includes(k))) return '检查检验';
  if (scaleKeywords.some((k: string) => docId.includes(k))) return '量表报告';
  if (medicalRecordKeywords.some((k: string) => docId.includes(k))) return '病案首页';
  if (orderKeywords.some((k: string) => docId.includes(k))) return '医嘱单';
  if (nursingKeywords.some((k: string) => docId.includes(k))) return '护理文书';
  if (admissionKeywords.some((k: string) => docId.includes(k))) return '住院证';
  return '其他';
}

@Injectable()
export class PatientService implements OnModuleInit {
  private readonly logger = new Logger(PatientService.name);

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
    private readonly moduleRef: ModuleRef,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      const existing = await this.db
        .select()
        .from(patientMaster)
        .limit(1);
      if (existing.length > 0) {
        return;
      }

      const seedPatients = [
        {
          patientKey: 'P001',
          name: '张三',
          gender: '男',
          age: '45',
          phone: '13800000001',
          inpatientNos: ['ZY2026001'],
          outpatientNos: [],
          extra: { department: '心内科', ward: '', bedNo: '3床', diagnosis: '冠心病 高血压' },
        },
        {
          patientKey: 'P002',
          name: '李四',
          gender: '女',
          age: '62',
          phone: '13800000002',
          inpatientNos: ['ZY2026002'],
          outpatientNos: [],
          extra: { department: '神经内科', ward: '', bedNo: '5床', diagnosis: '脑梗塞' },
        },
        {
          patientKey: 'P003',
          name: '王五',
          gender: '男',
          age: '38',
          phone: '13800000003',
          inpatientNos: ['ZY2026003'],
          outpatientNos: [],
          extra: { department: '骨科', ward: '', bedNo: '12床', diagnosis: '腰椎间盘突出' },
        },
        {
          patientKey: 'P004',
          name: '赵六',
          gender: '女',
          age: '55',
          phone: '13800000004',
          inpatientNos: ['ZY2026004'],
          outpatientNos: [],
          extra: { department: '呼吸内科', ward: '', bedNo: '8床', diagnosis: '慢性阻塞性肺疾病' },
        },
        {
          patientKey: 'P005',
          name: '孙七',
          gender: '男',
          age: '70',
          phone: '13800000005',
          inpatientNos: ['ZY2026005'],
          outpatientNos: [],
          extra: { department: '心内科', ward: '', bedNo: '2床', diagnosis: '心力衰竭' },
        },
        {
          patientKey: 'P006',
          name: '周八',
          gender: '男',
          age: '30',
          phone: '13800000006',
          inpatientNos: [],
          outpatientNos: ['MZ2026001'],
          extra: { department: '皮肤科', ward: '', bedNo: '', diagnosis: '湿疹' },
        },
        {
          patientKey: 'P007',
          name: '吴九',
          gender: '女',
          age: '28',
          phone: '13800000007',
          inpatientNos: [],
          outpatientNos: ['MZ2026002'],
          extra: { department: '妇科', ward: '', bedNo: '', diagnosis: '月经不调' },
        },
        {
          patientKey: 'P008',
          name: '郑十',
          gender: '男',
          age: '42',
          phone: '13800000008',
          inpatientNos: [],
          outpatientNos: ['MZ2026003'],
          extra: { department: '消化内科', ward: '', bedNo: '', diagnosis: '慢性胃炎' },
        },
        {
          patientKey: 'P009',
          name: '钱十一',
          gender: '女',
          age: '50',
          phone: '13800000009',
          inpatientNos: [],
          outpatientNos: ['MZ2026004'],
          extra: { department: '内分泌科', ward: '', bedNo: '', diagnosis: '2型糖尿病' },
        },
        {
          patientKey: 'P010',
          name: '陈十二',
          gender: '男',
          age: '35',
          phone: '13800000010',
          inpatientNos: [],
          outpatientNos: ['MZ2026005'],
          extra: { department: '眼科', ward: '', bedNo: '', diagnosis: '干眼症' },
        },
      ];

      await this.db.insert(patientMaster).values(seedPatients);
      this.logger.log(`已 seed ${seedPatients.length} 条示例患者数据`);
    } catch (error: unknown) {
      this.logger.warn(
        `seed 患者数据失败: ${(error as Error).message}`,
      );
    }
  }

  private getHisService(): any {
    const { HisService } = require('../his/his.service');
    return this.moduleRef.get(HisService, { strict: false });
  }

  async matchPatient(dto: PatientMatchRequest): Promise<PatientMatchResponse> {
    // 1. 身份证号精确匹配
    if (dto.idCard) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(eq(patientMaster.idCard, dto.idCard))
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '身份证号匹配',
        };
      }
    }

    // 2. 门诊号匹配
    if (dto.outpatientNo) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(sql`${patientMaster.outpatientNos} @> ARRAY[${dto.outpatientNo}]::text[]`)
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '门诊号匹配',
        };
      }
    }

    // 3. 住院号匹配
    if (dto.inpatientNo) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(sql`${patientMaster.inpatientNos} @> ARRAY[${dto.inpatientNo}]::text[]`)
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '住院号匹配',
        };
      }
    }

    // 4. 手机号精确匹配
    if (dto.phone) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(eq(patientMaster.phone, dto.phone))
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '手机号匹配',
        };
      }
    }

    // 5. 姓名+性别+年龄同时匹配
    if (dto.name && dto.gender && dto.age) {
      const [row] = await this.db
        .select()
        .from(patientMaster)
        .where(
          and(
            eq(patientMaster.name, dto.name),
            eq(patientMaster.gender, dto.gender),
            eq(patientMaster.age, dto.age),
          ),
        )
        .limit(1);
      if (row) {
        return {
          patient: this.toPatientMaster(row),
          matched: true,
          matchReason: '姓名+性别+年龄匹配',
        };
      }
    }

    return { patient: null, matched: false, matchReason: '' };
  }

  async createPatient(dto: PatientCreateRequest): Promise<PatientMaster> {
    const matchResult = await this.matchPatient(dto);

    if (matchResult.matched && matchResult.patient) {
      // 合并更新
      const existing = matchResult.patient;
      const patch: Record<string, unknown> = {};

      if (dto.name) patch.name = dto.name;
      if (dto.gender) patch.gender = dto.gender;
      if (dto.age) patch.age = dto.age;
      if (dto.phone) patch.phone = dto.phone;
      if (dto.email) patch.email = dto.email;
      if (dto.idCard) patch.idCard = dto.idCard;

      // 合并门诊号
      if (dto.outpatientNo && !existing.outpatientNos.includes(dto.outpatientNo)) {
        const newOutpatientNos = [...existing.outpatientNos, dto.outpatientNo];
        patch.outpatientNos = newOutpatientNos;
      }

      // 合并住院号
      if (dto.inpatientNo && !existing.inpatientNos.includes(dto.inpatientNo)) {
        const newInpatientNos = [...existing.inpatientNos, dto.inpatientNo];
        patch.inpatientNos = newInpatientNos;
      }

      let resultPatient: PatientMaster = existing;
      if (Object.keys(patch).length > 0) {
        patch.updatedAt = new Date();
        const [updated] = await this.db
          .update(patientMaster)
          .set(patch)
          .where(eq(patientMaster.patientKey, existing.patientKey))
          .returning();
        resultPatient = this.toPatientMaster(updated);
      }

      // 反向同步到 his_patients（失败不阻塞主流程）
      this.syncToHisPatients(resultPatient, dto);

      return resultPatient;
    }

    // 新建记录
    const patientKey = this.generatePatientKey();
    let createdPatient: PatientMaster;
    try {
      const [row] = await this.db
        .insert(patientMaster)
        .values({
          patientKey,
          name: dto.name,
          gender: dto.gender ?? null,
          age: dto.age ?? null,
          phone: dto.phone ?? null,
          email: dto.email ?? null,
          idCard: dto.idCard ?? null,
          outpatientNos: dto.outpatientNo ? [dto.outpatientNo] : [],
          inpatientNos: dto.inpatientNo ? [dto.inpatientNo] : [],
          extra: null,
        })
        .returning();
      createdPatient = this.toPatientMaster(row);
    } catch (error: unknown) {
      const code = extractPostgresErrorCode(error);
      if (code === '23505') {
        // 唯一冲突，重试一次匹配
        const retryResult = await this.matchPatient(dto);
        if (retryResult.matched && retryResult.patient) {
          this.syncToHisPatients(retryResult.patient, dto);
          return retryResult.patient;
        }
        throw new ConflictException('患者主索引创建冲突');
      }
      throw error;
    }

    // 反向同步到 his_patients（失败不阻塞主流程）
    this.syncToHisPatients(createdPatient, dto);

    return createdPatient;
  }

  private syncToHisPatients(patient: PatientMaster, dto: PatientCreateRequest): void {
    void (async () => {
      try {
        const patientNo = patient.outpatientNos[0] || `MZ${Date.now()}`;
        await this.getHisService().syncPatientFromMaster({
          patientNo,
          name: patient.name,
          gender: patient.gender,
          age: patient.age,
          phone: patient.phone,
          email: patient.email,
          idCard: patient.idCard,
          patientType: 'outpatient',
          status: 'active',
        });
      } catch (syncErr: unknown) {
        this.logger.warn(
          `反向同步患者到 HIS 失败（patientKey=${patient.patientKey}）: ${(syncErr as Error).message}`,
        );
      }
    })();
  }

  async updatePatientEmail(patientKey: string, email: string): Promise<PatientMaster> {
    // 校验患者存在
    const patient = await this.getPatient(patientKey);

    // 简单邮箱格式校验
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new BadRequestException('邮箱格式不正确');
    }

    const [updated] = await this.db
      .update(patientMaster)
      .set({ email, updatedAt: new Date() })
      .where(eq(patientMaster.patientKey, patientKey))
      .returning();

    if (!updated) {
      throw new NotFoundException('患者不存在');
    }

    return this.toPatientMaster(updated);
  }

  async getPatient(patientKey: string): Promise<PatientMaster> {
    const [row] = await this.db
      .select()
      .from(patientMaster)
      .where(eq(patientMaster.patientKey, patientKey))
      .limit(1);
    if (!row) {
      throw new NotFoundException('患者不存在');
    }
    return this.toPatientMaster(row);
  }

  async searchPatients(keyword: string, limit = 50): Promise<PatientMaster[]> {
    const safeLimit = Math.min(100, Math.max(1, limit));
    const trimmed = keyword?.trim() ?? '';

    if (!trimmed) {
      const rows = await this.db
        .select()
        .from(patientMaster)
        .orderBy(desc(patientMaster.updatedAt))
        .limit(safeLimit);
      return rows.map((row) => this.toPatientMaster(row));
    }

    const pattern = `%${trimmed}%`;
    const rows = await this.db
      .select()
      .from(patientMaster)
      .where(
        or(
          ilike(patientMaster.name, pattern),
          ilike(patientMaster.patientKey, pattern),
          ilike(patientMaster.phone, pattern),
          ilike(patientMaster.idCard, pattern),
          sql`array_to_string(${patientMaster.outpatientNos}, ',') ilike ${pattern}`,
          sql`array_to_string(${patientMaster.inpatientNos}, ',') ilike ${pattern}`,
          sql`${patientMaster.extra}->>'diagnosis' ilike ${pattern}`,
          sql`${patientMaster.extra}->>'department' ilike ${pattern}`,
        ),
      )
      .orderBy(desc(patientMaster.updatedAt))
      .limit(safeLimit);

    return rows.map((row) => this.toPatientMaster(row));
  }

  async getPatientHistory(patientKey: string): Promise<PatientHistoryResponse> {
    const patient = await this.getPatient(patientKey);

    // 1. 查询 doc_records 文书记录
    // 按 patientKey 全等 OR 门诊号/住院号/姓名匹配，确保捞到该患者全部历史
    const allPatientNos = [
      ...(patient.outpatientNos || []),
      ...(patient.inpatientNos || []),
    ];
    const namePattern = `%${patient.name}%`;

    const identityOrs = [eq(docRecords.patientKey, patientKey)];

    if (allPatientNos.length > 0) {
      for (const no of allPatientNos) {
        const noPattern = `%${no}%`;
        identityOrs.push(
          sql`${docRecords.formData}->>'outpatientNo' ILIKE ${noPattern}`,
        );
        identityOrs.push(
          sql`${docRecords.formData}->>'inpatientNo' ILIKE ${noPattern}`,
        );
        identityOrs.push(
          sql`${docRecords.formData}->>'recordNo' ILIKE ${noPattern}`,
        );
      }
    }
    identityOrs.push(ilike(docRecords.patientName, namePattern));

    const docRows = await this.db
      .select()
      .from(docRecords)
      .where(
        and(
          or(...identityOrs),
          sql`${docRecords.status} != 'draft'`,
          sql`${docRecords.formData} is not null`,
          sql`${docRecords.formData} != '{}'::jsonb`,
        ),
      )
      .orderBy(desc(docRecords.updatedAt));

    const docItems: PatientHistoryItem[] = docRows.map((row) => ({
      id: row.id,
      docId: row.docId,
      docName: row.docName,
      docCategory: getDocCategory(row.docName),
      mrNo: row.mrNo ?? undefined,
      patientName: row.patientName ?? undefined,
      doctorName: row.doctorName ?? undefined,
      status: row.status,
      pageCount: 1,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));

    // 2. 查询 HIS 病程记录（通过 inpatientNos → his_inpatients → his_progress_notes）
    const progressItems: PatientHistoryItem[] = [];
    if (patient.inpatientNos.length > 0) {
      // 先查 his_inpatients 拿到 id 列表
      const inpatientRows = await this.db
        .select({ id: hisInpatients.id, inpatientNo: hisInpatients.inpatientNo })
        .from(hisInpatients)
        .where(inArray(hisInpatients.inpatientNo, patient.inpatientNos));

      const inpatientIds: string[] = inpatientRows.map((row) => row.id);
      if (inpatientIds.length > 0) {
        // 再查 his_progress_notes
        const noteRows = await this.db
          .select()
          .from(hisProgressNotes)
          .where(inArray(hisProgressNotes.inpatientId, inpatientIds))
          .orderBy(desc(hisProgressNotes.updatedAt));

        for (const note of noteRows) {
          progressItems.push({
            id: `progress-${note.id}`,
            docId: note.noteType,
            docName: getProgressNoteDocName(note.noteType, note.title),
            docCategory: getProgressNoteDocCategory(note.noteType),
            mrNo: undefined,
            patientName: patient.name,
            doctorName: note.doctorName ?? undefined,
            status: 'saved',
            pageCount: 1,
            createdAt: note.noteTime.toISOString(),
            updatedAt: note.updatedAt.toISOString(),
          });
        }
      }
    }

    // 3. 合并并按 updatedAt 倒序统一排序
    const allItems: PatientHistoryItem[] = [...docItems, ...progressItems];
    allItems.sort((a: PatientHistoryItem, b: PatientHistoryItem) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    return { patient, items: allItems };
  }

  async getProgressNoteDetail(progressId: string): Promise<ProgressNoteDetail> {
    // 去掉 progress- 前缀得到 uuid
    const rawUuid: string = progressId.startsWith('progress-')
      ? progressId.slice('progress-'.length)
      : progressId;

    // UUID 格式校验（8-4-4-4-12 位十六进制）
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(rawUuid)) {
      throw new NotFoundException('病程记录不存在');
    }
    const uuid: string = rawUuid;

    // 1. 查询病程记录
    const [noteRow] = await this.db
      .select()
      .from(hisProgressNotes)
      .where(eq(hisProgressNotes.id, uuid))
      .limit(1);
    if (!noteRow) {
      throw new NotFoundException('病程记录不存在');
    }

    // 2. 查询住院信息
    const [inpatientRow] = await this.db
      .select()
      .from(hisInpatients)
      .where(eq(hisInpatients.id, noteRow.inpatientId))
      .limit(1);
    if (!inpatientRow) {
      throw new NotFoundException('关联住院记录不存在');
    }

    // 3. 查询科室名称
    let deptName: string | undefined;
    if (inpatientRow.currentDeptId) {
      const [deptRow] = await this.db
        .select({ name: hisDepartments.name })
        .from(hisDepartments)
        .where(eq(hisDepartments.id, inpatientRow.currentDeptId))
        .limit(1);
      deptName = deptRow?.name ?? undefined;
    }

    // 4. 查询床位信息（bedNo + ward）
    let bedNoVal: string | undefined;
    let wardVal: string | undefined;
    if (inpatientRow.bedId) {
      const [bedRow] = await this.db
        .select({ bedNo: hisBeds.bedNo, ward: hisBeds.ward })
        .from(hisBeds)
        .where(eq(hisBeds.id, inpatientRow.bedId))
        .limit(1);
      if (bedRow) {
        bedNoVal = bedRow.bedNo ?? undefined;
        wardVal = bedRow.ward ?? undefined;
      }
    }

    const titleVal: string = noteRow.title
      ? noteRow.title
      : getProgressNoteDocName(noteRow.noteType, null);

    return {
      id: `progress-${noteRow.id}`,
      noteType: noteRow.noteType,
      title: titleVal,
      content: noteRow.content,
      doctorName: noteRow.doctorName ?? undefined,
      noteTime: noteRow.noteTime.toISOString(),
      createdAt: noteRow.createdAt.toISOString(),
      updatedAt: noteRow.updatedAt.toISOString(),
      patientName: inpatientRow.patientName,
      gender: inpatientRow.gender ?? undefined,
      age: inpatientRow.age ?? undefined,
      inpatientNo: inpatientRow.inpatientNo,
      department: deptName,
      ward: wardVal,
      bedNo: bedNoVal,
      admissionDate: inpatientRow.admissionDate
        ? inpatientRow.admissionDate.toISOString()
        : undefined,
    };
  }

  async generateMrNo(docTypeCode: string): Promise<string> {
    const typeCode = getDocTypeCode(docTypeCode);
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}${mm}${dd}`;
    const prefix = `MR-${typeCode}-${dateStr}-`;
    const pattern = `${prefix}%`;

    const rows = await this.db
      .select({ mrNo: docRecords.mrNo })
      .from(docRecords)
      .where(sql`${docRecords.mrNo} like ${pattern}`)
      .orderBy(desc(docRecords.mrNo))
      .limit(1);

    let seq = 1;
    if (rows.length > 0 && rows[0].mrNo) {
      const lastSeqStr = rows[0].mrNo.slice(prefix.length);
      const lastSeq = parseInt(lastSeqStr, 10);
      if (!isNaN(lastSeq)) {
        seq = lastSeq + 1;
      }
    }

    const seqStr = String(seq).padStart(4, '0');
    return `${prefix}${seqStr}`;
  }

  async reassignPatient(dto: PatientReassignRequest, operator?: string): Promise<void> {
    if (dto.oldPatientKey === dto.newPatientKey) {
      throw new BadRequestException('新患者与原患者相同，无需改绑');
    }

    await this.db.transaction(async (tx) => {
      // 校验两个 patientKey 都存在
      const [oldPatient] = await tx
        .select({ patientKey: patientMaster.patientKey })
        .from(patientMaster)
        .where(eq(patientMaster.patientKey, dto.oldPatientKey))
        .limit(1);
      if (!oldPatient) {
        throw new NotFoundException('原患者不存在');
      }

      const [newPatient] = await tx
        .select({ patientKey: patientMaster.patientKey })
        .from(patientMaster)
        .where(eq(patientMaster.patientKey, dto.newPatientKey))
        .limit(1);
      if (!newPatient) {
        throw new NotFoundException('新患者不存在');
      }

      // 查出 doc_records 记录
      const [record] = await tx
        .select()
        .from(docRecords)
        .where(eq(docRecords.id, dto.recordId))
        .limit(1);
      if (!record) {
        throw new NotFoundException('文书记录不存在');
      }

      // 更新 doc_records.patient_key
      const updated = await tx
        .update(docRecords)
        .set({
          patientKey: dto.newPatientKey,
          updatedAt: new Date(),
        })
        .where(eq(docRecords.id, dto.recordId))
        .returning({ id: docRecords.id });
      if (updated.length === 0) {
        throw new NotFoundException('文书记录更新失败');
      }

      // 写入 patient_reassign_logs
      await tx.insert(patientReassignLogs).values({
        recordId: dto.recordId,
        docId: record.docId,
        docName: record.docName,
        oldPatientKey: dto.oldPatientKey,
        newPatientKey: dto.newPatientKey,
        operator: operator ?? null,
        remark: dto.remark ?? null,
      });
    });
  }

  async listReassignLogs(recordId?: string): Promise<PatientReassignLog[]> {
    const rows = recordId
      ? await this.db
          .select()
          .from(patientReassignLogs)
          .where(eq(patientReassignLogs.recordId, recordId))
          .orderBy(desc(patientReassignLogs.createdAt))
      : await this.db
          .select()
          .from(patientReassignLogs)
          .orderBy(desc(patientReassignLogs.createdAt));

    return rows.map((row) => ({
      id: row.id,
      recordId: row.recordId,
      docId: row.docId ?? undefined,
      docName: row.docName ?? undefined,
      oldPatientKey: row.oldPatientKey,
      newPatientKey: row.newPatientKey,
      operator: row.operator ?? undefined,
      remark: row.remark ?? undefined,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  private generatePatientKey(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `P${timestamp}${random}`;
  }

  private toPatientMaster(row: typeof patientMaster.$inferSelect): PatientMaster {
    return {
      id: row.id,
      patientKey: row.patientKey,
      name: row.name,
      gender: row.gender ?? undefined,
      age: row.age ?? undefined,
      phone: row.phone ?? undefined,
      email: row.email ?? undefined,
      idCard: row.idCard ?? undefined,
      outpatientNos: row.outpatientNos ?? [],
      inpatientNos: row.inpatientNos ?? [],
      extra: row.extra ? (row.extra as Record<string, unknown>) : undefined,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
