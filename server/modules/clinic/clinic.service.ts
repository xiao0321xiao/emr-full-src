import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, or, ilike, count, inArray, sql } from 'drizzle-orm';
import { clinicRecords, hisPatients, hisExaminationRequests } from '@server/database/schema';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListParams,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsResponse,
  ClinicSpecialtyExamItem,
  PatientSearchResponse,
} from '@shared/api.interface';

@Injectable()
export class ClinicService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async onModuleInit(): Promise<void> {
    // 幂等加列：preliminary_impressions jsonb
    // 说明：schema.ts 由 codegen 自动生成，待 lark-cli 执行 DDL 后会自动刷新；
    // 此处通过 raw sql 兜底，确保即使 schema 未刷新也能正常写入。
    try {
      await this.db.execute(sql`
        ALTER TABLE clinic_records
        ADD COLUMN IF NOT EXISTS preliminary_impressions jsonb DEFAULT '[]'::jsonb
      `);
    } catch (err) {
      // 列已存在或权限不足时静默跳过，不影响启动
    }

    // 幂等加列：auxiliary_exam_specialty_exams jsonb（专科检查项目）
    try {
      await this.db.execute(sql`
        ALTER TABLE clinic_records
        ADD COLUMN IF NOT EXISTS auxiliary_exam_specialty_exams jsonb DEFAULT '[]'::jsonb
      `);
    } catch (err) {
      // 列已存在或权限不足时静默跳过，不影响启动
    }

    // 幂等种子数据：登记号 MZ202611017329 门诊病历（精神科+肛肠科联合就诊）
    try {
      await this.seedDemoRecordMZ202611017329();
    } catch (err) {
      // 种子数据写入失败不影响启动
    }
  }

  /**
   * 幂等种子：向 his_patients 写入示例患者 + 向 clinic_records 写入完整门诊病历
   * 仅当 record_no = 'MZ202611017329' 不存在时执行。
   */
  private async seedDemoRecordMZ202611017329(): Promise<void> {
    const RECORD_NO = 'MZ202611017329';
    const PATIENT_NO = 'MZ202611017329';

    // 检查病历是否已存在
    const existing = await this.db
      .select({ id: clinicRecords.id })
      .from(clinicRecords)
      .where(eq(clinicRecords.recordNo, RECORD_NO));
    if (existing.length > 0) return;

    // 1. 确保患者存在（his_patients）
    const existingPatient = await this.db
      .select({ id: hisPatients.id })
      .from(hisPatients)
      .where(eq(hisPatients.patientNo, PATIENT_NO));

    if (existingPatient.length === 0) {
      await this.db.insert(hisPatients).values({
        patientNo: PATIENT_NO,
        name: '张某某',
        gender: '男',
        age: '28',
        phone: '13800000000',
        idCard: '',
        address: '',
        patientType: 'outpatient',
        status: 'active',
        department: '精神科/肛肠科',
        diagnosis: '强迫性性行为障碍；肛周疾病待查',
      } as typeof hisPatients.$inferInsert);
    }

    // 2. 写入完整门诊病历
    const diagnoses: object[] = [
      {
        diseaseKey: 'compulsive-sexual-behavior-disorder',
        displayName: '强迫性性行为障碍（过度色情观看）',
        severity: '中度',
        icd10: 'F63.8',
        icd11: '6C72.0',
        isSuspected: false,
      },
      {
        diseaseKey: 'anal-fissure',
        displayName: '肛周疾病/肛裂待查',
        icd10: 'K60.2',
        icd11: 'DB50.2',
        isSuspected: true,
      },
      {
        diseaseKey: 'micropenis',
        displayName: '小阴茎',
        icd10: 'N48.3',
        icd11: 'GB01',
        isSuspected: false,
      },
      {
        diseaseKey: 'balanoposthitis',
        displayName: '包皮龟头炎',
        icd10: 'N48.1',
        icd11: 'GB00.1',
        isSuspected: false,
      },
      {
        diseaseKey: 'insomnia',
        displayName: '失眠',
        icd10: 'F51.0',
        icd11: '7A00',
        isSuspected: false,
      },
      {
        diseaseKey: 'emotional-instability',
        displayName: '情绪不稳定',
        icd10: 'R45.8',
        icd11: 'MB24.1',
        isSuspected: false,
      },
    ];

    const prescriptions: object[] = [
      {
        drugKey: 'compound-carrageenan-suppository',
        drugName: '复方角菜酸酯栓（太宁栓）',
        form: '栓剂',
        specLabel: '3.4g/枚',
        dosage: '3.4g',
        frequency: '每日2次',
        route: '塞肛',
        usage: '每次1枚，塞入肛门内约2cm处',
        durationDays: 7,
        quantity: 14,
        remark: '用于肛周黏膜修复、止痛消肿',
      },
      {
        drugKey: 'kangfuxin-solution',
        drugName: '康复新液',
        form: '溶液剂',
        specLabel: '100ml/瓶',
        dosage: '10ml',
        frequency: '每日3次',
        route: '口服',
        usage: '口服；或稀释后坐浴外用',
        durationDays: 14,
        quantity: 3,
        remark: '黏膜修复，注意用法说明（口服或坐浴稀释外用）',
      },
      {
        drugKey: 'cefixime-capsule',
        drugName: '头孢克肟胶囊',
        form: '胶囊剂',
        specLabel: '0.1g/粒',
        dosage: '0.1g',
        frequency: '每日2次',
        route: '口服',
        usage: '饭后服用',
        durationDays: 5,
        quantity: 10,
        remark: '预防感染（肛周手术后/破损时）',
      },
      {
        drugKey: 'metronidazole-tablet',
        drugName: '甲硝唑片',
        form: '片剂',
        specLabel: '0.2g/片',
        dosage: '0.4g',
        frequency: '每日3次',
        route: '口服',
        usage: '饭后服用，服药期间及停药后7天禁酒',
        durationDays: 7,
        quantity: 42,
        remark: '抗厌氧菌/滴虫感染',
      },
      {
        drugKey: 'lactulose-solution',
        drugName: '乳果糖口服溶液',
        form: '口服溶液',
        specLabel: '100ml/瓶',
        dosage: '15ml',
        frequency: '每晚1次',
        route: '口服',
        usage: '睡前服用',
        durationDays: 14,
        quantity: 2,
        remark: '软化大便，避免排便用力损伤肛周',
      },
      {
        drugKey: 'ibuprofen-sustained-release',
        drugName: '布洛芬缓释胶囊',
        form: '缓释胶囊',
        specLabel: '0.3g/粒',
        dosage: '0.3g',
        frequency: '每日2次',
        route: '口服',
        usage: '饭后服用，按需使用',
        durationDays: 3,
        quantity: 6,
        remark: '止痛（按需使用，饭后服）',
      },
      {
        drugKey: 'potassium-permanganate-solution',
        drugName: '高锰酸钾溶液（1:5000）',
        form: '外用溶液',
        specLabel: '外用',
        dosage: '适量',
        frequency: '每日2次',
        route: '坐浴',
        usage: '温水稀释至1:5000（淡粉红色），坐浴每次15分钟',
        durationDays: 7,
        quantity: 1,
        remark: '肛周清洁消毒（包皮龟头炎+肛周护理）',
      },
      {
        drugKey: 'mupirocin-ointment',
        drugName: '莫匹罗星软膏',
        form: '软膏剂',
        specLabel: '2%',
        dosage: '适量',
        frequency: '每日2次',
        route: '外涂',
        usage: '取适量涂于患处',
        durationDays: 7,
        quantity: 1,
        remark: '包皮龟头炎/肛周皮肤感染外用',
      },
      {
        drugKey: 'clotrimazole-cream',
        drugName: '克霉唑乳膏',
        form: '乳膏剂',
        specLabel: '1%',
        dosage: '适量',
        frequency: '每日2次',
        route: '外涂',
        usage: '取适量涂于患处',
        durationDays: 14,
        quantity: 1,
        remark: '真菌感染外用',
      },
      {
        drugKey: 'sertraline-hydrochloride',
        drugName: '盐酸舍曲林片',
        form: '片剂',
        specLabel: '50mg/片',
        dosage: '50mg',
        frequency: '每日1次（逐渐加量至100mg）',
        route: '口服',
        usage: '★精神科处方药物，需专科评估后使用，起始50mg/日，酌情加量至100mg/日',
        durationDays: 30,
        quantity: 30,
        remark: '★精神科处方药物，需专科评估后使用，用于强迫性性行为症状控制',
      },
      {
        drugKey: 'fluvoxamine-maleate',
        drugName: '马来酸氟伏沙明片',
        form: '片剂',
        specLabel: '50mg/片',
        dosage: '50mg',
        frequency: '每晚1次',
        route: '口服',
        usage: '★精神科处方药物，需专科评估后使用（备选，与舍曲林二选一）',
        durationDays: 30,
        quantity: 30,
        remark: '★精神科处方药物，需专科评估后使用，用于强迫症状+改善睡眠（备选）',
      },
      {
        drugKey: 'dexzopiclone-tablet',
        drugName: '右佐匹克隆片',
        form: '片剂',
        specLabel: '3mg/片',
        dosage: '3mg',
        frequency: '每晚1次',
        route: '口服',
        usage: '睡前服用，按需使用',
        durationDays: 7,
        quantity: 7,
        remark: '改善睡眠，非苯二氮䓬类',
      },
      {
        drugKey: 'testosterone-undecanoate',
        drugName: '十一酸睾酮胶丸',
        form: '胶丸',
        specLabel: '40mg/粒',
        dosage: '40mg',
        frequency: '每日3次',
        route: '口服',
        usage: '内分泌科会诊后使用，需监测激素水平',
        durationDays: 30,
        quantity: 90,
        remark: '小阴茎内分泌评估后使用，需监测激素水平',
      },
      {
        drugKey: 'hcg-injection',
        drugName: '注射用绒促性素（HCG）',
        form: '注射剂',
        specLabel: '1000U/支',
        dosage: '1000U',
        frequency: '每周2次',
        route: '肌内注射',
        usage: '内分泌科指导下使用',
        durationDays: 30,
        quantity: 8,
        remark: '小阴茎/性腺功能低下治疗，需严格内分泌科/男科评估',
      },
    ];

    const treatmentPlan: object[] = [
      {
        key: 'surgery-anal-fissure',
        name: '肛周疾病保守治疗为主',
        type: 'surgery' as const,
        details:
          '目前以保守治疗为主（坐浴+外用药+软化大便）。如保守治疗无效、肛裂反复不愈或合并肛瘘/脓肿，建议肛肠科评估后行相应手术治疗（如肛裂切除术、肛瘘切除术等）。',
      },
      {
        key: 'surgery-micropenis',
        name: '小阴茎病因学检查及治疗',
        type: 'surgery' as const,
        details:
          '建议先行病因学检查（性激素、染色体、垂体影像等），根据病因针对性治疗（内分泌治疗优先）。如内分泌治疗效果不佳且患者有强烈诉求，可在整形外科/男科评估后考虑阴茎延长术、阴茎增粗术，需充分告知手术风险和预期效果。',
      },
      {
        key: 'surgery-circumcision',
        name: '包皮环切术（炎症控制后）',
        type: 'surgery' as const,
        details:
          '包皮龟头炎：炎症控制后，如存在包茎或包皮过长反复感染，建议行包皮环切术。',
      },
      {
        key: 'medication-plan',
        name: '药物治疗方案',
        type: 'general' as const,
        details:
          '见处方明细。精神科药物（舍曲林/氟伏沙明/右佐匹克隆）必须经精神科专科评估后开具处方，不得自行用药。内分泌药物（十一酸睾酮、HCG）需内分泌科/男科指导使用。',
      },
    ];

    const auxiliaryExam = [
      '[检验科]',
      '血常规（五分类）：',
      '凝血功能四项（PT、APTT、TT、FIB）：',
      '肝肾功能（ALT、AST、BUN、Cr）：',
      '传染病四项（乙肝、丙肝、梅毒、HIV）：',
      '性激素六项（T、LH、FSH、E2、PRL、P）：',
      '甲状腺功能（TSH、FT3、FT4）：',
      '染色体核型分析 + Y染色体微缺失：',
      '',
      '[影像/检查科]',
      '阴茎海绵体血流多普勒超声：',
      '肛门镜检查：',
      '盆腔CT（必要时）：',
      '',
      '[精神心理科]',
      '精神科量表评估（强迫量表、性成瘾量表、抑郁焦虑量表、睡眠质量量表）：',
      '脑电图+头颅CT/MRI（必要时，排除器质性精神症状）：',
    ].join('\n');

    const nonDrugTreatment =
      '1. 高锰酸钾溶液坐浴，每日2次，每次15分钟\n' +
      '2. 肛周局部清洁护理，保持干燥\n' +
      '3. 认知行为治疗（CBT）：建议每周1次精神心理科系统心理治疗\n' +
      '4. 行为激活：制定规律作息，增加运动、社交、兴趣爱好等健康替代行为\n' +
      '5. 环境控制：安装网络过滤软件，减少接触诱因；睡前1小时不使用电子设备';

    const healthEducation =
      '### 一、过度色情观看行为系统干预方案\n' +
      '1. 认知行为治疗（CBT）：建议每周1次精神心理科系统心理治疗，识别和调整触发因素，建立健康应对策略。\n' +
      '2. 行为激活：制定规律作息，增加运动、社交、兴趣爱好等健康替代行为，减少独处时间。\n' +
      '3. 环境控制：安装网络过滤软件，减少接触诱因；睡前1小时不使用电子设备。\n' +
      '4. 支持系统：鼓励向信任的家人/朋友倾诉，必要时加入支持性团体。\n' +
      '5. 药物辅助：SSRI类药物（舍曲林/氟伏沙明）可辅助减少冲动行为，需精神科评估。\n' +
      '\n' +
      '### 二、生活护理\n' +
      '1. 饮食清淡，忌辛辣刺激食物，多饮水，多吃蔬菜水果，保持大便通畅。\n' +
      '2. 肛周每日温水坐浴1-2次，每次15分钟，保持局部清洁干燥。\n' +
      '3. 规律作息，避免熬夜，适度运动（慢跑、游泳等）。\n' +
      '4. 穿着宽松透气内裤，避免久坐。\n' +
      '5. 包皮龟头炎期间暂停性生活，治愈后注意性生活卫生。\n' +
      '\n' +
      '### 三、危险预警 / 急诊指征（出现以下情况立即就医）\n' +
      '1. 肛周大量出血不止（出血量多、持续滴血）\n' +
      '2. 剧烈腹痛伴恶心呕吐、发热\n' +
      '3. 发热寒战（体温≥38.5℃），伴肛门肿胀剧痛——警惕直肠穿孔、肛周脓肿\n' +
      '4. 情绪低落、自罪自责、出现消极念头——需立即精神科急诊就诊\n' +
      '5. 阴茎异常勃起超过4小时——立即急诊处理\n' +
      '\n' +
      '### 四、随访建议\n' +
      '• 1周后门诊复诊，评估肛周症状改善情况\n' +
      '• 2周后精神科复诊，评估强迫性性行为症状及睡眠改善情况\n' +
      '• 检查结果回报后门诊复诊解读\n' +
      '• 如有病情变化随时就诊';

    const physicalExam = {
      consciousness: ['清醒'],
      consciousnessNotes: '',
      orientation: ['定向力完整'],
      orientationNotes: '',
      perception: [],
      perceptionNotes: '',
      thinking: ['思维连贯'],
      thinkingNotes: '存在强迫性思维，围绕性相关内容反复思虑',
      emotion: ['焦虑'],
      emotionNotes: '情绪不稳定，焦虑明显，偶有低落',
      cognition: ['注意力集中'],
      cognitionNotes: '自知力存在',
      behavior: [],
      behaviorNotes: '无冲动怪异行为，行为克制',
      general:
        'T: 36.5℃, P: 78次/分, R: 18次/分, BP: 120/80mmHg。发育正常，营养中等，神志清楚，精神可，自主体位，查体合作。',
      notes:
        '肛门直肠指检：肛周皮肤可见潮红，触痛明显，未见明显肿物脱出，指检因疼痛欠配合。直肠腔内未及明显异常。阴茎查体：包皮过长，龟头可见轻度红肿，无明显溃疡及赘生物。',
      customSpecialtyExams: [
        { id: '1', category: '专科检查', name: '肛门直肠指检', result: '肛周皮肤潮红，触痛明显，未见明显肿物脱出' },
        { id: '2', category: '专科检查', name: '外生殖器检查', result: '包皮过长，龟头轻度红肿，无溃疡及赘生物' },
      ],
    };

    await this.db.insert(clinicRecords).values({
      recordNo: RECORD_NO,
      patientName: '张某某',
      gender: '男',
      age: '28',
      phone: '13800000000',
      department: 'psychiatry,proctology',
      visitDate: '2026-11-01',
      chiefComplaint: '肛周疼痛不适伴过度色情观看行为控制困难数月',
      presentIllness:
        '患者数月前无明显诱因出现肛周疼痛不适，排便时加重，伴局部瘙痒感，自行外用药物效果不佳。同时患者诉近半年来过度色情观看行为逐渐加重，难以自控，每日花费大量时间浏览色情内容，已影响正常工作、学习及社交，事后常感自责、焦虑，但无法控制冲动。夜间睡眠差，入睡困难，情绪不稳定。为求进一步诊治来院就诊。自发病以来，饮食尚可，大小便基本正常，体重无明显变化。',
      pastHistory:
        '既往体健，否认高血压、糖尿病、心脏病等慢性病史。否认肝炎、结核等传染病史。否认手术、外伤史。否认食物、药物过敏史。预防接种史随社会。',
      personalHistory:
        '生于原籍，久居本地，无疫区旅居史。无烟酒嗜好。作息不规律，经常熬夜。未婚。',
      familyHistory:
        '父母体健，否认家族性遗传病史，否认家族中精神疾病史。',
      physicalExam: JSON.stringify(physicalExam),
      auxiliaryExam,
      diagnoses: JSON.stringify(diagnoses),
      treatmentPlan: JSON.stringify(treatmentPlan),
      nonDrugTreatment,
      healthEducation,
      prescriptions: JSON.stringify(prescriptions),
      doctorName: '乐可',
      signatureHidden: [],
    } as typeof clinicRecords.$inferInsert);
  }

  /** 对 varchar 字段做静默截断，防止超长导致 500 */
  private truncateVarchar(value: string | undefined | null, max: number): string | undefined {
    if (value == null) return undefined;
    return value.slice(0, max);
  }

  async create(params: {
    userId: string;
    dto: CreateClinicRecordRequest;
  }): Promise<{ id: string }> {
    const { userId, dto } = params;
    const patientName = this.truncateVarchar(dto.patientName, 100) ?? '';
    const gender = this.truncateVarchar(dto.gender ?? '', 10);
    const age = this.truncateVarchar(dto.age ?? '', 20);
    const phone = this.truncateVarchar(dto.phone ?? '', 20);
    const visitMethod = this.truncateVarchar(dto.visitMethod, 50);
    const cooperation = this.truncateVarchar(dto.cooperation, 50);
    const occupation = this.truncateVarchar(dto.occupation, 100);
    const education = this.truncateVarchar(dto.education, 100);
    const ethnicity = this.truncateVarchar(dto.ethnicity, 50);
    const nativePlace = this.truncateVarchar(dto.nativePlace, 200);
    const address = this.truncateVarchar(dto.address, 500);
    const departmentRaw = dto.departments?.length
      ? dto.departments.join(',')
      : dto.department ?? '';
    const department = this.truncateVarchar(departmentRaw, 50);
    const visitDate = this.truncateVarchar(dto.visitDate, 30);
    const doctorName = this.truncateVarchar(dto.doctorName, 200);
    const preliminaryImpressionsJson = JSON.stringify(dto.preliminaryImpressions ?? []);

    const recordId = await this.db.transaction(async (tx) => {
      const [result] = await tx
        .insert(clinicRecords)
        .values({
          recordNo: dto.recordNo,
          patientName,
          gender,
          age,
          phone,
          visitMethod,
          cooperation,
          occupation,
          education,
          ethnicity,
          nativePlace,
          address,
          department,
          visitDate,
          chiefComplaint: dto.chiefComplaint ?? '',
          presentIllness: dto.presentIllness ?? '',
          pastHistory: dto.pastHistory ?? '',
          personalHistory: dto.personalHistory ?? '',
          familyHistory: dto.familyHistory ?? '',
          physicalExam: JSON.stringify(dto.physicalExam ?? {}),
          auxiliaryExam: dto.auxiliaryExam ?? '',
          auxiliaryExamSpecialtyExams: JSON.stringify(dto.auxiliaryExamSpecialtyExams ?? []),
          diagnoses: JSON.stringify(dto.diagnoses ?? []),
          treatmentPlan: JSON.stringify(dto.treatmentPlan ?? []),
          nonDrugTreatment: dto.nonDrugTreatment ?? '',
          healthEducation: dto.healthEducation ?? '',
          prescriptions: JSON.stringify(dto.prescriptions ?? []),
          doctorName,
          signatureHidden: dto.signatureHidden ?? [],
          userId,
        } as typeof clinicRecords.$inferInsert)
        .returning({ id: clinicRecords.id });

      // 单独写 preliminary_impressions（schema.ts 可能尚未刷新，走 raw sql）
      try {
        await tx.execute(sql`
          UPDATE clinic_records
          SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb
          WHERE id = ${result.id}::uuid
        `);
      } catch {
        // 列不存在时静默忽略
      }

      // 自动生成检查申请单
      const specialtyExams = dto.auxiliaryExamSpecialtyExams ?? [];
      if (specialtyExams.length > 0) {
        await this.insertExamRequests(tx, {
          clinicRecordId: result.id,
          exams: specialtyExams,
          patientName,
          department,
          orderingDoctor: doctorName,
          clinicalIndication: dto.chiefComplaint ?? '',
        });
      }

      return result.id;
    });

    return { id: recordId };
  }

  async getById(id: string): Promise<ClinicRecord> {
    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (rows.length === 0) throw new NotFoundException('病历不存在');
    return this.mapRow(rows[0]);
  }

  async listByUser(
    userId: string,
    params: ClinicRecordListParams,
  ): Promise<ClinicRecordListResponse> {
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 10));
    const offset = (page - 1) * pageSize;

    const whereConditions = [
      or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      ),
    ];
    if (params.patientName) {
      whereConditions.push(ilike(clinicRecords.patientName, `%${params.patientName}%`));
    }
    if (params.department) {
      whereConditions.push(ilike(clinicRecords.department, `%${params.department}%`));
    }
    const whereClause = and(...whereConditions);

    const [[countResult], rows] = await Promise.all([
      this.db.select({ count: count() }).from(clinicRecords).where(whereClause),
      this.db
        .select()
        .from(clinicRecords)
        .where(whereClause)
        .orderBy(desc(clinicRecords.createdAt))
        .limit(pageSize)
        .offset(offset),
    ]);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  async update(params: {
    id: string;
    userId: string;
    dto: UpdateClinicRecordRequest;
  }): Promise<void> {
    const { id, userId, dto } = params;
    const patch = this.buildPatch(dto);
    const preliminaryImpressionsJson = this.buildPreliminaryImpressionsUpdate(dto);

    const existing = await this.db
      .select({ id: clinicRecords.id })
      .from(clinicRecords)
      .where(and(eq(clinicRecords.id, id), or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      )))
      .limit(1);
    if (existing.length === 0) throw new NotFoundException('病历不存在或无权限修改');

    const hasPatch = Object.keys(patch).length > 0;
    const hasPrelim = preliminaryImpressionsJson !== null;

    await this.db.transaction(async (tx) => {
      if (hasPatch) {
        patch.updatedAt = new Date();
        patch.updatedBy = userId;
        await tx
          .update(clinicRecords)
          .set(patch as typeof clinicRecords.$inferInsert)
          .where(and(eq(clinicRecords.id, id), or(
            sql`(${clinicRecords.userId}).user_id = ${userId}`,
            sql`(${clinicRecords.userId}).user_id IS NULL`,
            sql`(${clinicRecords.userId}).user_id = ''`,
            sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
            sql`(${clinicRecords.createdBy}).user_id IS NULL`,
            sql`(${clinicRecords.createdBy}).user_id = ''`,
          )));
      }

      if (hasPrelim) {
        try {
          await tx.execute(sql`
            UPDATE clinic_records
            SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb,
                _updated_at = CURRENT_TIMESTAMP
            WHERE id = ${id}::uuid
          `);
        } catch {
          // 列不存在时静默忽略
        }
      }

      // 同步更新检查申请单（仅当 auxiliaryExamSpecialtyExams 有变化时）
      if (dto.auxiliaryExamSpecialtyExams !== undefined) {
        // 删除 pending 状态的申请单（已有结果的保留）
        await tx.delete(hisExaminationRequests).where(and(
          eq(hisExaminationRequests.clinicRecordId, id),
          eq(hisExaminationRequests.status, 'pending'),
        ));

        const exams = dto.auxiliaryExamSpecialtyExams ?? [];
        if (exams.length > 0) {
          // 重新获取最新病历信息用于生成申请单
          const [record] = await tx
            .select({
              patientName: clinicRecords.patientName,
              department: clinicRecords.department,
              doctorName: clinicRecords.doctorName,
              chiefComplaint: clinicRecords.chiefComplaint,
            })
            .from(clinicRecords)
            .where(eq(clinicRecords.id, id))
            .limit(1);

          await this.insertExamRequests(tx, {
            clinicRecordId: id,
            exams,
            patientName: record?.patientName ?? '',
            department: record?.department ?? '',
            orderingDoctor: record?.doctorName ?? '',
            clinicalIndication: record?.chiefComplaint ?? '',
          });
        }
      }
    });

    if (!hasPatch && !hasPrelim && dto.auxiliaryExamSpecialtyExams === undefined) return;
  }

  async delete(id: string, userId: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(eq(clinicRecords.id, id), or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      )))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在或无权限删除');
  }

  async batchDelete(
    ids: string[],
    userId: string,
  ): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) return { deletedCount: 0 };
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(inArray(clinicRecords.id, ids), or(
        sql`(${clinicRecords.userId}).user_id = ${userId}`,
        sql`(${clinicRecords.userId}).user_id IS NULL`,
        sql`(${clinicRecords.userId}).user_id = ''`,
        sql`(${clinicRecords.createdBy}).user_id = ${userId}`,
        sql`(${clinicRecords.createdBy}).user_id IS NULL`,
        sql`(${clinicRecords.createdBy}).user_id = ''`,
      )))
      .returning({ id: clinicRecords.id });
    return { deletedCount: deleted.length };
  }

  async listAllForAdmin(
    params: ClinicRecordListParams,
  ): Promise<ClinicRecordListResponse> {
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
    const offset = (page - 1) * pageSize;

    const whereConditions = [];
    if (params.patientName) {
      whereConditions.push(ilike(clinicRecords.patientName, `%${params.patientName}%`));
    }
    if (params.department) {
      whereConditions.push(ilike(clinicRecords.department, `%${params.department}%`));
    }
    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [[countResult], rows] = await Promise.all([
      this.db.select({ count: count() }).from(clinicRecords).where(whereClause),
      this.db
        .select()
        .from(clinicRecords)
        .where(whereClause)
        .orderBy(desc(clinicRecords.createdAt))
        .limit(pageSize)
        .offset(offset),
    ]);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  /**
   * 从门诊病历中搜索患者（按姓名模糊匹配，去重，取最新记录）
   */
  async searchPatients(
    userId: string,
    params: { keyword: string; page: number; pageSize: number },
  ): Promise<PatientSearchResponse> {
    const keyword = params.keyword?.trim();
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 20));
    const offset = (page - 1) * pageSize;

    // keyword 为空时返回空列表
    if (!keyword) {
      return { items: [], total: 0, page, pageSize };
    }

    const userCondition = or(
      sql`(${clinicRecords.userId}).user_id = ${userId}`,
      sql`(${clinicRecords.userId}).user_id IS NULL`,
      sql`(${clinicRecords.userId}).user_id = ''`,
    );

    // 去重：按患者姓名+手机号分组，取最新一条记录的 id
    // 使用子查询找到每组最新的 id
    const distinctQuery = sql`
      SELECT DISTINCT ON (patient_name, phone) id
      FROM clinic_records
      WHERE ${userCondition}
        AND patient_name ILIKE ${'%' + keyword + '%'}
      ORDER BY patient_name, phone, _created_at DESC
    `;

    const countQuery = sql`
      SELECT COUNT(*) AS cnt FROM (
        SELECT DISTINCT ON (patient_name, phone) 1
        FROM clinic_records
        WHERE ${userCondition}
          AND patient_name ILIKE ${'%' + keyword + '%'}
      ) AS sub
    `;

    const countRows = await this.db.execute(countQuery);
    const total = Number((countRows as unknown as Array<{ cnt: string }>)[0]?.cnt || 0);

    if (total === 0) {
      return { items: [], total: 0, page, pageSize };
    }

    const pagedIdsQuery = sql`
      SELECT id FROM (
        SELECT DISTINCT ON (patient_name, phone) id, patient_name, phone, _created_at
        FROM clinic_records
        WHERE ${userCondition}
          AND patient_name ILIKE ${'%' + keyword + '%'}
        ORDER BY patient_name, phone, _created_at DESC
      ) AS sub
      ORDER BY _created_at DESC
      LIMIT ${pageSize} OFFSET ${offset}
    `;

    const idRows = await this.db.execute(pagedIdsQuery);
    const ids: string[] = (idRows as unknown as Array<{ id: string }>).map((r: { id: string }) => r.id);

    if (ids.length === 0) {
      return { items: [], total, page, pageSize };
    }

    const records = await this.db
      .select()
      .from(clinicRecords)
      .where(inArray(clinicRecords.id, ids));

    // 按 id 建 Map 保持分页排序
    const recordMap = new Map<string, typeof clinicRecords.$inferSelect>();
    for (const r of records) {
      recordMap.set(r.id, r);
    }

    const items = ids.map((id: string) => {
      const r = recordMap.get(id);
      if (!r) return null;
      return {
        id: r.id,
        patientNo: r.recordNo,
        name: r.patientName,
        gender: r.gender ?? '',
        age: r.age ?? '',
        phone: r.phone ?? '',
        address: '',
        department: r.department ?? '',
        patientType: '门诊',
        status: 'active',
      };
    }).filter(Boolean) as PatientSearchResponse['items'];

    return { items, total, page, pageSize };
  }

  async getByIdForAdmin(id: string): Promise<ClinicRecord> {
    return this.getById(id);
  }

  async updateByAdmin(id: string, dto: UpdateClinicRecordRequest): Promise<void> {
    const patch = this.buildPatch(dto);
    const preliminaryImpressionsJson = this.buildPreliminaryImpressionsUpdate(dto);

    const existing = await this.db
      .select({ id: clinicRecords.id })
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (existing.length === 0) throw new NotFoundException('病历不存在或无权限修改');

    const hasPatch = Object.keys(patch).length > 0;
    const hasPrelim = preliminaryImpressionsJson !== null;

    if (hasPatch) {
      patch.updatedAt = new Date();
      await this.db
        .update(clinicRecords)
        .set(patch as typeof clinicRecords.$inferInsert)
        .where(eq(clinicRecords.id, id));
    }

    if (hasPrelim) {
      try {
        await this.db.execute(sql`
          UPDATE clinic_records
          SET preliminary_impressions = ${preliminaryImpressionsJson}::jsonb,
              _updated_at = CURRENT_TIMESTAMP
          WHERE id = ${id}::uuid
        `);
      } catch {
        // 列不存在时静默忽略
      }
    }

    if (!hasPatch && !hasPrelim) return;
  }

  async deleteByAdmin(id: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在');
  }

  async batchDeleteByAdmin(ids: string[]): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) return { deletedCount: 0 };
    const deleted = await this.db
      .delete(clinicRecords)
      .where(inArray(clinicRecords.id, ids))
      .returning({ id: clinicRecords.id });
    return { deletedCount: deleted.length };
  }

  private buildPatch(dto: UpdateClinicRecordRequest): Record<string, unknown> {
    const patch: Record<string, unknown> = {};
    if (dto.patientName !== undefined) {
      patch.patientName = this.truncateVarchar(dto.patientName, 100);
    }
    if (dto.gender !== undefined) patch.gender = this.truncateVarchar(dto.gender, 10);
    if (dto.age !== undefined) patch.age = this.truncateVarchar(dto.age, 20);
    if (dto.phone !== undefined) patch.phone = this.truncateVarchar(dto.phone, 20);
    if (dto.visitMethod !== undefined) {
      patch.visitMethod = this.truncateVarchar(dto.visitMethod, 50);
    }
    if (dto.cooperation !== undefined) {
      patch.cooperation = this.truncateVarchar(dto.cooperation, 50);
    }
    if (dto.occupation !== undefined) {
      patch.occupation = this.truncateVarchar(dto.occupation, 100);
    }
    if (dto.education !== undefined) {
      patch.education = this.truncateVarchar(dto.education, 100);
    }
    if (dto.ethnicity !== undefined) {
      patch.ethnicity = this.truncateVarchar(dto.ethnicity, 50);
    }
    if (dto.nativePlace !== undefined) {
      patch.nativePlace = this.truncateVarchar(dto.nativePlace, 200);
    }
    if (dto.address !== undefined) {
      patch.address = this.truncateVarchar(dto.address, 500);
    }
    if (dto.departments !== undefined || dto.department !== undefined) {
      const deptRaw =
        dto.departments && dto.departments.length > 0
          ? dto.departments.join(',')
          : dto.department ?? '';
      patch.department = this.truncateVarchar(deptRaw, 50);
    }
    if (dto.visitDate !== undefined) {
      patch.visitDate = this.truncateVarchar(dto.visitDate, 30);
    }
    if (dto.chiefComplaint !== undefined) patch.chiefComplaint = dto.chiefComplaint;
    if (dto.presentIllness !== undefined) patch.presentIllness = dto.presentIllness;
    if (dto.pastHistory !== undefined) patch.pastHistory = dto.pastHistory;
    if (dto.personalHistory !== undefined) patch.personalHistory = dto.personalHistory;
    if (dto.familyHistory !== undefined) patch.familyHistory = dto.familyHistory;
    if (dto.physicalExam !== undefined) {
      patch.physicalExam = JSON.stringify(dto.physicalExam ?? {});
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.auxiliaryExamSpecialtyExams !== undefined) {
      patch.auxiliaryExamSpecialtyExams = JSON.stringify(dto.auxiliaryExamSpecialtyExams ?? []);
    }
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(dto.diagnoses ?? []);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(dto.treatmentPlan ?? []);
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(dto.prescriptions ?? []);
    }
    if (dto.doctorName !== undefined) {
      patch.doctorName = this.truncateVarchar(dto.doctorName, 200);
    }
    if (dto.signatureHidden !== undefined) {
      patch.signatureHidden = dto.signatureHidden;
    }
    return patch;
  }

  /**
   * 根据专科检查项目批量插入检查申请单
   */
  private async insertExamRequests(
    tx: PostgresJsDatabase,
    params: {
      clinicRecordId: string;
      exams: ClinicSpecialtyExamItem[];
      patientName: string;
      department: string;
      orderingDoctor: string;
      clinicalIndication: string;
    },
  ): Promise<void> {
    const { clinicRecordId, exams, patientName, department, orderingDoctor, clinicalIndication } = params;
    const values = exams.map((exam: ClinicSpecialtyExamItem) => ({
      requestType: this.mapExamCategoryToRequestType(exam.category, exam.name),
      clinicRecordId,
      examItem: exam.name,
      examCategory: exam.category || '',
      clinicalIndication,
      orderingDoctor,
      status: 'pending',
      billingStatus: 'unbilled',
      amount: '0',
      patientName,
      department,
    } as typeof hisExaminationRequests.$inferInsert));

    if (values.length > 0) {
      await tx.insert(hisExaminationRequests).values(values);
    }
  }

  /**
   * 将检查项目分类映射到医技模块的 request_type
   */
  private mapExamCategoryToRequestType(category: string, name: string): string {
    const text = `${category || ''}${name || ''}`.toLowerCase();

    // 放射/影像/X线/CT/MRI/DR
    if (/放射|影像|x线|x光|ct|mri|dr|拍片|胸部平片/.test(text)) {
      return 'radiology';
    }
    // 超声/B超
    if (/超声|b超|彩超|多普勒/.test(text)) {
      return 'ultrasound';
    }
    // 心电图/心电
    if (/心电|心电图|ecg|动态心电/.test(text)) {
      return 'ecg';
    }
    // 内镜/胃镜/肠镜/支气管镜
    if (/内镜|胃镜|肠镜|支气管镜|喉镜|鼻咽镜|膀胱镜|关节镜/.test(text)) {
      return 'endoscopy';
    }
    // 病理/活检
    if (/病理|活检|病检/.test(text)) {
      return 'pathology';
    }
    // 检验/化验/实验室（默认）
    return 'lab';
  }

  /** preliminaryImpressions 单独走 raw sql 更新，返回 true 表示有变更 */
  private buildPreliminaryImpressionsUpdate(
    dto: UpdateClinicRecordRequest,
  ): string | null {
    if (dto.preliminaryImpressions === undefined) return null;
    return JSON.stringify(dto.preliminaryImpressions ?? []);
  }

  private mapRow(row: typeof clinicRecords.$inferSelect): ClinicRecord {
    const deptStr = row.department ?? '';
    return {
      id: row.id,
      recordNo: row.recordNo,
      patientName: row.patientName,
      gender: row.gender ?? '',
      age: row.age ?? '',
      phone: row.phone ?? '',
      visitMethod: row.visitMethod ?? '',
      cooperation: row.cooperation ?? '',
      occupation: row.occupation ?? '',
      education: row.education ?? '',
      ethnicity: row.ethnicity ?? '',
      nativePlace: row.nativePlace ?? '',
      address: row.address ?? '',
      department: deptStr,
      departments: deptStr ? deptStr.split(',').filter(Boolean) : [],
      visitDate: row.visitDate ?? '',
      chiefComplaint: row.chiefComplaint ?? '',
      presentIllness: row.presentIllness ?? '',
      pastHistory: row.pastHistory ?? '',
      personalHistory: row.personalHistory ?? '',
      familyHistory: row.familyHistory ?? '',
      physicalExam:
        typeof row.physicalExam === 'string'
          ? JSON.parse(row.physicalExam)
          : (row.physicalExam as unknown) ?? {},
      auxiliaryExam: row.auxiliaryExam ?? '',
      auxiliaryExamSpecialtyExams:
        typeof (row as any).auxiliaryExamSpecialtyExams === 'string'
          ? JSON.parse((row as any).auxiliaryExamSpecialtyExams)
          : (row as any).auxiliaryExamSpecialtyExams ?? [],
      diagnoses:
        typeof row.diagnoses === 'string'
          ? JSON.parse(row.diagnoses)
          : (row.diagnoses as unknown) ?? [],
      treatmentPlan:
        typeof row.treatmentPlan === 'string'
          ? JSON.parse(row.treatmentPlan)
          : (row.treatmentPlan as unknown) ?? [],
      nonDrugTreatment: row.nonDrugTreatment ?? '',
      healthEducation: row.healthEducation ?? '',
      prescriptions:
        typeof row.prescriptions === 'string'
          ? JSON.parse(row.prescriptions)
          : (row.prescriptions as unknown) ?? [],
      preliminaryImpressions: (row as any).preliminaryImpressions
        ? typeof (row as any).preliminaryImpressions === 'string'
          ? JSON.parse((row as any).preliminaryImpressions)
          : (row as any).preliminaryImpressions
        : [],
      doctorName: row.doctorName ?? '',
      signatureHidden: row.signatureHidden ?? [],
      qcStatus: (row.qcStatus === 'approved' || row.qcStatus === 'rejected') ? row.qcStatus : 'pending',
      qcComment: row.qcComment ?? '',
      userId: row.userId ?? '',
      createdAt: row.createdAt ? row.createdAt.toISOString() : '',
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : '',
    };
  }
}
