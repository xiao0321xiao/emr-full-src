import { Inject, Injectable, NotFoundException, OnModuleInit, Logger } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { eq, desc, and, ilike, count, inArray } from 'drizzle-orm';
import { clinicRecords } from '@server/database/schema';
import type {
  CreateClinicRecordRequest,
  UpdateClinicRecordRequest,
  ClinicRecord,
  ClinicRecordListParams,
  ClinicRecordListResponse,
  BatchDeleteClinicRecordsResponse,
} from '@shared/api.interface';

const SEED_USER_ID = 'seed_demo_user_001';

@Injectable()
export class ClinicService implements OnModuleInit {
  private readonly logger = new Logger(ClinicService.name);

  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureSeedData();
    } catch (err: unknown) {
      this.logger.warn('初始化门诊病历种子数据失败', err);
    }
  }

  /**
   * 如果 clinic_records 表为空，自动插入示例病历作为演示数据。
   * 仅在表完全为空时插入，避免重复。
   */
  private async ensureSeedData(): Promise<void> {
    const [{ total }] = await this.db
      .select({ total: count() })
      .from(clinicRecords);
    if (Number(total) > 0) return;

    this.logger.log('clinic_records 表为空，开始插入示例病历种子数据');

    const seedRecords: typeof clinicRecords.$inferInsert[] = [
      {
        recordNo: 'MZ202410150001',
        patientName: '李仁杰',
        gender: '男',
        age: '35',
        phone: '138****1234',
        department: '精神科',
        visitDate: '2024-10-15',
        chiefComplaint: '情绪波动大，间歇兴奋与低落交替出现约3年，加重1月',
        presentIllness:
          '患者3年前无明显诱因出现情绪高涨，言语增多，精力旺盛，夜间睡眠需求减少，持续约2周后自行缓解。随后出现情绪低落，兴趣减退，乏力，持续约1个月后逐渐好转。上述情况反复发作，每年约2-3次。近1月来情绪低落明显，伴兴趣下降、自我评价低、睡眠差、食欲下降，曾有消极念头。家属觉其病情加重，遂来院就诊。',
        pastHistory: '既往体健，否认高血压、糖尿病等慢性病史。否认手术、外伤史。',
        personalHistory:
          '独生子，幼年发育正常。大学本科文化，从事IT工作。病前性格偏内向，人际关系一般。吸烟10年，每日10支；偶尔饮酒。',
        familyHistory: '母亲有"精神疾病"史（具体诊断不详），父亲体健。',
        physicalExam: JSON.stringify({
          consciousness: ['清醒'],
          orientation: ['时间', '地点', '人物'],
          perception: [],
          thinking: ['思维联想稍迟缓'],
          emotion: ['情绪低落', '兴趣减退'],
          cognition: ['注意力欠集中', '近记忆尚可'],
          behavior: ['活动减少', '接触被动'],
          general: '神志清楚，查体合作，生命体征平稳',
          notes: '自知力部分存在，对自身情绪状态有一定认识但不完全',
        }),
        auxiliaryExam:
          '血常规、肝肾功能、电解质、甲状腺功能均正常。心电图：窦性心律，正常心电图。头颅CT未见明显异常。BRMS评分：8分（轻度躁狂症状）。HAMD评分：24分（中度抑郁）。',
        diagnoses: JSON.stringify([
          {
            diseaseKey: 'bipolar-disorder',
            displayName: '双相情感障碍',
            severity: '中度',
            subtype: '双相I型障碍',
            course: '反复发作',
            icd10: 'F31.1',
            icd11: '6A61',
            isSuspected: false,
          },
          {
            diseaseKey: 'depressive-episode',
            displayName: '目前为中度抑郁发作',
            severity: '中度',
            icd10: 'F32.1',
            icd11: '6A70.1',
            isSuspected: false,
          },
        ]),
        treatmentPlan: JSON.stringify([
          { key: 'medication', name: '药物治疗', details: '心境稳定剂+第二代抗精神病药物' },
          { key: 'cbt', name: '认知行为治疗（CBT）', details: '每周1次，共12次' },
          { key: 'psychological-assessment', name: '心理测评', details: '定期HAMD、BRMS量表评估疗效' },
        ]),
        nonDrugTreatment:
          '1. 认知行为治疗（CBT）：帮助患者识别并调整负性认知模式，学习情绪调节技巧。\n2. 家庭治疗：改善家庭沟通模式，争取家属支持。\n3. 规律作息，避免熬夜，适度运动。',
        healthEducation:
          '1. 疾病知识宣教：讲解双相情感障碍的病因、病程及治疗原则。\n2. 药物依从性教育：强调长期服药的重要性，不可自行减药停药。\n3. 复发先兆识别：指导患者及家属识别早期复发征象。\n4. 生活方式指导：规律作息、避免酒精及精神活性物质使用。',
        prescriptions: JSON.stringify([
          {
            drugKey: 'lithium-carbonate',
            drugName: '碳酸锂片',
            form: '片剂',
            specLabel: '0.25g*100片',
            manufacturer: '某制药厂',
            dosage: '0.25g',
            frequency: '每日2次',
            timeOfDay: '早、晚',
            route: '口服',
            usage: '饭后服用，定期监测血锂浓度',
            durationDays: 30,
            quantity: 2,
          },
          {
            drugKey: 'quetiapine',
            drugName: '富马酸喹硫平片',
            form: '片剂',
            specLabel: '0.1g*30片',
            manufacturer: '某制药厂',
            dosage: '0.2g',
            frequency: '每晚1次',
            timeOfDay: '睡前',
            route: '口服',
            usage: '睡前服用，注意体位性低血压',
            durationDays: 30,
            quantity: 2,
          },
        ]),
        doctorName: '王志明',
        userId: SEED_USER_ID,
      },
      {
        recordNo: 'MZ202409200002',
        patientName: '张秀芬',
        gender: '女',
        age: '28',
        phone: '139****5678',
        department: '精神科',
        visitDate: '2024-09-20',
        chiefComplaint: '渐起多疑、被害妄想、言语紊乱2年余，加重2周',
        presentIllness:
          '患者2年余前无明显诱因渐起多疑，怀疑同事议论自己、跟踪监视，逐渐发展为认为有人要加害自己。言语增多，内容凌乱，有时自言自语、自笑。生活懒散，个人卫生差。近期上述症状加重，夜间不眠，在房间内来回走动，称"听到有人命令我做事"。家属觉其病情加重送入院。',
        pastHistory: '既往体健，否认重大躯体疾病史。',
        personalHistory:
          '排行第二，有一兄。高中文化，原为超市收银员，病后无法工作。病前性格内向、敏感多疑。未婚。',
        familyHistory: '否认两系三代精神疾病史。',
        physicalExam: JSON.stringify({
          consciousness: ['清醒'],
          orientation: ['时间', '地点'],
          perception: ['幻听（言语性）'],
          thinking: ['思维散漫', '被害妄想', '关系妄想'],
          emotion: ['情感不协调', '易激惹'],
          cognition: ['注意力不集中'],
          behavior: ['行为紊乱', '自言自语', '自笑'],
          general: '神志清楚，接触被动，衣着欠整',
          notes: '自知力缺失，否认有病，拒绝治疗',
        }),
        auxiliaryExam:
          '血常规、生化、甲状腺功能正常。头颅MRI未见明显异常。脑电图：轻度异常。阳性与阴性症状量表（PANSS）：总分82分。',
        diagnoses: JSON.stringify([
          {
            diseaseKey: 'schizophrenia',
            displayName: '精神分裂症',
            severity: '重度',
            subtype: '偏执型',
            course: '慢性进行性',
            icd10: 'F20.0',
            icd11: '6A20',
            isSuspected: false,
          },
        ]),
        treatmentPlan: JSON.stringify([
          { key: 'medication', name: '药物治疗', details: '第二代抗精神病药物系统治疗' },
          { key: 'mect', name: 'MECT（无抽搐电休克治疗）', details: '每周3次，共6-8次' },
          { key: 'recreational-therapy', name: '工娱治疗', details: '每日1次，促进社会功能恢复' },
        ]),
        nonDrugTreatment:
          '1. MECT治疗：改善急性精神病性症状。\n2. 工娱治疗：丰富住院生活，促进社会功能康复。\n3. 康复训练：生活技能训练、社交技能训练。',
        healthEducation:
          '1. 疾病知识宣教：向家属讲解精神分裂症的疾病性质与治疗。\n2. 用药指导：强调坚持服药预防复发的重要性。\n3. 家庭护理指导：指导家属观察病情变化，督促服药。\n4. 社会支持：建议定期门诊随访。',
        prescriptions: JSON.stringify([
          {
            drugKey: 'risperidone',
            drugName: '利培酮片',
            form: '片剂',
            specLabel: '1mg*20片',
            manufacturer: '某制药厂',
            dosage: '3mg',
            frequency: '每日2次',
            timeOfDay: '早、晚',
            route: '口服',
            usage: '从小剂量开始逐渐加量，注意锥体外系反应',
            durationDays: 30,
            quantity: 3,
          },
          {
            drugKey: 'benzhexol',
            drugName: '盐酸苯海索片',
            form: '片剂',
            specLabel: '2mg*100片',
            manufacturer: '某制药厂',
            dosage: '2mg',
            frequency: '每日2次',
            timeOfDay: '早、晚',
            route: '口服',
            usage: '对抗锥体外系副作用',
            durationDays: 30,
            quantity: 1,
          },
        ]),
        doctorName: '李建华',
        userId: SEED_USER_ID,
      },
      {
        recordNo: 'MZ202408050003',
        patientName: '王小雨',
        gender: '女',
        age: '22',
        phone: '137****9012',
        department: '心理科',
        visitDate: '2024-08-05',
        chiefComplaint: '情绪低落、兴趣减退、失眠3个月',
        presentIllness:
          '患者3个月前因毕业压力及求职不顺利渐起情绪低落，对以往感兴趣的事情失去兴趣，易疲劳，注意力不集中，学习效率下降。夜间入睡困难，早醒，每日睡眠约4-5小时。食欲下降，体重减轻约4kg。自我评价低，觉得自己"什么都做不好"，对未来感到悲观。曾有"活着没意思"的想法，但无具体自杀计划及行为。自觉痛苦，主动来诊。',
        pastHistory: '既往体健，否认重大躯体疾病史。',
        personalHistory:
          '独生女，童年发育正常。大学四年级学生。病前性格开朗、好胜心强。人际关系尚可。',
        familyHistory: '父亲有"失眠"史，母亲体健。否认精神疾病家族史。',
        physicalExam: JSON.stringify({
          consciousness: ['清醒'],
          orientation: ['时间', '地点', '人物'],
          perception: [],
          thinking: ['思维联想稍缓慢'],
          emotion: ['情绪低落', '兴趣减退', '无助感'],
          cognition: ['注意力欠集中', '记忆力尚可'],
          behavior: ['接触主动', '言语减少'],
          general: '神志清楚，查体合作，略显憔悴',
          notes: '自知力完整，主动求医，求治心切',
        }),
        auxiliaryExam:
          '血常规、生化、甲状腺功能均正常。心电图正常。PHQ-9评分：18分（中重度抑郁）。GAD-7评分：10分（中度焦虑）。SCL-90：抑郁、焦虑因子分显著高于常模。',
        diagnoses: JSON.stringify([
          {
            diseaseKey: 'major-depressive-disorder',
            displayName: '重度抑郁发作',
            severity: '中度',
            course: '首次发作',
            icd10: 'F32.1',
            icd11: '6A70.1',
            isSuspected: false,
          },
          {
            diseaseKey: 'generalized-anxiety',
            displayName: '广泛性焦虑障碍',
            severity: '中度',
            icd10: 'F41.1',
            icd11: '6B01',
            isSuspected: false,
          },
        ]),
        treatmentPlan: JSON.stringify([
          { key: 'medication', name: '药物治疗', details: 'SSRI类抗抑郁药' },
          { key: 'cbt', name: '认知行为治疗（CBT）', details: '每周1次，共8-12次' },
          { key: 'relaxation-mindfulness', name: '放松训练/正念治疗', details: '每日练习' },
        ]),
        nonDrugTreatment:
          '1. 认知行为治疗（CBT）：识别负性自动思维，认知重建，行为激活。\n2. 正念冥想训练：每日15-20分钟。\n3. 规律作息，适度有氧运动（每日30分钟快走）。\n4. 社会支持：建议与家人朋友多沟通交流。',
        healthEducation:
          '1. 抑郁症知识宣教：讲解抑郁症的生物学基础及可治疗性。\n2. 用药指导：SSRI类药物起效需2-4周，初期可能有胃肠道反应。\n3. 睡眠卫生指导：规律作息、避免睡前使用电子设备。\n4. 复发预防指导：识别早期复发征象，及时就医。',
        prescriptions: JSON.stringify([
          {
            drugKey: 'sertraline',
            drugName: '盐酸舍曲林片',
            form: '片剂',
            specLabel: '50mg*14片',
            manufacturer: '某制药厂',
            dosage: '50mg',
            frequency: '每日1次',
            timeOfDay: '早饭后',
            route: '口服',
            usage: '早餐后服用，初期可能有恶心，约1周后缓解',
            durationDays: 30,
            quantity: 2,
          },
          {
            drugKey: 'zolpidem',
            drugName: '酒石酸唑吡坦片',
            form: '片剂',
            specLabel: '10mg*7片',
            manufacturer: '某制药厂',
            dosage: '10mg',
            frequency: '每晚1次',
            timeOfDay: '睡前',
            route: '口服',
            usage: '临睡前服用，短期使用改善失眠，不宜长期服用',
            durationDays: 14,
            quantity: 2,
          },
        ]),
        doctorName: '陈美玲',
        userId: SEED_USER_ID,
      },
    ];

    await this.db.insert(clinicRecords).values(seedRecords);
    this.logger.log(`成功插入 ${seedRecords.length} 条示例病历种子数据`);
  }

  // 创建门诊病历：写入患者基本信息、主诉现病史、诊断、处方等全部字段
  // 复杂对象（physicalExam / diagnoses / prescriptions / treatmentPlan）以 JSON 形式存储
  async create(
    userId: string,
    dto: CreateClinicRecordRequest,
  ): Promise<{ id: string }> {
    const [result] = await this.db
      .insert(clinicRecords)
      .values({
        recordNo: dto.recordNo,
        patientName: dto.patientName,
        gender: dto.gender,
        age: dto.age,
        phone: dto.phone,
         department: dto.departments && dto.departments.length > 0
           ? dto.departments.join(',')
           : dto.department,
         visitDate: dto.visitDate,
        chiefComplaint: dto.chiefComplaint,
        presentIllness: dto.presentIllness,
        pastHistory: dto.pastHistory,
        personalHistory: dto.personalHistory,
        familyHistory: dto.familyHistory,
        physicalExam: JSON.stringify(dto.physicalExam),
        auxiliaryExam: dto.auxiliaryExam,
        diagnoses: JSON.stringify(dto.diagnoses),
        treatmentPlan: JSON.stringify(dto.treatmentPlan ?? []),
        nonDrugTreatment: dto.nonDrugTreatment,
        healthEducation: dto.healthEducation,
        prescriptions: JSON.stringify(dto.prescriptions),
        doctorName: dto.doctorName,
        userId: userId,
      })
      .returning({ id: clinicRecords.id });
    return { id: result.id };
  }

  // 按 ID 获取单条病历详情；不存在时抛出 404
  async getById(id: string): Promise<ClinicRecord> {
    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .limit(1);
    if (rows.length === 0) throw new NotFoundException('病历不存在');
    return this.mapRow(rows[0]);
  }

  // 按用户查询其名下病历列表（分页）
  // 过滤条件：患者姓名模糊匹配 + 科室精确匹配；按创建时间倒序
  async listByUser(
    userId: string,
    params: ClinicRecordListParams,
  ): Promise<ClinicRecordListResponse> {
    // 分页参数安全校验：page 最小 1，pageSize 1~50
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 10));
    const offset = (page - 1) * pageSize;

    // 必须按 userId 过滤，确保用户只能看到自己创建的病历
    const whereConditions = [eq(clinicRecords.userId, userId)];
    if (params.patientName) {
      whereConditions.push(ilike(clinicRecords.patientName, `%${params.patientName}%`));
    }
    if (params.department) {
      whereConditions.push(eq(clinicRecords.department, params.department));
    }

    const [countResult] = await this.db
      .select({ count: count() })
      .from(clinicRecords)
      .where(and(...whereConditions));

    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(and(...whereConditions))
      .orderBy(desc(clinicRecords.createdAt))
      .limit(pageSize)
      .offset(offset);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  // 增量更新病历：仅更新 DTO 中显式提供的字段
  // 双重校验：id + userId 共同作为条件，防止越权修改他人病历
  async update(
    id: string,
    userId: string,
    dto: UpdateClinicRecordRequest,
  ): Promise<void> {
    const patch: Record<string, unknown> = {};
    if (dto.patientName !== undefined) patch.patientName = dto.patientName;
    if (dto.gender !== undefined) patch.gender = dto.gender;
    if (dto.age !== undefined) patch.age = dto.age;
    if (dto.phone !== undefined) patch.phone = dto.phone;
     if (dto.department !== undefined || dto.departments !== undefined) {
       const deptValue = dto.departments && dto.departments.length > 0
         ? dto.departments.join(',')
         : dto.department;
       patch.department = deptValue;
     }
    if (dto.visitDate !== undefined) patch.visitDate = dto.visitDate;
    if (dto.chiefComplaint !== undefined) patch.chiefComplaint = dto.chiefComplaint;
    if (dto.presentIllness !== undefined) patch.presentIllness = dto.presentIllness;
    if (dto.pastHistory !== undefined) patch.pastHistory = dto.pastHistory;
    if (dto.personalHistory !== undefined) patch.personalHistory = dto.personalHistory;
    if (dto.familyHistory !== undefined) patch.familyHistory = dto.familyHistory;
    if (dto.physicalExam !== undefined) {
      patch.physicalExam = JSON.stringify(dto.physicalExam);
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(dto.diagnoses);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(dto.treatmentPlan);
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(dto.prescriptions);
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;

    if (Object.keys(patch).length === 0) return;

    const updated = await this.db
      .update(clinicRecords)
      .set(patch)
      .where(and(eq(clinicRecords.id, id), eq(clinicRecords.userId, userId)))
      .returning({ id: clinicRecords.id });
    if (updated.length === 0) throw new NotFoundException('病历不存在');
  }

  // 删除单条病历：按 id + userId 双重校验，越权时返回 404
  async delete(id: string, userId: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(eq(clinicRecords.id, id), eq(clinicRecords.userId, userId)))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在');
  }

  // 批量删除病历：一次删除多条，返回实际删除数量
  // 同样按 userId 限制，只删除当前用户名下的记录
  async batchDelete(ids: string[], userId: string): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) {
      return { deletedCount: 0 };
    }
    const deleted = await this.db
      .delete(clinicRecords)
      .where(and(inArray(clinicRecords.id, ids), eq(clinicRecords.userId, userId)))
      .returning({ id: clinicRecords.id });
    return { deletedCount: deleted.length };
  }

  // 管理员查询全部病历（无 userId 限制），用于后台管理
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
      whereConditions.push(eq(clinicRecords.department, params.department));
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [countResult] = await this.db
      .select({ count: count() })
      .from(clinicRecords)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(clinicRecords)
      .where(whereClause)
      .orderBy(desc(clinicRecords.createdAt))
      .limit(pageSize)
      .offset(offset);

    return {
      items: rows.map((r) => this.mapRow(r)),
      total: Number(countResult.count),
      page,
      pageSize,
    };
  }

  async updateByAdmin(
    id: string,
    dto: UpdateClinicRecordRequest,
  ): Promise<void> {
    const patch: Record<string, unknown> = {};
    if (dto.patientName !== undefined) patch.patientName = dto.patientName;
    if (dto.gender !== undefined) patch.gender = dto.gender;
    if (dto.age !== undefined) patch.age = dto.age;
    if (dto.phone !== undefined) patch.phone = dto.phone;
     if (dto.department !== undefined || dto.departments !== undefined) {
       const deptValue = dto.departments && dto.departments.length > 0
         ? dto.departments.join(',')
         : dto.department;
       patch.department = deptValue;
     }
    if (dto.visitDate !== undefined) patch.visitDate = dto.visitDate;
    if (dto.chiefComplaint !== undefined) patch.chiefComplaint = dto.chiefComplaint;
    if (dto.presentIllness !== undefined) patch.presentIllness = dto.presentIllness;
    if (dto.pastHistory !== undefined) patch.pastHistory = dto.pastHistory;
    if (dto.personalHistory !== undefined) patch.personalHistory = dto.personalHistory;
    if (dto.familyHistory !== undefined) patch.familyHistory = dto.familyHistory;
    if (dto.physicalExam !== undefined) {
      patch.physicalExam = JSON.stringify(dto.physicalExam);
    }
    if (dto.auxiliaryExam !== undefined) patch.auxiliaryExam = dto.auxiliaryExam;
    if (dto.diagnoses !== undefined) {
      patch.diagnoses = JSON.stringify(dto.diagnoses);
    }
    if (dto.treatmentPlan !== undefined) {
      patch.treatmentPlan = JSON.stringify(dto.treatmentPlan);
    }
    if (dto.nonDrugTreatment !== undefined) {
      patch.nonDrugTreatment = dto.nonDrugTreatment;
    }
    if (dto.healthEducation !== undefined) {
      patch.healthEducation = dto.healthEducation;
    }
    if (dto.prescriptions !== undefined) {
      patch.prescriptions = JSON.stringify(dto.prescriptions);
    }
    if (dto.doctorName !== undefined) patch.doctorName = dto.doctorName;

    if (Object.keys(patch).length === 0) return;

    const updated = await this.db
      .update(clinicRecords)
      .set(patch)
      .where(eq(clinicRecords.id, id))
      .returning({ id: clinicRecords.id });
    if (updated.length === 0) throw new NotFoundException('病历不存在');
  }

  async deleteByAdmin(id: string): Promise<void> {
    const deleted = await this.db
      .delete(clinicRecords)
      .where(eq(clinicRecords.id, id))
      .returning({ id: clinicRecords.id });
    if (deleted.length === 0) throw new NotFoundException('病历不存在');
  }

  async batchDeleteByAdmin(ids: string[]): Promise<BatchDeleteClinicRecordsResponse> {
    if (!ids || ids.length === 0) {
      return { deletedCount: 0 };
    }
    const deleted = await this.db
      .delete(clinicRecords)
      .where(inArray(clinicRecords.id, ids))
      .returning({ id: clinicRecords.id });
    return { deletedCount: deleted.length };
  }

  // 数据库行 → 业务对象映射
  // 处理 JSON 字段（physicalExam / diagnoses / prescriptions / treatmentPlan）的反序列化
  // 以及 departments 从逗号分隔字符串转为数组
  private mapRow(row: typeof clinicRecords.$inferSelect): ClinicRecord {
    return {
      id: row.id,
      recordNo: row.recordNo,
      patientName: row.patientName,
      gender: row.gender || '',
      age: row.age || '',
      phone: row.phone || '',
      department: row.department || '',
      departments: (row.department || '').split(',').filter(Boolean),
      visitDate: row.visitDate || '',
      chiefComplaint: row.chiefComplaint || '',
      presentIllness: row.presentIllness || '',
      pastHistory: row.pastHistory || '',
      personalHistory: row.personalHistory || '',
      familyHistory: row.familyHistory || '',
      physicalExam:
        typeof row.physicalExam === 'string'
          ? JSON.parse(row.physicalExam)
          : (row.physicalExam as unknown) || {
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
      auxiliaryExam: row.auxiliaryExam || '',
      diagnoses:
        typeof row.diagnoses === 'string'
          ? JSON.parse(row.diagnoses)
          : (row.diagnoses as unknown) || [],
      nonDrugTreatment: row.nonDrugTreatment || '',
      healthEducation: row.healthEducation || '',
       prescriptions:
         typeof row.prescriptions === 'string'
           ? JSON.parse(row.prescriptions)
           : (row.prescriptions as unknown) || [],
       treatmentPlan:
         typeof row.treatmentPlan === 'string'
           ? JSON.parse(row.treatmentPlan)
           : (row.treatmentPlan as unknown) || [],
       doctorName: row.doctorName || '',
      userId: row.userId || '',
      createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : '',
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : '',
    };
  }
}
