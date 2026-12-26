import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { X } from 'lucide-react';
import { formatAge } from '@shared/utils/age';
import PageLoader from '@client/src/components/PageLoader';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  ArrowLeft,
  Save,
  Printer,
  Image as ImageIcon,
  Send,
  FileText,
  History,
  Quote,
  RotateCcw,
  Search,
  Eye,
  Pencil,
  Info,
  CheckCircle,
  Edit3,
  Trash2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { toast } from 'sonner';
import { Badge } from '@client/src/components/ui/badge';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Calendar } from '@client/src/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Textarea } from '@client/src/components/ui/textarea';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getAiHealth } from '@client/src/api/ai';
import { generateDocText, splitNarrativeSections } from '@client/src/utils/ai-doc-writer';
import { DOC_STYLES } from '@client/src/utils/doc-template-html';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import type { SignatureRole } from '@client/src/utils/signature-utils';
import { printElement, printHtml } from '@client/src/utils/print-iframe';
import SurgerySelect from '@client/src/components/SurgerySelect';
import ExamItemSelect from '@client/src/components/selectors/ExamItemSelect';
import DrugSelect from '@client/src/components/DrugSelect';
import { SURGERY_LIBRARY, type SurgeryItem } from '@client/src/data/surgery-library';
import type { ExamItem } from '@client/src/data/exam-items';
import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';
import type { Doctor } from '@client/src/data/doctors';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { useDoctors } from '@client/src/hooks/useDoctors';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { useEmrPatientSafe } from './EmrPatientContext';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import ticketSealImg from '@client/src/assets/hospital/ticket-seal.png';
import { buildPrintHeaderHtml, EMR_HEADER_CSS } from '@client/src/utils/print-header';
import { escapePrintHtml } from './utils/print-utils';
import { DocumentPrintHeader } from '@client/src/components/print/DocumentPrintHeader';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import {
  docTemplates,
  type DocField,
  type DocTemplate,
} from '@client/src/data/doc-templates';
import {
  createNewRecord,
  getDocRecord,
  saveDocRecord,
  deleteDocRecord,
  getDocHistory,
  type DocRecord,
  isCloudId,
} from '@client/src/utils/doc-storage';
import { getBatchAssessmentResults } from '@client/src/utils/assessment-helper';
import RichTextEditor, { type DiagnosisOption } from '@client/src/components/RichTextEditor';
import '@client/src/components/rich-text-editor.css';
import { GENERAL_DIAGNOSES } from '@client/src/data/general-diagnoses';
import { useCustomDiagnoses } from '@client/src/hooks/use-custom-diagnoses';
import { getDoctorSignature, hasDoctorSignature } from '@client/src/utils/doctor-signature';
import { pickInpatientNo } from '@client/src/utils/patient-info';
import { searchPatients } from '@client/src/api/his';
import { NAILONG_EMBLEM_DATA_URL } from '@client/src/utils/emblem-data-url';
import {
  formDataToHtml,
  extractLabelsFromHtml,
} from '@client/src/utils/rich-doc-utils';
import {
  getScaleMappingsForTemplate,
  collectScaleKeys,
  type ScaleFieldMapping,
} from '@client/src/utils/doc-scale-mapping';
import { showConfirm } from '@lark-apaas/client-toolkit';

const STATUS_LABELS: Record<DocRecord['status'], string> = {
  draft: '草稿',
  saved: '已保存',
  pending_review: '待审核',
  qc_pending: '待质控',
  qc_done: '已质控',
};

const STATUS_COLORS: Record<DocRecord['status'], string> = {
  draft: 'text-slate-400',
  saved: 'text-blue-600',
  pending_review: 'text-orange-600',
  qc_pending: 'text-amber-600',
  qc_done: 'text-green-600',
};

const STATUS_LEVELS: Record<DocRecord['status'], number> = {
  draft: 0,
  saved: 1,
  pending_review: 2,
  qc_pending: 3,
  qc_done: 4,
};

// 保留盖章功能的门诊病历模板白名单
const STAMP_ENABLED_TEMPLATE_IDS = [1, 2, 3];

function getStatusLabel(status: DocRecord['status']): string {
  return STATUS_LABELS[status] || status;
}

function getStatusBadgeClass(status: DocRecord['status']): string {
  return STATUS_COLORS[status] || 'text-slate-400';
}

const formatDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDateTime = (d: Date): string => {
  const datePart = formatDate(d);
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${datePart} ${h}:${min}:${s}`;
};

const formatDateTimeFull = (dtStr: string): string => {
  if (!dtStr) return '';
  const d = new Date(dtStr);
  if (isNaN(d.getTime())) {
    // 尝试直接解析 yyyy-MM-dd HH:mm:ss 格式
    const m = dtStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
    if (m) {
      const y = m[1];
      const mo = String(m[2]).padStart(2, '0');
      const day = String(m[3]).padStart(2, '0');
      const h = String(m[4]).padStart(2, '0');
      const mi = String(m[5]).padStart(2, '0');
      const se = m[6] !== undefined ? String(m[6]).padStart(2, '0') : '00';
      return `${y}-${mo}-${day} ${h}:${mi}:${se}`;
    }
    return dtStr;
  }
  return formatDateTime(d);
};

const splitDateTime = (dtStr: string): { date: string; time: string } => {
  if (!dtStr) return { date: '', time: '' };
  // 兼容 ISO / 带时区 / 带毫秒的值：统一只保留 YYYY-MM-DD 和 HH:MM(:SS)
  const raw = String(dtStr).trim().replace('T', ' ');
  const dateMatch = raw.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  const date = dateMatch
    ? `${dateMatch[1]}-${dateMatch[2].padStart(2, '0')}-${dateMatch[3].padStart(2, '0')}`
    : raw.split(/\s+/)[0] || '';
  const timeMatch = raw.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  const time = timeMatch
    ? `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}${timeMatch[3] ? `:${timeMatch[3]}` : ''}`
    : '00:00';
  return { date, time };
};

const SIGNATURE_ROLES: SignatureRole[] = ['doctor', 'nurse', 'technician', 'therapist', 'pharmacist'];

function getSignatureByAnyRole(name: string): string {
  for (const role of SIGNATURE_ROLES) {
    const url = getSignatureByName(name, role);
    if (url) return url;
  }
  return '';
}

/** AI 失败原因归一化：把 axios/后端/内部错误转成一句可读提示，避免只弹“完成”却无输出 */
function aiErrorMessage(err: unknown): string {
  const e = err as {
    message?: string;
    response?: { status?: number; data?: { message?: string; error?: string } };
  };
  if (e?.response?.status === 503) return '大模型服务未配置或不可用（需配置 LLM_API_URL）';
  const raw = e?.response?.data?.message || e?.response?.data?.error || e?.message || '';
  if (!raw) return '未知错误';
  if (/empty|no-match/.test(raw)) return '模型未返回可用内容';
  return String(raw).slice(0, 120);
}

const splitDate = (dateStr: string) => {
  if (!dateStr) return { year: '____', month: '__', day: '__' };
  const parts = dateStr.split('-');
  return {
    year: parts[0] || '____',
    month: parts[1] || '__',
    day: parts[2] || '__',
  };
};

const RELATION_OPTIONS = [
  '本人', '配偶', '父母', '子女', '兄弟姐妹',
  '祖父母', '外祖父母', '孙子女', '其他亲属',
  '法定代理人', '监护人', '代办人', '朋友', '同事', '其他',
];

const formatChineseDate = (dateStr: string): string => {
  if (!dateStr) return '';
  // 已经是中文格式直接返回
  if (/年.*月.*日/.test(dateStr)) return dateStr;
  // yyyy-mm-dd → yyyy年mm月dd日
  const m = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) {
    return `${m[1]}年${m[2].padStart(2, '0')}月${m[3].padStart(2, '0')}日`;
  }
  return dateStr;
};

const formatChineseDateTime = (dtStr: string): string => {
  if (!dtStr) return '';
  const { date, time } = splitDateTime(dtStr);
  const cnDate = formatChineseDate(date);
  // 显示只到分（HH:mm），丢弃秒
  let hhmm = '';
  if (time && time.length >= 5) {
    hhmm = time.substring(0, 5);
  }
  if (cnDate && hhmm) return `${cnDate}　${hhmm}`;
  return cnDate || hhmm || '';
};

const parseChineseDate = (dateStr: string): Date | undefined => {
  if (!dateStr) return undefined;
  // 中文格式
  const m = dateStr.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) ? undefined : d;
  }
  // ISO / yyyy-mm-dd
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? undefined : d;
};

const PLACEHOLDER_MAP: Record<string, string> = {
  '主诉': '简要描述主要症状及持续时间，如：反复咳嗽咳痰3天，加重伴发热1天',
  '现病史': '起病时间、诱因、主要症状特点、伴随症状、诊治经过、一般情况',
  '既往史': '既往体健/患___病___年。否认高血压、糖尿病、冠心病等慢病。否认肝炎、结核等传染病史。否认手术、外伤史。否认过敏史。',
  '个人史': '生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。',
  '家族史': '父母体健，否认家族性遗传病史、传染病史。',
  '体格检查': '生命体征平稳。皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。',
  '专科情况': '请详细描述专科检查所见',
  '专科检查': '请详细描述专科检查所见',
  '辅助检查': '血常规：\n生化：\n影像学：\n其他：',
  '初步诊断': '1. 主要诊断\n2. 次要诊断',
  '诊断': '1. 主要诊断\n2. 次要诊断',
  '诊疗计划': '1. 进一步检查：\n2. 治疗方案：\n3. 护理措施：',
  '治疗计划': '1. 药物治疗：\n2. 对症支持\n3. 随诊计划：',
  '处理意见': '1. 完善相关检查\n2. 药物治疗\n3. 对症处理\n4. 随诊',
  '病程记录': '记录日期时间\n患者一般情况：\n症状变化：\n治疗措施：\n病情评估：',
  '查房记录': '___医师查房，患者一般情况可/差。查体：___。指示：___。遵嘱执行。',
  '护理记录': '生命体征：T P R BP\n病情观察：\n护理措施：\n效果评价：',
  '同意书': '一、病情及诊断\n二、治疗/手术名称\n三、风险及并发症\n四、替代方案\n五、患者意见：',
  '评估': '评估日期：\n评估方法：\n评估结果：\n风险等级：\n干预措施：',
  '医嘱': '1. 护理级别：\n2. 饮食：\n3. 药物治疗：\n4. 检查项目：\n5. 其他处置：',
  '处方': '药品名称 规格\n  用法用量\n  疗程',
  '申请': '申请项目：\n申请理由：\n患者病情摘要：',
  '报告': '检查所见：\n诊断印象：\n建议：',
  '手术': '手术名称：\n麻醉方式：\n手术经过：\n术中情况：',
  '麻醉': '麻醉方式：\n麻醉诱导：\n麻醉维持：\n术中生命体征：',
  '出院': '出院诊断：\n出院情况：\n出院医嘱：\n复诊时间：',
  '死亡': '死亡时间：\n死亡原因：\n死亡诊断：\n抢救经过：',
  '入院': '入院原因：\n入院诊断：\n入院查体：\n诊疗计划：',
  '讨论': '讨论时间：\n主持人：\n参加人员：\n讨论内容：\n总结意见：',
  '会诊': '会诊原因：\n会诊意见：\n处理建议：',
  '转科': '转科原因：\n转科前病情：\n转科后诊断：\n注意事项：',
  '交接班': '患者基本情况：\n目前病情：\n治疗方案：\n注意事项：\n观察重点：',
  '过敏史': '否认食物、药物过敏史。\n如有请填写：过敏原、反应表现、发生时间',
  '用药史': '目前用药：\n1. \n2. \n药物过敏史：',
  '监测': '日期\t时间\t监测项目\t结果\t备注',
  '质控': '检查项目：\n存在问题：\n整改措施：\n整改结果：',
  '随访': '随访日期：\n随访方式：\n随访内容：\n处理意见：\n下次随访：',
  '康复': '康复评估：\n康复目标：\n训练内容：\n注意事项：\n复诊计划：',
  '营养': '营养评估：\n营养诊断：\n营养方案：\n监测指标：',
  '疼痛': '疼痛部位：\n疼痛性质：\n疼痛评分：___分\n疼痛规律：\n处理措施：\n效果评价：',
  '婚育史': '婚姻状况：___  结婚年龄：___岁\n生育史：孕___产___  子女健康：___\n月经史：初潮___岁  周期___天  末次月经：___',
  '月经史': '初潮：___岁  周期：___天  经期：___天\n经量：多/中/少  痛经：有/无  末次月经：___',
  '生育史': '孕次：___  产次：___  现有子女：___人\n避孕方式：',
  '知情告知': '病情介绍：\n治疗方案：\n可能风险：\n患者意见：',
  '病例特点': '1. 患者___（性别/年龄），___起病\n2. 主要临床表现：___\n3. 既往史：___\n4. 体格检查：___\n5. 辅助检查：___',
  '拟诊讨论': '一、诊断及依据：\n二、鉴别诊断：\n三、诊疗计划：',
  '病情告知': '病情诊断：\n严重程度：\n治疗方案：\n预后风险：\n患者/家属意见：',
  '病历摘要': '患者___，性别___，年龄___岁。\n主诉：___\n现病史：___\n既往史：___\n查体：___\n辅助检查：___\n诊断：___',
  '治疗经过': '入院后完善相关检查，予___治疗。\n患者症状逐渐缓解/加重。\n目前病情：___。',
  '诊疗经过': '入院后完善相关检查，明确诊断。\n予___治疗。\n病情变化：___。\n期间行___检查/治疗。',
  '出院情况': '患者一般情况可，生命体征平稳。\n___症状明显缓解/消失。\n查体：___。\n复查___提示___。',
  '出院医嘱': '1. 出院带药：\n2. 休息与活动：\n3. 饮食指导：\n4. 复诊时间：___天后门诊复查\n5. 注意事项：',
  '手术经过': '麻醉成功后，患者取___位，常规消毒铺巾。\n取___切口，逐层切开。\n术中所见：___\n手术操作：___\n术中出血约___ml\n清点无误后逐层缝合。\n术毕安返。标本送病理。',
  '术后诊断': '1. 主要诊断\n2. 病理诊断（待回报）',
  '术前准备': '1. 完善术前检查\n2. 术前讨论已完成\n3. 患者及家属知情同意\n4. 术前禁食水___小时\n5. 备皮、皮试、肠道准备',
  '死亡原因': '直接死因：\n主要死因：\n辅助死因：',
  '死亡诊断': '1. 直接死亡原因\n2. 主要疾病诊断\n3. 其他疾病诊断',
  '上级医师查房意见': '___医师查房，详细询问病史，仔细查体后指示：\n一、病情评估：\n二、诊断分析：\n三、治疗调整：\n四、注意事项：',
  '讨论意见': '一、诊断讨论：\n二、治疗方案讨论：\n三、预后评估：\n四、最终决定：',
  '交班小结': '患者___，性别___，年龄___岁，诊断：___。\n目前病情：___\n治疗方案：___\n注意事项：___\n下一班需观察：___',
  '转入诊疗计划': '1. 转入原因：\n2. 转入后诊断：\n3. 诊疗计划：\n4. 护理级别：',
  '阶段小结': '入院日期：\n小结日期：\n住院天数：\n入院诊断：\n目前诊断：\n诊疗经过：\n目前病情：\n下一步诊疗计划：',
  '会诊意见': '会诊时间：\n会诊医师：\n一、病史特点：\n二、诊断意见：\n三、治疗建议：\n四、注意事项：',
  '健康教育': '一、疾病知识宣教\n二、用药指导\n三、饮食指导\n四、运动与康复\n五、复诊与随访\n六、注意事项与紧急情况处理',
  '护理评估': '一、一般资料\n二、健康状况评估\n三、心理社会评估\n四、护理体检\n五、主要护理问题',
  '护理计划': '护理诊断：\n1. \n2. \n护理目标：\n1. \n2. \n护理措施：\n1. \n2. ',
  '培训记录': '培训时间：\n培训主题：\n参加人员：\n培训内容：\n考核结果：',
  '会议记录': '时间：\n地点：\n主持人：\n议题：\n内容：\n决议：',
  '工作总结': '一、工作概况\n二、主要完成工作\n三、存在问题\n四、下一步计划',
  '手术具体名称': '搜索并选择手术名称，可多选',
  '手术名称': '搜索并选择手术名称，可多选',
  '拟行手术': '搜索并选择手术名称，可多选',
  '特殊检查具体名称': '搜索并选择检查项目名称，可多选',
  '特殊检查名称': '搜索并选择检查项目名称，可多选',
  '检查项目': '搜索并选择检查项目名称，可多选',
  '特殊治疗具体名称': '搜索并选择治疗项目名称，可多选',
  '特殊治疗名称': '搜索并选择治疗项目名称，可多选',
  '患者目前病情': '请输入患者目前病情概述',
  '目前病情': '请输入患者目前病情概述',
  '目前诊断和病情严重程度': '请输入患者目前病情概述，包括主要诊断、严重程度及进展情况',
  '主要症状': '请输入主要症状及持续时间',
  '体征': '请输入生命体征及阳性体征',
  '辅助检查结果': '请输入近期检查结果摘要',
  '拒绝原因详细说明': '请详细说明拒绝/放弃治疗的具体原因',
  '拒绝原因': '请详细说明拒绝/放弃治疗的具体原因',
  '患者声明': '患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担',
  '患者意见': '患者及家属对病情、治疗方案及风险后果已充分了解，自愿同意/拒绝上述治疗，后果自行承担',
  '麻醉方式': '如：全身麻醉、椎管内麻醉、局部浸润麻醉（可搜索选择）',
  '转科原因': '请详细说明转科的原因及依据',
  '营养评估': '评估患者营养状况：身高、体重、BMI、白蛋白、饮食摄入情况等',
  '疼痛评估': '疼痛部位：___\n疼痛性质：___\n疼痛评分：___分（0-10分）\n疼痛规律：___\n影响因素：___',
  '康复计划': '1. 康复目标：\n2. 训练内容：\n3. 训练频率：\n4. 注意事项：\n5. 复诊评估：',
  '用药指导': '1. 药物名称及用法：\n2. 常见不良反应及处理：\n3. 用药注意事项：\n4. 切勿自行增减药量或停药',
  '饮食指导': '1. 饮食类型：普食/半流/流质/低盐/低脂/糖尿病饮食等\n2. 推荐食物：\n3. 禁忌食物：\n4. 进食注意事项：',
  '生命体征': 'T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg',
  '一般检查': '一般情况：神志清楚，精神可，发育正常，营养中等。\n皮肤黏膜：无黄染，无皮疹。\n淋巴结：全身浅表淋巴结未触及肿大。\n头颈部：无畸形，瞳孔等大等圆，对光反射灵敏。颈软，无抵抗。\n胸部：胸廓对称，双肺呼吸音清。心率齐，各瓣膜未闻及杂音。\n腹部：腹软，无压痛、反跳痛，肝脾未触及。\n脊柱四肢：无畸形，活动自如。\n神经系统：生理反射存在，病理反射未引出。',
  '系统检查': '呼吸系统：双肺呼吸音清，未闻及干湿性啰音。\n循环系统：心率齐，各瓣膜听诊区未闻及病理性杂音。\n消化系统：腹软，无压痛、反跳痛，肝脾肋下未触及。\n泌尿系统：双肾区无叩痛。\n神经系统：生理反射存在，病理反射未引出。',
  '鉴别诊断': '1. 鉴别疾病1：鉴别依据___\n2. 鉴别疾病2：鉴别依据___\n3. 鉴别疾病3：鉴别依据___',
  '出院带药': '1. 药品名称 规格 用法用量 疗程\n2. ...',
  '术前诊断': '1. 主要诊断\n2. 次要诊断',
  '术后处理': '1. 监测生命体征\n2. 预防感染\n3. 止痛对症\n4. 伤口护理\n5. 饮食与活动指导',
  '手术指征': '1. 明确诊断：___\n2. 保守治疗无效/效果不佳\n3. 有手术适应症，无明显手术禁忌症\n4. 患者及家属知情同意',
  '手术风险': '1. 麻醉意外、过敏反应、心脑血管意外\n2. 术中出血、损伤周围组织器官\n3. 术后感染、伤口愈合不良\n4. 术后并发症（根据具体手术填写）\n5. 其他不可预知的风险',
};

const KEYWORD_PLACEHOLDERS: [string, string][] = [
  ['死亡原因', '直接死因：\n主要死因：\n辅助死因：'],
  ['促进死亡', '与死亡相关的其他疾病或情况，如有请填写'],
  ['手术具体名称', '搜索并选择手术名称，可多选'],
  ['手术名称', '搜索并选择手术名称，可多选'],
  ['拟行手术', '搜索并选择手术名称，可多选'],
  ['特殊检查具体名称', '搜索并选择检查项目名称，可多选'],
  ['特殊检查名称', '搜索并选择检查项目名称，可多选'],
  ['检查项目', '搜索并选择检查项目名称，可多选'],
  ['特殊治疗具体名称', '搜索并选择治疗项目名称，可多选'],
  ['特殊治疗名称', '搜索并选择治疗项目名称，可多选'],
  ['患者目前病情', '请输入患者目前病情概述'],
  ['目前病情', '请输入患者目前病情概述'],
  ['主要症状', '请输入主要症状及持续时间'],
  ['体征', '请输入生命体征及阳性体征'],
  ['辅助检查结果', '请输入近期检查结果摘要'],
  ['拒绝原因详细说明', '请详细说明拒绝/放弃治疗的具体原因'],
  ['拒绝原因', '请详细说明拒绝/放弃治疗的具体原因'],
  ['患者声明', '患者及家属对病情、治疗方案及风险后果已充分了解，自愿拒绝/放弃上述治疗，后果自行承担'],
  ['主诉', '简要描述主要症状及持续时间'],
  ['现病史', '起病时间、诱因、主要症状、伴随症状、诊治经过、一般情况'],
  ['既往史', '否认高血压、糖尿病、冠心病等慢病。否认传染病史、手术外伤史、过敏史。'],
  ['个人史', '生于原籍，久居本地。无烟酒嗜好。职业：___。婚育史：___。'],
  ['家族史', '父母体健，否认家族性遗传病史、传染病史。'],
  ['体格检查', '生命体征平稳。全身皮肤黏膜无黄染。双肺呼吸音清。心率齐。腹软无压痛。'],
  ['专科', '请详细描述专科检查所见'],
  ['辅助检查', '相关检查结果：\n血常规：\n生化：\n影像学：\n其他：'],
  ['初步诊断', '1. 主要诊断\n2. 次要诊断'],
  ['诊断意见', '1. \n2. '],
  ['诊疗计划', '1. 进一步检查：\n2. 治疗方案：\n3. 护理措施：'],
  ['治疗计划', '1. 药物治疗：\n2. 对症支持\n3. 随诊计划：'],
  ['处理意见', '1. 完善相关检查\n2. 药物治疗\n3. 对症处理\n4. 随诊'],
  ['病程记录', '记录日期时间\n患者一般情况：\n症状变化：\n治疗措施：\n病情评估：'],
  ['查房记录', '___医师查房，患者一般情况。查体：___。指示：___。'],
  ['护理记录', '生命体征：T P R BP\n病情观察：\n护理措施：\n效果评价：'],
  ['同意书', '一、病情及诊断\n二、治疗/手术名称\n三、风险及并发症\n四、替代方案\n五、患者意见'],
  ['评估', '评估日期：\n评估方法：\n评估结果：\n风险等级：\n干预措施：'],
  ['记录', '时间：\n内容：\n签名：'],
  ['医嘱', '1. 护理级别：\n2. 饮食：\n3. 药物治疗：\n4. 检查项目：\n5. 其他处置：'],
  ['处方', '药品名称 规格\n  用法用量\n  疗程'],
  ['申请', '申请项目：\n申请理由：\n患者病情摘要：'],
  ['报告', '检查所见：\n诊断印象：\n建议：'],
  ['手术', '手术名称：\n麻醉方式：\n手术经过：\n术中情况：'],
  ['麻醉', '麻醉方式：\n麻醉诱导：\n麻醉维持：\n术中生命体征：'],
  ['出院', '出院诊断：\n出院情况：\n出院医嘱：\n复诊时间：'],
  ['死亡', '死亡时间：\n死亡原因：\n死亡诊断：\n抢救经过：'],
  ['入院', '入院原因：\n入院诊断：\n入院查体：\n诊疗计划：'],
  ['讨论', '讨论时间：\n主持人：\n参加人员：\n讨论内容：\n总结意见：'],
  ['会诊', '会诊原因：\n会诊意见：\n处理建议：'],
  ['转科', '转科原因：\n转科前病情：\n转科后诊断：\n注意事项：'],
  ['交接班', '患者基本情况：\n目前病情：\n治疗方案：\n注意事项：\n观察重点：'],
  ['过敏', '否认食物、药物过敏史。\n如有请填写：过敏原、反应表现、发生时间'],
  ['用药', '目前用药：\n1. \n2. \n药物过敏史：'],
  ['监测', '日期\t时间\t监测项目\t结果\t备注'],
  ['质控', '检查项目：\n存在问题：\n整改措施：\n整改结果：'],
  ['培训', '培训主题：\n培训时间：\n参加人员：\n培训内容：\n考核结果：'],
  ['会议', '时间：\n地点：\n主持人：\n议题：\n内容：\n决议：'],
  ['总结', '一、工作概况\n二、主要成果\n三、存在问题\n四、下一步计划'],
  ['随访', '随访日期：\n随访方式：\n随访内容：\n处理意见：\n下次随访：'],
  ['教育', '一、疾病知识\n二、用药指导\n三、饮食指导\n四、注意事项\n五、复诊安排'],
  ['康复', '康复评估：\n康复目标：\n训练内容：\n注意事项：\n复诊计划：'],
  ['营养', '营养评估：\n营养诊断：\n营养方案：\n监测指标：'],
  ['疼痛', '疼痛部位：\n疼痛性质：\n疼痛评分：___分\n疼痛规律：\n处理措施：\n效果评价：'],
  ['告知', '病情介绍：\n治疗方案：\n可能风险：\n患者意见：'],
  ['知情', '病情介绍：\n治疗方案：\n可能风险：\n患者意见：'],
  ['病情', '患者目前病情：\n主要症状：\n体征：\n辅助检查结果：'],
  ['病史', '患者___（性别/年龄），___起病，___病程。\n主要症状：___\n既往史：___'],
  ['病例特点', '1. 一般情况：性别、年龄、职业\n2. 主诉及主要症状\n3. 既往史要点\n4. 体格检查阳性发现\n5. 辅助检查重要结果'],
  ['拟诊讨论', '一、诊断及依据：\n二、鉴别诊断：\n三、诊疗计划：'],
  ['用药指导', '1. 药物名称及用法用量\n2. 常见不良反应及处理\n3. 注意事项\n4. 切勿自行增减药量或停药'],
  ['饮食指导', '1. 饮食类型：普食/半流/低盐/低脂等\n2. 推荐食物\n3. 禁忌食物\n4. 进食注意事项'],
  ['生命体征', 'T:___℃  P:___次/分  R:___次/分  BP:___/___mmHg'],
];

// 医院表头：横排居中布局（全站统一）
// 第一行：院徽 + 中文院名 + 英文院名（中文在上英文在下，整体居中）
// 第二行：文书标题，居中
// 第三行：患者信息行（左右分布）+ 上下横线
function HospitalHeader({
  hospitalName,
  hospitalEnName,
  title,
  titleColor = '#000',
  patientInfo,
  showPatientInfo = true,
  assessmentDate,
}: {
  hospitalName: string;
  hospitalEnName: string;
  title: string;
  titleColor?: string;
  patientInfo?: {
    department?: string;
    ward?: string;
    bedNo?: string;
    inpatientNo?: string;
    patientName?: string;
    gender?: string;
    age?: string;
    admissionDate?: string;
    dischargeDate?: string;
  };
  showPatientInfo?: boolean;
  assessmentDate?: string;
}) {
  return (
    <div className="relative mb-2" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>

      {/* 第一行：院徽 + 中英文院名（院徽居左垂直居中，中英文视觉等宽） */}
      <div className="flex items-center justify-center gap-1" style={{ minHeight: '67px' }}>
        <Image
          src={nailongEmblem}
          alt="医院院徽"
          loading="eager"
          className="rounded-full object-cover flex-shrink-0"
          style={{ height: '67px', width: '67px', display: 'block', backgroundColor: 'transparent' }}
        />
        <div
          style={{
            textAlign: 'center',
            width: '360px',
            minWidth: '360px',
          }}
        >
          <div
            style={{
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '2px',
              lineHeight: 1.2,
              fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              width: '100%',
              whiteSpace: 'nowrap',
              height: '28px',
            }}
          >
            {hospitalName}
          </div>
          <div
            style={{
              fontSize: '11px',
              marginTop: '6px',
              fontFamily: "'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif",
              fontStyle: 'italic',
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              letterSpacing: '1.5px',
              wordSpacing: '0.18em',
              width: '100%',
              whiteSpace: 'nowrap',
              overflow: 'visible',
              height: '16px',
            }}
          >
            {hospitalEnName}
          </div>
        </div>
      </div>

      {/* 第二行：文书标题（在横线上方，紧贴院名下方） */}
      <div
        className="font-bold text-center mx-auto"
        style={{
          fontSize: '20px',
          letterSpacing: '0.15em',
          lineHeight: 1.3,
          color: titleColor,
          fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
          paddingTop: '10px',
          paddingBottom: '6px',
        }}
      >
        {title}
      </div>

      {/* 第三行：测评日期 + 横线分隔 */}
      {assessmentDate && (
        <div style={{
          textAlign: 'right',
          fontSize: '13px',
          fontFamily: 'SimSun, serif',
          color: '#000',
          marginBottom: '6px',
          lineHeight: 1,
        }}>
          测评日期：{assessmentDate}
        </div>
      )}
      <div style={{ height: '2px', background: '#1f2937', width: '100%', display: 'block', marginTop: '4px', marginBottom: '8px' }} />

      {/* 第四行：患者信息行（上下不超横线范围，左右留距） */}
      {patientInfo && showPatientInfo && (
          <div
            style={{
              width: '100%',
              maxWidth: '100%',
              overflow: 'visible',
            }}
          >
          <div
            style={{
              fontSize: '11px',
              fontFamily: 'SimSun, "宋体", serif',
              color: '#000',
              width: '100%',
              lineHeight: '1.8',
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '4px 12px',
            }}
          >
            <PatientInfoItem label="姓 名" value={patientInfo.patientName} />
            <PatientInfoItem label="性 别" value={patientInfo.gender} />
            <PatientInfoItem label="年 龄" value={formatAge(patientInfo.age)} />
            <PatientInfoItem label="科 别" value={patientInfo.department} />
            <PatientInfoItem label="床 号" value={patientInfo.bedNo} />
            {/* 第2行：病区对齐姓名列，住院号对齐性别列，入院日期/出院日期依次对齐年龄/科别列 */}
            <PatientInfoItem label="病 区" value={patientInfo.ward} gridColumn="1" />
            <PatientInfoItem label="住院号" value={patientInfo.inpatientNo} noEllipsis gridColumn="2" />
            <PatientInfoItem label="入院日期" value={patientInfo.admissionDate} noEllipsis gridColumn="3" />
            <PatientInfoItem label="出院日期" value={patientInfo.dischargeDate} noEllipsis gridColumn="4" />
          </div>
        </div>
      )}
    </div>
  );
}

function PatientInfoItem({ label, value, bedWidth = false, noFlex = false, noEllipsis = false, gridColumn }: { label: string; value?: string; bedWidth?: boolean; noFlex?: boolean; noEllipsis?: boolean; gridColumn?: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        whiteSpace: 'nowrap',
        minWidth: 0,
        width: '100%',
        gridColumn,
      }}
    >
      <span style={{ whiteSpace: 'nowrap', flexShrink: 0, fontSize: '10px', width: noEllipsis ? 'auto' : '5em', textAlign: 'justify', textAlignLast: 'justify', paddingRight: '3px' }}>{label}：</span>
      <span
        style={{
          flex: noEllipsis ? '1 1 auto' : noFlex ? '0 1 auto' : 1,
          minWidth: 0,
          maxWidth: bedWidth ? '120px' : undefined,
          width: noEllipsis ? 'auto' : noFlex ? 'auto' : undefined,
          padding: '0 2px',
          lineHeight: '1.4',
          textAlign: 'left',
          whiteSpace: 'nowrap',
          overflow: noEllipsis ? 'visible' : 'hidden',
          textOverflow: noEllipsis ? 'clip' : 'ellipsis',
          letterSpacing: 0,
          fontSize: '9px',
          borderBottom: '1px solid #333',
        }}
      >
        {value || ''}
      </span>
    </div>
  );
}

function getFieldPlaceholder(label: string, section?: string): string {
  // 1. 精确匹配优先（PLACEHOLDER_MAP 已按完整 label 匹配）
  if (PLACEHOLDER_MAP[label]) return PLACEHOLDER_MAP[label];
  // 2. 关键词模糊匹配（按数组顺序，更具体的关键词排在前面）
  for (const [keyword, template] of KEYWORD_PLACEHOLDERS) {
    if (label.includes(keyword)) return template;
  }
  // 3. 兜底
  return section ? `请输入${section}相关${label}内容` : `请输入${label}内容`;
}

function EditablePatientField({
  label,
  value,
  onChange,
  type = 'text',
  options = [],
  noEllipsis = false,
  autoShrink = false,
  hideEmptyBorder = false,
  gridColumn,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'select';
  options?: string[];
  noEllipsis?: boolean;
  autoShrink?: boolean;
  hideEmptyBorder?: boolean;
  gridColumn?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditVal(value);
  }, [value]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const save = () => {
    setEditing(false);
    if (editVal !== value) {
      onChange(editVal);
    }
  };

  return (
    <div
      data-doc-field="patient"
      style={{
        display: 'flex',
        alignItems: 'center',
        minWidth: 0,
        gap: '2px',
        width: '100%',
        gridColumn,
      }}
    >
      <span
        style={{
          display: 'inline-block',
          width: noEllipsis ? 'auto' : '5em',
          textAlign: 'justify',
          textAlignLast: 'justify',
          whiteSpace: 'nowrap',
          flex: '0 0 auto',
          paddingRight: noEllipsis ? '3px' : '4px',
          fontSize: '13px',
        }}
      >
        {label}：
      </span>
      {editing && type === 'select' ? (
        <select
          value={editVal}
          onChange={(e) => {
            setEditVal(e.target.value);
            onChange(e.target.value);
            setEditing(false);
          }}
          onBlur={() => setEditing(false)}
          autoFocus
          style={{
            flex: '0 1 auto',
            minWidth: 0,
            width: 'auto',
            fontSize: '10px',
            fontFamily: '"SimSun", "宋体", serif',
            border: 'none',
            borderBottom: '1px solid #64748b',
            outline: 'none',
            background: 'transparent',
            padding: '1px 0',
            color: '#000',
          }}
        >
          <option value="">　</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : editing ? (
        <input
          ref={inputRef}
          type="text"
          value={editVal}
          size={Math.max(editVal.length || value.length, 4)}
          onChange={(e) => setEditVal(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') {
              setEditVal(value);
              setEditing(false);
            }
          }}
          style={{
            flex: '0 1 auto',
            minWidth: 0,
            width: 'auto',
            fontSize: '10px',
            fontFamily: '"SimSun", "宋体", serif',
            border: 'none',
            borderBottom: '1px solid #64748b',
            outline: 'none',
            background: 'transparent',
            padding: '1px 0',
            color: '#000',
          }}
        />
      ) : (
        <span
          onClick={() => setEditing(true)}
          style={{
            flex: noEllipsis ? '1 1 auto' : '1 1 auto',
            minWidth: 0,
            maxWidth: '100%',
            width: 'auto',
            cursor: 'text',
            whiteSpace: noEllipsis ? 'normal' : 'nowrap',
            overflow: noEllipsis ? 'visible' : 'hidden',
            textOverflow: 'clip',
            fontSize: noEllipsis ? '10px' : '9px',
            lineHeight: noEllipsis ? '1.25' : '1.4',
            overflowWrap: noEllipsis ? 'anywhere' : 'normal',
            letterSpacing: 0,
            color: '#000',
            padding: '1px 0',
            borderBottom: hideEmptyBorder
              ? '1px dashed transparent'
              : value ? '1px dashed transparent' : '1px solid #94a3b8',
            display: 'inline-block',
          }}
        >
          {value || ''}
        </span>
      )}
    </div>
  );
}

function EditableDateInline({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditVal(value);
  }, [value]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const save = () => {
    setEditing(false);
    const v = editVal.trim();
    if (v && v !== value) {
      onChange(v);
    }
  };

  const displayDate = formatChineseDate(splitDateTime(value).date) || '';

  return editing ? (
    <input
      ref={inputRef}
      type="text"
      value={splitDateTime(editVal).date || editVal}
      onChange={(e) => setEditVal(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === 'Enter') save();
        if (e.key === 'Escape') {
          setEditVal(value);
          setEditing(false);
        }
      }}
      style={{
        fontSize: '12px',
        fontFamily: '"SimSun", "宋体", serif',
        border: 'none',
        borderBottom: '1px solid #64748b',
        outline: 'none',
        background: 'transparent',
        padding: '1px 0',
        color: '#475569',
        width: '110px',
        textAlign: 'left',
      }}
      placeholder="yyyy-mm-dd"
    />
  ) : (
    <span
      data-doc-field="date"
      onClick={() => setEditing(true)}
      style={{
        cursor: 'text',
        whiteSpace: 'nowrap',
        color: '#475569',
        padding: '1px 0',
        borderBottom: value ? '1px dashed transparent' : '1px solid #94a3b8',
        display: 'inline-block',
        minWidth: '110px',
        textAlign: 'left',
      }}
    >
      {displayDate}
    </span>
  );
}

function isConsentTemplate(template: DocTemplate): boolean {
  if (template.cat && (template.cat.includes('知情') || template.cat.includes('同意'))) {
    return true;
  }
  if (/知情|同意书|告知书/.test(template.name)) {
    return true;
  }
  return false;
}

export default function DocFormPage() {
  const { docId, recordId } = useParams<{ docId: string; recordId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { hospitalName, hospitalEnName } = useHospitalName();

  const listPath = (() => {
    const path = location.pathname;
    if (path.startsWith('/hospital/emr/')) {
      if (path.includes('/outpatient-docs/')) return '/hospital/emr/outpatient-docs';
      if (path.includes('/inpatient-docs/')) return '/hospital/emr/inpatient-docs';
      if (path.includes('/specialty-docs/')) return '/hospital/emr/specialty-docs';
      if (path.includes('/consent-docs/')) return '/hospital/emr/consent-docs';
      if (path.includes('/orders-docs/')) return '/hospital/emr/orders-docs';
      return '/hospital/emr/center';
    }
    if (path.startsWith('/hospital/nis/')) return '/hospital/nis/nursing-docs';
    if (path.startsWith('/hospital/or/')) return '/hospital/or/surgery-docs';
    return '/hospital/emr/center';
  })();
  const printRef = useRef<HTMLDivElement>(null);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [stamped, setStamped] = useState(false);
  const a4ContentRef = useRef<HTMLDivElement>(null);
  const isMountedRef = useRef<boolean>(true);
  const exportAbortRef = useRef<{ cancelled: boolean } | null>(null);

  // 组件挂载/卸载标记，防止异步操作中对已卸载组件 setState
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // 取消进行中的导出操作
      if (exportAbortRef.current) {
        exportAbortRef.current.cancelled = true;
        exportAbortRef.current = null;
      }
    };
  }, []);

  const template = docTemplates.find(
    (t: DocTemplate) => t.id === Number(docId)
  );
  const isStampEnabled = template ? STAMP_ENABLED_TEMPLATE_IDS.includes(template.id) : false;

  const [record, setRecord] = useState<DocRecord | null>(null);
  const [recordLoading, setRecordLoading] = useState<boolean>(true);
  const richHtmlRef = useRef<string>('');
  const patientDetailEnrichRef = useRef<string>('');

  const { data: customDiags = [] } = useCustomDiagnoses();
  const diagnosisOptions: DiagnosisOption[] = useMemo(() => {
    const preset: DiagnosisOption[] = GENERAL_DIAGNOSES.map((d) => ({
      id: `preset:${d.key}`,
      name: d.name,
      source: 'preset' as const,
      department: d.department,
    }));
    const custom: DiagnosisOption[] = customDiags.map((d) => ({
      id: `custom:${d.id}`,
      name: d.name,
      source: 'custom' as const,
      department: d.department,
    }));
    return [...custom, ...preset];
  }, [customDiags]);

  const currentDoctorName = record?.doctorName || '乐可';
  const signatureImage = hasDoctorSignature(currentDoctorName)
    ? getDoctorSignature(currentDoctorName)
    : '';

  useEffect(() => {
    if (recordLoading || !template || !record) return;
    richHtmlRef.current = record.richHtml || formDataToHtml(template, record.formData);
  }, [recordLoading]);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<DocRecord[]>([]);

  const refetchHistory = async () => {
    if (!template || !record) return;
    try {
      const list = await getDocHistory(template.id, record.patientId);
      const seen = new Set<string>();
      const deduped: DocRecord[] = [];
      for (const item of list) {
        if (item.id && !seen.has(item.id)) {
          seen.add(item.id);
          deduped.push(item);
        }
      }
      setHistory(deduped);
    } catch {
      setHistory([]);
    }
  };
  const [scaleFillCount, setScaleFillCount] = useState<number>(0);
  const [scaleFillLoading, setScaleFillLoading] = useState<boolean>(false);
  const scaleFillTriggerRef = useRef<string>('');
  const [contextPatient, setContextPatient] = useEmrPatientSafe();

  // AI 文书帮写状态
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [aiPromptText, setAiPromptText] = useState('');
  const [aiTargetField, setAiTargetField] = useState<DocField | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAiHealth()
      .then(({ enabled }) => { if (!cancelled) setAiAvailable(enabled); })
      .catch(() => { if (!cancelled) setAiAvailable(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!template) return;
    let cancelled = false;

    async function loadRecord() {
      if (recordId && recordId !== 'new') {
        try {
          const existing = await getDocRecord(recordId);
          if (cancelled) return;
          if (existing) {
            setRecord(existing);
            // 如果记录有关联患者，同步到 context（确保 PatientSelect 能正确展示，校验状态与记录一致）
            if (existing.patientId && contextPatient?.id !== existing.patientId) {
              const inpatientNos = Array.isArray(existing.formData.inpatientNos) ? existing.formData.inpatientNos : [];
              const outpatientNos = Array.isArray(existing.formData.outpatientNos) ? existing.formData.outpatientNos : [];
              const inpatientNo = pickInpatientNo({
                inpatientNo: String(existing.formData.inpatientNo || ''),
                inpatientNos,
                patientNo: String(existing.formData.patientNo || ''),
              });
              const outpatientNo = String(existing.formData.outpatientNo || outpatientNos[0] || '');
              const patientNo = String(existing.formData.patientNo || inpatientNo || outpatientNo || '');
              setContextPatient({
                id: existing.patientId,
                name: existing.patientName || '',
                patientNo,
                inpatientNo,
                inpatientNos,
                outpatientNo,
                outpatientNos,
                gender: String(existing.formData.gender || ''),
                age: existing.formData.age ? Number(existing.formData.age) : 0,
                phone: String(existing.formData.phone || ''),
                idCard: String(existing.formData.idCard || ''),
                address: String(existing.formData.address || ''),
                department: String(existing.formData.department || ''),
                ward: String(existing.formData.ward || ''),
                bedNo: String(existing.formData.bedNo || ''),
                patientType: String(existing.formData.patientType || ''),
                diagnosis: String(existing.formData.diagnosis || existing.formData.admissionDiagnosis || existing.formData.dischargeDiagnosis || ''),
              });
            }
            setRecordLoading(false);
            return;
          }
        } catch {
          // 加载失败，走新建流程
        }
      }
      // 新建记录
      const newRec = createNewRecord(template.id, template.name);
      const now = new Date();
      const dateTimeNow = formatDateTime(now);
      const eventDateKeys = new Set(['deathDate', 'deathDateTime', 'injuryDate']);
      template.fields.forEach((f: DocField) => {
        if (f.type === 'date' && !newRec.formData[f.key] && !eventDateKeys.has(f.key)) {
          newRec.formData[f.key] = isPureDateField(f) ? formatDate(now) : dateTimeNow;
        }
        // 入院次数默认为第1次
        if (f.key === 'admissionCount' && !newRec.formData[f.key]) {
          newRec.formData[f.key] = '1';
        }
      });
      if (contextPatient) {
        newRec.patientId = contextPatient.id;
        newRec.patientName = contextPatient.name;
        newRec.formData = {
          ...newRec.formData,
          patientName: contextPatient.name,
          idCard: contextPatient.idCard || '',
          patientNo: contextPatient.patientNo || '',
          gender: contextPatient.gender || '',
          age: contextPatient.age ? String(contextPatient.age) : '',
          phone: contextPatient.phone || '',
          address: contextPatient.address || '',
          department: contextPatient.department || '',
          bedNo: contextPatient.bedNo || '',
          ward: (contextPatient as { ward?: string })?.ward || '',
          inpatientNo: pickInpatientNo(contextPatient as { inpatientNo?: string; inpatientNos?: string[]; patientNo?: string }),
          inpatientNos: contextPatient.inpatientNos || [],
          outpatientNo: contextPatient.outpatientNo || '',
          outpatientNos: contextPatient.outpatientNos || [],
          patientType: contextPatient.patientType || '',
          diagnosis: contextPatient.diagnosis || '',
          admissionDate: (contextPatient as { admissionDate?: string })?.admissionDate || '',
          dischargeDate: (contextPatient as { dischargeDate?: string })?.dischargeDate || '',
        };
        if (template.id === 10) {
          newRec.formData.deceasedName = contextPatient.name || '';
        }
      }
      setRecord(newRec);
      setRecordLoading(false);
    }

    loadRecord();
    return () => { cancelled = true; };
  }, [template, recordId]);

  // 全局患者主档是异步补齐的：新建草稿初始化早于患者主档刷新时，这里只回填空白头部字段，
  // 不覆盖已填写的临床正文；历史记录不跟随当前上下文改写。
  useEffect(() => {
    if (recordId && recordId !== 'new') return;
    if (!template || recordLoading || !record || !contextPatient) return;
    if (record.patientId && record.patientId !== contextPatient.id) return;

    setRecord((prev) => {
      if (!prev) return prev;
      const oldForm = prev.formData || {};
      const nextForm: Record<string, string | string[]> = { ...oldForm };
      const setIfBlank = (key: string, value: string) => {
        if (!String(nextForm[key] ?? '').trim()) nextForm[key] = value;
      };
      const setArrayIfBlank = (key: string, value: string[]) => {
        const arr = Array.isArray(nextForm[key]) ? nextForm[key] : [];
        if (arr.length === 0 && value.length > 0) nextForm[key] = value;
      };

      setIfBlank('patientName', contextPatient.name || '');
      if (template.id === 10) setIfBlank('deceasedName', contextPatient.name || '');
      setIfBlank('idCard', contextPatient.idCard || '');
      setIfBlank('patientNo', contextPatient.patientNo || '');
      setIfBlank('gender', contextPatient.gender || '');
      setIfBlank('age', contextPatient.age ? String(contextPatient.age) : '');
      setIfBlank('phone', contextPatient.phone || '');
      setIfBlank('address', contextPatient.address || '');
      setIfBlank('department', contextPatient.department || '');
      setIfBlank('bedNo', contextPatient.bedNo || '');
      setIfBlank('ward', (contextPatient as { ward?: string })?.ward || '');
      setIfBlank(
        'inpatientNo',
        pickInpatientNo(contextPatient as { inpatientNo?: string; inpatientNos?: string[]; patientNo?: string }),
      );
      setArrayIfBlank('inpatientNos', contextPatient.inpatientNos || []);
      setIfBlank('outpatientNo', contextPatient.outpatientNo || '');
      setArrayIfBlank('outpatientNos', contextPatient.outpatientNos || []);
      setIfBlank('patientType', contextPatient.patientType || '');
      setIfBlank('diagnosis', contextPatient.diagnosis || '');
      setIfBlank('admissionDate', (contextPatient as { admissionDate?: string })?.admissionDate || '');
      setIfBlank('dischargeDate', (contextPatient as { dischargeDate?: string })?.dischargeDate || '');

      const changed = Object.keys(nextForm).some((k) => nextForm[k] !== oldForm[k])
        || (!prev.patientId && !!contextPatient.id);
      if (!changed) return prev;

      richHtmlRef.current = formDataToHtml(template, nextForm);
      return {
        ...prev,
        patientId: prev.patientId || contextPatient.id,
        patientName: String(nextForm.patientName || prev.patientName || ''),
        formData: nextForm,
      };
    });
  }, [template, recordId, recordLoading, record, contextPatient]);

  // 本地旧选中患者可能未带 extra.ward/diagnosis；新建草稿按姓名再查一次后端主档，补齐空白头部字段。
  useEffect(() => {
    if (recordId && recordId !== 'new') return;
    if (recordLoading || !record || !contextPatient?.name) return;
    if (record.patientId && contextPatient.id && record.patientId !== contextPatient.id) return;
    const enrichKey = `${contextPatient.id || contextPatient.name}:${contextPatient.name}`;
    if (patientDetailEnrichRef.current === enrichKey) return;
    patientDetailEnrichRef.current = enrichKey;

    let alive = true;
    void (async () => {
      try {
        const res = await searchPatients({ keyword: contextPatient.name, page: 1, pageSize: 20 });
        const rows = (Array.isArray(res) ? res : res?.items || []) as unknown as Array<Record<string, unknown>>;
        const hit = rows.find((r) => String(r.name || r.patientName || '') === contextPatient.name) || rows[0];
        if (!alive || !hit) return;
        const extra = (hit.extra || {}) as Record<string, unknown>;
        const ward = String(hit.ward || extra.ward || '');
        const department = String(hit.department || extra.department || '');
        const bedNo = String(hit.bedNo || extra.bedNo || '');
        const diagnosis = String(hit.diagnosis || extra.diagnosis || '');
        const admissionDate = String(hit.admissionDate || extra.admissionDate || '');
        const inpatientNos = Array.isArray(hit.inpatientNos) ? hit.inpatientNos : Array.isArray(hit.inpatient_nos) ? hit.inpatient_nos : [];
        const outpatientNos = Array.isArray(hit.outpatientNos) ? hit.outpatientNos : Array.isArray(hit.outpatient_nos) ? hit.outpatient_nos : [];
        const inpatientNo = String(hit.inpatientNo || inpatientNos[0] || '');
        const outpatientNo = String(hit.outpatientNo || outpatientNos[0] || '');

        setContextPatient({
          ...(contextPatient as Patient),
          id: String(hit.id || contextPatient.id || ''),
          name: contextPatient.name,
          gender: String(hit.gender || contextPatient.gender || ''),
          age: hit.age != null ? Number(hit.age) : contextPatient.age,
          phone: String(hit.phone || contextPatient.phone || ''),
          address: String(hit.address || contextPatient.address || ''),
          department,
          ward,
          bedNo,
          inpatientNo,
          inpatientNos,
          outpatientNo,
          outpatientNos,
          patientType: String(hit.patientType || contextPatient.patientType || ''),
          diagnosis,
          admissionDate,
        });

        setRecord((prevRecord) => {
          if (!prevRecord) return prevRecord;
          const oldForm = prevRecord.formData || {};
          const nextForm: Record<string, string | string[]> = { ...oldForm };
          const setIfBlank = (key: string, value: string) => {
            if (!String(nextForm[key] ?? '').trim()) nextForm[key] = value;
          };
          const setArrayIfBlank = (key: string, value: string[]) => {
            const arr = Array.isArray(nextForm[key]) ? nextForm[key] : [];
            if (arr.length === 0 && value.length > 0) nextForm[key] = value;
          };
          setIfBlank('department', department);
          setIfBlank('bedNo', bedNo);
          setIfBlank('ward', ward);
          setIfBlank('inpatientNo', inpatientNo);
          setArrayIfBlank('inpatientNos', inpatientNos);
          setIfBlank('outpatientNo', outpatientNo);
          setArrayIfBlank('outpatientNos', outpatientNos);
          setIfBlank('patientType', String(hit.patientType || ''));
          setIfBlank('diagnosis', diagnosis);
          setIfBlank('admissionDate', admissionDate);
          if (template.id === 10) setIfBlank('deceasedName', String(hit.name || hit.patientName || ''));

          const changed = Object.keys(nextForm).some((k) => nextForm[k] !== oldForm[k]);
          if (!changed) return prevRecord;
          richHtmlRef.current = formDataToHtml(template, nextForm);
          return {
            ...prevRecord,
            patientId: String(hit.id || prevRecord.patientId || ''),
            formData: nextForm,
          };
        });
      } catch {
        // 主档详情补齐失败不阻塞手工填写
      }
    })();

    return () => {
      alive = false;
    };
  }, [template, recordId, recordLoading, record, contextPatient, setContextPatient]);

  const updateField = (key: string, value: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        formData: { ...prev.formData, [key]: value },
      };
    });
  };

  const updateFieldArray = (key: string, values: string[]) => {
    const normalizedRaw = Array.from(new Set((values || []).map((n) => String(n || '').trim()).filter(Boolean)));
    const normalized = normalizedRaw.length > 1 ? normalizedRaw.filter((n) => n !== '乐可') : normalizedRaw;
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        formData: { ...prev.formData, [key]: normalized },
      };
    });
  };

  // AI 回填：基于上一次记录合并写入字段，并放弃旧富文本（richHtml），让画布按最新表单数据重建
  const commitAiFieldValue = (key: string, value: string) => {
    setRecord((prev) => {
      if (!prev) return prev;
      const newFormData = { ...prev.formData, [key]: value };
      richHtmlRef.current = formDataToHtml(template, newFormData);
      const next: DocRecord = { ...prev, formData: newFormData, richHtml: '' };
      return next;
    });
  };

  // AI 按模板字段帮写文本框内容；失败抛出，由上层统一提示；返回最终写入值
  const runAiField = async (
    field: DocField,
    instruction = '',
    scope: 'field' | 'all' = 'field',
    baseFormData?: Record<string, string | string[]>,
  ): Promise<string> => {
    const source = baseFormData ?? record?.formData;
    const draft = String(source?.[field.key] ?? '');
    const narrative = isNarrativeAiField(field);
    const filledContext = Object.entries(source || {})
      .filter(([k, v]) => {
        if (k === field.key || v == null || String(v).trim() === '') return false;
        const relatedField = template.fields.find((ff: DocField) => ff.key === k);
        return relatedField ? !isIdentityAiField(relatedField) : true;
      })
      .map(([k, v]) => {
        const f = template.fields.find((ff: DocField) => ff.key === k);
        return `${f ? f.label : k}：${String(v).trim()}`;
      })
      .join('\n');
    const sectionLabel = field.section ? `【${field.section}】` : '';
    const baseInstruction = narrative
      ? `请仅撰写${sectionLabel}${field.label}本分节正文；只围绕本题标题所要求的病史/病情/原因/经过/意见展开，不要撰写其他分节或其他字段；信息不足处按病历规范留占位横线，不得编造检查数值、既往病史或诊断。`
      : `请仅填写${sectionLabel}${field.label}这一个短字段的最终答案；不要撰写其他分节、其他字段，不要罗列患者身份信息，不要输出解释或提纲。`;
    // 整份生成时，“全文 N 字”是整篇文书要求，不能按每个字段重复执行；单字段生成时才把字数要求带入本字段。
    const scopedInstruction = scope === 'all'
      ? instruction.replace(/\d+(?:\.\d+)?\s*千?\s*(?:个|汉)*字[^；。\n]*/g, '').trim()
      : instruction.trim();
    const mergedInstruction = scopedInstruction
      ? `${baseInstruction}\n医生补充要求：${scopedInstruction}`
      : baseInstruction;
    const explicitWordTarget = /\d+(?:\.\d+)?\s*千?\s*(?:个|汉)*字/.test(scopedInstruction);
    const aiText = await generateDocText({
      docType: 'default',
      docTitle: `${template.name || '病历文书'}${field.section ? `-${field.section}` : ''}-${field.label}`,
      patient: contextPatient,
      draft,
      extraContext: scope === 'all' ? filledContext : '',
      instruction: mergedInstruction,
      maxTokens: scope === 'all' && !narrative ? 4096 : undefined,
      excludePatientContext: !narrative,
      minimumWords: narrative && scope === 'field' && !explicitWordTarget ? 5300 : 0,
      fieldLabel: field.label,
    });
    if (!aiText) throw new Error('empty');
    // 选择类字段：在可选范围内匹配 AI 给出的选项，命中则选中；未命中不把自由文本写入受限选择器，保持原值待手动选择
    let finalValue = aiText;
    if (!narrative) {
      const firstLine = aiText.split(/\n+/).map((line) => line.trim()).filter(Boolean)[0] || '';
      finalValue = firstLine.replace(/^[^：:]{1,20}[：:]\s*/, '').trim() || firstLine;
    }
    const options = field.options || [];
    const cleanText = (s: string) => String(s || '').replace(/[。；;，,、\s]/g, '').trim();
    if ((field.type === 'select' || field.type === 'radio') && options.length > 0) {
      const norm = (s: string) => String(s || '').trim();
      const aiNorm = norm(aiText);
      const hit =
        options.find((o) => norm(o) === aiNorm) ||
        options.find((o) => norm(o).includes(aiNorm) || aiNorm.includes(norm(o)));
      if (!hit) throw new Error('no-match');
      finalValue = hit;
    } else if (field.type === 'surgery') {
      const aiClean = cleanText(String(aiText || '').replace(/[（(].*?[)）]/g, ''));
      if (!aiClean) throw new Error('no-match');
      const hit =
        SURGERY_LIBRARY.find((s) => cleanText(s.name) === aiClean) ||
        SURGERY_LIBRARY.find((s) => cleanText(s.name).includes(aiClean) || aiClean.includes(cleanText(s.name))) ||
        SURGERY_LIBRARY.find((s) => (s.aliases || []).some((a) => cleanText(a) === aiClean || cleanText(a).includes(aiClean)));
      if (!hit) throw new Error('no-match');
      finalValue = hit.name;
    } else if (field.type === 'drug') {
      const combo = (d: DrugSpecItem) => `${d.genericName}（${d.brandName}）${d.spec}`;
      const aiClean = cleanText(aiText);
      if (!aiClean) throw new Error('no-match');
      const hit =
        DRUG_SPEC_LIST.find((d) => cleanText(combo(d)) === aiClean) ||
        DRUG_SPEC_LIST.find((d) => cleanText(d.genericName) === aiClean) ||
        DRUG_SPEC_LIST.find((d) => cleanText(d.brandName) === aiClean) ||
        DRUG_SPEC_LIST.find((d) => cleanText(d.genericName).includes(aiClean) || aiClean.includes(cleanText(d.genericName)));
      if (!hit) throw new Error('no-match');
      finalValue = combo(hit);
    }
    commitAiFieldValue(field.key, finalValue);
    return finalValue;
  };

  // 整篇一次生成 + 按【节名】分节回填：用于病例讨论类多分节文书，保证各节口径一致、少发多次请求
  const runAiWholeDoc = async (
    fields: DocField[],
    instruction: string,
    baseFormData?: Record<string, string | string[]>,
  ): Promise<number> => {
    const source = baseFormData ?? record?.formData;
    const labels = Array.from(new Set(fields.map((f) => f.label).filter(Boolean)));
    const filledContext = Object.entries(source || {})
      .filter(([k, v]) => {
        if (v == null || String(v).trim() === '') return false;
        const relatedField = template.fields.find((ff: DocField) => ff.key === k);
        return relatedField ? !isIdentityAiField(relatedField) : true;
      })
      .map(([k, v]) => {
        const f = template.fields.find((ff: DocField) => ff.key === k);
        return `${f ? f.label : k}：${String(v).trim()}`;
      })
      .join('\n');
    const outline = labels.map((l, i) => `${i + 1}. 【${l}】`).join('\n');
    const scopedInstruction = instruction.trim();
    const prompt =
      `请一次性撰写《${template.name || '病历文书'}》全文，严格按下列分节顺序输出，每节以【节名】单独成行开头，` +
      `节内只写该节正文，不要输出文书标题、患者身份信息、签名区：\n${outline}\n` +
      '各节之间内容不得重复；信息不足处按病历规范留占位横线，不得编造检查数值、既往病史或诊断。' +
      (scopedInstruction ? `\n医生补充要求：${scopedInstruction}` : '');
    const aiText = await generateDocText({
      docType: 'default',
      docTitle: template.name || '病历文书',
      patient: contextPatient,
      draft: '',
      extraContext: filledContext,
      instruction: prompt,
      maxTokens: 6144,
      minimumWords: 0,
      fieldLabel: template.name || '病历文书',
    });
    if (!aiText) throw new Error('empty');
    const sections = splitNarrativeSections(aiText, labels);
    let ok = 0;
    for (const f of fields) {
      const val = (sections[f.label] || '').trim();
      if (val) {
        commitAiFieldValue(f.key, val);
        ok += 1;
      }
    }
    return ok;
  };

  // AI 一键生成整份文书：逐字段自动回填（跳过已填、签名与身份类字段）
  const handleAiAllFields = async (instruction = '') => {
    if (aiLoading) return;
    const skipKeys = ['patientName', 'patientNo', 'idCardNo', 'doctorName', 'signDate', 'signature', 'patientSignature', 'doctorSignature', 'ward', 'bedNo', 'department'];
    const targets = (template.fields || []).filter((f: DocField) => {
      const isSignTarget = f.type === 'doctor' || f.type === 'assessor' || /签名|签字|评估者/.test(f.label);
      const aiTextType = f.type === 'textarea' || f.type === 'text' || f.type === 'surgery' || f.type === 'drug';
      return !skipKeys.includes(f.key) && f.type !== 'signature' && !isSignTarget && aiTextType &&
        !isDateField(f) && !/time$/i.test(f.key || '') &&
        !isIdentityAiField(f) &&
        !/(人|签名|签字|编号|电话|联系方式|关系|住址|地址|地点|职业|民族|婚姻|文化程度|身份证号|证件号)$/.test(f.label || '') &&
        String(record?.formData[f.key] ?? '').trim() === '';
    });
    if (targets.length === 0) {
      toast.info('没有需要 AI 填写的空白字段');
      return;
    }
    setAiLoading(true);
    // 病例讨论类文书：整篇生成一次再按【节名】拆分回填，避免各节分别生成导致口径不一致
    const wholeTargets = targets.filter((f) => isNarrativeAiField(f));
    if (/讨论/.test(template.name || '') && wholeTargets.length > 1) {
      try {
        const okCount = await runAiWholeDoc(wholeTargets, instruction, record?.formData);
        if (okCount >= Math.ceil(wholeTargets.length / 2)) {
          setAiLoading(false);
          toast.success(`AI 已整篇生成并分节回填 ${okCount}/${wholeTargets.length} 项，请逐项核对`);
          return;
        }
        // 拆分命中过少：整篇结果不可靠，回退逐字段生成
      } catch {
        // 整篇生成失败同样回退逐字段
      }
    }
    // 逐字段回填时维护本地累积表单，使后续字段能参考前序已生成内容作为上下文
    const acc: Record<string, string | string[]> = { ...(record?.formData || {}) };
    let fail = 0;
    let lastError = '';
    for (const f of targets) {
      try {
        const v = await runAiField(f, instruction, 'all', acc);
        acc[f.key] = v;
      } catch (err) {
        fail += 1;
        lastError = aiErrorMessage(err);
      }
    }
    setAiLoading(false);
    if (fail === 0) {
      toast.success(`AI 已一键生成整份文书（${targets.length} 项），请逐项核对`);
    } else if (fail >= targets.length) {
      // 全部失败不能再报“完成”，否则会出现“提示完成但正文空白”
      toast.error(`AI 生成失败：${lastError || '模型未返回内容'}，请检查大模型服务配置后重试`);
    } else {
      toast.warning(`AI 一键生成完成 ${targets.length - fail}/${targets.length} 项，其中 ${fail} 项未生成，请手动补全`);
    }
  };

  const openAiPrompt = (field?: DocField) => {
    if (aiLoading) return;
    // AI 入口始终保留：线上未配置大模型时给明确提示，而不是把按钮整体隐藏
    if (!aiAvailable) {
      toast.error('AI 服务未配置或不可用（线上需配置 LLM_API_URL / LLM_MODEL），请联系管理员');
      return;
    }
    setAiTargetField(field ?? null);
    setAiPromptText('');
    setAiPromptOpen(true);
  };

  const confirmAiPrompt = () => {
    const prompt = aiPromptText;
    setAiPromptOpen(false);
    if (aiTargetField) {
      const target = aiTargetField;
      setAiLoading(true);
      void (async () => {
        try {
          await runAiField(target, prompt, 'field');
          toast.success(`AI 已生成「${target.label}」，请核对`);
        } catch (err) {
          toast.error(`AI 未生成「${target.label}」：${aiErrorMessage(err)}`);
        } finally {
          setAiLoading(false);
        }
      })();
    } else {
      void handleAiAllFields(prompt);
    }
  };

  const handlePatientChange = (patient: Patient | null) => {
    setContextPatient(patient);
    setRecord((prev) => {
      if (!prev) return prev;
      if (!patient) {
        return {
          ...prev,
          patientId: '',
          patientName: '',
          formData: { ...prev.formData, patientName: '', idCard: '', patientNo: '' },
        };
      }
      const baseFormData: Record<string, string | string[]> = {
        ...prev.formData,
        patientName: patient.name,
        idCard: patient.idCard || '',
        patientNo: patient.patientNo || '',
        gender: patient.gender || '',
        age: patient.age ? String(patient.age) : '',
        phone: patient.phone || '',
        address: patient.address || '',
        department: patient.department || '',
        bedNo: patient.bedNo || '',
        ward: (patient as { ward?: string })?.ward || '',
        inpatientNo: pickInpatientNo(patient),
        inpatientNos: patient.inpatientNos || [],
        outpatientNo: patient.outpatientNo || '',
        outpatientNos: patient.outpatientNos || [],
        patientType: patient.patientType || '',
        diagnosis: patient.diagnosis || '',
        admissionDate: (patient as { admissionDate?: string })?.admissionDate || '',
        dischargeDate: (patient as { dischargeDate?: string })?.dischargeDate || '',
      };
      return {
        ...prev,
        patientId: patient.id,
        patientName: patient.name,
        formData: baseFormData,
      };
    });
  };

  const fillAssessmentResults = useCallback(async (patientName: string, tmpl: DocTemplate, currentData: Record<string, string | string[]>) => {
    const mappings = getScaleMappingsForTemplate(tmpl.id);
    if (mappings.length === 0 || !patientName) return 0;

    const scaleKeys = collectScaleKeys(mappings);
    setScaleFillLoading(true);
    try {
      const results = await getBatchAssessmentResults(patientName, scaleKeys);
      let filled = 0;
      setRecord((prev) => {
        if (!prev) return prev;
        const newFormData = { ...prev.formData };
        mappings.forEach((m: ScaleFieldMapping) => {
          const current = newFormData[m.fieldKey];
          if (current !== undefined && current !== '' && !(Array.isArray(current) && current.length === 0)) {
            return;
          }
          const result = results[m.scaleKey];
          if (!result) return;
          const value = m.extract(result);
          if (!value) return;
          newFormData[m.fieldKey] = value;
          filled += 1;
        });
        if (filled === 0) return prev;
        return { ...prev, formData: newFormData };
      });
      setScaleFillCount(filled);
      return filled;
    } catch {
      setScaleFillCount(0);
      return 0;
    } finally {
      setScaleFillLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!template || !record || recordLoading) return;
    const patientName = record.patientName || String(record.formData.patientName || '');
    if (!patientName) return;
    const mappings = getScaleMappingsForTemplate(template.id);
    if (mappings.length === 0) return;
    const triggerKey = `${template.id}-${patientName}-${record.id}`;
    if (scaleFillTriggerRef.current === triggerKey) return;
    scaleFillTriggerRef.current = triggerKey;
    fillAssessmentResults(patientName, template, record.formData);
  }, [template, record, recordLoading, fillAssessmentResults]);

  const handleSave = async (status: DocRecord['status'] = 'draft') => {
    if (!record) return;
    const currentLevel = STATUS_LEVELS[record.status];
    const targetLevel = STATUS_LEVELS[status];
    const finalStatus = targetLevel > currentLevel ? status : record.status;
    const toSave = { ...record, status: finalStatus };
    try {
      const saved = await saveDocRecord(toSave);
      if (!isMountedRef.current) return;
      setRecord(saved);
      if (!isCloudId(record.id) && isCloudId(saved.id)) {
        const newPath = window.location.pathname.replace(/\/new$/, `/${saved.id}`);
        if (newPath !== window.location.pathname) {
          window.history.replaceState({}, '', newPath);
        }
      }
    } catch {
      if (!isMountedRef.current) return;
      setRecord(toSave);
    }
    if (!isMountedRef.current) return;
    const msgMap: Record<DocRecord['status'], string> = {
      draft: '已保存为草稿',
      saved: '已保存',
      pending_review: '已提交审核',
      qc_pending: '已提交质控',
      qc_done: '已质控',
    };
    toast.success(msgMap[finalStatus] || '已保存');
  };

  const handleRevokeSubmit = async () => {
    if (!record) return;
    const toSave = { ...record, status: 'saved' as const };
    try {
      const saved = await saveDocRecord(toSave);
      if (!isMountedRef.current) return;
      setRecord(saved);
    } catch {
      if (!isMountedRef.current) return;
      setRecord(toSave);
    }
    if (!isMountedRef.current) return;
    toast.success('已撤回，可重新编辑');
  };

  const handleHistoryAudit = async (h: DocRecord) => {
    if (!await showConfirm(`确定将「${h.patientName || '未关联患者'}」的记录提交审核？`)) return;
    try {
      await saveDocRecord({ ...h, status: 'pending_review' });
      toast.success('已提交审核');
      refetchHistory();
    } catch {
      toast.error('提交审核失败');
    }
  };

  const handleHistoryRevoke = async (h: DocRecord) => {
    if (!await showConfirm(`确定撤回「${h.patientName || '未关联患者'}」的记录为草稿？`)) return;
    try {
      await saveDocRecord({ ...h, status: 'draft' });
      toast.success('已撤回为草稿');
      refetchHistory();
    } catch {
      toast.error('撤回失败');
    }
  };

  const handleHistoryEdit = (h: DocRecord) => {
    navigate(`${listPath}/${template.id}/${h.id}`);
    setShowHistory(false);
  };

  const handleHistoryDelete = async (h: DocRecord) => {
    if (!await showConfirm(`确定删除该记录？删除后列表不再显示。\n「${h.patientName || '未关联患者'}」`)) return;
    try {
      await deleteDocRecord(h.id);
      toast.success('已删除');
      refetchHistory();
    } catch {
      toast.error('删除失败');
    }
  };

  const stripQuoteContent = (text: string, fieldLabel?: string): string => {
    if (!text) return '';
    let cleaned = String(text).trim();

    cleaned = cleaned
      .split('\n')
      .filter((l: string) => {
        const t = l.trim();
        if (!t) return true;
        if (/^【引\s*用[^】]*】/.test(t)) return false;
        if (/^引\s*用[自：:从来源]?/.test(t)) return false;
        if (/^\s*--+\s*引\s*用/.test(t)) return false;
        if (/^引\s*用\s*来\s*源/.test(t)) return false;
        return true;
      })
      .join('\n')
      .trim();

    const stripLineLabel = (line: string): string => {
      let l = line;
      const colonRe = /^\s*([^：:\n]{1,12})[：:]\s*/;
      const m = l.match(colonRe);
      if (m && m[1]) {
        const labelText = m[1].replace(/\s+/g, '');
        if (fieldLabel && labelText === fieldLabel.replace(/\s+/g, '')) {
          l = l.replace(colonRe, '');
          return l;
        }
        const commonSet = new Set([
          '主诉', '现病史', '既往史', '个人史', '家族史', '体格检查',
          '初步诊断', '初步印象', '诊断', '治疗方案', '处置计划',
          '诊疗意见', '诊疗计划', '辅助检查', '专科情况', '专科检查',
          '病程记录', '出院诊断', '出院情况', '出院医嘱', '手术经过',
          '婚育史', '月经史', '过敏史', '用药史', '家族史', '个人史',
          '病例特点', '拟诊讨论', '病情告知', '病历摘要', '治疗经过',
          '诊疗经过', '术前准备', '术后诊断', '死亡原因', '死亡诊断',
          '讨论意见', '交班小结', '转入诊疗计划', '阶段小结',
          '评估', '随访', '康复', '营养', '疼痛', '医嘱', '处方',
          '申请', '报告', '麻醉', '出院', '死亡', '入院', '讨论',
          '会诊', '转科', '交接班', '质控', '监测', '知情告知',
        ]);
        if (commonSet.has(labelText)) {
          l = l.replace(colonRe, '');
          return l;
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

  const handleQuoteHistory = (h: DocRecord) => {
    if (!record) return;
    const newFormData: Record<string, string | string[]> = { ...record.formData };
    let quotedCount = 0;
    for (const [key, value] of Object.entries(h.formData)) {
      if (!value) continue;
      const field = template.fields.find((f) => f.key === key);
      if (!field) continue;
      if (field.type !== 'textarea' && field.type !== 'text') continue;
      if (typeof value !== 'string') continue;
      const current = typeof newFormData[key] === 'string' ? (newFormData[key] as string) : '';
      const cleanVal = stripQuoteContent(String(value), field.label);
      if (!cleanVal) continue;
      const trimmed = cleanVal.trim();
      if (current) {
        const existingLines = current
          .split(/\n+/)
          .map((l: string) => l.trim())
          .filter(Boolean);
        const existingSet = new Set(existingLines);
        const existingNormSet = new Set(
          existingLines.map((l: string) => l.replace(/[\s,，。.；;、]/g, ''))
        );
        const newLines = trimmed
          .split(/\n+/)
          .map((l: string) => l.trim())
          .filter(Boolean);
        const uniqueNew = newLines.filter((nl: string) => {
          if (existingSet.has(nl)) return false;
          const norm = nl.replace(/[\s,，。.；;、]/g, '');
          if (!norm) return false;
          if (existingNormSet.has(norm)) return false;
          return true;
        });
        if (uniqueNew.length === 0) continue;
        newFormData[key] = `${current}\n${uniqueNew.join('\n')}`;
      } else {
        newFormData[key] = trimmed;
      }
      quotedCount += 1;
    }
    if (quotedCount === 0) {
      toast.info('该历史文书无可引用的字段内容');
      return;
    }
    setRecord((prev) => (prev ? { ...prev, formData: newFormData } : prev));
    toast.success(`已引用 ${quotedCount} 个字段的历史内容`);
    setShowHistory(false);
  };

  const renderViewContent = () => {
    if (!record) return { __html: '' };
    if (record.richHtml) {
      return {
        __html: buildRichViewHtml(
          record.richHtml,
          template.name,
          '',
          record.doctorName || '',
          record.doctorSigned || false,
          hospitalName,
          hospitalEnName,
          NAILONG_EMBLEM_DATA_URL,
          contextPatient?.inpatientNos || [],
        ),
      };
    }
    return {
      __html: buildViewDocumentHtml(
        template,
        record.formData,
        record.doctorName || '',
        record.doctorSigned || false,
        hospitalName,
        hospitalEnName,
        isStampEnabled && stamped,
        isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
        contextPatient?.inpatientNos || [],
      ),
    };
  };

  const handlePrint = () => {
    const hasPatient = !!(contextPatient || record?.patientId || record?.formData?.patientName);
    if (!hasPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (!record) return;

    const signatureFields = template.fields.filter(
      (f) =>
        f.type === 'doctor' ||
        f.type === 'assessor' ||
        f.type === 'signature' ||
        (f.type === 'text' && /签名|签字/.test(f.label))
    );
    const signatureLabels = record.richHtml ? extractLabelsFromHtml(record.richHtml) : [];
    const missingSignatureLabel = signatureFields.some(
      (f) => !signatureLabels.some((label) => label.includes(f.label))
    );
    // 只有已有可打印的富文本 HTML 才走 HTML 字符串打印；无 richHtml 的表单记录必须克隆屏幕 DOM 打印，
    // 否则 formDataToHtml 生成的裸 <p>/<h2> 在隐藏 iframe 中缺少页面样式，纸面会塌成无格式文本。
    const richHtmlToPrint = record.richHtml && !missingSignatureLabel
      ? record.richHtml
      : '';

    if (richHtmlToPrint) {
      const html = buildRichViewHtml(
        richHtmlToPrint,
        template.name,
        '',
        record.doctorName || '',
        record.doctorSigned || false,
        hospitalName,
        hospitalEnName,
        NAILONG_EMBLEM_DATA_URL,
        contextPatient?.inpatientNos || [],
      );
      printHtml(html, {
        title: template.name,
        orientation: 'portrait',
        pageMargin: '0',
        removeInputBorders: false,
        extraCss: `
          @page {
            size: A4 portrait;
            margin: 0 !important;
          }
          html, body { margin: 0 !important; padding: 0 !important; }
          .rich-doc-body { padding: 14mm 18mm !important; box-sizing: border-box !important; }
          .rich-doc-body img { max-width: 100%; height: auto; }
          .rich-doc-body table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          .rich-doc-body th, .rich-doc-body td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: top; word-break: break-word; }
          .rich-doc-body th { background: #f1f5f9; font-weight: bold; }
          .rich-doc-body p, .rich-doc-body div { break-inside: avoid; page-break-inside: avoid; }
        `,
      });
      return;
    }

    if (!printRef.current) return;

    printElement(printRef.current, {
      title: template?.name || '病历文书',
      orientation: 'portrait',
      pageMargin: '0',
      removeInputBorders: false,
      convertFormControlsToText: true,
      extraCss: `
        /* 页边距改为容器内边距：去掉浏览器自动添加的 EMR 标题/网址页眉页脚 */
        @page {
          size: A4 portrait;
          margin: 0 !important;
        }
        @page :first {
          margin-top: 0 !important;
        }
        /* 打印容器：A4 满页 + 内边距，保证不贴边且页眉页脚不再出现 */
        [data-print-content] {
          width: 210mm !important;
          min-height: 297mm !important;
          padding: 14mm 18mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          background: #fff !important;
          box-sizing: border-box !important;
          overflow: visible !important;
        }
        /* 清空所有可能把正文下推的顶部间距 */
        [data-print-content] > *,
        [data-print-content] > div > *:first-child {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        /* 表头下方间距收紧为 12px，正文紧跟 */
        [data-print-content] .doc-print-header {
          margin: 0 auto 12px !important;
          padding-top: 0 !important;
        }
        /* 正文首段顶部无额外间距 */
        [data-print-content] .section-title:first-of-type,
        [data-print-content] .doc-section-title:first-of-type {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        /* 移除所有强制换页，内容自然分页 */
        [data-print-content] [style*="pageBreakInside: avoid"],
        [data-print-content] [style*="break-inside: avoid"],
        [data-print-content] [style*="pageBreakBefore: always"],
        [data-print-content] [style*="break-before: page"] {
          page-break-inside: auto !important;
          break-inside: auto !important;
          page-break-before: auto !important;
          break-before: auto !important;
        }
        [data-print-content] .mb-5,
        [data-print-content] .sign-block,
        [data-print-content] .sign-grid,
        [data-print-content] .section-body,
        [data-print-content] .form-row,
        [data-print-content] .form-row.full,
        [data-print-content] .grid-row {
          page-break-inside: auto !important;
          break-inside: auto !important;
        }
        [data-print-content] tr {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        [data-print-content] .doc-print-header,
        [data-print-content] .section-title {
          page-break-after: avoid !important;
          break-after: avoid !important;
        }
        /* 小标题去蓝化：黑字加粗无背景无边框 */
        [data-print-content] .doc-section-title,
        [data-print-content] .section-title,
        [data-print-content] > div > div.mb-5 > div.font-bold {
          color: #000 !important;
          background: transparent !important;
          border: none !important;
          border-left: none !important;
          border-bottom: none !important;
          padding-left: 0 !important;
          font-weight: 700 !important;
        }
        [data-print-content] .bg-blue-50,
        [data-print-content] [class*="bg-blue"] {
          background: transparent !important;
        }
        [data-print-content] .text-blue-600,
        [data-print-content] .text-blue-700,
        [data-print-content] [class*="text-blue"] {
          color: #000 !important;
        }
        [data-print-content] [class*="border-blue"] {
          border-color: #000 !important;
        }
        /* 打印态：日期/填空下划线字段去掉虚线下划线，仅保留文字 */
        [data-print-content] .doc-underline-field,
        [data-print-content] .doc-underline-field > *,
        [data-print-content] .doc-date-field,
        [data-print-content] .doc-date-field > *,
        [data-print-content] [data-doc-field],
        [data-print-content] [data-doc-field] > * {
          border: none !important;
          border-bottom: none !important;
          box-shadow: none !important;
          background: transparent !important;
        }
        /* 药品/检查/手术/签名/医师/科室等选择器触发器：去边框去背景，只留值文本 */
        [data-print-content] [data-slot="select-trigger"],
        [data-print-content] [role="combobox"],
        [data-print-content] .signature-select-trigger,
        [data-print-content] .inline-doctor-select-trigger,
        [data-print-content] .inline-department-select-trigger,
        [data-print-content] .inline-surgery-select-trigger,
        [data-print-content] .inline-exam-select-trigger,
        [data-print-content] .inline-drug-select-trigger,
        [data-print-content] .doc-underline-field button,
        [data-print-content] button {
          border: none !important;
          background: transparent !important;
          padding: 0 !important;
          box-shadow: none !important;
          outline: none !important;
          min-width: 0 !important;
          height: auto !important;
          color: #000 !important;
        }
        /* 选择器内下拉箭头/搜索/清除/图标一律不打印 */
        [data-print-content] [data-slot="select-trigger"] svg,
        [data-print-content] button svg,
        [data-print-content] .inline-search-icon,
        [data-print-content] .print-calendar-icon {
          display: none !important;
        }
      `,
    });
  };

  const handleExportImage = () => {
    const hasPatient = !!(contextPatient || record?.patientId || record?.formData?.patientName);
    if (!hasPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (!template || !record) return;

    const abortToken = { cancelled: false };
    exportAbortRef.current = abortToken;

    const stampUrl = isStampEnabled && stamped
      ? new URL(hospitalStampImg, window.location.href).href
      : '';
    const html = record.richHtml
      ? buildRichViewHtml(
          record.richHtml,
          template.name,
          '',
          record.doctorName || '',
          record.doctorSigned || false,
          hospitalName,
          hospitalEnName,
          NAILONG_EMBLEM_DATA_URL,
          contextPatient?.inpatientNos || [],
        )
      : buildViewDocumentHtml(
          template,
          record.formData as Record<string, string[]>,
          record.doctorName || '',
          record.doctorSigned || false,
          hospitalName,
          hospitalEnName,
          isStampEnabled && stamped,
          stampUrl,
          contextPatient?.inpatientNos || [],
        );

    import('@client/src/utils/export-a4-image')
      .then(({ exportHtmlAsA4Images }) => {
        if (abortToken.cancelled) return;
        exportHtmlAsA4Images(html, {
          fileName: template.name,
        })
          .catch(() => {})
          .finally(() => {
            if (exportAbortRef.current === abortToken) {
              exportAbortRef.current = null;
            }
          });
      })
      .catch(() => {
        if (exportAbortRef.current === abortToken) {
          exportAbortRef.current = null;
        }
      });
  };

  const handleExportTemplate = () => {
    // 构造空 formData（所有字段值为空字符串），导出空白 A4 模板
    const emptyFormData: Record<string, string> = {};
    for (const field of template.fields) {
      emptyFormData[field.key] = '';
    }

    const exportContainer = document.createElement('div');
    exportContainer.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 680px;
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      background: #fff;
    `;
    exportContainer.innerHTML = buildViewDocumentHtml(
      template,
      emptyFormData,
      '',
      false,
      hospitalName,
      hospitalEnName,
      isStampEnabled && stamped,
      isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
    );
    document.body.appendChild(exportContainer);

    const abortToken = { cancelled: false };
    exportAbortRef.current = abortToken;

    import('@client/src/utils/export-a4-image')
      .then(({ exportA4PagedImages }) => {
        if (abortToken.cancelled) {
          if (exportContainer.parentNode) {
            document.body.removeChild(exportContainer);
          }
          return;
        }
        exportA4PagedImages(exportContainer, {
          fileName: `${template.name}-模板`,
        })
          .catch(() => {})
          .finally(() => {
            if (exportContainer.parentNode) {
              document.body.removeChild(exportContainer);
            }
            if (exportAbortRef.current === abortToken) {
              exportAbortRef.current = null;
            }
          });
      })
      .catch(() => {
        if (exportContainer.parentNode) {
          document.body.removeChild(exportContainer);
        }
        if (exportAbortRef.current === abortToken) {
          exportAbortRef.current = null;
        }
      });
  };

  // 加载历史记录列表（云端优先）
  useEffect(() => {
    if (!template || !record) return;
    let cancelled = false;
    async function loadHistory() {
      try {
        const list = await getDocHistory(template.id, record.patientId);
        if (cancelled) return;
        // 按 id 去重，保险层
        const seen = new Set<string>();
        const deduped: DocRecord[] = [];
        for (const item of list) {
          if (item.id && !seen.has(item.id)) {
            seen.add(item.id);
            deduped.push(item);
          }
        }
        setHistory(deduped);
      } catch {
        if (!cancelled) setHistory([]);
      }
    }
    loadHistory();
    return () => { cancelled = true; };
  }, [template, record?.patientId, record?.id]);

  if (!template) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <FileText size={40} className="mb-3 opacity-50" />
        <p>未找到该文书模板</p>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => navigate(listPath)}
        >
          返回文书列表
        </Button>
      </div>
    );
  }

  if (!record) {
    return <PageLoader />;
  }

  /* 查看态改为页内整页显示（不再用弹窗遮罩），需要时点“重新编辑/关闭”返回编辑页 */
  if (showViewDialog) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col">
        <style>{`
          @media print {
            @page { size: A4 portrait; margin: 15mm 18mm; }
            .preview-only-toolbar { display: none !important; }
            .preview-only-stage { padding: 0 !important; background: #fff !important; }
            .preview-only-sheet {
              width: 100% !important;
              min-height: 0 !important;
              height: auto !important;
              padding: 0 !important;
              margin: 0 !important;
              box-shadow: none !important;
            }
            .doc-full-document {
              width: 100% !important;
              min-height: 0 !important;
              height: auto !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            .preview-only-sheet input,
            .preview-only-sheet textarea {
              border: none !important;
              border-bottom: none !important;
              background: transparent !important;
              resize: none !important;
            }
          }
        `}</style>
        <div className="preview-only-toolbar flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
          <span className="text-sm font-medium text-slate-700">{template.name}</span>
          <div className="flex items-center gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={() => setShowViewDialog(false)}
              className="gap-1 h-7 text-xs"
              style={{ backgroundColor: '#475569' }}
            >
              <Pencil size={12} />
              重新编辑
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1 h-7 text-xs">
              <Printer size={12} />
              打印
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowViewDialog(false)}
              className="gap-1 h-7 text-xs"
              aria-label="关闭预览"
            >
              关闭
            </Button>
          </div>
        </div>
        <div
          className="preview-only-stage flex-1 flex justify-center overflow-auto"
          style={{ padding: '24px', background: '#f0f2f5' }}
        >
          <div
            ref={a4ContentRef}
            className="preview-only-sheet"
            style={{
              width: '794px',
              minHeight: '1123px',
              flexShrink: 0,
              background: '#fff',
              padding: '48px 52px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
              boxSizing: 'border-box',
            }}
            dangerouslySetInnerHTML={renderViewContent()}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* 打印样式：与屏幕同源，确保打印效果与屏幕 A4 纸张一致 */}
      <style>{`
        @page {
          size: A4 portrait;
          margin: 20mm;
        }
        /* 填表态只保留下划线，彻底删除输入框方框与圆角 */
        .doc-field-textarea,
        .doc-field-input {
          border: none !important;
          border-bottom: 1px solid #333 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
        }
          @media print {
          * {
            color: #000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* 隐藏非打印区域：只显示 A4 纸张内容 */
          body * {
            visibility: hidden;
          }
          [data-print-content],
          [data-print-content] * {
            visibility: visible;
          }
          [data-print-content] {
            position: absolute;
            left: 0;
            top: 0;
            margin: 0 !important;
            padding: 0 !important;
            box-sizing: border-box !important;
            width: 100% !important;
            min-height: auto !important;
            box-shadow: none !important;
            background: #fff !important;
          }
          /* 打印时隐藏纯交互按钮（不包含值文本的按钮）、图标等 */
          [data-print-content] [data-slot="select-trigger"] svg:last-child,
          [data-print-content] .print-calendar-icon,
          [data-print-content] .inline-search-icon,
          [data-print-content] [data-edit-only] {
            display: none !important;
          }
          /* Select / SignatureSelect / DoctorSelect 等触发器：去除边框和背景，模拟静态文本 */
          [data-print-content] [data-slot="select-trigger"],
          [data-print-content] [role="combobox"],
          [data-print-content] .signature-select-trigger,
          [data-print-content] .inline-doctor-select-trigger,
          [data-print-content] .inline-department-select-trigger,
          [data-print-content] .inline-surgery-select-trigger,
          [data-print-content] .inline-exam-select-trigger,
          [data-print-content] .inline-drug-select-trigger,
          [data-print-content] [class*="trigger"]:has(> [class*="value"]) {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            box-shadow: none !important;
            outline: none !important;
            cursor: text !important;
            min-width: 0 !important;
            height: auto !important;
            color: #000 !important;
          }
          /* 表单输入框：去除所有边框，纯文本打印效果 */
          [data-print-content] .doc-field-row {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          [data-print-content] .doc-field-row-long {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          [data-print-content] .print-sign-block,
          [data-print-content] .print-signature-block {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            break-before: avoid !important;
          }
          [data-print-content] input,
          [data-print-content] textarea,
          [data-print-content] select {
            border: none !important;
            border-bottom: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            outline: none !important;
            background: transparent !important;
            color: #000 !important;
            -webkit-appearance: none !important;
            appearance: none !important;
            resize: none !important;
          }
          /* 输入框 placeholder 不显示 */
          [data-print-content] input::placeholder,
          [data-print-content] textarea::placeholder {
            color: transparent !important;
          }
          /* 日期选择按钮：打印时去边框 */
          [data-print-content] button:has(> .print-calendar-icon),
          [data-print-content] [role="button"].date-trigger {
            border: none !important;
            border-bottom: none !important;
            color: #000 !important;
            background: transparent !important;
            padding-right: 4px !important;
            flex: 0 0 auto !important;
            width: auto !important;
          }
          /* 日期字段容器：打印时日期与时间紧邻 */
          [data-print-content] .doc-date-field {
            gap: 0 !important;
          }
          [data-print-content] .doc-date-field input[type="time"] {
            width: auto !important;
            padding: 0 !important;
            margin-left: 0 !important;
          }
          /* shadcn Select trigger 的箭头隐藏 */
          [data-print-content] [data-slot="select-trigger"] svg {
            display: none !important;
          }
          /* SignatureSelect 等选择器按钮隐藏，只保留值文本 */
          [data-print-content] .signature-select-trigger,
          [data-print-content] .inline-doctor-select-trigger,
          [data-print-content] .inline-department-select-trigger {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
          }
          /* 横线确保打印可见 */
          [data-print-content] .border-b,
          [data-print-content] [style*="border-bottom"] {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* 打印态：填报下划线与空字段小方框一律不打印，只保留文字 */
          [data-print-content] .doc-underline-field,
          [data-print-content] .doc-underline-field > *,
          [data-print-content] [data-doc-field],
          [data-print-content] [data-doc-field] > * {
            border: none !important;
            border-bottom: none !important;
            box-shadow: none !important;
            background: transparent !important;
          }
          /* patient info bar 打印时保持样式 */
          [data-print-content] .patient-info-bar * {
            visibility: visible;
          }
          /* 小标题去蓝化：黑字加粗无背景无边框；签名字段标题打印保留 */
          [data-print-content] .doc-selector-label:not(.doc-signature-label) {
            display: none !important;
          }
          [data-print-content] .doc-section-title,
          [data-print-content] .section-title,
          [data-print-content] .doc-record-title,
          [data-print-content] .doc-hospital-name-cn,
          [data-print-content] .doc-hospital-name-en,
          [data-print-content] .print-title {
            color: #000 !important;
            background: transparent !important;
            border: none !important;
            border-left: none !important;
            border-bottom: none !important;
            padding-left: 0 !important;
            font-weight: 700 !important;
          }
          [data-print-content] .bg-blue-50,
          [data-print-content] [class*="bg-blue"] {
            background: transparent !important;
          }
          [data-print-content] .text-blue-600,
          [data-print-content] .text-blue-700,
          [data-print-content] [class*="text-blue"] {
            color: #000 !important;
          }
          [data-print-content] [class*="border-blue"] {
            border-color: #000 !important;
          }
        }
      `}</style>
      <div className="flex flex-wrap items-center justify-between gap-y-2 print:hidden">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(listPath)}
            aria-label="返回"
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-slate-800">{template.name}</h1>
            <p className="text-xs text-slate-500">{template.cat} · #{template.id}</p>
          </div>

        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => openAiPrompt()} disabled={aiLoading || !aiAvailable} className="gap-1">
            {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {aiLoading ? '生成中...' : 'AI 一键生成'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
            className="gap-1"
          >
            <History size={14} />
            历史记录 {history.length > 0 && `(${history.length})`}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowViewDialog(true)} className="gap-1">
            <Eye size={14} />
            查看
          </Button>
          {isStampEnabled && (
            <Button variant="outline" size="sm" onClick={() => setStamped((prev) => !prev)} className="gap-1">
              {stamped ? '取消盖章' : '盖章'}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1">
            <Printer size={14} />
            打印
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage} className="gap-1">
            <ImageIcon size={14} />
            导出图片
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportTemplate} className="gap-1">
            <FileText size={14} />
            导出模板
          </Button>
          <Button size="sm" onClick={() => handleSave('saved')} className="gap-1">
            <Save size={14} />
            保存
          </Button>
          {record.status === 'pending_review' || record.status === 'qc_pending' || record.status === 'qc_done' ? (
            <>
              <Button size="sm" disabled className="gap-1">
                <Send size={14} />
                {record.status === 'qc_done' ? '已质控' : record.status === 'qc_pending' ? '待质控' : '待审核'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRevokeSubmit}
                className="gap-1 text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500"
              >
                <RotateCcw size={14} />
                撤回
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => handleSave('pending_review')} className="gap-1">
              <Send size={14} />
              提交审核
            </Button>
          )}
        </div>
      </div>

      {showHistory && history.length > 0 && (
        <Card className="print:hidden">
          <CardContent className="p-4">
            <div className="text-sm font-medium text-slate-700 mb-2 flex items-center justify-between">
              <span>历史记录（同患者 · 点击引用可将内容带入当前文书）</span>
              <span className="text-xs text-slate-400">共 {history.length} 条</span>
            </div>
            <div className="space-y-1 max-h-56 overflow-y-auto">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between px-3 py-2 rounded hover:bg-slate-50 gap-2"
                >
                  <div className="flex-1 text-left min-w-0 flex items-center justify-between">
                    <span className="truncate">{h.patientName || '未关联患者'}</span>
                    <span className="text-xs text-slate-400 flex items-center gap-2 flex-shrink-0 ml-2">
                      {h.updatedAt ? formatDateTime(new Date(h.updatedAt)) : ''}
                      <span className={getStatusBadgeClass(h.status)}>
                        {getStatusLabel(h.status)}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 border-slate-200"
                      title="提交审核"
                      onClick={() => handleHistoryAudit(h)}
                      disabled={h.status === 'pending_review' || h.status === 'qc_pending' || h.status === 'qc_done'}
                    >
                      <CheckCircle size={13} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 text-slate-600 hover:text-slate-700 hover:bg-slate-50 border-slate-200"
                      title="撤回为草稿"
                      onClick={() => handleHistoryRevoke(h)}
                      disabled={h.status === 'draft'}
                    >
                      <RotateCcw size={13} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 text-slate-600 hover:text-slate-800 hover:bg-slate-100 hover:border-slate-400 border-slate-200"
                      title="编辑"
                      onClick={() => handleHistoryEdit(h)}
                    >
                      <Edit3 size={13} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-300 border-slate-200"
                      title="删除"
                      onClick={() => handleHistoryDelete(h)}
                    >
                      <Trash2 size={13} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 flex-shrink-0 gap-1"
                      onClick={() => handleQuoteHistory(h)}
                    >
                      <Quote size={13} />
                      引用
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* A4 编辑区容器：限高 + 内部滚动，整体A4纸风格 */}
      <div
        className="bg-slate-100 rounded-lg overflow-hidden print:bg-transparent print:rounded-none print:overflow-visible"
        style={{
          backgroundColor: '#f1f5f9',
          maxHeight: 'calc(100vh - 140px)',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* 编辑区内部可滚动 */}
        <div
          className="overflow-y-auto overflow-x-auto flex-1 p-4 print:overflow-visible print:p-0"
          style={{ scrollbarWidth: 'thin', minHeight: 0, WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
        >
        <div
          ref={printRef}
          data-print-content
          className="bg-white shadow-lg relative print:mx-0"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            width: '210mm',
            minHeight: '297mm',
            margin: '0 auto',
            padding: '48px 52px',
            fontSize: '14px',
            lineHeight: '1.8',
            color: '#000',
            boxSizing: 'border-box',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            flexShrink: 0,
          }}
        >
          {template.id === 54 && (
            <Badge variant="destructive" className="absolute top-6 right-6 text-base px-3 py-1 font-bold">麻</Badge>
          )}
          {template.id === 55 && (
            <Badge className={`absolute top-6 right-6 text-base px-3 py-1 font-bold ${
              record.formData.psychotropicCategory?.includes('第一类')
                ? 'bg-pink-600 text-white border-pink-600'
                : 'bg-pink-200 text-pink-700 border-pink-300'
            }`}>
              {record.formData.psychotropicCategory?.includes('第一类') ? '精一' : '精二'}
            </Badge>
          )}
          <div style={{ width: '100%', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <DocumentPrintHeader
                hospitalName={hospitalName}
                hospitalEnName={hospitalEnName}
                title={template.name}
                showDivider={false}
                emblemUrl={NAILONG_EMBLEM_DATA_URL}
                emblemMode="fixed"
              />
            </div>
            {record.formData.assessmentDate !== undefined && (
              <div style={{
                textAlign: 'right',
                fontSize: '13px',
                fontFamily: 'SimSun, serif',
                color: '#000',
                marginBottom: '6px',
                lineHeight: 1,
              }}>
                测评日期：{String(record.formData.assessmentDate || '')}
              </div>
            )}
            <div
              style={{
                width: '100%',
                height: '2px',
                background: '#1f2937',
                display: 'block',
                margin: '4px 0 8px',
                printColorAdjust: 'exact',
                WebkitPrintColorAdjust: 'exact',
              }}
            />
          </div>
          {/* 患者信息行（表头下方）；死亡证明书使用“死者信息”专区，不重复展示住院患者通用表头 */}
          {template.id !== 9 && template.id !== 10 && (
            <div style={{
              width: '100%',
              marginBottom: '8px',
              fontSize: '13px',
              fontFamily: '"SimSun", "宋体", serif',
              display: 'grid',
              gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
              gridAutoRows: 'auto',
              columnGap: '12px',
              rowGap: '4px',
            }}>
              {/* 第1行：姓名、性别、年龄、科别、床号 */}
              <EditablePatientField
                label="姓 名"
                value={String(record.patientName || record.formData.patientName || '')}
                onChange={(v) => {
                  updateField('patientName', v);
                  setRecord((prev) => {
                    if (!prev) return prev;
                    return { ...prev, patientName: v };
                  });
                }}
              />
              <EditablePatientField
                label="性 别"
                value={String(record.formData.gender || '')}
                onChange={(v) => updateField('gender', v)}
                type="select"
                options={['男', '女']}
              />
              <EditablePatientField
                label="年 龄"
                value={String(record.formData.age || '')}
                onChange={(v) => updateField('age', v)}
              />
              <EditablePatientField
                label="科 别"
                value={String(record.formData.department || record.formData.dept || '')}
                onChange={(v) => {
                  updateField('department', v);
                  updateField('dept', v);
                }}
                autoShrink
              />
              <EditablePatientField
                label="床 号"
                value={String(record.formData.bedNo || '')}
                onChange={(v) => updateField('bedNo', v)}
              />
              {/* 第2行：病区对齐姓名列，住院号对齐性别列，入院日期/出院日期依次对齐年龄/科别列 */}
              <EditablePatientField
                label="病 区"
                value={String(record.formData.ward || '')}
                onChange={(v) => updateField('ward', v)}
                hideEmptyBorder
                gridColumn="1"
              />
              <EditablePatientField
                label="住院号"
                value={pickInpatientNo({
                  inpatientNo: String(record.formData.inpatientNo || ''),
                  inpatientNos: contextPatient?.inpatientNos,
                  patientNo: String(record.formData.patientNo || ''),
                })}
                onChange={(v) => {
                  updateField('inpatientNo', v);
                  updateField('patientNo', v);
                }}
                noEllipsis
                gridColumn="2"
              />
              <EditablePatientField
                label="入院日期"
                value={String(record.formData.admissionDate || '')}
                onChange={(v) => updateField('admissionDate', v)}
                noEllipsis
                gridColumn="3"
              />
              <EditablePatientField
                label="出院日期"
                value={String(record.formData.dischargeDate || '')}
                onChange={(v) => updateField('dischargeDate', v)}
                noEllipsis
                gridColumn="4"
              />
            </div>
          )}
              {template.id === 54 && (
                <div className="text-red-600 font-medium text-center" style={{ fontSize: '12px', marginTop: '4px' }}>
                  麻醉药品专用处方 处方编号：{record.formData.prescriptionNo || '____________'}
                </div>
              )}
              {template.id === 55 && (
                <div className="text-pink-600 font-medium text-center" style={{ fontSize: '12px', marginTop: '4px' }}>
                  {record.formData.psychotropicCategory || '精神药品'}专用处方 处方编号：{record.formData.prescriptionNo || '____________'}
                </div>
              )}


              {scaleFillCount > 0 && (
                <div
                  className="flex items-center justify-center gap-1 print:hidden"
                  style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}
                >
                  <Info size={12} />
                  已从心理测评结果自动填入 {scaleFillCount} 项（手填字段未覆盖）
                </div>
              )}



            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              {template.id === 79
                ? renderSurgerySafetyForm(template.fields, record.formData, updateField)
                : renderFormSections(template.fields, record.formData, updateField, updateFieldArray, template.id, template.name,
                    template.id === 9 ? (
                      <div style={{ width: '100%', maxWidth: '100%', overflow: 'hidden', padding: '0 2px', boxSizing: 'border-box', fontSize: '12px', fontFamily: 'SimSun, "宋体", serif' }}>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', rowGap: '3px', fontSize: '12px', color: '#000', lineHeight: '1.6', width: '100%', justifyContent: 'space-between' }}>
                          <span style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                            <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>姓 名：</span>
                            <span style={{ flex: '1 1 auto', minWidth: 0, padding: '0 2px', textAlign: 'left', whiteSpace: 'nowrap' }}>{record.patientName || String(record.formData.patientName || '')}</span>
                          </span>
                          <span style={{ flex: '0 0 1em' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                            <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>性 别：</span>
                            <span style={{ flex: '1 1 auto', minWidth: 0, padding: '0 2px', textAlign: 'left', whiteSpace: 'nowrap' }}>{String(record.formData.gender || '')}</span>
                          </span>
                          <span style={{ flex: '0 0 1em' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                            <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>年 龄：</span>
                            <span style={{ flex: '1 1 auto', minWidth: 0, padding: '0 2px', textAlign: 'left', whiteSpace: 'nowrap' }}>{record.formData.age ? formatAge(Array.isArray(record.formData.age) ? record.formData.age.join('') : record.formData.age) : ''}</span>
                          </span>
                          <span style={{ flex: '0 0 1em' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flex: 1.5, minWidth: 0 }}>
                            <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>科 别：</span>
                            <span style={{ flex: '1 1 auto', minWidth: 0, padding: '0 2px', textAlign: 'left', whiteSpace: 'nowrap', overflow: 'visible', fontSize: String(record.formData.department || record.formData.dept || '').length > 4 ? '12px' : 'inherit', letterSpacing: String(record.formData.department || record.formData.dept || '').length > 4 ? '-0.2px' : 'normal' }}>{String(record.formData.department || record.formData.dept || '')}</span>
                          </span>
                          <span style={{ flex: '0 0 1em' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flex: 1.5, minWidth: 0 }}>
                            <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>病 区：</span>
                            <span style={{ flex: '1 1 auto', minWidth: 0, padding: '0 2px', textAlign: 'left', whiteSpace: 'nowrap', overflow: 'visible' }}>{String(record.formData.ward || '')}</span>
                          </span>
                          <span style={{ flex: '0 0 1em' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                            <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>床 号：</span>
                            <span style={{ flex: '1 1 auto', minWidth: 0, padding: '0 2px', textAlign: 'left', whiteSpace: 'nowrap' }}>{String(record.formData.bedNo || '')}</span>
                          </span>
                          <span style={{ flex: '0 0 1em' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flex: 2, minWidth: 0 }}>
                            <span style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>住院号：</span>
                            <span style={{ flex: '0 0 auto', width: 'max-content', padding: '0 2px', textAlign: 'left', whiteSpace: 'nowrap' }}>{pickInpatientNo({ inpatientNo: String(record.formData.inpatientNo || ''), inpatientNos: contextPatient?.inpatientNos, patientNo: String(record.formData.patientNo || '') })}</span>
                          </span>
                        </div>
                      </div>
                    ) : undefined,
                    aiAvailable ? (f: DocField) => openAiPrompt(f) : undefined,
                    aiTargetField?.key ?? null,
                    aiLoading,
                    (name: string) => setRecord((prev) => {
                      if (!prev) return prev;
                      return {
                        ...prev,
                        doctorName: name || prev.doctorName,
                        doctorSigned: Boolean(name) || prev.doctorSigned,
                      };
                    })
                  )}
            </div>

            <div
              className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between print:hidden"
              style={{ fontFamily: '"PingFang SC", sans-serif' }}
            >
              <div className="text-sm text-slate-500">
                状态：
                <span className={getStatusBadgeClass(record.status)}>
                  {getStatusLabel(record.status)}
                </span>
                <span className="ml-4">
                  更新时间：{record.updatedAt ? formatDateTime(new Date(record.updatedAt)) : ''}
                </span>
              </div>
            </div>
        </div>
        </div>

        {/* 底部固定操作栏（sticky，编辑时始终可见） */}
        <div
          className="flex items-center justify-between px-4 py-2 bg-white border-t border-slate-200 print:hidden"
          style={{
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
            flexShrink: 0,
          }}
        >
          <div className="text-xs text-slate-500">
            状态：<span className={getStatusBadgeClass(record.status)}>{getStatusLabel(record.status)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1 h-7 text-xs">
              <Printer size={12} />
              打印
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage} className="gap-1 h-7 text-xs">
              <ImageIcon size={12} />
              导出图片
            </Button>
            <div className="flex items-center gap-1 ml-1">
              <span className="text-xs text-slate-500">关联：</span>
              <div style={{ width: '160px' }}>
                <PatientSelect
                  value={record.patientId}
                  onChange={handlePatientChange}
                  placeholder="选择患者"
                />
              </div>
            </div>
            <Button size="sm" onClick={() => handleSave('draft')} className="gap-1 h-7 text-xs">
              <Save size={12} />
              保存
            </Button>
            {record.status === 'pending_review' || record.status === 'qc_pending' || record.status === 'qc_done' ? (
              <Button
                size="sm"
                variant="outline"
                onClick={handleRevokeSubmit}
                className="gap-1 h-7 text-xs text-red-600 border-red-400 hover:bg-red-50 hover:text-red-700 hover:border-red-500"
              >
                <RotateCcw size={12} />
                撤回
              </Button>
            ) : (
              <Button size="sm" onClick={() => handleSave('pending_review')} className="gap-1 h-7 text-xs">
                <Send size={12} />
                提交审核
              </Button>
            )}
          </div>
        </div>
      </div>

      <Dialog open={aiPromptOpen} onOpenChange={setAiPromptOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{aiTargetField ? `AI 生成：${aiTargetField.label}` : 'AI 生成整份病历 — 请补充写作要求'}</DialogTitle>
          </DialogHeader>
          <Textarea
            value={aiPromptText}
            onChange={(e) => setAiPromptText(e.target.value)}
            placeholder={aiTargetField ? '可选，补充本节写作要求，如：分点列出、语言简练' : '可选，如：分点列出、现病史充分展开、不少于5000字；避免重复表头信息'}
            className="w-full text-sm bg-white resize-y"
            rows={5}
            disabled={aiLoading}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setAiPromptOpen(false)} disabled={aiLoading}>取消</Button>
            <Button onClick={confirmAiPrompt} disabled={aiLoading}>
              {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {aiLoading ? '生成中...' : '生成并填入'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 判断字段是否为诊断类字段（用ICD搜索下拉替代普通文本输入）
function isDiagnosisField(field: DocField): boolean {
  if (field.type === 'diagnosis') return true;
  if (field.type !== 'textarea' && field.type !== 'text') return false;
  if (/依据|相关因素|分析|护理问题|护理诊断|ICD|编码|修订|目的|机制|科研|教学|不一致|严重程度|延误|焦点|差异|原因/.test(field.label)) return false;
  return /诊断|初步印象|鉴别诊断|疾病名称|病名/.test(field.label);
}

// 判断字段是否为关系类字段（自动渲染为下拉选择）
function isRelationField(field: DocField): boolean {
  if (field.type === 'select') return false; // 已经是 select 就不替换
  if (field.type === 'surgery' || field.type === 'exam' || field.type === 'drug') return false;
  const relationKeys = [
    'familyRelation', 'familyRepRelation', 'trusteeRelation',
    'agentRelation', 'applicantRelation', 'payerRelation',
    'guarantorRelation',
  ];
  if (relationKeys.includes(field.key)) return true;
  if (field.key === 'relation' && /关系/.test(field.label)) return true;
  if (/与患者关系|与家属关系/.test(field.label)) return true;
  return false;
}

// 判断字段是否为科室类字段（自动渲染为科室下拉选择）
function isDepartmentField(field: DocField): boolean {
  if (field.type === 'department') return true;
  if (field.type !== 'text') return false;
  // label 关键词匹配
  const deptLabelKws = ['科室', '科别', '部门'];
  if (deptLabelKws.some((kw) => field.label.includes(kw))) return true;
  // key 匹配
  if (/(^department|^dept|department$|dept$)/i.test(field.key)) return true;
  return false;
}

// 判断字段是否为独立日期/时间字段（排除病程时间线、用药明细等长文本）
function isDateField(field: DocField): boolean {
  if (field.type === 'date') return true;
  if (field.type !== 'text') return false;
  const label = field.label || '';
  const pureTimeKey = /time$/i.test(field.key || '') && !/date/i.test(field.key || '');
  const exclusions = /经过|明细|表格|时间线|方案|用药|药名|剂量|途径|备注|持续时间|时间范围|时长|次数|效果|不良反应|来源|停用|停止|起始|计划|建议|等待|作用|达到|阶段/;
  if (exclusions.test(label)) return false;
  if (pureTimeKey) return false;
  if (/(日期|时间|时刻)$/.test(label)) return true;
  return /(date|datetime)$/i.test(field.key || '');
}

// 纯日期字段：语义为“哪一天”，不渲染 HH:mm 时分框；仅标签/键名明确含时间的日期时间字段保留时分。
function isPureDateField(field: DocField): boolean {
  if (!isDateField(field)) return false;
  const label = field.label || '';
  const key = field.key || '';
  if (/时间/.test(label)) return false;
  // 入院/出院日期在病案首页等文书中需要精确到时分，不能只保留年月日
  if (/^(admissionDate|dischargeDate)$/i.test(key) || /^(入院日期|出院日期)$/.test(label.replace(/[：:\s]/g, ''))) return false;
  if (/time/i.test(key) && !/date/i.test(key)) return false;
  return true;
}

// 日期+时分字段：独占整行，避免日期时间被双列挤断
function isDateTimeField(field: DocField): boolean {
  return isDateField(field) && !isPureDateField(field);
}

// 判断字段是否为评估者字段（混合医师+治疗师）
function isAssessorField(field: DocField): boolean {
  if (field.type === 'assessor') return true;
  if (field.type !== 'text') return false;
  if (field.label === '评估者' || field.label === '评估者签名') return true;
  if (/^assessor/i.test(field.key)) return true;
  return false;
}

// 患者/家属/监护人等外部人员签名不进入内部职工选择器，保留文本填写
function isExternalPersonField(field: DocField): boolean {
  return /患者|家属|本人|关系人|监护人|代理人|保证人|联系人/.test(field.label || '');
}

// 判断字段是否为药师类字段（自动渲染为药师选择器）
function isPharmacistField(field: DocField): boolean {
  if (/药师|药剂|调配|发药|核对药/.test(field.label || '')) return true;
  return /^pharmacist|pharmacist$|pharmacy/i.test(field.key || '');
}

// 判断字段是否为护士类字段（自动渲染为护士选择器）
function isNurseField(field: DocField): boolean {
  if (/护士|护师|护士长|巡回/.test(field.label || '')) return true;
  return /^nurse|nurse$|^headNurse/i.test(field.key || '');
}

// 判断字段是否为治疗师/技师类字段（自动渲染为医技选择器）
function isTherapistField(field: DocField): boolean {
  if (/治疗师|康复师|心理师|咨询师/.test(field.label || '')) return true;
  return /^therapist|therapist$|^counselor/i.test(field.key || '');
}

function isTechnicianField(field: DocField): boolean {
  if (/技师|检验师|检查师|登记员|记录者|审核人|经办人/.test(field.label || '')) return true;
  return /^technician|^medtech|technician$|medtech$/i.test(field.key || '');
}

// 判断字段是否为医师类字段（自动渲染为医生下拉选择）
function isDoctorField(field: DocField): boolean {
  if (field.type === 'doctor') return true;
  if (field.type !== 'text') return false;
  if (isExternalPersonField(field) || isNurseField(field) || isPharmacistField(field) || isTherapistField(field) || isTechnicianField(field)) return false;
  if (/职称|执业证|证书编号|资格证|编号/.test(field.label)) return false;
  if (/(日期|时间|时刻)$/.test(field.label)) return false;
  // label 关键词匹配（含职称类前缀的医师字段）
  const doctorLabelKws = [
    '医师', '医生', '主任', '经治', '主治', '上级', '值班', '术者',
    '麻醉医师', '医师签名', '主刀', '助手',
  ];
  if (doctorLabelKws.some((kw) => field.label.includes(kw))) return true;
  // key 匹配
  if (/(^doctor|^physician|^surgeon|doctor$|physician$|surgeon$)/i.test(field.key)) return true;
  return false;
}

function isStaffSignatureField(field: DocField): boolean {
  if (field.type === 'signature' || field.type === 'doctor' || field.type === 'assessor') return true;
  if (field.type !== 'text') return false;
  if (isExternalPersonField(field)) return false;
  return /签名|签字/.test(field.label || '');
}

// 判断字段是否需要换行布局（标签独占一行，输入框通栏）
// 1) fullWidth 的 textarea 垂直堆叠（标签在上，框在下）
// 2) 长标签（≥8 字，如受试者声明整句）也独占一行，避免标签把输入框压成右侧窄竖条
// 3) 分数字段（number）、日期/选择类保持行内布局
function isLongLabelField(field: DocField): boolean {
  if (field.type === 'number') return false;
  if (field.type === 'date' || field.type === 'select') return false;
  if (field.type === 'surgery') return false;
  const label = (field.label || '').replace(/[：:\s]/g, '');
  return label.length >= 8;
}

function isStackedField(field: DocField): boolean {
  return !!field.fullWidth || isLongLabelField(field);
}

const AI_IDENTITY_FIELD_KEYS = new Set([
  'patientName', 'deceasedName', 'gender', 'age', 'idCard', 'idCardNo',
  'nationality', 'maritalStatus', 'occupation', 'education', 'birthPlace',
  'address', 'ward', 'bedNo', 'department', 'dept', 'inpatientNo',
  'outpatientNo', 'patientNo', 'phone', 'contactPhone', 'informant', 'informantRelation', 'informantPhone',
]);
const AI_IDENTITY_FIELD_PATTERN = /姓名|性别|年龄|身份证|民族|婚姻|职业|文化程度|出生地点|住址|地址|床号|病区|科别|科室|住院号|门诊号|编号|电话|联系方式|联系人|家属|关系/;

function isIdentityAiField(field: DocField): boolean {
  return AI_IDENTITY_FIELD_KEYS.has(field.key) || AI_IDENTITY_FIELD_PATTERN.test(field.label || '');
}

function isNarrativeAiField(field: DocField): boolean {
  if (field.type === 'textarea') return true;
  // 身份、人员签名、日期时间、职工/家属选择器不是叙事长文字段，避免误触发 5300 字续写。
  if (isDateField(field)) return false;
  if (isIdentityAiField(field)) return false;
  if (
    isStaffSignatureField(field) ||
    isAssessorField(field) ||
    isDoctorField(field) ||
    isNurseField(field) ||
    isPharmacistField(field) ||
    isTherapistField(field) ||
    isTechnicianField(field) ||
    isExternalPersonField(field)
  ) return false;
  const label = field.label || '';
  if (/(人|签名|签字|日期|时间|时刻|编号|电话|联系方式|关系|住址|地址|职业|民族|婚姻|文化程度)$/.test(label)) return false;
  return /现病史|既往史|个人史|家族史|主诉|病史|经过|病程|讨论|会诊|意见|总结|摘要|原因|情况|体征|计划|告知|同意|说明|状况|抢救|备注|补充|检查所见|查体|诊断依据|鉴别诊断/.test(label);
}

// 内联科室下拉选择器（无边框、底部横线样式，与文本输入风格一致）
function InlineDepartmentSelect({
  value,
  onChange,
  placeholder = '请选择科室',
}: {
  value: string;
  onChange: (name: string) => void;
  placeholder?: string;
}) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const deptNames = useMemo(
    () => EXTRA_DEPARTMENTS.map((d) => d.name),
    [],
  );

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return deptNames.slice(0, 30);
    return deptNames
      .filter((n) => n.toLowerCase().includes(kw))
      .slice(0, 50);
  }, [deptNames, search]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const handleSelect = (name: string) => {
    onChange(name);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none hover:border-slate-500 transition-colors"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          {value ? (
            <span className="text-slate-800">{value}</span>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-2" align="start" side="bottom" sideOffset={2}>
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 inline-search-icon" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索科室"
            className="pl-7 h-8 text-sm"
            style={{ paddingLeft: '28px' }}
          />
        </div>
        <div className="max-h-[280px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">未找到匹配科室</div>
          ) : (
            filtered.map((name) => (
              <div
                key={name}
                className={`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${
                  value === name ? 'bg-slate-100 text-slate-800' : 'text-slate-700'
                }`}
                onClick={() => handleSelect(name)}
              >
                {name}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// 内联医生下拉选择器（无边框、底部横线样式，支持按科室过滤、选后填职称）
function InlineDoctorSelect({
  value,
  onChange,
  department,
  onSelectDoctor,
  placeholder = '请选择医师',
}: {
  value: string;
  onChange: (name: string) => void;
  department?: string;
  onSelectDoctor?: (doctor: Doctor) => void;
  placeholder?: string;
}) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { doctors, loading } = useDoctors();

  const sourceDoctors = useMemo(() => {
    if (!department) return doctors;
    return doctors.filter(
      (d: Doctor) =>
        d.isAllDepartments ||
        d.department === department ||
        d.departments?.includes(department),
    );
  }, [doctors, department]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    const list = sourceDoctors;
    if (!kw) return list.slice(0, 20);
    return list.filter(
      (d: Doctor) =>
        d.name.toLowerCase().includes(kw) ||
        d.department.toLowerCase().includes(kw) ||
        d.title.toLowerCase().includes(kw) ||
        d.departments?.some((dep) => dep.toLowerCase().includes(kw)),
    ).slice(0, 30);
  }, [sourceDoctors, search]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const handleSelect = (doctor: Doctor) => {
    onChange(doctor.name);
    onSelectDoctor?.(doctor);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none hover:border-slate-500 transition-colors"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          {value ? (
            <span className="inline-flex items-center gap-1 min-w-0">
              <span className="text-slate-800">{value}</span>
              {(() => {
                const sig = getSignatureByAnyRole(value);
                return sig ? (
                  <img
                    src={sig}
                    alt={`${value}签名`}
                    style={{
                      maxWidth: '72px',
                      maxHeight: '30px',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      opacity: 0.85,
                      flexShrink: 0,
                    }}
                  />
                ) : null;
              })()}
            </span>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-2" align="start" side="bottom" sideOffset={2}>
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 inline-search-icon" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索医生姓名/科室/职称"
            className="pl-7 h-8 text-sm"
            style={{ paddingLeft: '28px' }}
          />
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {loading ? (
            <div className="py-6 text-center text-sm text-slate-400">加载中...</div>
          ) : filtered.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">未找到匹配的医生</div>
          ) : (
            filtered.map((doctor: Doctor) => (
              <div
                key={doctor.id}
                className={`px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-slate-100 transition-colors ${
                  value === doctor.name ? 'bg-slate-100' : ''
                }`}
                onClick={() => handleSelect(doctor)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {doctor.name}
                    {doctor.isDirector && (
                      <span className="ml-1 text-xs text-amber-600 font-normal">（科主任）</span>
                    )}
                  </span>
                  <span className="text-xs text-slate-500">{doctor.title}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{doctor.department}</div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function renderFormSections(
  fields: DocField[],
  formData: Record<string, string | string[]>,
  updateField: (key: string, value: string) => void,
  updateFieldArray: (key: string, values: string[]) => void,
  templateId?: number,
  templateName?: string,
  patientInfoBar?: React.ReactNode,
  onAiField?: (field: DocField) => void,
  aiTargetKey?: string | null,
  aiBusy?: boolean,
  onDoctorSignatureChange?: (name: string) => void
) {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const isNarcotic = templateId === 54;
  const isPsychotropic = templateId === 55;
  const titleClass = isNarcotic
    ? 'text-red-700'
    : isPsychotropic
    ? 'text-pink-700'
    : 'text-black';
  const cardBgClass = isNarcotic
    ? 'bg-red-50/30 px-3 py-2 rounded-sm'
    : isPsychotropic
    ? 'bg-pink-50/30 px-3 py-2 rounded-sm'
    : '';

  const getStr = (key: string): string => {
    const v = formData[key];
    return Array.isArray(v) ? v.join('、') : (v || '');
  };
  const getArr = (key: string): string[] => {
    const v = formData[key];
    if (!v) return [];
    // 向后兼容：字符串转数组；历史数据里同一姓名可能被重复拼接，这里统一去重
    const raw = typeof v === 'string'
      ? v.split(/[、,，;；/\s]+/)
      : Array.isArray(v) ? v : [String(v)];
    const unique = Array.from(new Set(raw.map((n) => String(n || '').trim()).filter(Boolean)));
    // 历史草稿会把默认账号“乐可”与后选医师一起存进签名字段，导致改了签名仍显示乐可
    return unique.length > 1 ? unique.filter((n) => n !== '乐可') : unique;
  };

  // 找同 section 的签名字段关联日期字段
  const findSignDateField = (sectionFields: DocField[], signField: DocField): DocField | undefined => {
    // 优先找同 section 中的日期字段，且 label 含 '日期' 且未被其他签名字段独占
    const dateFields = sectionFields.filter((f) => isDateField(f) && f.key !== signField.key);
    if (dateFields.length === 0) return undefined;
    // 如果只有一个日期字段，直接配对
    if (dateFields.length === 1) return dateFields[0];
    // 按 label 相似度匹配
    const signLabel = signField.label.replace(/签名|签字/g, '');
    for (const df of dateFields) {
      const dateLabel = df.label.replace(/日期|时间/g, '');
      if (dateLabel && signLabel.includes(dateLabel)) return df;
      if (dateLabel && dateLabel.includes(signLabel)) return df;
    }
    return dateFields[0];
  };

  const AI_SKIP_KEYS = ['patientName', 'patientNo', 'idCardNo', 'doctorName', 'signDate', 'signature', 'patientSignature', 'doctorSignature', 'ward', 'bedNo', 'department'];
  const aiFieldEligible = (f: DocField) =>
    !!onAiField &&
    (f.type === 'textarea' || f.type === 'text' || f.type === 'surgery' || f.type === 'drug') &&
    !AI_SKIP_KEYS.includes(f.key) &&
    !isDateField(f) &&
    !/time$/i.test(f.key || '') &&
    !isIdentityAiField(f) &&
    !/签名|签字|评估者/.test(f.label) &&
    !/(人|签名|签字|编号|电话|联系方式|关系|住址|地址|地点|职业|民族|婚姻|文化程度|身份证号|证件号)$/.test(f.label || '');
  const renderAiFieldBtn = (f: DocField, inline = false) => {
    if (!aiFieldEligible(f)) return null;
    const loading = aiTargetKey === f.key;
    return (
      <div className={`${inline ? 'inline-flex items-center' : 'mt-1 flex justify-end'} print:hidden`} data-edit-only>
        <Button size="sm" variant="ghost" className="h-6 gap-1 text-xs text-slate-500 px-2" disabled={loading || !!aiBusy} onClick={() => onAiField?.(f)}>
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          AI 生成本节
        </Button>
      </div>
    );
  };

  const renderFieldInput = (field: DocField, sectionFields: DocField[]) => {
    // 智能识别：科室字段优先匹配
    if (isDepartmentField(field)) {
      return (
        <InlineDepartmentSelect
          value={getStr(field.key)}
          onChange={(name) => updateField(field.key, name)}
          placeholder={field.placeholder || '请选择科室'}
        />
      );
    }
    // 药师/护士/治疗师/技师等非签名人员字段，先按内部职工角色打开对应选择器
    if (isPharmacistField(field)) {
      return (
        <SignatureSelect
          role="pharmacist"
          label={field.label}
          values={getArr(field.key)}
          onChange={(vals) => updateFieldArray(field.key, vals)}
          editable
          variant="text"
          width={180}
        />
      );
    }
    if (isNurseField(field)) {
      return (
        <SignatureSelect
          role="nurse"
          label={field.label}
          values={getArr(field.key)}
          onChange={(vals) => updateFieldArray(field.key, vals)}
          editable
          variant="text"
          width={180}
        />
      );
    }
    if (isTherapistField(field)) {
      return (
        <SignatureSelect
          role="therapist"
          mixedRoles={['doctor', 'therapist']}
          label={field.label}
          values={getArr(field.key)}
          onChange={(vals) => updateFieldArray(field.key, vals)}
          editable
          variant="text"
          width={200}
        />
      );
    }
    if (isTechnicianField(field)) {
      return (
        <SignatureSelect
          role="technician"
          label={field.label}
          values={getArr(field.key)}
          onChange={(vals) => updateFieldArray(field.key, vals)}
          editable
          variant="text"
          width={180}
        />
      );
    }
    // type='doctor'、评估者字段、或label含"签名"的text字段：签名样式（多选 + 姓名+签名图并排 + 日期在下方）
    const isSignatureField =
      field.type === 'doctor' || field.type === 'signature' || isAssessorField(field) || isStaffSignatureField(field);
    if (isSignatureField) {
      const names = getArr(field.key);
      const isAssessor = isAssessorField(field);
      const sigRole: SignatureRole = isPharmacistField(field)
        ? 'pharmacist'
        : isNurseField(field)
          ? 'nurse'
          : isTherapistField(field)
            ? 'therapist'
            : isTechnicianField(field)
              ? 'technician'
              : 'doctor';
      const sigMixedRoles: SignatureRole[] = isAssessor
        ? ['doctor', 'therapist']
        : sigRole === 'doctor'
          ? ['doctor', 'nurse', 'technician', 'therapist', 'pharmacist']
          : [sigRole];
      // 找同 section 的签名字段配对日期
      const dateField = findSignDateField(sectionFields, field);
      const dateVal = dateField ? getStr(dateField.key) : '';

      const renderSignatures = () => {
        if (names.length === 0) return null;
        return (
          <div style={{ display: 'inline-block', minWidth: 0 }}>
            {/* 签名行：左侧打印体姓名 + 紧跟其后的签名图（紧挨，不留空白） */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: 'fit-content',
              }}
            >
              {/* 左侧：打印体姓名，多人用 / 分隔 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                {names.map((name: string, idx: number) => (
                  <span key={name + '-name-' + idx} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {idx > 0 && <span style={{ color: '#64748b', fontSize: '14px' }}>/</span>}
                    <span
                      style={{
                        fontSize: '14px',
                        color: '#334155',
                        whiteSpace: 'nowrap',
                        fontWeight: 500,
                        fontFamily: 'SimSun, "宋体", serif',
                      }}
                    >
                      {name}
                    </span>
                  </span>
                ))}
              </div>
              {/* 签名图紧挨姓名右侧 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {names.map((name: string, idx: number) => {
                  const sigUrl = getSignatureByAnyRole(name);
                  return (
                    <span
                      key={name + '-sig-' + idx}
                      style={{
                        display: 'inline-block',
                        verticalAlign: 'middle',
                        flexShrink: 0,
                      }}
                    >
                      {sigUrl ? (
                        <Image
                          src={sigUrl}
                          alt={`${name}签名`}
                          loading="eager"
                          style={{
                            maxWidth: '25%',
                            maxHeight: '48px',
                            width: 'auto',
                            height: 'auto',
                            objectFit: 'contain',
                            display: 'inline-block',
                            verticalAlign: 'middle',
                            opacity: 0.85,
                            backgroundColor: 'transparent',
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            fontWeight: 'bold',
                            color: '#334155',
                            fontSize: '16px',
                            fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                          }}
                        >
                          {name}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        );
      };

      return (
        <div className="flex-1 w-full">
          <div className="flex items-center justify-end flex-wrap gap-2">
            <SignatureSelect
              role={sigRole}
              mixedRoles={sigMixedRoles}
              label=""
              values={names}
              onChange={(vals) => {
                updateFieldArray(field.key, vals);
                if (sigRole === 'doctor' || isAssessor) {
                  const primary = vals[0] || '';
                  onDoctorSignatureChange?.(primary);
                  if (primary) updateField('doctorName', primary);
                }
                if (vals.length === 0 && dateField) updateField(dateField.key, '');
              }}
              editable
              multiple
              variant="text"
              width={isAssessor ? 320 : 280}
            />
          </div>
          {/* 签名日期行（与签名选择器配套，右对齐） */}
          {names.length > 0 && dateField && (
            <div className="mt-1" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    fontSize: '12px',
                    color: '#64748b',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    fontFamily: 'SimSun, "宋体", serif',
                    letterSpacing: '0',
                  }}
                >
                  日　　期：
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0', flex: 1, minWidth: 0 }}>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className={`text-xs text-left px-1 bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-400 transition-colors ${!dateVal ? 'text-slate-400' : 'text-slate-700'}`}
                        style={{ minWidth: '120px', fontFamily: '"SimSun", "宋体", serif' }}
                      >
                        {formatChineseDate(splitDateTime(dateVal).date) || '请选择日期'}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                      <Calendar
                        mode="single"
                        selected={dateVal ? new Date(splitDateTime(dateVal).date) : undefined}
                        onSelect={(d) => {
                          if (d) {
                            updateField(dateField.key, formatDate(d));
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }
    // 智能识别：text 类型的医师字段（非签名，用下拉选择）
    if (isDoctorField(field)) {
      // 找到同 section 的科室字段值，用于医生列表过滤
      const deptField = sectionFields.find(
        (f) => isDepartmentField(f) && f.key !== field.key,
      );
      const deptValue = deptField ? getStr(deptField.key) : '';
      // 找到同 section 的职称字段，选医生后自动填充
      const titleField = sectionFields.find(
        (f) => /职称/.test(f.label) && f.key !== field.key,
      );
      const handleDoctorSelect = (doctor: Doctor) => {
        updateField(field.key, doctor.name);
        if (titleField && doctor.title) {
          updateField(titleField.key, doctor.title);
        }
      };
      return (
        <InlineDoctorSelect
          value={getStr(field.key)}
          onChange={(name) => updateField(field.key, name)}
          department={deptValue || undefined}
          onSelectDoctor={handleDoctorSelect}
          placeholder={field.placeholder || '请选择医师'}
        />
      );
    }
    if (isDiagnosisField(field)) {
      const val = getStr(field.key);
      return (
        <>
        <IcdSearchInput
          value={val}
          onChange={(v) => updateField(field.key, v)}
          placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          rows={field.type === 'textarea' ? 2 : 2}
          compact={false}
          enableNumbering
        />
        {renderAiFieldBtn(field, true)}
        </>
      );
    }
    if (field.type === 'surgery') {
      return (
        <>
        <div className="flex-1 w-full doc-underline-field" style={{ borderBottom: '1px dashed #9aa3af', lineHeight: '1.8' }}>
          <SurgerySelect
            value={getStr(field.key)}
            onChange={(s: SurgeryItem | null) =>
              updateField(field.key, s ? s.name : '')
            }
            placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          />
        </div>
        {renderAiFieldBtn(field)}
        </>
      );
    }
    if (field.type === 'exam') {
      const val = formData[field.key] ? getStr(field.key).split('\n').filter(Boolean) : [];
      return (
        <div className="flex-1 w-full doc-underline-field" style={{ borderBottom: '1px dashed #9aa3af', lineHeight: '1.8' }}>
          <ExamItemSelect
            value={val}
            onChange={(items: ExamItem[]) =>
              updateField(field.key, items.map((i) => i.name).join('\n'))
            }
            placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          />
        </div>
      );
    }
    if (field.type === 'drug') {
      return (
        <>
        <div className="flex-1 w-full doc-underline-field" style={{ borderBottom: '1px dashed #9aa3af', lineHeight: '1.8' }}>
          <DrugSelect
            value={getStr(field.key)}
            onChange={(drug: DrugSpecItem | null) =>
              updateField(field.key, drug ? `${drug.genericName}（${drug.brandName}）${drug.spec}` : '')
            }
            placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          />
        </div>
        {renderAiFieldBtn(field)}
        </>
      );
    }
    if (field.type === 'select' || isRelationField(field)) {
      const options = field.type === 'select' ? (field.options || []) : RELATION_OPTIONS;
      return (
        <Select
          value={getStr(field.key)}
          onValueChange={(v) => updateField(field.key, v)}
        >
          <SelectTrigger
            className="flex-1 w-full text-sm border-0 rounded-none bg-transparent focus:ring-0 doc-field-select doc-underline-field"
            style={{
              fontFamily: '"SimSun", "宋体", serif',
              minHeight: '1.8em',
              height: 'auto',
              padding: '2px 28px 2px 4px',
              lineHeight: '1.8',
              boxSizing: 'border-box',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
              borderTopWidth: 0,
              borderLeftWidth: 0,
              borderRightWidth: 0,
              borderBottom: '1px dashed #9aa3af',
              borderBottomWidth: '1px',
              borderBottomStyle: 'dashed',
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = '1px solid #94a3b8';
              e.currentTarget.style.outlineOffset = '1px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
              e.currentTarget.style.outlineOffset = '0';
            }}
          >
            <SelectValue placeholder="请选择" />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt: string) => (
              <SelectItem key={opt} value={opt}>
                {opt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }
    if (isDateField(field)) {
      const val = getStr(field.key);
      const { date: datePart, time: timePart } = splitDateTime(val);
      const dateObj = datePart ? new Date(datePart) : undefined;
      const cnDate = formatChineseDate(datePart);
      const fullTime = timePart && timePart.length >= 5 ? timePart + (timePart.length === 5 ? ':00' : '') : '00:00:00';
      const dateOnly = isPureDateField(field);
      return (
        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-0 doc-date-field doc-underline-field" style={{ whiteSpace: 'nowrap', borderBottom: '1px dashed #9aa3af', lineHeight: '1.8' }}>
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={`h-7 text-sm text-left bg-transparent border-0 focus:outline-none hover:underline-offset-2 transition-colors ${!val ? 'text-slate-400' : 'text-slate-800'}`}
                  style={{ fontFamily: '"SimSun", "宋体", serif', padding: '2px 0', minWidth: '112px' }}
                >
                  {cnDate || '请选择日期'}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                <Calendar
                  mode="single"
                  selected={dateObj}
                  onSelect={(d) => {
                    if (d) {
                      const newDate = formatDate(d);
                      updateField(field.key, dateOnly ? newDate : `${newDate} ${fullTime}`);
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {!dateOnly && (
              <>
                <span style={{ color: '#0f172a', fontSize: '14px', fontFamily: '"SimSun", "宋体", serif', padding: '0 1px' }}>　</span>
                <input
                  type="text"
                  value={timePart && timePart.length >= 5 ? timePart.substring(0, 5) : ''}
                  onChange={(e) => {
                    // 编辑时允许 HH:mm 或 HH:mm:ss，失焦时统一处理
                    const newTime = e.target.value;
                    const existingDate = datePart || formatDate(new Date());
                    // 如果已经是 HH:mm:ss 格式，直接保存；否则先存 HH:mm
                    updateField(field.key, `${existingDate} ${newTime}`);
                  }}
                  onFocus={(e) => {
                    // 聚焦时显示完整时分秒，方便编辑秒
                    e.target.value = fullTime;
                    e.target.style.width = '84px';
                  }}
                  onBlur={(e) => {
                    let v = e.target.value.trim();
                    if (!v) v = '00:00:00';
                    if (/^\d{1,2}:\d{1,2}$/.test(v)) v = v + ':00';
                    let normalized = v;
                    if (/^\d{1,2}:\d{1,2}:\d{1,2}$/.test(v)) {
                      const parts = v.split(':');
                      const hh = String(Number(parts[0])).padStart(2, '0');
                      const mm = String(Number(parts[1])).padStart(2, '0');
                      const ss = String(Number(parts[2])).padStart(2, '0');
                      normalized = `${hh}:${mm}:${ss}`;
                      const existingDate = datePart || formatDate(new Date());
                      if (normalized !== fullTime) {
                        updateField(field.key, `${existingDate} ${normalized}`);
                      }
                    }
                    // 失焦时显示只到分
                    e.target.value = normalized.substring(0, 5);
                    e.target.style.width = '72px';
                  }}
                  className="h-7 text-sm bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors text-slate-800"
                  style={{ fontFamily: '"SimSun", "宋体", serif', width: '72px', padding: '2px 0', textAlign: 'left' }}
                  placeholder="HH:mm"
                />
              </>
            )}
          </div>
        </div>
      );
    }
    if (field.type === 'textarea') {
      const val = formData[field.key] || '';
      return (
        <>
        <Textarea
          value={val}
          onChange={(e) => {
            updateField(field.key, e.target.value);
            const ta = e.target as HTMLTextAreaElement;
            ta.style.height = 'auto';
            ta.style.height = ta.scrollHeight + 'px';
          }}
          onInput={(e) => {
            const ta = e.currentTarget as HTMLTextAreaElement;
            ta.style.height = 'auto';
            ta.style.height = ta.scrollHeight + 'px';
          }}
          placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          rows={1}
          className="w-full text-sm focus-visible:ring-0 focus-visible:outline-none resize-y doc-field-textarea"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            lineHeight: '1.6',
            minHeight: '1.6em',
            height: 'auto',
            paddingTop: 0,
            paddingBottom: 0,
            paddingLeft: 0,
            paddingRight: 6,
            paddingInlineStart: 0,
            paddingInlineEnd: 6,
            boxSizing: 'border-box',
            resize: 'vertical',
            overflow: 'auto',
            border: 'none',
            borderBottom: '1px solid #333',
            borderRadius: 0,
            background: 'transparent',
            outline: 'none',
          }}
          ref={(el) => {
            if (el) {
              el.style.height = 'auto';
              const oneLineH = Math.ceil(parseFloat(getComputedStyle(el).fontSize || '14') * 1.6);
              el.style.height = Math.max(oneLineH, el.scrollHeight) + 'px';
            }
          }}
        />
        {renderAiFieldBtn(field)}
        </>
      );
    }
    const isScoreField = field.type === 'number' || /得分|总分|分数|得分.*MMSE|得分.*MoCA|校正/.test(field.label);
    const fieldClass = isScoreField ? 'doc-field-score' : 'doc-field-text';
    // 仅死亡时间按纯时分 HH:mm 处理；其余“时间”字段多为日期时间，保留自由文本/日期时间填写。
    const isPureTimeField = /^deathTime$/i.test(field.key || '');
    const genericPlaceholder = field.placeholder || (isPureTimeField ? 'HH:mm' : '请输入');
    const normalizePureTime = (raw: string): string => {
      const v = raw.trim();
      if (!v) return '';
      const m = v.match(/^(\d{1,2}):(\d{1,2})/);
      if (!m) return v;
      return `${m[1].padStart(2, '0')}:${m[2].padStart(2, '0')}`;
    };
    return (
      <>
      <Textarea
        value={formData[field.key] || ''}
        onChange={(e) => {
          let v = e.target.value;
          if (isPureTimeField) v = v.replace(/[^\d:]/g, '').slice(0, 5);
          updateField(field.key, v);
          const ta = e.target as HTMLTextAreaElement;
          ta.style.height = 'auto';
          ta.style.height = ta.scrollHeight + 'px';
        }}
        onBlur={(e) => {
          if (isPureTimeField) {
            const normalized = normalizePureTime(e.target.value);
            if (normalized !== String(formData[field.key] || '')) updateField(field.key, normalized);
          }
        }}
        onInput={(e) => {
          const ta = e.currentTarget as HTMLTextAreaElement;
          ta.style.height = 'auto';
          ta.style.height = ta.scrollHeight + 'px';
        }}
        placeholder={genericPlaceholder}
        rows={1}
        className={`doc-field-input ${fieldClass} w-full text-sm focus-visible:ring-0 focus-visible:outline-none`}
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            minHeight: '1.35em',
            height: 'auto',
            paddingTop: 0,
            paddingBottom: 0,
            paddingLeft: 0,
            paddingRight: 6,
            paddingInlineStart: 0,
            paddingInlineEnd: 6,
            lineHeight: '1.35',
            boxSizing: 'border-box',
            resize: 'vertical',
            overflow: 'auto',
            whiteSpace: isScoreField ? 'pre-wrap' : 'normal',
            border: 'none',
            borderBottom: '1px solid #cbd5e1',
            borderRadius: 0,
            background: 'transparent',
            outline: 'none',
          }}
        ref={(el) => {
          if (el) {
            el.style.height = 'auto';
            const oneLineH = Math.ceil(parseFloat(getComputedStyle(el).fontSize || '14') * 1.35);
            el.style.height = Math.max(oneLineH, el.scrollHeight) + 'px';
          }
        }}
      />
      {renderAiFieldBtn(field, true)}
      </>
    );
  };

  // 计算可见分节标题的序号（跳过与模板同名的第一节）
  const visibleSectionIndex = (si: number): number => {
    let count = 0;
    for (let i = 0; i <= si; i++) {
      const isFirstSame = i === 0 && sections[i].name === templateName;
      if (!isFirstSame) count++;
    }
    return count;
  };
  const numberToChinese = (n: number): string => {
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (n <= 10) return digits[n];
    if (n < 20) return '十' + digits[n - 10];
    if (n < 100) {
      const tens = Math.floor(n / 10);
      const ones = n % 10;
      return digits[tens] + '十' + digits[ones];
    }
    return String(n);
  };

  const hasCertInfo = sections.some((s) => s.name === '证明信息');
  const hasPatientSupplement = sections.some((s) => s.name === '患者补充信息');
  const sideBySidePair = hasCertInfo && hasPatientSupplement;

  const renderFieldRow = (field: DocField, sectionFields: DocField[]): React.ReactNode => {
    const stacked = isStackedField(field) || field.type === 'textarea';
    const isFullRow = field.fullWidth || (field.span || 1) === 2 || field.type === 'textarea' || isLongLabelField(field) || isDateTimeField(field);
    const isSelectorField =
      field.type === 'surgery' ||
      isDateField(field) ||
      field.type === 'select' ||
      isDiagnosisField(field) ||
      isDepartmentField(field) ||
      isDoctorField(field) ||
      isPharmacistField(field) ||
      isNurseField(field) ||
      isTherapistField(field) ||
      isTechnicianField(field) ||
      isStaffSignatureField(field);
    const signatureField = field.type === 'signature' || field.type === 'doctor' || isStaffSignatureField(field);
    const isShortField = !isFullRow && !stacked &&
      field.type !== 'textarea' &&
      (field.span || 1) === 1 &&
      !field.fullWidth &&
      field.type !== 'surgery' &&
      field.type !== 'exam' &&
      field.type !== 'drug';
    return (
      <div
        key={field.key}
        className={`doc-field-row${stacked ? ' doc-stacked-field' : ''}${field.type === 'textarea' ? ' doc-field-row-long' : ''}`}
        style={{
          display: 'flex',
          flexWrap: stacked ? 'wrap' : 'nowrap',
          flexDirection: stacked ? 'column' : 'row',
          alignItems: stacked || field.type === 'textarea' ? 'flex-start' : 'center',
          gap: stacked ? '2px' : '4px',
          width: '100%',
          minWidth: 0,
          overflow: 'visible',
          boxSizing: 'border-box',
          lineHeight: '1.8',
        }}
      >
        {!stacked && (
          <span
            className={`text-slate-700 ${isSelectorField ? 'doc-selector-label' : ''} ${signatureField ? 'doc-signature-label' : ''}`}
            contentEditable={false}
            style={{
              flex: '0 0 auto',
              width: 'auto',
              minWidth: '4.6em',
              maxWidth: '7.2em',
              display: 'inline-flex',
              alignItems: 'center',
              alignSelf: stacked || field.type === 'textarea' ? 'flex-start' : 'center',
              whiteSpace: 'nowrap',
              textAlign: 'left',
              userSelect: 'none',
              paddingTop: 0,
              paddingRight: '2px',
              height: stacked ? 'auto' : '22px',
              lineHeight: stacked ? '1.6' : '22px',
              fontSize: isSelectorField ? '13px' : '14px',
              color: isSelectorField ? '#2563eb' : undefined,
            }}
          >
            {field.label}：
          </span>
        )}
        {stacked && (
          <span
            className="text-slate-700 text-sm font-bold block"
            contentEditable={false}
            style={{ flex: '0 0 auto', whiteSpace: 'nowrap', width: '100%', userSelect: 'none', lineHeight: '1.8' }}
          >
            {field.label}：
          </span>
        )}
        <div
          style={{
            flex: stacked ? '0 0 auto' : '1 1 auto',
            width: stacked ? '100%' : undefined,
            minWidth: 0,
            maxWidth: '100%',
            overflow: 'visible',
            boxSizing: 'border-box',
            background: 'transparent',
            display: 'flex',
            flexDirection: stacked ? 'column' : 'row',
            alignItems: stacked ? 'flex-start' : 'center',
            gap: '4px',
          }}
        >
          {renderFieldInput(field, sectionFields)}
        </div>
      </div>
    );
  };

  const renderSectionBody = (section: { name: string; fields: DocField[] }) => {
    const rows: React.ReactNode[] = [];
    let i = 0;
    const fields = section.fields;
    while (i < fields.length) {
      const field = fields[i];
      const span = field.span || 1;
      // 长标签字段整行独占（标签一行、方框下一行通栏），不再挤在双列网格里
      const isFullRow = field.fullWidth || span === 2 || field.type === 'textarea' || isLongLabelField(field) || isDateTimeField(field);
      const stacked = isStackedField(field);

      if (isFullRow) {
        rows.push(
          <div
            key={`row-${field.key}`}
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              alignItems: 'flex-start',
              gap: 0,
              width: '100%',
              minWidth: 0,
              overflow: 'visible',
              boxSizing: 'border-box',
            }}
          >
            {renderFieldRow(field, section.fields)}
          </div>
        );
        i++;
        continue;
      }

      let nextField: DocField | undefined;
      if (i + 1 < fields.length) {
        const next = fields[i + 1];
        const nextSpan = next.span || 1;
        if (!next.fullWidth && nextSpan === 1 && !isStackedField(next) && next.type !== 'textarea') {
          nextField = next;
        }
      }

      if (nextField) {
        rows.push(
          <div
            key={`row-${field.key}-${nextField.key}`}
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              alignItems: 'flex-start',
              gap: '16px',
              width: '100%',
              minWidth: 0,
              overflow: 'visible',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'visible', boxSizing: 'border-box' }}>
              {renderFieldRow(field, section.fields)}
            </div>
            <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'visible', boxSizing: 'border-box' }}>
              {renderFieldRow(nextField, section.fields)}
            </div>
          </div>
        );
        i += 2;
      } else {
        rows.push(
          <div
            key={`row-${field.key}`}
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              alignItems: 'flex-start',
              gap: 0,
              width: '100%',
              minWidth: 0,
              overflow: 'visible',
              boxSizing: 'border-box',
            }}
          >
            {renderFieldRow(field, section.fields)}
          </div>
        );
        i++;
      }
    }

    return (
      <div className={cardBgClass} style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflowX: 'hidden', width: '100%', boxSizing: 'border-box' }}>
        {rows}
      </div>
    );
  };

  const result: React.ReactNode[] = [];
  for (let si = 0; si < sections.length; si++) {
    const section = sections[si];
    const isFirstSectionWithSameName = si === 0 && section.name === templateName;
    const isBasicInfoSection =
      section.name === '基本信息' || section.name === '患者基本信息' || section.name === '患者信息';
    if (isBasicInfoSection && templateId !== 9) continue;

    if (sideBySidePair && section.name === '患者补充信息') continue;

    const showPatientInfoInSection = si === 0 && section.name === '基本信息' && patientInfoBar && templateId === 9;
    const secNum = visibleSectionIndex(si);
    const secNumberPrefix = isFirstSectionWithSameName ? '' : `${numberToChinese(secNum)}、`;

    if (sideBySidePair && section.name === '证明信息') {
      const patientSec = sections.find((s) => s.name === '患者补充信息');
      result.push(
        <div key={'pair-' + si} className="mb-5 grid grid-cols-2 gap-4 items-start" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
          <div>
            {!isFirstSectionWithSameName && (
              <div
                className={`font-bold doc-section-title ${titleClass}`}
                contentEditable={false}
                style={{ fontSize: '14px', marginTop: '12px', marginBottom: '6px', textAlign: 'left', justifyContent: 'flex-start' }}
              >
                {section.name}
              </div>
            )}
            {renderSectionBody(section)}
          </div>
          {patientSec && (
            <div>
              <div
                className={`font-bold doc-section-title ${titleClass}`}
                contentEditable={false}
                style={{ fontSize: '14px', marginTop: '12px', marginBottom: '6px', textAlign: 'left', justifyContent: 'flex-start' }}
              >
                {patientSec.name}
              </div>
              {renderSectionBody(patientSec)}
            </div>
          )}
        </div>
      );
      continue;
    }

    result.push(
      <div key={si} className="mb-5" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
        {!isFirstSectionWithSameName && (
          <div
            className={`font-bold doc-section-title ${titleClass}`}
            contentEditable={false}
            style={{ fontSize: '14px', marginTop: '12px', marginBottom: '6px', textAlign: 'left', justifyContent: 'flex-start' }}
          >
            {section.name}
          </div>
        )}
        {showPatientInfoInSection && (
          <div className="mb-3">
            {patientInfoBar}
          </div>
        )}
        {renderSectionBody(section)}
      </div>
    );
  }

  // 签名/人员字段已在对应小节行内渲染可点击选择器；底部不再重复汇总姓名与签名图
  const allSignFields: DocField[] = [];

  if (allSignFields.length > 0) {
    let assessorNames: string[] = [];
    let doctorNames: string[] = [];

    allSignFields.forEach((f: DocField) => {
      const rawVal = formData[f.key];
      const fieldNames: string[] = rawVal
        ? (Array.isArray(rawVal) ? rawVal : [rawVal])
        : [];
      const isAssessor = f.type === 'assessor' || f.label.includes('评估者') || f.label.includes('评定人');
      const isDoctor = f.type === 'doctor' || (!isAssessor && (f.label.includes('医师') || f.label.includes('医生') || f.label.includes('签名')));
      if (isAssessor) {
        fieldNames.forEach((n: string) => {
          if (n && !assessorNames.includes(n)) assessorNames.push(n);
        });
      } else if (isDoctor) {
        fieldNames.forEach((n: string) => {
          if (n && !doctorNames.includes(n)) doctorNames.push(n);
        });
      }
    });

    const renderSigGroup = (label: string, names: string[]) => {
      if (names.length === 0) return null;
      return (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', flexShrink: 0 }}>
          <span style={{
            whiteSpace: 'nowrap',
            fontSize: '14px',
            fontFamily: 'SimSun, "宋体", serif',
            color: '#000',
            fontWeight: 500,
          }}>
            {label}：
          </span>
          {names.map((name: string, idx: number) => {
            const sigUrl = getSignatureByAnyRole(name);
            return (
              <span key={name + '-' + idx} style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                {idx > 0 && <span style={{ color: '#64748b' }}>/</span>}
                <span style={{ fontSize: '14px', color: '#334155', whiteSpace: 'nowrap', fontFamily: 'SimSun, serif', fontWeight: 500 }}>
                  {name}
                </span>
                {sigUrl ? (
                  <Image
                    src={sigUrl}
                    alt={`${name}签名`}
                    loading="eager"
                    style={{
                      maxWidth: '80px',
                      maxHeight: '40px',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      display: 'inline-block',
                      verticalAlign: 'baseline',
                      opacity: 0.85,
                      backgroundColor: 'transparent',
                    }}
                  />
                ) : (
                  <span style={{
                    fontWeight: 'bold',
                    color: '#334155',
                    fontSize: '16px',
                    fontFamily: '"Ma Shan Zheng", KaiTi, "楷体", cursive',
                  }}>
                    {name}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      );
    };

    const assessorGroup = renderSigGroup('评估者签名', assessorNames);
    const doctorGroup = renderSigGroup('医师签名', doctorNames);

    if (assessorGroup || doctorGroup) {
      result.push(
        <div key="signature-block" style={{
          marginTop: '24px',
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
          display: 'flex',
          flexWrap: 'nowrap',
          alignItems: 'flex-end',
          gap: '32px',
        }}>
          {assessorGroup}
          {doctorGroup}
        </div>
      );
    }
  }

  return result;
}

function renderSurgerySafetyForm(
  fields: DocField[],
  formData: Record<string, string | string[]>,
  updateField: (key: string, value: string) => void
) {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const basicSection = sections.find((s) => s.name === '基本信息');
  const phase1 = sections.find((s) => s.name.includes('第一次核查'));
  const phase2 = sections.find((s) => s.name.includes('第二次核查'));
  const phase3 = sections.find((s) => s.name.includes('第三次核查'));
  const signSection = sections.find((s) => s.name === '三方签名');

  const renderFieldInline = (field: DocField) => {
    const val = formData[field.key] || '';
    return (
      <div key={field.key} className="flex items-start gap-2 py-1 last:border-0">
        <span className="text-xs text-slate-700 flex-1 leading-relaxed">{field.label}</span>
        {field.type === 'select' ? (
          <span className={`text-xs flex-shrink-0 px-1.5 py-0.5 rounded font-medium ${
            val && val !== '有误' && val !== '未' && !val.includes('未') && !val.includes('不')
              ? 'bg-green-100 text-green-700'
              : val
              ? 'bg-amber-100 text-amber-700'
              : 'bg-slate-100 text-slate-500'
          }`}>
            {val || '待查'}
          </span>
        ) : (
          <span className="text-xs text-slate-700 flex-shrink-0 max-w-[40%] break-words text-right">
            {val || '-'}
          </span>
        )}
      </div>
    );
  };

  const renderPhaseColumn = (phase: { name: string; fields: DocField[] } | undefined, accent: string) => {
    if (!phase) return null;
    return (
      <div className="flex flex-col overflow-hidden rounded-sm bg-slate-50/50">
        <div className={`text-center font-bold text-white py-2 text-sm rounded-t-sm ${accent}`}>
          {phase.name}
        </div>
        <div className="p-2 flex-1">
          {phase.fields.map(renderFieldInline)}
        </div>
      </div>
    );
  };

  return (
    <div style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
      {basicSection && (
        <div className="mb-5">
          <div className="font-bold text-slate-800 mb-2" style={{ fontSize: '15px' }}>
            {basicSection.name}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {basicSection.fields.map((field) => {
              const span = field.span || 1;
              return (
                <div
                  key={field.key}
                  className={`flex items-baseline ${span === 2 ? 'col-span-2' : ''}`}
                  style={{ minWidth: 0, overflow: 'hidden' }}
                >
                  <span className="whitespace-nowrap text-slate-700 flex-shrink-0">
                    {field.label}：
                  </span>
                  {field.type === 'textarea' ? (
                    <Textarea
                      value={String(formData[field.key] || '')}
                      onChange={(e) => {
                        updateField(field.key, e.target.value);
                        const ta = e.target as HTMLTextAreaElement;
                        ta.style.height = 'auto';
                        ta.style.height = ta.scrollHeight + 'px';
                      }}
                      onInput={(e) => {
                        const ta = e.currentTarget as HTMLTextAreaElement;
                        ta.style.height = 'auto';
                        ta.style.height = ta.scrollHeight + 'px';
                      }}
                      placeholder={field.placeholder || '请输入'}
                      rows={1}
                      className="flex-1 ml-2 text-sm rounded-none bg-transparent focus-visible:ring-0 focus-visible:outline-none resize-y"
                      style={{
                        fontFamily: '"SimSun", "宋体", serif',
                        minHeight: '1.6em',
                        height: 'auto',
                        padding: '3px 6px',
                        lineHeight: '1.6',
                        boxSizing: 'border-box',
                        resize: 'vertical',
                        overflow: 'visible',
                        border: 'none',
                        borderBottom: '1px solid #cbd5e1',
                        borderRadius: 0,
                      }}
                      ref={(el) => {
                        if (el) {
                          el.style.height = 'auto';
                          el.style.height = Math.max(
                            parseFloat(getComputedStyle(el).lineHeight || '25.6') * 1.6,
                            el.scrollHeight
                          ) + 'px';
                        }
                      }}
                    />
                  ) : field.type === 'surgery' ? (
                    <div className="flex-1 ml-2">
                      <SurgerySelect
                        value={String(formData[field.key] || '')}
                        onChange={(s: SurgeryItem | null) =>
                          updateField(field.key, s ? s.name : '')
                        }
                        placeholder={field.placeholder || '请选择手术'}
                      />
                    </div>
                  ) : field.type === 'exam' ? (
                    <div className="flex-1 ml-2">
                      <ExamItemSelect
                        value={formData[field.key] ? String(formData[field.key]).split('\n').filter(Boolean) : []}
                        onChange={(items: ExamItem[]) =>
                          updateField(field.key, items.map((i) => i.name).join('\n'))
                        }
                        placeholder={field.placeholder || '请选择检查项目'}
                      />
                    </div>
                  ) : field.type === 'drug' ? (
                    <div className="flex-1 ml-2">
                      <DrugSelect
                        value={String(formData[field.key] || '')}
                        onChange={(drug: DrugSpecItem | null) =>
                          updateField(field.key, drug ? `${drug.genericName}（${drug.brandName}）${drug.spec}` : '')
                        }
                        placeholder={field.placeholder || '请选择药品'}
                      />
                    </div>
                  ) : field.type === 'select' ? (
                    <Select
                      value={String(formData[field.key] || '')}
                      onValueChange={(v) => updateField(field.key, v)}
                    >
                      <SelectTrigger
                        className="flex-1 ml-2 h-7 text-sm border-0 rounded-none px-1 bg-transparent focus:ring-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif', paddingRight: '28px', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', borderTopWidth: 0, borderLeftWidth: 0, borderRightWidth: 0, borderBottomWidth: 0 }}
                      >
                        <SelectValue placeholder="请选择" />
                      </SelectTrigger>
                      <SelectContent>
                        {(field.options || []).map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === 'date' ? (
                    <div className="flex-1 ml-2 flex items-center gap-0 min-w-0 flex-nowrap">
                      <Popover>
                      <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`flex-1 h-7 text-sm text-left px-1 bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors ${!formData[field.key] ? 'text-slate-400' : 'text-slate-800'}`}
                            style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: 0 }}
                          >
                            {formatChineseDate(splitDateTime(String(formData[field.key] || '')).date) || '请选择日期'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                          <Calendar
                            mode="single"
                            selected={formData[field.key] ? new Date(splitDateTime(String(formData[field.key])).date) : undefined}
                            onSelect={(d) => {
                              if (d) {
                                const pure = isPureDateField(field);
                                const { time } = splitDateTime(String(formData[field.key] || ''));
                                const fullTime = time && time.length >= 5 ? time + (time.length === 5 ? ':00' : '') : '00:00:00';
                                updateField(field.key, pure ? formatDate(d) : `${formatDate(d)} ${fullTime}`);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      {!isPureDateField(field) && (<>
                      <span style={{ color: '#0f172a', fontSize: '14px', flexShrink: 0, padding: '0 1px' }}>　</span>
                      <input
                        type="text"
                        value={(() => {
                          const t = splitDateTime(String(formData[field.key] || '')).time || '';
                          return t && t.length >= 5 ? t.substring(0, 5) : '';
                        })()}
                        onChange={(e) => {
                          const { date } = splitDateTime(String(formData[field.key] || ''));
                          const d = date || formatDate(new Date());
                          updateField(field.key, `${d} ${e.target.value}`);
                        }}
                        onFocus={(e) => {
                          const t = splitDateTime(String(formData[field.key] || '')).time || '00:00:00';
                          const full = t && t.length >= 5 ? (t.length === 5 ? t + ':00' : t) : '00:00:00';
                          e.target.value = full;
                          e.target.style.width = '84px';
                        }}
                        onBlur={(e) => {
                          let v = e.target.value.trim();
                          if (!v) v = '00:00:00';
                          if (/^\d{1,2}:\d{1,2}$/.test(v)) v = v + ':00';
                          let normalized = v;
                          if (/^\d{1,2}:\d{1,2}:\d{1,2}$/.test(v)) {
                            const parts = v.split(':');
                            const hh = String(Number(parts[0])).padStart(2, '0');
                            const mm = String(Number(parts[1])).padStart(2, '0');
                            const ss = String(Number(parts[2])).padStart(2, '0');
                            normalized = `${hh}:${mm}:${ss}`;
                            const { date } = splitDateTime(String(formData[field.key] || ''));
                            const d = date || formatDate(new Date());
                            const oldFull = splitDateTime(String(formData[field.key] || '')).time || '00:00:00';
                            if (normalized !== oldFull) {
                              updateField(field.key, `${d} ${normalized}`);
                            }
                          }
                          e.target.value = normalized.substring(0, 5);
                          e.target.style.width = '72px';
                        }}
                        className="h-7 text-sm bg-transparent border-0 focus:outline-none focus:border-slate-500 hover:border-slate-500 transition-colors text-slate-800 flex-shrink-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif', width: '72px', padding: '2px 4px', textAlign: 'left' }}
                        placeholder="HH:mm"
                      />
                      </>)}
                    </div>
                  ) : (
                    <Textarea
                      value={formData[field.key] || ''}
                      onChange={(e) => {
                        updateField(field.key, e.target.value);
                        const ta = e.target as HTMLTextAreaElement;
                        ta.style.height = 'auto';
                        ta.style.height = ta.scrollHeight + 'px';
                      }}
                      onInput={(e) => {
                        const ta = e.currentTarget as HTMLTextAreaElement;
                        ta.style.height = 'auto';
                        ta.style.height = ta.scrollHeight + 'px';
                      }}
                      placeholder={field.placeholder || '请输入'}
                      rows={1}
                      className="flex-1 ml-2 text-sm bg-transparent focus-visible:ring-0 focus-visible:outline-none resize-y"
                      style={{
                        fontFamily: '"SimSun", "宋体", serif',
                        minHeight: '1.6em',
                        height: 'auto',
                        padding: '3px 6px',
                        lineHeight: '1.6',
                        boxSizing: 'border-box',
                        resize: 'vertical',
                        overflow: 'auto',
                        whiteSpace: 'normal',
                        border: '1px solid #cbd5e1',
                        borderRadius: '4px',
                      }}
                      ref={(el) => {
                        if (el) {
                          el.style.height = 'auto';
                          el.style.height = Math.max(
                            parseFloat(getComputedStyle(el).lineHeight || '25.6') * 1.6,
                            el.scrollHeight
                          ) + 'px';
                        }
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-5">
        <div className="font-bold text-slate-800 mb-2" style={{ fontSize: '15px' }}>
          三次安全核查
        </div>
        <div className="grid grid-cols-3 gap-3">
          {renderPhaseColumn(phase1, 'bg-slate-700')}
          {renderPhaseColumn(phase2, 'bg-amber-600')}
          {renderPhaseColumn(phase3, 'bg-green-600')}
        </div>
      </div>

      {signSection && (
        <div className="mb-5">
          <div className="font-bold text-slate-800 mb-2" style={{ fontSize: '15px' }}>
            {signSection.name}
          </div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="py-2 px-2 text-xs font-medium text-slate-700 w-[18%] text-center">签名人员</th>
                <th className="py-2 px-2 text-xs font-medium text-slate-800 text-center">麻醉实施前</th>
                <th className="py-2 px-2 text-xs font-medium text-amber-700 text-center">切皮前</th>
                <th className="py-2 px-2 text-xs font-medium text-green-700 text-center">离室前</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
                { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
                { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
              ].map((row) => (
                <tr key={row.label} className="last:border-0">
                  <td className="py-2 px-2 text-xs text-slate-700 font-medium text-center">
                    {row.label}
                  </td>
                  {row.keys.map((key) => (
                    <td key={key} className="py-1 px-2">
                      <Input
                        value={formData[key] || ''}
                        onChange={(e) => updateField(key, e.target.value)}
                        placeholder="签名"
                        className="h-8 text-sm border-0 rounded-none px-1 bg-transparent focus-visible:ring-0 text-center"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

interface PatientInfoRowOptions {
  patientName: string;
  patientGender: string;
  patientAge: string;
  patientDepartment: string;
  patientWard: string;
  patientBedNo: string;
  patientInpatientNo: string;
  patientAdmissionDate: string;
  patientDischargeDate: string;
  assessmentDate?: string;
}

function buildPatientInfoRowHtml(opts: PatientInfoRowOptions): string {
  const {
    patientName,
    patientGender,
    patientAge,
    patientDepartment,
    patientWard,
    patientBedNo,
    patientInpatientNo,
    patientAdmissionDate,
    patientDischargeDate,
    assessmentDate = '',
  } = opts;
  const dash = '';
  const admissionDisplay = patientAdmissionDate ? formatChineseDateTime(patientAdmissionDate) : dash;
  const dischargeDisplay = patientDischargeDate ? formatChineseDateTime(patientDischargeDate) : dash;
  const assessmentDisplay = assessmentDate ? formatChineseDateTime(assessmentDate) : dash;
  const item = (label: string, value: string): string =>
    `<div style="display:flex;align-items:baseline;white-space:nowrap;min-width:0;font-size:10px;"><span style="white-space:nowrap;flex-shrink:0;width:5em;text-align:justify;text-align-last:justify;padding-right:4px;font-size:10px;">${label}：</span><span style="flex:1 1 auto;min-width:0;max-width:100%;padding:0 2px;line-height:1.6;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:9px;">${escapePrintHtml(value || dash)}</span></div>`;
  const itemNoFlex = (label: string, value: string): string =>
    `<div style="display:flex;align-items:baseline;white-space:nowrap;min-width:0;"><span style="white-space:nowrap;flex-shrink:0;width:5em;text-align:justify;text-align-last:justify;padding-right:4px;font-size:10px;">${label}：</span><span style="flex:0 1 auto;min-width:0;width:auto;padding:0 2px;line-height:1.6;text-align:left;white-space:normal;overflow:visible;border-bottom:1px solid #333;font-size:9px;">${escapePrintHtml(value || dash)}</span></div>`;
  const itemNoEllipsis = (label: string, value: string): string =>
    `<div style="display:flex;align-items:baseline;white-space:nowrap;min-width:0;"><span style="white-space:nowrap;flex-shrink:0;width:5em;text-align:justify;text-align-last:justify;padding-right:4px;font-size:10px;">${label}：</span><span style="flex:0 0 auto;min-width:0;width:max-content;padding:0 2px;line-height:1.6;text-align:left;white-space:normal;border-bottom:1px solid #333;font-size:9px;">${escapePrintHtml(value || dash)}</span></div>`;
  return `
      <div style="margin-top:8px;width:100%;box-sizing:border-box;font-family:SimSun,'Songti SC',serif;color:#000;line-height:1.8;font-size:10px;">
      <div style="display:grid;grid-template-columns:repeat(5, 1fr);gap:4px 12px;width:100%;margin-bottom:2px;">
        ${item('姓 名', patientName)}
        ${item('性 别', patientGender)}
        ${item('年 龄', patientAge)}
        ${item('科 别', patientDepartment)}
        ${item('床 号', patientBedNo)}
        <div style="grid-column:1/-1;display:grid;grid-template-columns:1.35fr 1fr 1.45fr 1.45fr;gap:0 12px;">
          ${item('病 区', patientWard)}
          ${itemNoEllipsis('住院号', patientInpatientNo)}
          ${itemNoEllipsis('入院日期', admissionDisplay)}
          ${itemNoEllipsis('出院日期', dischargeDisplay)}
        </div>
      </div>
    </div>
  `;
}

// 构建A4文档视图HTML（与打印同源，用于查看模式和导出图片）
export function buildRichViewHtml(
  richHtml: string,
  title: string,
  subtitle: string,
  doctorName: string,
  doctorSigned: boolean,
  hospitalName: string,
  hospitalEnName: string,
  emblemUrl: string,
  inpatientNos: string[] = [],
): string {
  const hasExistingHeader = /<(?:div|header)[^>]*class="[^"]*doc-print-header|<(?:div|header)[^>]*class="[^"]*doc-record-title/.test(richHtml);
  const headerHtml = hasExistingHeader
    ? ''
    : buildPrintHeaderHtml({
        emblemUrl,
        hospitalName,
        hospitalEn: hospitalEnName,
        title,
        showDivider: true,
      });

  const normalizedRichHtml = richHtml.replace(
    /<span class="form-value">[\s　]*—[\s　]*<\/span>/g,
    '<span class="form-value"></span>'
  );

  const usesGeneratedDocLayout = /doc-full-document|doc-patient-info|doc-fields-grid|doc-section-title|doc-field-/.test(normalizedRichHtml);
  const layoutStyle = usesGeneratedDocLayout ? `<style>${DOC_STYLES}</style>` : '';

  return `
    <div style="width:100%;box-sizing:border-box;font-family:'SimSun','宋体',serif;font-size:14px;line-height:1.8;color:#000;">
      ${layoutStyle}
      ${headerHtml}
      <div class="rich-doc-body" style="word-break:break-word;">
        ${normalizedRichHtml}
      </div>
    </div>
  `;
}

export function buildViewDocumentHtml(
  template: DocTemplate,
  formData: Record<string, string | string[]>,
  doctorName: string,
  doctorSigned: boolean,
  hospitalName: string,
  hospitalEnName: string,
  stamped = false,
  stampUrl = '',
  inpatientNos: string[] = [],
): string {
  // 签名日期优先取文书签发日期；模板只有入院日期时不再套用入院日期，按当天生成
  const dateField = template.fields.find(
    (f) => f.key === 'issueDate' || f.key === 'signDate' || f.key === 'noticeDateTime' || f.key === 'visitDate'
  );
  const dateVal = dateField ? String(formData[dateField.key] || '') : '';
  const signDateStr = formatChineseDateTime(/年.*月.*日|\d{4}-\d{1,2}-\d{1,2}/.test(dateVal) ? dateVal : formatDateTime(new Date()));

  const isNarcotic = template.id === 54;
  const isPsychotropic = template.id === 55;

  const titleColor = isNarcotic ? '#b91c1c' : isPsychotropic ? '#be185d' : '#000';

  const subtitleHtml = isNarcotic
    ? `<div style="text-align:center;color:#dc2626 !important;font-size:13px;font-weight:bold;margin-top:4px;">麻醉药品专用处方 处方编号：${escapePrintHtml(String(formData.prescriptionNo || ''))}</div>`
    : isPsychotropic
    ? `<div style="text-align:center;color:#db2777 !important;font-size:13px;font-weight:bold;margin-top:4px;">${escapePrintHtml(String(formData.psychotropicCategory || '精神药品'))}专用处方 处方编号：${escapePrintHtml(String(formData.prescriptionNo || ''))}</div>`
    : '';

  const cornerBadge = isNarcotic
    ? '<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid #dc2626;color:#dc2626 !important;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold;font-family:SimSun,serif;">麻</div>'
    : isPsychotropic
    ? `<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid ${formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#f472b6'};color:${formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#ec4899'} !important;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;padding:0 8px;font-family:SimSun,serif;">${formData.psychotropicCategory?.includes('第一类') ? '精一' : '精二'}</div>`
    : '';

  const signatureImgUrl = doctorSigned && doctorName
    ? getSignatureByName(doctorName, 'doctor')
    : '';

  // 判断是否为知情同意书类（居中布局）还是病程记录类（左缘竖排布局）
  const isConsent = (() => {
    if (template.cat && (template.cat.includes('知情') || template.cat.includes('同意'))) return true;
    if (/知情|同意书|告知书/.test(template.name)) return true;
    return false;
  })();

  const patientName = String(formData.patientName || '');
  const patientGender = String(formData.gender || '');
  const patientAge = formData.age
    ? formatAge(Array.isArray(formData.age) ? formData.age.join('') : formData.age)
    : '';
  const patientDepartment = String(formData.department || formData.dept || '');
  const patientWard = String(formData.ward || '');
  const patientBedNo = String(formData.bedNo || '');
  const rawInpatientNos = inpatientNos.length > 0 ? inpatientNos : formData.inpatientNos;
  const inpatientNoList = Array.isArray(rawInpatientNos)
    ? rawInpatientNos.map((s) => String(s || '').trim()).filter(Boolean)
    : typeof rawInpatientNos === 'string' && rawInpatientNos.trim()
      ? rawInpatientNos.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  const patientInpatientNo = pickInpatientNo({
    inpatientNo: String(formData.inpatientNo || ''),
    inpatientNos: inpatientNoList,
    patientNo: String(formData.patientNo || ''),
  });
  const patientAdmissionDate = String(formData.admissionDate || '');
  const patientDischargeDate = String(formData.dischargeDate || '');
  const patientAssessmentDate = String(formData.assessmentDate || '');
  const hasPatientInfo = template.id !== 10 && !!(patientName || patientWard || patientInpatientNo);
  const patientRowHtml = hasPatientInfo
    ? buildPatientInfoRowHtml({
        patientName,
        patientGender,
        patientAge,
        patientDepartment,
        patientWard,
        patientBedNo,
        patientInpatientNo,
        patientAdmissionDate,
        patientDischargeDate,
        assessmentDate: patientAssessmentDate,
      })
    : '';
  const sections = buildPrintSections(template, formData, patientRowHtml);
  const viewStyles = `
    ${EMR_HEADER_CSS}
    .section-title {
      font-weight: 700;
      font-size: 14px;
      margin: 12px 0 6px;
      padding: 0;
      border: none;
      page-break-after: avoid;
      break-after: avoid;
      color: #000;
      letter-spacing: 0;
      background: transparent;
      text-align: left;
    }
    .print-section-narcotic .section-title { color: #000; }
    .print-section-psychotropic .section-title { color: #000; }
    .section-body {
      padding: 4px 0 12px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .form-row {
      display: flex;
      align-items: baseline;
      margin: 6px 0;
      page-break-inside: auto;
      break-inside: auto;
    }
    .form-row.full { margin: 8px 0; flex-direction: column; flex-wrap: wrap; align-items: stretch; gap: 4px 0; }
    .form-row.full .form-label { width: 100%; white-space: normal; margin-bottom: 4px; }
    .form-row.full .form-value { width: 100%; box-sizing: border-box; }
    .form-label {
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
      line-height: 1.8;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
    }
    .form-value {
      flex: 1;
      margin: 0 4px 0 6px;
      line-height: 1.8;
      padding: 0 2px;
      word-break: break-all;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      display: inline-block;
      vertical-align: baseline;
      border-bottom: 1px solid #111;
      min-height: 1.8em;
      box-sizing: border-box;
    }
    .form-value:empty::after { content: ''; }
    .form-row.full .form-value {
      padding: 6px 8px;
      background: #fff;
      min-height: 1.8em;
      line-height: 1.8;
      white-space: pre-wrap;
      display: block;
      text-indent: 2em;
      border: none;
      border-bottom: 1px solid #111;
      border-radius: 0;
      font-size: 14px;
    }
    .grid-row { display: grid; gap: 16px 24px; }
    .grid-2 { grid-template-columns: 1fr 1fr; }
    .grid-3 { grid-template-columns: 1fr 1fr 1fr; }
    .sign-line {
      min-height: 42px;
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .sign-line img {
      max-width: 25%;
      max-height: 48px;
      width: auto;
      height: auto;
      object-fit: contain;
      display: inline-block;
      vertical-align: middle;
      background: transparent;
    }
    .date-inline {
      line-height: 26px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
    }
    .sign-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 32px;
      margin-top: 36px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .sign-item {
      display: flex;
      align-items: flex-end;
    }
    .sign-item-label {
      font-size: 14px;
      white-space: nowrap;
      flex-shrink: 0;
      line-height: 28px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
    }
    .sign-item-line {
      flex: 1;
      margin-left: 6px;
      min-height: 42px;
      display: flex;
      align-items: center;
    }
    .sign-item-line img {
      max-width: 25%;
      max-height: 48px;
      width: auto;
      height: auto;
      object-fit: contain;
      display: inline-block;
      vertical-align: middle;
      background: transparent;
    }
    /* 签名布局：所有签名组在同一行，日期在签名区下方单独一行 */
    .sign-block {
      margin-top: 36px;
      display: inline-flex;
      flex-wrap: nowrap;
      align-items: flex-end;
      justify-content: flex-start;
      page-break-inside: auto;
      break-inside: auto;
    }
    .sign-block-single {
      display: flex;
      flex-wrap: nowrap;
      align-items: flex-end;
      justify-content: flex-start;
      gap: 32px;
      width: 100%;
      margin-top: 36px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .sign-group {
      display: inline-flex;
      flex-wrap: nowrap;
      align-items: flex-end;
      gap: 4px;
      flex-shrink: 0;
    }
    .sign-block-inner {
      display: inline-flex;
      flex-direction: row;
      align-items: flex-end;
      min-width: 0;
    }
    .sign-row {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-height: 20px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      width: fit-content;
    }
    .sign-label {
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
    }
    .sign-names {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }
    .sign-name {
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
    }
    .sign-sep {
      font-size: 14px;
      color: #000;
      margin: 0 2px;
    }
    .sign-img-wrap {
      display: inline-block;
      vertical-align: baseline;
      flex-shrink: 0;
      margin-left: 8px;
      background: transparent;
    }
    .sign-img {
      max-width: 25%;
      max-height: 40px;
      width: auto;
      height: auto;
      object-fit: contain;
      display: inline-block;
      vertical-align: baseline;
      opacity: 0.9;
      background: transparent;
    }
    .sign-text {
      font-family: 'Ma Shan Zheng', KaiTi, 楷体, cursive;
      font-weight: bold;
      font-size: 16px;
      color: #000;
    }
    .sign-date-row {
      display: flex;
      align-items: center;
      font-size: 12px;
      font-family: SimSun, 'Songti SC', serif;
      color: #555;
      margin-top: 4px;
      font-weight: normal;
      width: 100%;
    }
    .sign-date-label {
      white-space: nowrap;
      flex-shrink: 0;
      letter-spacing: 0;
      color: #000;
      font-weight: normal;
    }
    .sign-date-val {
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      white-space: nowrap;
      font-weight: normal;
    }

  `;

  const signFields = template.fields.filter(
    (f: DocField) =>
      f.type === 'doctor' ||
      f.type === 'assessor' ||
      f.type === 'signature' ||
      f.label.includes('签名') ||
      f.label.includes('签字') ||
      f.label === '评估者'
  );

  let signatureAreaHtml: string;
  if (signFields.length > 0) {
    const groups: Array<{ label: string; names: string[] }> = [];
    let doctorGroup: { label: string; names: string[] } | null = null;
    let assessorGroup: { label: string; names: string[] } | null = null;

    signFields.forEach((f: DocField) => {
      const rawVal = formData[f.key];
      const fieldNames: string[] = rawVal
        ? (Array.isArray(rawVal) ? rawVal : [rawVal])
        : [];
      const isAssessor = f.type === 'assessor' || f.label.includes('评估者') || f.label.includes('评定人');
      const isDoctor = f.type === 'doctor' || (!isAssessor && (f.label.includes('医师') || f.label.includes('医生') || f.label.includes('签名')));

      if (f.type === 'signature') {
        groups.push({ label: f.label, names: fieldNames.filter(Boolean) });
      } else if (isAssessor) {
        if (!assessorGroup) {
          assessorGroup = { label: '评估者签名', names: [] };
          groups.push(assessorGroup);
        }
        fieldNames.forEach((n) => {
          if (n && assessorGroup && !assessorGroup.names.includes(n)) {
            assessorGroup.names.push(n);
          }
        });
      } else if (isDoctor) {
        if (!doctorGroup) {
          doctorGroup = { label: '医师签名', names: [] };
          groups.push(doctorGroup);
        }
        fieldNames.forEach((n) => {
          if (n && doctorGroup && !doctorGroup.names.includes(n)) {
            doctorGroup.names.push(n);
          }
        });
      } else {
        groups.push({ label: f.label, names: fieldNames.filter(Boolean) });
      }
    });

    const hasSigned = groups.some((g) => g.names.length > 0);
    const groupsHtml = groups.map((g) => {
      const names = g.names;
      const namesHtml = names.length > 0
        ? names.map((n, i) => i > 0 ? `<span class="sign-sep">/</span><span class="sign-name">${escapePrintHtml(n)}</span>` : `<span class="sign-name">${escapePrintHtml(n)}</span>`).join('')
        : '';
      const sigsHtml = names.length > 0
        ? names.map((name) => {
            const imgUrl = getSignatureByAnyRole(name);
            return `<span class="sign-img-wrap">${imgUrl ? `<img src="${imgUrl}" alt="${escapePrintHtml(name)}签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${escapePrintHtml(name)}</span>` : `<span class="sign-text">${escapePrintHtml(name)}</span>`}</span>`;
          }).join('')
        : '';
      return `<div class="sign-group">
        <span class="sign-label">${g.label}：</span>
        <span class="sign-names">${namesHtml}</span>
        ${sigsHtml}
      </div>`;
    }).join('');
    signatureAreaHtml = `<div class="sign-block-single">${groupsHtml}</div>
      ${hasSigned ? `<div class="sign-date-row">
        <span class="sign-date-label">日　　期：</span>
        <span class="sign-date-val">${signDateStr}</span>
      </div>` : ''}`;
  } else {
    signatureAreaHtml = `<div class="sign-block-single">
        <div class="sign-group">
          <span class="sign-label">医师签名：</span>
          <span class="sign-names">
            <span class="sign-name">${escapePrintHtml(doctorName || '')}</span>
          </span>
          <span class="sign-img-wrap">
            ${signatureImgUrl
              ? `<img src="${signatureImgUrl}" alt="医师签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${escapePrintHtml(doctorName || '')}</span>`
              : ''}
          </span>
        </div>
      </div>
      ${doctorName ? `<div class="sign-date-row">
        <span class="sign-date-label">日　　期：</span>
        <span class="sign-date-val">${signDateStr}</span>
      </div>` : ''}`;
  }

  const emblemUrl = NAILONG_EMBLEM_DATA_URL;
  // 构建表头 HTML
  let headerHtml: string;


  // 统一表头：使用 buildPrintHeaderHtml 共享工具（院徽居左 + 中英文等宽 justify + 标题在横线上方）
  headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title: template.name,
    showDivider: true,
  });
  // 麻醉/精神药品处方标题上色
  if (titleColor !== '#000') {
    headerHtml = headerHtml.replace(
      'class="doc-record-title"',
      `class="doc-record-title" style="color:${titleColor} !important;"`
    );
  }

  if (patientAssessmentDate) {
    const assessmentHeaderHtml = `<div style="text-align:right;font-family:SimSun,'Songti SC',serif;font-size:12px;color:#000;line-height:1;margin-bottom:6px;">测评日期：${formatChineseDateTime(patientAssessmentDate)}</div>`;
    headerHtml = headerHtml.replace(
      '<div class="doc-header-divider"',
      assessmentHeaderHtml + '<div class="doc-header-divider"'
    );
  }

  // 门诊收费票据：票头加盖财政票据监制椭圆章（压在表头下层，不遮文字）
  const isTicketTemplate = template.id === 251;
  const ticketSealSrc = (() => {
    try {
      return new URL(ticketSealImg, window.location.href).href;
    } catch {
      return ticketSealImg;
    }
  })();
  const ticketSealHtml = isTicketTemplate
    ? `<img src="${ticketSealSrc}" alt="财政票据监制章" style="position:absolute;left:50%;top:4mm;transform:translateX(-50%);width:78mm;height:58mm;opacity:0.88;pointer-events:none;object-fit:contain;z-index:0;" />`
    : '';

  return `
    <style>
      ${viewStyles}
      * { background: #fff !important; color: #000 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      .doc-print-header .doc-record-title,
      .doc-print-header .doc-hospital-name-cn,
      .doc-print-header .doc-hospital-name-en,
      .print-title { color: #000 !important; }
      .doc-header-divider { width: 100% !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    </style>
    <div style="position:relative;padding:0;box-sizing:border-box;min-height:100%;background:#fff !important;font-family:SimSun,'Songti SC',serif;color:#000 !important;">
      ${ticketSealHtml}
      ${stamped && stampUrl && !isTicketTemplate ? `<img src="${stampUrl}" alt="医院公章" style="position:absolute;right:40px;top:60px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />` : ''}
      ${headerHtml}
      ${cornerBadge}
      ${subtitleHtml}
      ${!isConsent && template.id !== 9 ? patientRowHtml : ''}
      ${sections}
      ${signatureAreaHtml}
    </div>
  `;
}

function buildPrintSections(
  template: DocTemplate,
  formData: Record<string, string | string[]>,
  patientInfoHtml = ''
): string {
  if (template.id === 79) {
    return buildSurgerySafetyPrint(template, formData);
  }
  const fields = template.fields;
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const isNarcotic = template.id === 54;
  const isPsychotropic = template.id === 55;
  const sectionBodyClass = isNarcotic
    ? 'print-section-narcotic'
    : isPsychotropic
    ? 'print-section-psychotropic'
    : '';

  // 获取打印值：日期字段格式化为 yyyy年MM月dd日　HH:mm；仅死亡时间只保留 HH:mm
  const isPureTimePrintField = (f: DocField): boolean => /^deathTime$/i.test(f.key || '');
  const getPrintValue = (field: DocField): string => {
    const raw = formData[field.key];
    const val = Array.isArray(raw) ? raw.join('、') : (raw || '');
    if (field.type === 'date' && val) {
      return isPureDateField(field) ? formatChineseDate(splitDateTime(val).date) : formatChineseDateTime(val);
    }
    if (isPureTimePrintField(field) && val) {
      const tm = val.match(/(\d{1,2}):(\d{1,2})/);
      if (tm) return `${tm[1].padStart(2, '0')}:${tm[2].padStart(2, '0')}`;
    }
    return escapePrintHtml(val);
  };

  const isSignField = (f: DocField): boolean =>
    f.type === 'doctor' || f.type === 'assessor' || f.type === 'signature' || f.label.includes('签名') || f.label.includes('签字') || f.label === '评估者';

  const numToCn = (n: number): string => {
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (n <= 10) return digits[n];
    if (n < 20) return '十' + digits[n - 10];
    if (n < 100) {
      const tens = Math.floor(n / 10);
      const ones = n % 10;
      return digits[tens] + '十' + digits[ones];
    }
    return String(n);
  };

  // 计算可见分节标题序号（跳过与模板同名的第一节）
  const getVisibleSecIndex = (si: number): number => {
    let count = 0;
    for (let i = 0; i <= si; i++) {
      const isFirstSame = i === 0 && sections[i].name === template.name;
      if (!isFirstSame) count++;
    }
    return count;
  };

  const hasCertInfoPrint = sections.some((s) => s.name === '证明信息');
  const hasPatientSupplementPrint = sections.some((s) => s.name === '患者补充信息');
  const sideBySidePrint = hasCertInfoPrint && hasPatientSupplementPrint;

  const renderPrintSectionBody = (section: { name: string; fields: DocField[] }): string => {
    const fields = section.fields.filter((f) => !isSignField(f));
    const longRows: string[] = [];
    for (const field of fields) {
      const span = field.span || 1;
      const value = getPrintValue(field);
      const displayValue = value || '';
      const isLong = field.type === 'textarea' || span === 2 || field.fullWidth || isLongLabelField(field);
      if (isLong) {
        longRows.push(`<div class="form-row full">
            <span class="form-label">${field.label}：</span>
            <span class="form-value">${displayValue}</span>
          </div>`);
      }
    }

    const shortFields = fields.filter(
      (f) => f.type !== 'textarea' && (f.span || 1) === 1 && !f.fullWidth && !isLongLabelField(f)
    );
    const shortRows: string[] = [];
    for (let i = 0; i < shortFields.length; i += 2) {
      const a = shortFields[i];
      const b = shortFields[i + 1];
      if (!b) {
        shortRows.push(`<div class="form-row">
            <span class="form-label">${a.label}：</span>
            <span class="form-value">${getPrintValue(a) || ''}</span>
          </div>`);
      } else {
        shortRows.push(`<div class="grid-row grid-2">
            <div class="form-row">
              <span class="form-label">${a.label}：</span>
              <span class="form-value">${getPrintValue(a) || ''}</span>
            </div>
            <div class="form-row">
              <span class="form-label">${b.label}：</span>
              <span class="form-value">${getPrintValue(b) || ''}</span>
            </div>
          </div>`);
      }
    }
    return shortRows.join('') + longRows.join('');
  };

  return sections
    .map((section, si) => {
      const isBasicInfo =
        section.name === '基本信息' || section.name === '患者基本信息' || section.name === '患者信息';
      if (isBasicInfo && template.id !== 9) return '';
      if (sideBySidePrint && section.name === '患者补充信息') return '';

      const isFirstSameName = si === 0 && section.name === template.name;
      const firstSectionPatientHtml = si === 0 && section.name === '基本信息' && template.id === 9 ? patientInfoHtml : '';
      const titleHtml = isFirstSameName ? '' : `<div class="section-title ${sectionBodyClass}">${section.name}</div>`;
      const bodyHtml = `<div class="section-body ${sectionBodyClass}">${renderPrintSectionBody(section)}</div>`;

      // 证明信息 + 患者补充信息：左右并排
      if (sideBySidePrint && section.name === '证明信息') {
        const patientSec = sections.find((s) => s.name === '患者补充信息');
        if (patientSec) {
          const patientTitleHtml = `<div class="section-title ${sectionBodyClass}">${patientSec.name}</div>`;
          const patientBodyHtml = `<div class="section-body ${sectionBodyClass}">${renderPrintSectionBody(patientSec)}</div>`;
          return `
            <div style="display:flex;gap:16px;align-items:flex-start;page-break-inside:auto;break-inside:auto;">
              <div style="flex:1 1 0;min-width:0;">
                ${titleHtml}
                ${bodyHtml}
              </div>
              <div style="flex:1 1 0;min-width:0;">
                ${patientTitleHtml}
                ${patientBodyHtml}
              </div>
            </div>
          `;
        }
      }

      return `
        ${titleHtml}
        ${firstSectionPatientHtml}
        ${bodyHtml}
      `;
    })
    .join('');
}

function buildSurgerySafetyPrint(
  template: DocTemplate,
  formData: Record<string, string | string[]>
): string {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of template.fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const basicSection = sections.find((s) => s.name === '基本信息');
  const phase1 = sections.find((s) => s.name.includes('第一次核查'));
  const phase2 = sections.find((s) => s.name.includes('第二次核查'));
  const phase3 = sections.find((s) => s.name.includes('第三次核查'));

  let basicHtml = '';
  if (basicSection) {
    const shortFields = basicSection.fields.filter(
      (f) => f.type !== 'textarea' && (f.span || 1) === 1 && !f.fullWidth && !isLongLabelField(f)
    );
    const longFields = basicSection.fields.filter(
      (f) => f.type === 'textarea' || (f.span || 1) === 2 || f.fullWidth || isLongLabelField(f)
    );
    const shortRows: string[] = [];
    for (let i = 0; i < shortFields.length; i += 2) {
      const a = shortFields[i];
      const b = shortFields[i + 1];
      if (!b) {
        shortRows.push(`<div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${escapePrintHtml(String(formData[a.key] || ''))}</span></div>`);
      } else {
        shortRows.push(`<div class="grid-row grid-2"><div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${escapePrintHtml(String(formData[a.key] || ''))}</span></div><div class="form-row"><span class="form-label">${b.label}：</span><span class="form-value">${escapePrintHtml(String(formData[b.key] || ''))}</span></div></div>`);
      }
    }
    const longRows: string[] = [];
    for (const f of longFields) {
      longRows.push(`<div class="form-row full"><span class="form-label">${f.label}：</span><span class="form-value">${escapePrintHtml(String(formData[f.key] || ''))}</span></div>`);
    }
    basicHtml = `<div class="section-title">基本信息</div>${shortRows.join('')}${longRows.join('')}`;
  }

  const renderPhaseCol = (phase: { name: string; fields: DocField[] } | undefined, headerBg: string): string => {
    if (!phase) return '<div></div>';
    const rows: string[] = [];
    for (const f of phase.fields) {
      const val = escapePrintHtml(String(formData[f.key] || ''));
      rows.push(`<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid #000;font-size:12px;">
        <span style="flex:1;color:#000;">${f.label}</span>
        <span style="flex-shrink:0;margin-left:8px;text-align:right;max-width:45%;word-break:break-all;color:#000;">${val || ''}</span>
      </div>`);
    }
    return `<div style="background:#fafafa;display:flex;flex-direction:column;page-break-inside:auto;break-inside:auto;">
      <div style="color:#000;text-align:center;padding:6px 8px;font-weight:bold;font-size:13px;border-bottom:2px solid #000;">${phase.name}</div>
      <div style="padding:6px 8px;">${rows}</div>
    </div>`;
  };

  const signDefs = [
    { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
    { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
    { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
  ];
  const signRows: string[] = [];
  for (const row of signDefs) {
    const cells: string[] = [];
    for (const key of row.keys) {
      cells.push(`<td style="padding:8px;height:40px;font-size:13px;text-align:center;">${escapePrintHtml(String(formData[key] || ''))}</td>`);
    }
    signRows.push(`<tr style="border-bottom:1px solid #000;">
    <td style="padding:8px;text-align:center;font-size:13px;font-weight:bold;width:18%;">${row.label}</td>
    ${cells.join('')}
  </tr>`);
  }

  const signTable = `<div class="section-title">三方签名</div>
  <table style="width:100%;border-collapse:collapse;margin-top:6px;">
    <thead>
      <tr style="border-bottom:2px solid #000;">
        <th style="padding:6px;font-size:12px;color:#000;width:18%;font-weight:bold;text-align:center;">签名人员</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">麻醉实施前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">切皮前</th>
        <th style="padding:6px;font-size:12px;color:#000;font-weight:bold;text-align:center;">离室前</th>
      </tr>
    </thead>
    <tbody>${signRows}</tbody>
  </table>`;

  return `${basicHtml}
    <div class="section-title">三次安全核查</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:6px;page-break-inside:auto;break-inside:auto;">
      ${renderPhaseCol(phase1, '#2563eb')}
      ${renderPhaseCol(phase2, '#d97706')}
      ${renderPhaseCol(phase3, '#059669')}
    </div>
    ${signTable}
  `;
}



