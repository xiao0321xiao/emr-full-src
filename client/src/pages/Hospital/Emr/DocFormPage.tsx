import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
  RotateCcw,
  ExternalLink,
  Search,
  Eye,
  Pencil,
  Stamp,
  ShieldCheck,
  AlertTriangle,
  Quote,
  Calendar as CalendarIcon,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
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
import RichTextEditor from '@client/src/components/rich-text-editor/RichTextEditor';
import { resolveRichTemplate } from '@client/src/data/rich-full-templates';
import html2canvas from 'html2canvas';
import { IcdSearchInput } from '@client/src/components/IcdSearchInput';
import SignatureSelect from '@client/src/components/SignatureSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import SurgerySelect from '@client/src/components/SurgerySelect';
import ExamItemSelect from '@client/src/components/selectors/ExamItemSelect';
import DrugSelect from '@client/src/components/DrugSelect';
import type { SurgeryItem } from '@client/src/data/surgery-library';
import type { ExamItem } from '@client/src/data/exam-items';
import type { DrugSpecItem } from '@client/src/data/drugs';
import type { Doctor } from '@client/src/data/doctors';
import { EXTRA_DEPARTMENTS } from '@client/src/data/departments-extra';
import { useDoctors } from '@client/src/hooks/useDoctors';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { useEmrPatientSafe } from './EmrPatientContext';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalStampImg from '@client/src/assets/hospital-stamp.gif';
import { buildPrintHeaderHtml, PRINT_HEADER_CSS } from '@client/src/utils/print-header';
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
  getDocHistory,
  type DocRecord,
} from '@client/src/utils/doc-storage';
import { QC_DOC_STATUS_LABELS } from '@shared/api.interface';
import { SECTION_EN_MAP } from './utils/section-titles';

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
const STAMP_ENABLED_TEMPLATE_IDS = [1, 2, 3, 8, 9, 10, 27, 28, 30, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50];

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
  const parts = dtStr.trim().split(/\s+/);
  return {
    date: parts[0] || '',
    time: parts[1] || '00:00',
  };
};

/** 将任意日期时间字符串转为 datetime-local 需要的 YYYY-MM-DDTHH:mm 格式 */
const toDateTimeLocal = (val: string): string => {
  if (!val) return '';
  // 已经是 datetime-local 格式
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(val.trim())) return val.trim();
  const d = new Date(val);
  if (isNaN(d.getTime())) {
    // 尝试解析 YYYY-MM-DD HH:mm(:ss)
    const m = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[\sT]+(\d{1,2}):(\d{1,2})/);
    if (m) {
      return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}T${String(m[4]).padStart(2, '0')}:${String(m[5]).padStart(2, '0')}`;
    }
    // 只有日期没有时间
    const dm = val.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (dm) {
      return `${dm[1]}-${String(dm[2]).padStart(2, '0')}-${String(dm[3]).padStart(2, '0')}T00:00`;
    }
    return '';
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${h}:${min}`;
};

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
  // 统一改为 yyyy-MM-dd HH:mm:ss 格式
  return formatDateTimeFull(dtStr);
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
  '同意书': '病情及诊断\n治疗/手术名称\n风险及并发症\n替代方案\n患者意见：',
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
  '拟诊讨论': '诊断及依据：\n鉴别诊断：\n诊疗计划：',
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
  '上级医师查房意见': '___医师查房，详细询问病史，仔细查体后指示：\n病情评估：\n诊断分析：\n治疗调整：\n注意事项：',
  '讨论意见': '诊断讨论：\n治疗方案讨论：\n预后评估：\n最终决定：',
  '交班小结': '患者___，性别___，年龄___岁，诊断：___。\n目前病情：___\n治疗方案：___\n注意事项：___\n下一班需观察：___',
  '转入诊疗计划': '1. 转入原因：\n2. 转入后诊断：\n3. 诊疗计划：\n4. 护理级别：',
  '阶段小结': '入院日期：\n小结日期：\n住院天数：\n入院诊断：\n目前诊断：\n诊疗经过：\n目前病情：\n下一步诊疗计划：',
  '会诊意见': '会诊时间：\n会诊医师：\n病史特点：\n诊断意见：\n治疗建议：\n注意事项：',
  '健康教育': '疾病知识宣教\n用药指导\n饮食指导\n运动与康复\n复诊与随访\n注意事项与紧急情况处理',
  '护理评估': '一般资料\n健康状况评估\n心理社会评估\n护理体检\n主要护理问题',
  '护理计划': '护理诊断：\n1. \n2. \n护理目标：\n1. \n2. \n护理措施：\n1. \n2. ',
  '培训记录': '培训时间：\n培训主题：\n参加人员：\n培训内容：\n考核结果：',
  '会议记录': '时间：\n地点：\n主持人：\n议题：\n内容：\n决议：',
  '工作总结': '工作概况\n主要完成工作\n存在问题\n下一步计划',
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
  ['同意书', '病情及诊断\n治疗/手术名称\n风险及并发症\n替代方案\n患者意见'],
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
  ['总结', '工作概况\n主要成果\n存在问题\n下一步计划'],
  ['随访', '随访日期：\n随访方式：\n随访内容：\n处理意见：\n下次随访：'],
  ['教育', '疾病知识\n用药指导\n饮食指导\n注意事项\n复诊安排'],
  ['康复', '康复评估：\n康复目标：\n训练内容：\n注意事项：\n复诊计划：'],
  ['营养', '营养评估：\n营养诊断：\n营养方案：\n监测指标：'],
  ['疼痛', '疼痛部位：\n疼痛性质：\n疼痛评分：___分\n疼痛规律：\n处理措施：\n效果评价：'],
  ['告知', '病情介绍：\n治疗方案：\n可能风险：\n患者意见：'],
  ['知情', '病情介绍：\n治疗方案：\n可能风险：\n患者意见：'],
  ['病情', '患者目前病情：\n主要症状：\n体征：\n辅助检查结果：'],
  ['病史', '患者___（性别/年龄），___起病，___病程。\n主要症状：___\n既往史：___'],
  ['病例特点', '1. 一般情况：性别、年龄、职业\n2. 主诉及主要症状\n3. 既往史要点\n4. 体格检查阳性发现\n5. 辅助检查重要结果'],
  ['拟诊讨论', '诊断及依据：\n鉴别诊断：\n诊疗计划：'],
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
  };
  showPatientInfo?: boolean;
}) {
  return (
    <div className="relative mb-2" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>

      {/* 第一行：院徽 + 中英文院名（整体水平居中，院徽与文字块垂直居中） */}
      <div className="flex items-center justify-center gap-2" style={{ minHeight: '67px' }}>
        <Image
          src={nailongEmblem}
          alt="医院院徽"
          className="rounded-full object-cover flex-shrink-0"
          style={{ height: '67px', width: '67px', display: 'block', backgroundColor: 'transparent' }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            justifyContent: 'center',
            width: '420px',
            minWidth: '420px',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontSize: '24px',
              fontWeight: 700,
              letterSpacing: '2px',
              lineHeight: 1.25,
              fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-character',
              width: '100%',
              whiteSpace: 'nowrap',
              height: '30px',
            }}
          >
            {hospitalName}
          </div>
          <div
            style={{
              fontSize: '13px',
              marginTop: '4px',
              fontFamily: "'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif",
              fontStyle: 'italic',
              fontWeight: 600,
              color: '#000',
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-word',
              letterSpacing: '1.5px',
              wordSpacing: '0.18em',
              width: '100%',
              whiteSpace: 'nowrap',
              height: '18px',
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

      {/* 第三行：横线分隔 */}
      <div style={{ borderBottom: '1.5px solid #000', marginBottom: '8px' }} />

      {/* 第四行：患者信息行（4列等分，上下不超横线范围） */}
      {patientInfo && showPatientInfo && (
        <div
          style={{
            width: '100%',
            padding: '0 2px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: '4px 16px',
              fontSize: '12px',
              fontFamily: 'SimSun, "宋体", serif',
              color: '#000',
              width: '100%',
              lineHeight: '1.6',
            }}
          >
            <PatientInfoItem label="姓名" value={patientInfo.patientName} />
            <PatientInfoItem label="性别" value={patientInfo.gender} />
            <PatientInfoItem label="年龄" value={patientInfo.age ? `${patientInfo.age}岁` : ''} />
            <PatientInfoItem label="科别" value={patientInfo.department} />
            <PatientInfoItem label="病区" value={patientInfo.ward} />
            <PatientInfoItem label="床号" value={patientInfo.bedNo} />
            <PatientInfoItem label="住院号" value={patientInfo.inpatientNo} />
            <PatientInfoItem label="入院日期" value={patientInfo.admissionDate ? formatDateTimeFull(patientInfo.admissionDate).replace(/:\d{2}$/, '') : ''} />
          </div>
        </div>
      )}
    </div>
  );
}

function PatientInfoItem({ label, value, labelWidth = '4em' }: { label: string; value?: string; labelWidth?: string }) {
  return (
    <div className="flex items-baseline" style={{ flex: '1 1 calc(25% - 12px)', minWidth: 0 }}>
      <span style={{
        display: 'inline-block',
        whiteSpace: 'nowrap',
        flexShrink: 0,
        fontSize: '12px',
        textAlign: 'left',
        verticalAlign: 'baseline',
      }}>{label}：</span>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          borderBottom: '1px solid #94a3b8',
          padding: '0 4px',
          lineHeight: '1.6',
          textAlign: 'center',
          fontSize: '12px',
          minHeight: '22px',
          wordBreak: 'break-all',
          overflowWrap: 'break-word',
        }}
      >
        {value || ''}
      </span>
    </div>
  );
}

function getFieldPlaceholder(label: string, section?: string): string {
  if (!label) return '';
  // 1. 精确匹配优先（PLACEHOLDER_MAP 已按完整 label 匹配）
  if (PLACEHOLDER_MAP[label]) return PLACEHOLDER_MAP[label];
  // 2. 关键词模糊匹配（按数组顺序，更具体的关键词排在前面）
  for (const [keyword, template] of KEYWORD_PLACEHOLDERS) {
    if (label.includes(keyword)) return template;
  }
  // 3. 兜底
  return section ? `请输入${section}相关${label}内容` : `请输入${label}内容`;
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
  const [viewStamped, setViewStamped] = useState(false);
  const [printLoading, setPrintLoading] = useState(false);
  const [exportImageLoading, setExportImageLoading] = useState(false);
  const a4ContentRef = useRef<HTMLDivElement>(null);
  const isMountedRef = useRef<boolean>(true);
  const exportAbortRef = useRef<{ cancelled: boolean } | null>(null);
  const printCooldownRef = useRef<boolean>(false);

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

  // 打开查看弹窗时，从 localStorage 读取盖章状态
  const template = docTemplates.find(
    (t: DocTemplate) => t.id === Number(docId)
  );
  const isStampEnabled = template ? STAMP_ENABLED_TEMPLATE_IDS.includes(template.id) : false;
  const hasRichTemplate = !!(template && resolveRichTemplate(template.id));

  const [record, setRecord] = useState<DocRecord | null>(null);
  const [richHtml, setRichHtml] = useState<string>('');
  const [useRichMode, setUseRichMode] = useState<boolean>(false);

  useEffect(() => {
    if (showViewDialog && record) {
      try {
        const saved = localStorage.getItem(`emr_stamp_status_${record.id}`);
        setViewStamped(saved === '1');
      } catch { /* ignore */ }
    }
  }, [showViewDialog, record]);

  useEffect(() => {
    if (!showViewDialog || !record || useRichMode) return;
    if (!a4ContentRef.current) return;
    const container = a4ContentRef.current;
    container.innerHTML = '';

    const html = buildViewDocumentHtml(
      template,
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
      isStampEnabled && viewStamped,
      isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
      firstCourseRecord,
    );

    const measureWrap = document.createElement('div');
    measureWrap.style.cssText = [
      'position: fixed',
      'left: -9999px',
      'top: 0',
      'width: 794px',
      'visibility: hidden',
      'pointer-events: none',
    ].join(';');
    measureWrap.innerHTML = html;
    document.body.appendChild(measureWrap);

    const contentEl = measureWrap.querySelector('div[style*="position:relative"]') as HTMLElement | null
      || measureWrap.querySelector('div') as HTMLElement | null;
    if (!contentEl) {
      document.body.removeChild(measureWrap);
      return;
    }

    import('@client/src/utils/export-a4-image')
      .then(({ paginateByLines, addPageFooters }) => {
        const pages = paginateByLines(
          contentEl,
          56,
          40,
          60,
          1123,
        );
        if (pageNumberEnabled) {
          addPageFooters(pages);
        }
        pages.forEach((page) => {
          page.style.cssText += ';box-shadow:0 4px 20px rgba(0,0,0,0.12);flex-shrink:0;';
          container.appendChild(page);
        });
      })
      .catch((err) => {
        logger.error('A4分页渲染失败', err);
        container.innerHTML = html;
      })
      .finally(() => {
        if (measureWrap.parentNode) {
          document.body.removeChild(measureWrap);
        }
      });
  }, [showViewDialog, record, useRichMode, viewStamped, template, hospitalName, hospitalEnName, isStampEnabled, hospitalStampImg]);

  const [recordLoading, setRecordLoading] = useState<boolean>(true);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<DocRecord[]>([]);
  const [contextPatient, setContextPatient] = useEmrPatientSafe();
  const [firstCourseRecord, setFirstCourseRecord] = useState<DocRecord | null>(null);
  const [firstCourseLoading, setFirstCourseLoading] = useState<boolean>(false);
  const [pageNumberEnabled, setPageNumberEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (!template || template.id !== 17 || !record?.patientId) {
      setFirstCourseRecord(null);
      return;
    }
    let cancelled = false;
    setFirstCourseLoading(true);
    getDocHistory(16, record.patientId)
      .then((list: DocRecord[]) => {
        if (cancelled) return;
        const inpatientNo = record.formData?.inpatientNo || record.formData?.patientNo;
        let matched: DocRecord | null = null;
        if (inpatientNo && String(inpatientNo).trim()) {
          matched = list.find((r: DocRecord) => {
            const ri = r.formData?.inpatientNo || r.formData?.patientNo;
            return ri && String(ri).trim() === String(inpatientNo).trim();
          }) || null;
        }
        if (!matched && list.length > 0) {
          matched = list[0];
        }
        setFirstCourseRecord(matched);
      })
      .catch(() => {
        if (!cancelled) setFirstCourseRecord(null);
      })
      .finally(() => {
        if (!cancelled) setFirstCourseLoading(false);
      });
    return () => { cancelled = true; };
  }, [template, record?.patientId, record?.formData?.inpatientNo, record?.formData?.patientNo]);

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
              setContextPatient({
                id: existing.patientId,
                name: existing.patientName || '',
                patientNo: String(existing.formData.patientNo || ''),
                gender: (String(existing.formData.gender || '') as '男' | '女' | '其他') || '男',
                age: existing.formData.age ? Number(existing.formData.age) : 0,
                phone: String(existing.formData.phone || ''),
                idCard: String(existing.formData.idCard || ''),
                address: String(existing.formData.address || ''),
                department: String(existing.formData.department || ''),
                bedNo: String(existing.formData.bedNo || ''),
                patientType: '',
                diagnosis: '',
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
      const dateNow = formatDate(now);
      const dateTimeNow = formatDateTime(now).slice(0, 16); // YYYY-MM-DD HH:mm
      template.fields.forEach((f: DocField) => {
        if (f.type === 'date' && !newRec.formData[f.key]) {
          // 含时间的字段填完整日期时间，纯日期字段只填日期
          const isDateTime = /time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(f.key) || /时间|时刻/.test(f.label);
          newRec.formData[f.key] = isDateTime ? dateTimeNow : dateNow;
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
          inpatientNo: (contextPatient as { inpatientNo?: string })?.inpatientNo || '',
          admissionDate: (contextPatient as { admissionDate?: string })?.admissionDate || '',
        };
      }
      setRecord(newRec);
      setRecordLoading(false);
    }

    loadRecord();
    return () => { cancelled = true; };
  }, [template, recordId]);

  // 富文本编辑器字段分组（按 section 分组，供字段面板使用）
  const fieldGroupsForEditor = useMemo<Array<{ group: string; fields: Array<{ key: string; label: string }> }>>(() => {
    if (!template) return [];
    const groups: Array<{ group: string; fields: Array<{ key: string; label: string }> }> = [];
    const groupMap = new Map<string, Array<{ key: string; label: string }>>();
    for (const f of template.fields) {
      const g = f.section || '其他';
      if (!groupMap.has(g)) {
        const arr: Array<{ key: string; label: string }> = [];
        groupMap.set(g, arr);
        groups.push({ group: g, fields: arr });
      }
      groupMap.get(g)!.push({ key: f.key, label: f.label });
    }
    return groups;
  }, [template]);

  useEffect(() => {
    if (!record || !template) return;
    const tpl = resolveRichTemplate(template.id);
    // 以下模板强制使用表单模式（非富文本）：
    // - 2/3/4: 门诊初诊/复诊/急诊病历
    // - 300/301/416: LEKE 专属模板
    const FORM_ONLY_TEMPLATE_IDS = ['2', '3', '4', '300', '301', '416'];
    const isRich = !!tpl && !FORM_ONLY_TEMPLATE_IDS.includes(String(template.id));
    setUseRichMode(isRich);
    if (isRich && tpl) {
      const savedRich = typeof record.formData.richContent === 'string' ? record.formData.richContent : '';
      if (savedRich && savedRich.trim().length > 0) {
        setRichHtml(savedRich);
      } else {
        let html = tpl as string;
        const patientMap: Record<string, string> = {
          patientName: record.patientName || String(record.formData.patientName || ''),
          gender: String(record.formData.gender || ''),
          age: record.formData.age ? String(record.formData.age) : '',
          department: String(record.formData.department || record.formData.dept || ''),
          ward: String(record.formData.ward || ''),
          bedNo: String(record.formData.bedNo || ''),
          inpatientNo: String(record.formData.inpatientNo || record.formData.patientNo || ''),
          patientNo: String(record.formData.patientNo || ''),
          phone: String(record.formData.phone || ''),
          idCard: String(record.formData.idCard || ''),
          address: String(record.formData.address || ''),
        };
        for (const [k, v] of Object.entries(patientMap)) {
          if (v) {
            const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${k}"[^>]*>)[^<]*(</span>)`, 'gi');
            html = html.replace(re, `$1${v}$2`);
          }
        }
        const today = formatDate(new Date());
        const nowDateTime = formatDateTime(new Date()).slice(0, 16); // YYYY-MM-DD HH:mm
        // 纯日期字段（只有日期，无时间）
        const dateOnlyFields = ['birthDate', 'visitDate', 'admissionDate', 'dischargeDate', 'issueDate', 'summaryDate', 'consultDate', 'assessmentDate', 'signDate', 'diagnosisDate', 'qcDate', 'shiftDate', 'transferDate', 'discussionDate', 'deathDate', 'surgeryDate', 'requestDate', 'checkDate', 'restStartDate', 'restEndDate', 'lastVisitDate', 'followUpDate', 'roundsDate', 'handoverDate', 'reportDate', 'reviewDate', 'planDate', 'noticeDate', 'prescriptionDate'];
        // 日期+时间字段
        const datetimeFields = ['recordDate', 'recordTime', 'recordDateTime', 'visitDateTime', 'arrivalTime', 'admissionTime', 'dischargeTime', 'startTime', 'endTime', 'operationTime', 'anesthesiaStartTime', 'anesthesiaEndTime', 'surgeryStartTime', 'surgeryEndTime', 'discussionDateTime', 'createTime', 'updateTime', 'submitTime'];

        // 智能判断：优先用 template 字段的 label 来识别类型
        if (template?.fields) {
          for (const f of template.fields) {
            if (f.type === 'date' && f.key) {
              const isDt = /time|时间|时刻|startTime|endTime|recordTime|DateTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(f.key) || /时间|时刻/.test(f.label || '');
              if (isDt) {
                if (!datetimeFields.includes(f.key)) datetimeFields.push(f.key);
              } else {
                if (!dateOnlyFields.includes(f.key)) dateOnlyFields.push(f.key);
              }
            }
          }
        }
        for (const df of dateOnlyFields) {
          const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${df}"[^>]*>)[^<]*(</span>)`, 'gi');
          if (re.test(html)) {
            html = html.replace(re, `$1${today}$2`);
          }
        }
        for (const df of datetimeFields) {
          const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${df}"[^>]*>)[^<]*(</span>)`, 'gi');
          if (re.test(html)) {
            html = html.replace(re, `$1${nowDateTime}$2`);
          }
        }
        setRichHtml(html);
      }
    }
  }, [record?.id, template?.id]);

  const fieldTypesForEditor = useMemo<Record<string, {
    type: string;
    label: string;
    options?: string[];
    placeholder?: string;
    unit?: string;
    min?: number;
    max?: number;
  }>>(() => {
    if (!template) return {};
    const types: Record<string, { type: string; label: string; options?: string[]; placeholder?: string; unit?: string; min?: number; max?: number }> = {};
    const datetimeKeys = /datetime|time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime|anesthesia.*Time|surgery.*Time/i;
    const dateKeys = /date|日期|date$/i;
    const numberKeys = /age|temperature|pulse|respiration|bloodPressure|bp|height|weight|spo2|days|count|amount|体温|脉搏|呼吸|血压|身高|体重|年龄|天数|数量|金额/i;
    const doctorKeys = /doctor|physician|surgeon|医师|医生/i;
    const nurseKeys = /nurse|护士/i;
    const departmentKeys = /department|dept|科室/i;
    const wardKeys = /ward|病区/i;
    const bedKeys = /bed|床号/i;
    const drugKeys = /drug|medicine|pharmacy|药品/i;
    const diagnosisKeys = /diagnosis|诊断/i;
    const surgeryKeys = /surgery.*name|operation.*name|手术名称|拟施手术/i;
    const examKeys = /exam|检查项目/i;
    const genderKeys = /gender|sex|性别/i;
    const bloodTypeKeys = /blood.*type|血型/i;
    const anesthesiaKeys = /anesthesia|麻醉方式/i;
    const selectKeys = /ward|bed|department|dept|doctor|nurse|drug|diagnosis|surgery|anesthesia|exam|frequency|route|category|bloodType|gender|sex|性别|科室|病区|床位|医师|护士|药品|诊断|手术|麻醉|检查|频次|途径|类别|血型|婚姻|职业|学历|民族|级别|切口|体位|部位|备血|皮试|ICU|icu/i;
    const textareaKeys = /chiefComplaint|presentIllness|pastHistory|personalHistory|familyHistory|physicalExam|specialistExam|neuroExam|auxiliaryExam|diagnosisBasis|treatmentPlan|consultOpinion|主诉|现病史|既往史|个人史|家族史|体格检查|专科检查|神经精神|辅助检查|诊断依据|诊疗计划|会诊意见|指征|目的|准备|要求|注意事项|意见|病史/i;

    for (const f of template.fields) {
      const key = f.key;
      const label = f.label;
      const kl = key.toLowerCase();

      if (datetimeKeys.test(key) || datetimeKeys.test(label)) {
        types[key] = { type: 'datetime', label };
      } else if (dateKeys.test(key) || dateKeys.test(label)) {
        types[key] = { type: 'date', label };
      } else if (numberKeys.test(key) || numberKeys.test(label)) {
        let unit = '';
        let min: number | undefined;
        let max: number | undefined;
        if (/temperature|体温/i.test(key) || /体温/i.test(label)) { unit = '℃'; min = 34; max = 42; }
        else if (/pulse|脉搏/i.test(key) || /脉搏/i.test(label)) { unit = '次/分'; min = 40; max = 180; }
        else if (/respiration|呼吸/i.test(key) || /呼吸/i.test(label)) { unit = '次/分'; min = 8; max = 50; }
        else if (/bloodPressure|bp|血压/i.test(key) || /血压/i.test(label)) { unit = 'mmHg'; min = 60; max = 220; }
        else if (/age|年龄/i.test(key) || /年龄/i.test(label)) { unit = '岁'; min = 0; max = 120; }
        else if (/height|身高/i.test(key) || /身高/i.test(label)) { unit = 'cm'; min = 30; max = 250; }
        else if (/weight|体重/i.test(key) || /体重/i.test(label)) { unit = 'kg'; min = 1; max = 200; }
        else if (/spo2|血氧/i.test(key) || /血氧/i.test(label)) { unit = '%'; min = 50; max = 100; }
        else if (/days|天数/i.test(key) || /天数/i.test(label)) { unit = '天'; }
        types[key] = { type: 'number', label, unit, min, max };
      } else if (doctorKeys.test(kl) || /医师|医生/.test(label)) {
        types[key] = { type: 'doctor', label };
      } else if (nurseKeys.test(kl) || /护士/.test(label)) {
        types[key] = { type: 'nurse', label };
      } else if (departmentKeys.test(kl) || /科室/.test(label)) {
        types[key] = { type: 'department', label };
      } else if (wardKeys.test(kl) || /病区/.test(label)) {
        types[key] = { type: 'ward', label };
      } else if (bedKeys.test(kl) || /床号/.test(label)) {
        types[key] = { type: 'bed', label };
      } else if (drugKeys.test(kl) || /药品/.test(label)) {
        types[key] = { type: 'drug', label };
      } else if (surgeryKeys.test(kl) || /手术名称|拟施手术/.test(label)) {
        types[key] = { type: 'surgery', label };
      } else if (diagnosisKeys.test(kl) || /诊断/.test(label)) {
        types[key] = { type: 'diagnosis', label };
      } else if (examKeys.test(kl) || /检查项目/.test(label)) {
        types[key] = { type: 'exam', label };
      } else if (anesthesiaKeys.test(kl) || /麻醉方式/.test(label)) {
        types[key] = { type: 'anesthesia', label };
      } else if (genderKeys.test(kl) || /性别/.test(label)) {
        types[key] = { type: 'gender', label };
      } else if (bloodTypeKeys.test(kl) || /血型/.test(label)) {
        types[key] = { type: 'bloodType', label };
      } else if (selectKeys.test(key) || selectKeys.test(label)) {
        types[key] = { type: 'select', label };
      } else if (textareaKeys.test(key) || textareaKeys.test(label)) {
        types[key] = { type: 'textarea', label, placeholder: `请输入${label}内容...` };
      } else {
        types[key] = { type: 'text', label };
      }
    }
    return types;
  }, [template]);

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
    setRecord((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        formData: { ...prev.formData, [key]: values },
      };
    });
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
      const baseFormData: Record<string, string> = {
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
        inpatientNo: (patient as { inpatientNo?: string })?.inpatientNo || '',
      };
      return {
        ...prev,
        patientId: patient.id,
        patientName: patient.name,
        formData: baseFormData,
      };
    });
    if (useRichMode && richHtml) {
      setRichHtml((prevHtml: string) => {
        let html = prevHtml;
        const updates: Record<string, string> = {
          patientName: patient.name,
          gender: patient.gender || '',
          age: patient.age ? String(patient.age) : '',
          department: patient.department || '',
          bedNo: patient.bedNo || '',
          ward: (patient as { ward?: string })?.ward || '',
          inpatientNo: (patient as { inpatientNo?: string })?.inpatientNo || '',
          patientNo: patient.patientNo || '',
          phone: patient.phone || '',
          idCard: patient.idCard || '',
          address: patient.address || '',
        };
        for (const [k, v] of Object.entries(updates)) {
          if (v) {
            const re = new RegExp(`(<span[^>]*class="field-placeholder"[^>]*data-field="${k}"[^>]*>)[^<]*(</span>)`, 'gi');
            html = html.replace(re, `$1${v}$2`);
          }
        }
        return html;
      });
    }
  };

  const handleSave = async (status: DocRecord['status'] = 'draft') => {
    if (!record) return;
    // 只升级状态，不降级（draft < saved < pending_review < qc_pending < qc_done）
    const currentLevel = STATUS_LEVELS[record.status];
    const targetLevel = STATUS_LEVELS[status];
    const finalStatus = targetLevel > currentLevel ? status : record.status;
    const toSave = { ...record, status: finalStatus };
    // 提交审核/质控时，同步设置 qcStatus 为 pending
    if (finalStatus === 'pending_review' || finalStatus === 'qc_pending') {
      toSave.qcStatus = 'pending';
    }
    if (useRichMode && richHtml) {
      toSave.formData = { ...toSave.formData, richContent: richHtml };
    }
    const msgMap: Record<DocRecord['status'], string> = {
      draft: '已保存为草稿',
      saved: '已保存',
      pending_review: '已提交审核',
      qc_pending: '已提交质控',
      qc_done: '已质控',
    };
    try {
      const saved = await saveDocRecord(toSave);
      if (!isMountedRef.current) return;
      setRecord(saved);
      toast.success(msgMap[finalStatus] || '已保存');
    } catch (err) {
      if (!isMountedRef.current) return;
      setRecord(toSave);
      const errMsg = err instanceof Error ? err.message : '保存失败，请稍后重试';
      toast.error(errMsg);
      logger.error('保存文书失败', err);
    }
  };

  const handleRevokeSubmit = async () => {
    if (!record) return;
    const toSave = { ...record, status: 'saved' as const };
    try {
      const saved = await saveDocRecord(toSave);
      if (!isMountedRef.current) return;
      setRecord(saved);
      toast.success('已撤回，可重新编辑');
    } catch (err) {
      if (!isMountedRef.current) return;
      setRecord(toSave);
      const errMsg = err instanceof Error ? err.message : '撤回失败，请稍后重试';
      toast.error(errMsg);
      logger.error('撤回文书失败', err);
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

  const emblemUrl = new URL(nailongEmblem, window.location.href).href;

  const renderRichHtmlForDisplay = (html: string, formData: Record<string, string | string[]>): string => {
    let result = html;
    result = result.replace(/__EMBLEM_URL__/g, emblemUrl);
    // 空值的 assistant / assistantSignature 字段整行删除，避免残留「助手」相关标签
    const emptyHiddenKeys = ['assistant', 'assistantSignature'];
    for (const k of emptyHiddenKeys) {
      const v = formData[k];
      const isEmpty = v === undefined || v === null || (Array.isArray(v) ? v.join('').trim() === '' : String(v).trim() === '');
      if (isEmpty) {
        result = result.replace(/<div[^>]*style="[^"]*line-height:1\.8[^"]*"[^>]*>\s*<span[^>]*>[^<]*：<\/span>\s*<span[^>]*data-field="assistantSignature?"[^>]*>[^<]*<\/span>\s*<\/div>/g, '');
      }
    }
    result = result.replace(/<div[^>]*style="[^"]*line-height:1\.8[^>]*>\s*<span[^>]*font-weight:bold[^>]*>[^<]*：<\/span>\s*<span[^>]*data-field="([^"]+)"[^>]*>[^<]*<\/span>\s*<\/div>\s*<p[^>]*>\s*<span[^>]*data-field="\1"[^>]*>[^<]*<\/span>\s*<\/p>/g, (_, _key) => {
      return '';
    });
    const seenFields = new Set<string>();
    result = result.replace(/<span[^>]*data-field="([^"]+)"[^>]*>([^<]*)<\/span>/g, (match, key, _label) => {
      const value = formData[key];
      let displayValue = '';
      if (Array.isArray(value)) {
        displayValue = value.join('');
      } else if (value !== undefined && value !== null && String(value).trim() !== '') {
        displayValue = String(value);
      }
      if (displayValue) {
        if (seenFields.has(key)) return '';
        seenFields.add(key);
        return displayValue;
      }
      if (seenFields.has(key)) return '';
      seenFields.add(key);
      return '<span style="display:inline-block;min-width:6em;border-bottom:1px solid #000;padding:0 4px;text-align:center;font-size:inherit;">　</span>';
    });
    result = result.replace(/background:#fef3c7;?/g, 'background:transparent;');
    result = result.replace(/color:#d97706;?/g, 'color:inherit;');
    result = result.replace(/border.*?border-radius:2px;?/g, '');
    result = result.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, (match, key) => {
      // 已通过 data-field 渲染过的字段不再重复显示
      if (seenFields.has(key)) return '';
      seenFields.add(key);
      const value = formData[key];
      let displayValue = '';
      if (Array.isArray(value)) {
        displayValue = value.join('');
      } else if (value !== undefined && value !== null && String(value).trim() !== '') {
        displayValue = String(value);
      }
      if (displayValue) return displayValue;
      return '<span style="display:inline-block;min-width:6em;border-bottom:1px solid #000;padding:0 4px;text-align:center;font-size:inherit;">　</span>';
    });
    return result;
  };

  const PRINT_RICH_CSS = `
    .field-placeholder { background: transparent !important; border: none !important; color: inherit !important; padding: 0 !important; display: inline !important; }
    table { table-layout: fixed; width: 100%; border-collapse: collapse; }
    th, td { text-align: center; vertical-align: middle; word-break: break-all; overflow-wrap: break-word; padding: 4px 6px; }
    .doc-header { text-align: center; }
    .patient-info-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 12px; }
    .patient-info-item { display: flex; align-items: flex-end; min-width: 0; }
    .patient-info-label { flex-shrink: 0; width: auto; white-space: nowrap; font-weight: 500; text-align: left; }
    .patient-info-value { flex: 1; border-bottom: 1px solid #000; padding: 0 4px; text-align: center; min-height: 20px; line-height: 1.5; }
  `;

  const handlePrint = () => {
    const hasPatient = !!(contextPatient || record?.patientId || record?.formData?.patientName);
    if (!hasPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (printCooldownRef.current) return;
    printCooldownRef.current = true;
    setPrintLoading(true);

    // 富文本模式：直接调用 window.print()，RichTextEditor 已有完整的 @media print 样式
    // 打印时会自动隐藏工具栏、字段库、底部按钮等，保留纸张内容
    if (useRichMode && richHtml) {
      // 根据当前是否在查看弹窗中，给 body 加对应 class 控制打印区域
      const printModeClass = showViewDialog ? 'emr-print-view-mode' : 'emr-print-edit-mode';
      document.body.classList.add(printModeClass);

      const cleanup = (): void => {
        document.body.classList.remove(printModeClass);
        printCooldownRef.current = false;
        if (isMountedRef.current) setPrintLoading(false);
      };

      const doRichPrint = (): void => {
        // 确保字体加载完成
        const fontPromise = document.fonts?.ready ?? Promise.resolve();
        fontPromise
          .catch(() => { /* ignore font errors */ })
          .finally(() => {
            // 等待一帧重绘，确保样式应用
            requestAnimationFrame(() => {
              try {
                window.print();
              } catch (printErr: unknown) {
                logger.error('打印触发失败', printErr);
              }
              // 监听 afterprint 事件清理（兼容不同浏览器）
              const handleAfterPrint = (): void => {
                window.removeEventListener('afterprint', handleAfterPrint);
                cleanup();
              };
              window.addEventListener('afterprint', handleAfterPrint);
              // 兜底：1500ms 后强制清理
              setTimeout(() => {
                window.removeEventListener('afterprint', handleAfterPrint);
                cleanup();
              }, 1500);
            });
          });
      };

      // 收集当前可见区域内的图片，等待加载完成
      const scopeSelector = showViewDialog
        ? '#docform-view-dialog .paper-page img'
        : '#docform-editor-root .paper-page img';
      const allImgs: HTMLImageElement[] = Array.from(document.querySelectorAll(scopeSelector));
      const pending = allImgs.filter((img) => !img.complete || img.naturalWidth === 0);

      if (pending.length === 0) {
        doRichPrint();
        return;
      }

      let loaded = 0;
      const checkDone = (): void => {
        loaded += 1;
        if (loaded >= pending.length) doRichPrint();
      };
      const timeoutId = window.setTimeout(() => { doRichPrint(); }, 3000);
      pending.forEach((img) => {
        img.addEventListener('load', () => { checkDone(); clearTimeout(timeoutId); }, { once: true });
        img.addEventListener('error', () => { checkDone(); clearTimeout(timeoutId); }, { once: true });
      });
      return;
    }

    // 非富文本模式（表单模式）：保留原 window.open 逻辑
    if (!printRef.current || !record) {
      printCooldownRef.current = false;
      setPrintLoading(false);
      return;
    }
    const title = template.name;
    const win = window.open('', '_blank');
    if (!win) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      setPrintLoading(false);
      printCooldownRef.current = false;
      return;
    }
    win.document.open();

    const docHtml = buildViewDocumentHtml(
      template,
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
      isStampEnabled && stamped,
      isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
      firstCourseRecord,
    );

    win.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page { size: A4 portrait; margin: 15mm 15mm 20mm 15mm; ${pageNumberEnabled ? '@bottom-center { content: "第 " counter(page) " 页 / 共 " counter(pages) " 页"; font-size: 10pt; color: #666; font-family: SimSun, serif; }' : ''} }
        html, body { margin: 0; padding: 0; width: 210mm; min-height: 297mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.6; color: #000; background: #fff; }
        * { box-sizing: border-box; }
        ${PRINT_RICH_CSS}
      </style></head><body>
      ${docHtml}
      <script>
        (function() {
          var printed = false;
          function doPrint() {
            if (printed) return;
            printed = true;
            try { window.focus(); window.print(); } catch(e) {}
          }
          window.addEventListener('load', function() { setTimeout(doPrint, 200); });
        })();
      <\/script>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => {
      printCooldownRef.current = false;
      if (isMountedRef.current) {
        setPrintLoading(false);
      }
    }, 2000);
  };

  const handleExportImage = () => {
    const hasPatient = !!(contextPatient || record?.patientId || record?.formData?.patientName);
    if (!hasPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (exportImageLoading) return;
    setExportImageLoading(true);

    // 富文本模式：直接对当前已渲染的 .paper-page DOM 截图导出
    // 避免了把 HTML 塞进离屏容器导致的样式缺失，也避免了两个 RichTextEditor 同时响应事件
    if (useRichMode && richHtml) {
      const scopeSelector = showViewDialog
        ? '#docform-view-dialog .paper-page'
        : '#docform-editor-root .paper-page';
      const pageEls: HTMLElement[] = Array.from(document.querySelectorAll(scopeSelector));

      if (pageEls.length === 0) {
        toast.error('未找到可导出的页面内容');
        setExportImageLoading(false);
        return;
      }

      // 找到包含 transform:scale 的父容器，截图前临时去掉 scale
      const scaleParents: HTMLElement[] = [];
      let cur: HTMLElement | null = pageEls[0].parentElement;
      while (cur && cur !== document.body) {
        const cs = getComputedStyle(cur);
        const tf = cs.transform;
        if (tf && tf !== 'none' && tf.startsWith('matrix(')) {
          scaleParents.push(cur);
        }
        cur = cur.parentElement;
      }
      const origStyles = scaleParents.map((el) => el.getAttribute('style') || '');
      const restoreScale = (): void => {
        scaleParents.forEach((el, i) => {
          if (origStyles[i]) {
            el.setAttribute('style', origStyles[i]);
          } else {
            el.removeAttribute('style');
          }
        });
      };
      scaleParents.forEach((el) => {
        el.style.setProperty('transform', 'none', 'important');
      });

      const patientName = record.patientName || String(record.formData?.patientName || '');
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `${patientName || '患者'}_${template.name}_${dateStr}`;

      import('html2canvas')
        .then(async ({ default: h2c }) => {
          // 等待字体加载 + 布局稳定
          if (document.fonts) {
            try { await document.fonts.ready; } catch { /* ignore */ }
          }
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          await new Promise<void>((resolve) => setTimeout(resolve, 200));

          let successCount = 0;
          let failCount = 0;

          for (let i = 0; i < pageEls.length; i++) {
            try {
              const canvas = await h2c(pageEls[i], {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
              });
              const dataUrl = canvas.toDataURL('image/png');
              const a = document.createElement('a');
              a.href = dataUrl;
              a.download = `${fileName}_第${i + 1}页.png`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              successCount += 1;
            } catch (pageErr: unknown) {
              logger.error(`导出第 ${i + 1} 页失败`, pageErr);
              failCount += 1;
            }
          }

          if (successCount > 0) {
            toast.success(`导出成功，共 ${successCount} 张图片${failCount > 0 ? `，${failCount} 张失败` : ''}`);
          } else {
            toast.error('导出图片失败，请稍后重试');
          }
        })
        .catch((err: unknown) => {
          logger.error('加载 html2canvas 失败', err);
          toast.error('导出图片失败：缺少依赖');
        })
        .finally(() => {
          restoreScale();
          if (isMountedRef.current) setExportImageLoading(false);
        });
      return;
    }

    // 非富文本模式（表单模式）：保留原离屏分页导出逻辑
    const exportContainer = document.createElement('div');
    exportContainer.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: 210mm;
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      background: #fff;
      overflow: visible;
    `;
    exportContainer.innerHTML = buildViewDocumentHtml(
      template,
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
      isStampEnabled && stamped,
      isStampEnabled ? new URL(hospitalStampImg, window.location.href).href : '',
      firstCourseRecord,
    );

    document.body.appendChild(exportContainer);

    // 导出取消令牌：组件卸载时中止后续操作
    const abortToken = { cancelled: false };
    exportAbortRef.current = abortToken;

    import('@client/src/utils/export-a4-image')
      .then(({ exportA4PagedImages }) => {
        if (abortToken.cancelled) {
          if (exportContainer.parentNode) {
            document.body.removeChild(exportContainer);
          }
          if (isMountedRef.current) setExportImageLoading(false);
          return;
        }
        const patientName = record.patientName || String(record.formData?.patientName || '');
        const dateStr = new Date().toISOString().slice(0, 10);
        const fileName = `${patientName || '患者'}_${template.name}_${dateStr}`;
        exportA4PagedImages(exportContainer, { fileName })
          .catch((err: unknown) => {
            const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
            logger.error('导出图片失败', msg, err);
            toast.error('导出图片失败，请稍后重试');
          })
          .finally(() => {
            if (exportContainer.parentNode) {
              document.body.removeChild(exportContainer);
            }
            if (exportAbortRef.current === abortToken) {
              exportAbortRef.current = null;
            }
            if (isMountedRef.current) {
              setExportImageLoading(false);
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
        if (isMountedRef.current) {
          setExportImageLoading(false);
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
      width: 210mm;
      font-family: "SimSun", "宋体", serif;
      font-size: 14px;
      line-height: 1.8;
      color: #000;
      background: #fff;
      overflow: visible;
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
      firstCourseRecord,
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

  return (
    <div id="docform-editor-root" className="space-y-4 pb-8">
      {/* 打印专用样式：查看弹窗打开时通过 body.emr-print-view-mode 控制只打印弹窗内容 */}
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 0; }
          html, body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* 查看态：隐藏编辑区根节点 */
          body.emr-print-view-mode #docform-editor-root {
            display: none !important;
          }
          /* 查看态 Dialog 内容：撑满页面，去掉定位和装饰 */
          body.emr-print-view-mode #docform-view-dialog {
            position: static !important;
            left: auto !important;
            right: auto !important;
            top: auto !important;
            bottom: auto !important;
            transform: none !important;
            width: 210mm !important;
            max-width: none !important;
            max-height: none !important;
            height: auto !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 auto !important;
            padding: 0 !important;
            background: #fff !important;
            overflow: visible !important;
          }
          body.emr-print-view-mode #docform-view-dialog > * {
            overflow: visible !important;
            max-height: none !important;
          }
          /* 纸张容器和页面：去掉缩放和阴影 */
          .paper-container { transform: none !important; }
          .paper-page { box-shadow: none !important; }
        }
      `}</style>
      <div className="flex items-center justify-between print:hidden">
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
        <div className="flex items-center gap-2">
          {record.qcStatus && record.qcStatus !== 'pending' && (
            <Badge
              variant="outline"
              className={
                record.qcStatus === 'approved' ? 'border-green-400 bg-green-50 text-green-700 gap-1 px-2 py-1 text-xs' :
                record.qcStatus === 'rejected' ? 'border-red-400 bg-red-50 text-red-700 gap-1 px-2 py-1 text-xs' :
                record.qcStatus === 'reviewing' ? 'border-amber-400 bg-amber-50 text-amber-700 gap-1 px-2 py-1 text-xs' :
                'gap-1 px-2 py-1 text-xs'
              }
            >
              <ShieldCheck size={12} />
              {QC_DOC_STATUS_LABELS[record.qcStatus] || '质控中'}
            </Badge>
          )}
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageNumberEnabled(!pageNumberEnabled)}
            className={`gap-1 ${pageNumberEnabled ? 'border-blue-300 text-blue-600 bg-blue-50' : ''}`}
          >
            <FileText size={14} />
            页码{pageNumberEnabled ? '开' : '关'}
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1" disabled={printLoading}>
            <Printer size={14} />
            {printLoading ? '处理中...' : '打印'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage} className="gap-1" disabled={exportImageLoading}>
            <ImageIcon size={14} />
            {exportImageLoading ? '处理中...' : '导出图片'}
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
                  <button
                    onClick={() => {
                      navigate(`${listPath}/${template.id}/${h.id}`);
                      setShowHistory(false);
                    }}
                    className="flex-1 text-left min-w-0 flex items-center justify-between"
                  >
                    <span className="truncate">{h.patientName || '未关联患者'}</span>
                    <span className="text-xs text-slate-400 flex items-center gap-2 flex-shrink-0 ml-2">
                      {h.updatedAt ? formatDateTime(new Date(h.updatedAt)) : ''}
                      <span className={getStatusBadgeClass(h.status)}>
                        {getStatusLabel(h.status)}
                      </span>
                    </span>
                  </button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 flex-shrink-0 gap-1"
                    onClick={() => handleQuoteHistory(h)}
                  >
                    <Quote size={13} />
                    引用
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ② 独立患者选择栏（操作栏下方、A4编辑区上方） */}
      <div className="bg-white border border-slate-200 rounded-lg px-4 py-2 flex items-center gap-4 flex-wrap print:hidden">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500 flex-shrink-0">选择患者：</span>
          <PatientSelect
            value={record.patientId}
            onChange={handlePatientChange}
            placeholder="选择患者"
          />
        </div>
        {record.patientId && (
          <div className="text-sm text-slate-600 flex items-center gap-3 flex-wrap">
            <span className="font-medium text-slate-800">{record.patientName || String(record.formData.patientName || '')}</span>
            <span className="text-slate-400">·</span>
            <span>{String(record.formData.gender || '-')}</span>
            <span className="text-slate-400">·</span>
            <span>{record.formData.age ? `${Array.isArray(record.formData.age) ? record.formData.age.join('') : record.formData.age}岁` : '-'}</span>
            {record.formData.bedNo && (<><span className="text-slate-400">·</span><span>床号：{String(record.formData.bedNo)}</span></>)}
            {(record.formData.inpatientNo || record.formData.patientNo) && (<><span className="text-slate-400">·</span><span>住院号：{String(record.formData.inpatientNo || record.formData.patientNo)}</span></>)}
          </div>
        )}
      </div>

      {record.qcStatus === 'rejected' && record.qcComment && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 print:hidden">
          <div className="flex items-start gap-2">
            <AlertTriangle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-red-700 mb-1">质控退回意见</div>
              <div className="text-sm text-red-600 whitespace-pre-wrap">{record.qcComment}</div>
              {record.qcReviewer && (
                <div className="text-xs text-red-400 mt-1">
                  — {record.qcReviewer} · {record.qcReviewedAt ? new Date(record.qcReviewedAt).toLocaleString('zh-CN') : ''}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* A4 编辑区容器：限高 + 内部滚动，整体A4纸风格 */}
      <div
        className="bg-slate-100 rounded-lg overflow-hidden print:bg-transparent print:rounded-none print:overflow-visible"
        style={{
          backgroundColor: '#f1f5f9',
          maxHeight: 'calc(100vh - 140px)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* 编辑区：富文本模式下编辑器撑满容器（菜单/工具栏/标尺在纸外），表单模式保留 A4 白纸结构 */}
        {useRichMode ? (
          <div className="flex-1 flex flex-col overflow-hidden print:overflow-visible">
            <RichTextEditor
              value={(() => {
                let v = richHtml.replace(/__EMBLEM_URL__/g, emblemUrl);
                v = v.replace(/background:#fef3c7;?/g, 'background:transparent;');
                v = v.replace(/color:#d97706;?/g, 'color:inherit;');
                v = v.replace(/border-radius:2px;?/g, '');
                v = v.replace(/padding:1px 4px;?/g, 'padding:0 2px;');
                v = v.replace(/font-size:0\.9em;?/g, 'font-size:inherit;');
                return v;
              })()}
              onChange={(html: string) => setRichHtml(html.replace(new RegExp(emblemUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '__EMBLEM_URL__'))}
              minHeight="100%"
              pageNumberEnabled={pageNumberEnabled}
              onPageNumberChange={setPageNumberEnabled}
              title={template.name + ' - 模板编辑器'}
              showTitleBar={true}
              showFieldPanel={true}
              fieldGroups={fieldGroupsForEditor}
              fieldTypes={fieldTypesForEditor}
              onFieldChange={(key: string, value: string) => updateField(key, value)}
              exportFileNamePrefix={`${record?.patientName || '患者'}_${template.name || '病历'}`}
            />
          </div>
        ) : (
        <div
          className="overflow-x-hidden overflow-y-auto flex-1 p-4 print:overflow-visible print:p-0"
          style={{ scrollbarWidth: 'thin' }}
        >
        <div
          ref={printRef}
          data-print-content
          className="bg-white shadow-lg relative mx-auto"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            width: '210mm',
            minHeight: '297mm',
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
          <HospitalHeader
            hospitalName={hospitalName}
            hospitalEnName={hospitalEnName}
            title={template.name}
            titleColor={template.id === 54 ? '#b91c1c' : template.id === 55 ? '#be185d' : '#000'}
            showPatientInfo={template.id !== 9}
            patientInfo={{
              department: String(record.formData.department || record.formData.dept || ''),
              ward: String(record.formData.ward || ''),
              bedNo: String(record.formData.bedNo || ''),
              inpatientNo: String(record.formData.inpatientNo || record.formData.patientNo || ''),
              patientName: record.patientName || String(record.formData.patientName || ''),
              gender: String(record.formData.gender || ''),
              age: String(record.formData.age || ''),
              admissionDate: String(record.formData.admissionDate || record.formData.visitDate || ''),
            }}
          />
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
              {template.id !== 54 && template.id !== 55 && !isConsentTemplate(template) && (
                <div className="text-slate-500 text-center" style={{ fontSize: '12px', marginTop: '4px' }}>
                  {template.desc}
                </div>
              )}

            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              {template.id === 79
                ? renderSurgerySafetyForm(template.fields, record.formData, updateField)
                : (
                  <>
                    {template.id === 17 && (
                      <div className="mb-4 p-3 border border-blue-200 rounded-lg bg-blue-50/50" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                            <FileText size={14} className="text-blue-500" />
                            首次病程记录（引用）
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 text-xs gap-1"
                            onClick={() => {
                              if (firstCourseRecord) {
                                navigate(`/hospital/emr/center/16/${firstCourseRecord.id}`);
                              } else {
                                navigate('/hospital/emr/center/16/new');
                              }
                            }}
                          >
                            <ExternalLink size={12} />
                            {firstCourseRecord ? '打开原文' : '去书写'}
                          </Button>
                        </div>
                        {firstCourseLoading ? (
                          <div className="text-xs text-slate-400 py-2">加载中...</div>
                        ) : firstCourseRecord ? (
                          <div className="text-xs text-slate-600 space-y-1">
                            <div>记录时间：{firstCourseRecord.createdAt ? new Date(firstCourseRecord.createdAt).toLocaleString('zh-CN') : '—'}</div>
                            <div className="text-slate-500 text-xs">
                              {firstCourseRecord.formData?.caseFeature
                                ? String(firstCourseRecord.formData.caseFeature).slice(0, 100) + (String(firstCourseRecord.formData.caseFeature).length > 100 ? '...' : '')
                                : '点击「打开原文」查看完整首次病程记录内容'}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-amber-600 flex items-center gap-1 py-1">
                            <AlertTriangle size={12} />
                            首次病程记录未完成，请先书写首次病程记录
                          </div>
                        )}
                      </div>
                    )}
                    {renderFormSections(template.fields, record.formData, updateField, updateFieldArray, template.id, template.name,
                    template.id === 9 ? (
                      <div style={{ width: '100%', maxWidth: '100%', overflow: 'hidden', padding: '0 2px', boxSizing: 'border-box', fontSize: '12px', fontFamily: 'SimSun, "宋体", serif' }}>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', rowGap: '3px', fontSize: '12px', color: '#000', lineHeight: '1.6', width: '100%' }}>
                          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <span style={{ whiteSpace: 'nowrap' }}>姓名：</span>
                            <span style={{ minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', textAlign: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>{record.patientName || String(record.formData.patientName || '—')}</span>
                          </span>
                          <span style={{ margin: '0 2px' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <span style={{ whiteSpace: 'nowrap' }}>性别：</span>
                            <span style={{ minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', textAlign: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>{String(record.formData.gender || '—')}</span>
                          </span>
                          <span style={{ margin: '0 2px' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <span style={{ whiteSpace: 'nowrap' }}>年龄：</span>
                            <span style={{ minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', textAlign: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>{record.formData.age ? `${Array.isArray(record.formData.age) ? record.formData.age.join('') : record.formData.age}岁` : '—'}</span>
                          </span>
                          <span style={{ margin: '0 2px' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <span style={{ whiteSpace: 'nowrap' }}>科别：</span>
                            <span style={{ minWidth: '5em', borderBottom: '1px solid #94a3b8', padding: '0 2px', textAlign: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>{String(record.formData.department || record.formData.dept || '—')}</span>
                          </span>
                          <span style={{ margin: '0 2px' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <span style={{ whiteSpace: 'nowrap' }}>床号：</span>
                            <span style={{ minWidth: '3em', borderBottom: '1px solid #94a3b8', padding: '0 2px', textAlign: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>{String(record.formData.bedNo || '—')}</span>
                          </span>
                          <span style={{ margin: '0 2px' }}>　</span>
                          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <span style={{ whiteSpace: 'nowrap' }}>住院号：</span>
                            <span style={{ minWidth: '8em', borderBottom: '1px solid #94a3b8', padding: '0 2px', textAlign: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>{String(record.formData.inpatientNo || record.formData.patientNo || '—')}</span>
                          </span>
                        </div>
                      </div>
                    ) : undefined,
                    isConsentTemplate(template)
                  )}
                    </>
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
        )}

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
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1 h-7 text-xs" disabled={printLoading}>
              <Printer size={12} />
              {printLoading ? '处理中...' : '打印'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportImage} className="gap-1 h-7 text-xs" disabled={exportImageLoading}>
              <ImageIcon size={12} />
              {exportImageLoading ? '处理中...' : '导出图片'}
            </Button>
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

      {/* A4 查看弹窗 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent
          id="docform-view-dialog"
          className="p-0 flex flex-col bg-slate-100 print:bg-transparent"
          style={{
            maxHeight: '92vh',
            maxWidth: '900px',
            width: '90vw',
            height: 'auto',
            border: 'none',
          }}
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">{template.name} - A4 预览</DialogTitle>
          {/* 顶部工具栏 */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200 flex-shrink-0 print:hidden">
            <span className="text-sm font-medium text-slate-700">{template.name}</span>
            <div className="flex items-center gap-2">
              {isStampEnabled && (
                <Button
                  variant={viewStamped ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    const next = !viewStamped;
                    setViewStamped(next);
                    try {
                      localStorage.setItem(`emr_stamp_status_${record?.id || template.id}`, next ? '1' : '0');
                    } catch { /* ignore */ }
                  }}
                  className="gap-1 h-7 text-xs"
                  style={viewStamped ? { backgroundColor: '#dc2626' } : undefined}
                >
                  <Stamp size={12} />
                  {viewStamped ? '已盖章' : '加盖公章'}
                </Button>
              )}
              <Button
                variant="default"
                size="sm"
                onClick={() => setShowViewDialog(false)}
                className="gap-1 h-7 text-xs"
                style={{ backgroundColor: '#2b6cb0' }}
              >
                <Pencil size={12} />
                重新编辑
              </Button>
            </div>
          </div>
          {/* 内容区：可滚动 */}
          <div
            className="flex-1 flex justify-center overflow-x-hidden overflow-y-auto print:overflow-visible print:bg-white print:p-0"
            style={{
              minHeight: 0,
              padding: '24px',
              background: '#f0f2f5',
            }}
          >
              {record && useRichMode && richHtml ? (
                <div style={{ width: '210mm', flexShrink: 0 }}>
                  <RichTextEditor
                    value={(() => {
                      const rendered = renderRichHtmlForDisplay(richHtml, record.formData);
                      const stampHtml = isStampEnabled && viewStamped
                        ? `<div style="position:absolute;right:60px;bottom:120px;pointer-events:none;opacity:0.85;z-index:10;"><img src="${new URL(hospitalStampImg, window.location.href).href}" style="width:120px;height:120px;"/></div>`
                        : '';
                      return rendered + stampHtml;
                    })()}
                    onChange={() => {}}
                    readOnly
                    multiPage
                    showRuler={false}
                    showGrid={false}
                    pageNumberEnabled={pageNumberEnabled}
                    onPageNumberChange={setPageNumberEnabled}
                  />
                </div>
              ) : (
                <div
                  ref={a4ContentRef}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '28px',
                    width: '100%',
                  }}
                />
              )}
          </div>
          {/* 底部操作栏：固定底部，不随内容滚动 */}
          <DialogFooter className="flex items-center justify-end gap-2 px-4 py-3 bg-white border-t border-slate-200 flex-shrink-0 m-0 print:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="gap-1 h-8 text-xs"
              disabled={printLoading}
            >
              <Printer size={14} />
              {printLoading ? '处理中...' : '打印'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportImage}
              className="gap-1 h-8 text-xs"
              disabled={exportImageLoading}
            >
              <ImageIcon size={14} />
              {exportImageLoading ? '处理中...' : '导出图片'}
            </Button>
            <Button
              size="sm"
              onClick={() => setShowViewDialog(false)}
              className="gap-1 h-8 text-xs"
              style={{ backgroundColor: '#2b6cb0' }}
            >
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 判断字段是否为诊断类字段（用ICD搜索下拉替代普通文本输入）
function isDiagnosisField(field: DocField): boolean {
  if (field.type !== 'textarea' && field.type !== 'text') return false;
  return /诊断|初步印象|鉴别诊断/.test(field.label);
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

// 判断字段是否为医师类字段（自动渲染为医生下拉选择）
function isDoctorField(field: DocField): boolean {
  if (field.type === 'doctor') return true;
  if (field.type !== 'text') return false;
  // label 关键词匹配（含职称类前缀的医师字段）
  const doctorLabelKws = [
    '医师', '医生', '主任', '经治', '主治', '上级', '值班', '术者',
    '麻醉医师', '医师签名', '主刀',
  ];
  if (doctorLabelKws.some((kw) => field.label.includes(kw))) return true;
  // key 匹配
  if (/(^doctor|^physician|^surgeon|doctor$|physician$|surgeon$)/i.test(field.key)) return true;
  return false;
}

// 判断字段是否需要换行布局（标签独占一行，输入框通栏）
function isStackedField(field: DocField): boolean {
  if (field.fullWidth) return true;
  if (field.type === 'textarea') return true;
  if ((field.span || 1) === 2) return true;
  // 标签超过6个汉字（含标点）则换行
  const labelLen = field.label.replace(/[^\u4e00-\u9fa5]/g, '').length;
  if (labelLen > 6) return true;
  return false;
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
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors relative group"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          <span className="inline-block pr-5 w-full truncate">
            {value ? (
              <span className="text-slate-800">{value}</span>
            ) : (
              <span className="text-slate-400">{placeholder}</span>
            )}
          </span>
          <span
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-sm"
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: '#fef3c7',
              border: '1px solid #f59e0b',
            }}
            title="点击选择"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-2" align="start" side="bottom" sideOffset={2}>
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索科室"
            className="pl-7 h-8 text-sm"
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
                  value === name ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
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
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors relative group"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          <span className="inline-block pr-5 w-full truncate">
            {value ? (
              <span className="text-slate-800">{value}</span>
            ) : (
              <span className="text-slate-400">{placeholder}</span>
            )}
          </span>
          <span
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-sm"
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: '#fef3c7',
              border: '1px solid #f59e0b',
            }}
            title="点击选择"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-2" align="start" side="bottom" sideOffset={2}>
        <div className="relative mb-2">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索医生姓名/科室/职称"
            className="pl-7 h-8 text-sm"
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
                  value === doctor.name ? 'bg-blue-50' : ''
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
                  <span className="text-xs text-blue-600">{doctor.title}</span>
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
  isConsent = false,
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
    ? 'text-red-700 bg-red-50/60 pl-3 border-l-4 border-red-500'
    : isPsychotropic
    ? 'text-pink-700 bg-pink-50/60 pl-3 border-l-4 border-pink-500'
    : 'text-slate-800 pl-2 border-l-[3px] border-[#2b6cb0]';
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
    // 向后兼容：字符串转数组
    if (typeof v === 'string') return v ? [v] : [];
    return v;
  };

  // 找同 section 的签名字段关联日期字段
  const findSignDateField = (sectionFields: DocField[], signField: DocField): DocField | undefined => {
    // 优先找同 section 中的日期字段，且 label 含 '日期' 且未被其他签名字段独占
    const dateFields = sectionFields.filter((f) => f.type === 'date' && f.key !== signField.key);
    if (dateFields.length === 0) return undefined;
    // 如果只有一个日期字段，直接配对
    if (dateFields.length === 1) return dateFields[0];
    // 按 label 相似度匹配
    const signLabel = signField.label.replace(/签名|签字/g, '');
      for (const df of dateFields) {
        const dateLabel = df.label.replace(/日期|时间|时刻/g, '');
      if (dateLabel && signLabel.includes(dateLabel)) return df;
      if (dateLabel && dateLabel.includes(signLabel)) return df;
    }
    return dateFields[0];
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
    // type='doctor' 字段：签名样式（多医生 + 姓名+签名图并排 + 日期在下方）
    if (field.type === 'doctor') {
      const names = getArr(field.key);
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
                minHeight: '48px',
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
                  const sigUrl = getSignatureByName(name, 'doctor');
                  return (
                    <span
                      key={name + '-sig-' + idx}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        maxWidth: '140px',
                        maxHeight: '48px',
                        width: 'auto',
                        height: 'auto',
                      }}
                    >
                      {sigUrl ? (
                        <Image
                          src={sigUrl}
                          alt={`${name}签名`}
                          style={{
                            maxWidth: '100%',
                            maxHeight: '48px',
                            width: 'auto',
                            height: 'auto',
                            objectFit: 'contain',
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
          <div className="flex items-center gap-3 flex-wrap">
            <SignatureSelect
              role="doctor"
              label={field.label}
              values={names}
              onChange={(vals) => updateFieldArray(field.key, vals)}
              editable
              multiple
              variant="text"
              width={160}
            />
          </div>
          {/* 已选签名展示：签名左、日期右，同框分散对齐 */}
          {names.length > 0 && (
            <div className="mt-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', gap: '16px' }}>
              <div style={{ flexShrink: 0, minWidth: 0 }}>
                {renderSignatures()}
              </div>
              {/* 日期时间：右侧对齐 */}
              {dateField && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                    gap: '6px',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`text-xs text-left px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors ${!dateVal ? 'text-slate-400' : 'text-slate-700'}`}
                            style={{ minWidth: '100px', fontFamily: '"SimSun", "宋体", serif' }}
                          >
                            {splitDateTime(dateVal).date || '请选择日期'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                          <Calendar
                            mode="single"
                            selected={dateVal ? new Date(splitDateTime(dateVal).date) : undefined}
                            onSelect={(d) => {
                              if (d) {
                                const { time } = splitDateTime(dateVal);
                                updateField(dateField.key, `${formatDate(d)} ${time || '00:00'}`);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <input
                        type="time"
                        value={splitDateTime(dateVal).time || '00:00'}
                        onChange={(e) => {
                          const { date } = splitDateTime(dateVal);
                          if (date) {
                            updateField(dateField.key, `${date} ${e.target.value}`);
                          } else {
                            updateField(dateField.key, `${formatDate(new Date())} ${e.target.value}`);
                          }
                        }}
                        className="text-xs px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors text-slate-700 w-16"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
                      />
                    </div>
                  </div>
                )}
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
      return (
        <div className="flex-1 w-full">
          <IcdSearchInput
            value={getStr(field.key)}
            onChange={(v) => updateField(field.key, v)}
            placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
            rows={field.type === 'textarea' ? 4 : 1}
            enableNumbering
            className="text-sm doc-emr-icd"
          />
        </div>
      );
    }
    if (field.type === 'surgery') {
      return (
        <div className="flex-1 w-full">
          <SurgerySelect
            value={getStr(field.key)}
            onChange={(s: SurgeryItem | null) =>
              updateField(field.key, s ? s.name : '')
            }
            placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          />
        </div>
      );
    }
    if (field.type === 'exam') {
      const val = formData[field.key] ? getStr(field.key).split('\n').filter(Boolean) : [];
      return (
        <div className="flex-1 w-full">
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
        <div className="flex-1 w-full">
          <DrugSelect
            value={getStr(field.key)}
            onChange={(drug: DrugSpecItem | null) =>
              updateField(field.key, drug ? `${drug.genericName}（${drug.brandName}）${drug.spec}` : '')
            }
            placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
            triggerClassName="border-0 border-b border-slate-300 rounded-none bg-transparent h-7 px-1 text-left justify-start font-normal shadow-none hover:bg-transparent hover:border-slate-400"
          />
        </div>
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
            className="flex-1 w-full text-sm border-0 border-b border-slate-300 rounded-none bg-transparent focus:ring-0 doc-field-select"
            style={{
              fontFamily: '"SimSun", "宋体", serif',
              height: '26px',
              padding: '2px 4px',
              lineHeight: '22px',
              borderBottomColor: '#cbd5e1',
              boxSizing: 'border-box',
              minWidth: '3em',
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
    if (field.type === 'date') {
      const val = getStr(field.key);
      const hasTime = /time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(field.key) || /时间|时刻/.test(field.label);
      const { date: datePart, time: timePart } = splitDateTime(val);
      const dateObj = datePart ? new Date(datePart) : undefined;
      if (!hasTime) {
        // 纯日期字段：只显示日期选择器
        return (
          <div className="flex-1 w-full min-w-0">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={`w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors ${!val ? 'text-slate-400' : 'text-slate-800'}`}
                  style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: '100px' }}
                >
                  <span className="inline-flex items-center gap-1 w-full overflow-hidden">
                    <span className="flex-1 truncate">{datePart || '请选择日期'}</span>
                    <CalendarIcon size={12} className="text-slate-400 flex-shrink-0" />
                  </span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                <Calendar
                  mode="single"
                  selected={dateObj}
                  onSelect={(d) => {
                    if (d) {
                      updateField(field.key, formatDate(d));
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        );
      }
      // 含时间的日期字段：单个 datetime-local 输入
      const dateTimeLocalVal = toDateTimeLocal(val);
      return (
        <div className="flex-1 w-full min-w-0">
          <input
            type="datetime-local"
            value={dateTimeLocalVal}
            onChange={(e) => {
              const v = e.target.value;
              if (v) {
                const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
                if (m) {
                  updateField(field.key, `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`);
                }
              } else {
                updateField(field.key, '');
              }
            }}
            className="w-full h-7 text-sm px-1 bg-transparent border-0 border-b border-slate-300 focus:outline-none focus:border-blue-500 hover:border-slate-400 transition-colors text-slate-800"
            style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: '160px' }}
          />
        </div>
      );
    }
    if (field.type === 'textarea') {
      const isBodyText = /主诉|现病史|既往史|个人史|家族史|婚育史|月经史|生育史|过敏史|用药史|体格检查|专科情况|专科检查|辅助检查|病例特点|拟诊讨论|病程记录|查房记录|护理记录|病情告知|病历摘要|治疗经过|诊疗经过|出院情况|出院医嘱|手术经过|会诊意见|健康教育|护理评估|护理计划|讨论意见|交班小结|阶段小结|康复计划|用药指导|饮食指导|一般检查|系统检查|鉴别诊断|诊疗计划|治疗计划|处理意见|评估|医嘱|报告|死亡|会诊|转科|交接班|随访|营养|疼痛|患者目前病情|目前病情|目前诊断|主要症状|体征|辅助检查结果|拒绝原因|患者声明|患者意见|转科原因|营养评估|疼痛评估|质控|培训记录|会议记录|工作总结|申请|处方|同意书|门诊诊断|诊断|初步诊断|影像检查报告|化验检查结果|其他检查资料|在线评估所见|疗效评估|患者提供资料|目前用药|病程\/症状持续时间|既往诊断/.test(field.label);
      return (
        <Textarea
          value={formData[field.key] || ''}
          onChange={(e) => updateField(field.key, e.target.value)}
          placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          className="w-full text-sm border-0 border-b border-slate-300 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 resize-y doc-field-textarea"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            lineHeight: '1.8',
            minHeight: '60px',
            padding: '4px 0 6px 0',
            borderBottomColor: '#cbd5e1',
            boxSizing: 'border-box',
            textIndent: isBodyText ? '2em' : 0,
          }}
        />
      );
    }
    return (
      <Input
        type={field.type === 'number' ? 'number' : 'text'}
        value={formData[field.key] || ''}
        onChange={(e) => updateField(field.key, e.target.value)}
        placeholder={field.placeholder || '请输入'}
        className="flex-1 w-full text-sm border-0 border-b border-slate-300 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 doc-field-input"
        style={{
          fontFamily: '"SimSun", "宋体", serif',
          height: '26px',
          padding: '2px 4px',
          lineHeight: '22px',
          borderBottomColor: '#cbd5e1',
          boxSizing: 'border-box',
          minWidth: '3em',
        }}
      />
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

  return sections.map((section, si) => {
    const isFirstSectionWithSameName = si === 0 && section.name === templateName;
    const showPatientInfoInSection = si === 0 && section.name === '基本信息' && patientInfoBar && templateId === 9;
    const sectionEn = SECTION_EN_MAP[section.name] || '';
    return (
      <div key={si} className="mb-5" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
        {!isFirstSectionWithSameName && (
          <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '10px', marginTop: '14px' }}>
            <div
              className={`font-bold doc-section-title ${titleClass}`}
              style={{ fontSize: '15px', marginBottom: '2px', textAlign: 'left', letterSpacing: '1px' }}
            >
              {section.name}
            </div>
            {sectionEn && (
              <div
                style={{
                  fontSize: '11px',
                  color: '#475569',
                  fontFamily: "'Times New Roman', Times, serif",
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  textAlign: 'left',
                  marginBottom: '8px',
                  lineHeight: 1.2,
                }}
              >
                {sectionEn}
              </div>
            )}
          </div>
        )}
        {showPatientInfoInSection && (
          <div className="mb-3">
            {patientInfoBar}
          </div>
        )}
      <div className={`grid grid-cols-2 gap-x-4 gap-y-2 ${cardBgClass}`}>
        {section.fields.map((field) => {
          const span = field.span || 1;
          const stacked = isStackedField(field);
          return (
            <div
              key={field.key}
              className={`${span === 2 ? 'col-span-2' : ''} ${field.fullWidth ? 'col-span-2' : ''} ${stacked ? 'flex flex-col gap-1' : 'flex items-baseline'}`}
            >
              {/* doctor 类型字段的 label 由 SignatureSelect 内部渲染，避免重复 */}
              {field.type !== 'doctor' && field.label && (
                <span
                  className={`text-slate-700 break-words text-left flex-shrink-0 font-bold ${stacked || field.fullWidth ? 'text-sm' : ''} ${field.fullWidth ? 'w-full block' : ''}`}
                  style={!stacked && !field.fullWidth ? { width: '120px', paddingRight: '8px', whiteSpace: 'nowrap' } : undefined}
                >
                  {field.label}：
                </span>
              )}
              <div className={stacked ? 'w-full' : 'flex-1 min-w-0 flex items-baseline'}>
                {renderFieldInput(field, section.fields)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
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
      <div key={field.key} className="flex items-start gap-2 py-1 border-b border-slate-200 last:border-0">
        <span className="text-xs text-slate-700 flex-1 leading-relaxed" style={{ whiteSpace: 'nowrap' }}>{field.label}</span>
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
          <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
            {basicSection.name}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {basicSection.fields.map((field) => {
              const span = field.span || 1;
              const isDateTimeField = field.type === 'date' && (
                /time|时间|时刻|startTime|endTime|recordTime|arrivalTime|admissionTime|dischargeTime|operationTime/i.test(field.key) || /时间|时刻/.test(field.label)
              );
              const dateVal = String(formData[field.key] || '');
              const { date: datePart } = splitDateTime(dateVal);
              const dateObj = datePart ? new Date(datePart) : undefined;
              const dateTimeLocalVal = isDateTimeField ? toDateTimeLocal(dateVal) : '';
              return (
                <div
                  key={field.key}
                  className={`flex items-baseline ${span === 2 ? 'col-span-2' : ''}`}
                >
                  <span className="whitespace-nowrap text-slate-700 flex-shrink-0">
                    {field.label}：
                  </span>
                  {field.type === 'textarea' ? (
                    <Textarea
                      value={String(formData[field.key] || '')}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder || '请输入'}
                      className="flex-1 ml-2 min-h-[60px] text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 resize-y"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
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
                        className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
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
                  ) : field.type === 'date' && !isDateTimeField ? (
                    <div className="flex-1 ml-2 min-w-0">
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors ${!dateVal ? 'text-slate-400' : 'text-slate-800'}`}
                            style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: 0 }}
                          >
                            {datePart || '请选择日期'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                          <Calendar
                            mode="single"
                            selected={dateObj}
                            onSelect={(d) => {
                              if (d) {
                                updateField(field.key, formatDate(d));
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  ) : field.type === 'date' && isDateTimeField ? (
                    <div className="flex-1 ml-2 min-w-0">
                      <input
                        type="datetime-local"
                        value={dateTimeLocalVal}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v) {
                            const m2 = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
                            if (m2) {
                              updateField(field.key, `${m2[1]}-${m2[2]}-${m2[3]} ${m2[4]}:${m2[5]}`);
                            }
                          } else {
                            updateField(field.key, '');
                          }
                        }}
                        className="w-full h-7 text-sm px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors text-slate-800"
                        style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: '160px' }}
                      />
                    </div>
                  ) : (
                    <Input
                      type="text"
                      value={formData[field.key] || ''}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder || '请输入'}
                      className="flex-1 ml-2 h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
                      style={{ fontFamily: '"SimSun", "宋体", serif' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-5">
        <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
          三次安全核查
        </div>
        <div className="grid grid-cols-3 gap-3">
          {renderPhaseColumn(phase1, 'bg-blue-600')}
          {renderPhaseColumn(phase2, 'bg-amber-600')}
          {renderPhaseColumn(phase3, 'bg-green-600')}
        </div>
      </div>

      {signSection && (
        <div className="mb-5">
          <div className="font-bold text-slate-800 mb-2 pb-1 border-b border-slate-300" style={{ fontSize: '15px' }}>
            {signSection.name}
          </div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="py-2 px-2 text-xs font-medium text-slate-700 w-[18%] text-center border-b-2 border-slate-400">签名人员</th>
                <th className="py-2 px-2 text-xs font-medium text-blue-700 text-center border-b-2 border-blue-400">麻醉实施前</th>
                <th className="py-2 px-2 text-xs font-medium text-amber-700 text-center border-b-2 border-amber-400">切皮前</th>
                <th className="py-2 px-2 text-xs font-medium text-green-700 text-center border-b-2 border-green-400">离室前</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
                { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
                { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
              ].map((row) => (
                <tr key={row.label} className="border-b border-slate-200 last:border-0">
                  <td className="py-2 px-2 text-xs text-slate-700 font-medium text-center">
                    {row.label}
                  </td>
                  {row.keys.map((key) => (
                    <td key={key} className="py-1 px-2">
                      <Input
                        value={formData[key] || ''}
                        onChange={(e) => updateField(key, e.target.value)}
                        placeholder="签名"
                        className="h-8 text-sm border-0 border-b border-slate-300 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500 text-center"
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
  } = opts;
  const dash = '—';

  // 入院日期格式化：ISO 字符串 → YYYY-MM-DD HH:mm（去掉秒）
  const formattedAdmissionDate = patientAdmissionDate && patientAdmissionDate.includes('T')
    ? formatDateTimeFull(patientAdmissionDate).replace(/:\d{2}$/, '')
    : patientAdmissionDate;

  const fields: { label: string; value: string; isDate: boolean }[] = [
    { label: '姓名', value: patientName, isDate: false },
    { label: '性别', value: patientGender, isDate: false },
    { label: '年龄', value: patientAge, isDate: false },
    { label: '科别', value: patientDepartment, isDate: false },
    { label: '病区', value: patientWard, isDate: false },
    { label: '床号', value: patientBedNo, isDate: false },
    { label: '住院号', value: patientInpatientNo, isDate: false },
    { label: '入院日期', value: formattedAdmissionDate, isDate: true },
  ];
  const cols = 4;
  const cells = fields.map((f) => {
    const valueStyle = f.isDate
      ? 'flex:1;min-width:0;border-bottom:1px solid #94a3b8;text-align:center;padding:0 4px;line-height:1.6;min-height:22px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'
      : 'flex:1;min-width:0;border-bottom:1px solid #94a3b8;text-align:center;padding:0 4px;line-height:1.6;min-height:22px;font-size:12px;word-break:break-all;overflow-wrap:break-word;';
    return `
    <div style="display:flex;align-items:baseline;gap:2px;min-width:0;flex:1 1 calc(25% - 12px);padding:2px 0;">
      <span style="flex-shrink:0;white-space:nowrap;font-size:12px;text-align:left;">${f.label}：</span>
      <span style="${valueStyle}">${f.value || dash}</span>
    </div>
  `;
  }).join('');
  return `
    <div style="margin-top:8px;width:100%;box-sizing:border-box;padding:0 2px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 16px;font-size:12px;font-family:SimSun,'Songti SC',serif;color:#000;line-height:1.6;width:100%;">
        ${cells}
      </div>
    </div>
  `;
}

// 构建A4文档视图HTML（与打印同源，用于查看模式和导出图片）
function buildViewDocumentHtml(
  template: DocTemplate,
  formData: Record<string, string | string[]>,
  doctorName: string,
  doctorSigned: boolean,
  hospitalName: string,
  hospitalEnName: string,
  stamped = false,
  stampUrl = '',
  firstCourseRecord: DocRecord | null = null,
): string {
  const dateField = template.fields.find(
    (f) => f.key === 'issueDate' || f.key === 'visitDate' || f.key === 'admissionDate' || f.key === 'startTime' || f.key === 'noticeDateTime'
  );
  const dateVal = dateField ? String(formData[dateField.key] || '') : '';
  const signDateStr = formatDateTimeFull(dateVal || formatDateTime(new Date()));

  const isNarcotic = template.id === 54;
  const isPsychotropic = template.id === 55;

  const titleColor = isNarcotic ? '#b91c1c' : isPsychotropic ? '#be185d' : '#000';

  const subtitleHtml = isNarcotic
    ? `<div style="text-align:center;color:#dc2626;font-size:13px;font-weight:bold;margin-top:4px;">麻醉药品专用处方 处方编号：${formData.prescriptionNo || '____________'}</div>`
    : isPsychotropic
    ? `<div style="text-align:center;color:#db2777;font-size:13px;font-weight:bold;margin-top:4px;">${formData.psychotropicCategory || '精神药品'}专用处方 处方编号：${formData.prescriptionNo || '____________'}</div>`
    : `<div style="text-align:center;color:#666;font-size:12px;margin-bottom:12px;">${template.desc}</div>`;

  const cornerBadge = isNarcotic
    ? '<div style="position:absolute;top:20px;right:20px;width:48px;height:48px;border:3px solid #dc2626;color:#dc2626;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold;font-family:SimSun,serif;">麻</div>'
    : isPsychotropic
    ? `<div style="position:absolute;top:20px;right:20px;min-width:48px;height:48px;border:3px solid ${formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#f472b6'};color:${formData.psychotropicCategory?.includes('第一类') ? '#db2777' : '#ec4899'};display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;padding:0 8px;font-family:SimSun,serif;">${formData.psychotropicCategory?.includes('第一类') ? '精一' : '精二'}</div>`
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
    ? `${Array.isArray(formData.age) ? formData.age.join('') : formData.age}岁`
    : '';
  const patientDepartment = String(formData.department || formData.dept || '');
  const patientWard = String(formData.ward || '');
  const patientBedNo = String(formData.bedNo || '');
  const patientInpatientNo = String(formData.inpatientNo || formData.patientNo || '');
  const patientAdmissionDate = String(formData.admissionDate || '');
  const hasPatientInfo = !!(patientName || patientWard || patientInpatientNo);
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
      })
    : '';
  const sections = buildPrintSections(template, formData, '');
  const viewStyles = `
    ${PRINT_HEADER_CSS}
    @page {
      size: A4 portrait;
      margin: 0 0 15mm 0;
      @bottom-center {
        content: "第 " counter(page) " 页";
        font-size: 10pt;
        color: #666;
        font-family: SimSun, serif;
      }
    }
    table { table-layout: fixed; width: 100%; border-collapse: collapse; }
    th, td { text-align: center; vertical-align: middle; word-break: break-all; overflow-wrap: break-word; padding: 4px 6px; }
    .section-title {
      font-weight: 700;
      font-size: 16px;
      margin: 16px 0 8px;
      padding: 0;
      border: none;
      page-break-after: avoid;
      break-after: avoid;
      color: #000;
      letter-spacing: 1px;
      text-align: left;
    }
    .consent-doc .section-title { text-align: left; font-size: 16px; letter-spacing: 2px; margin-top: 14px; margin-bottom: 4px; border-top: 1px solid #cbd5e1; padding-top: 10px; }
    .consent-doc .section-body + .section-title { margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 10px; }
    .consent-doc .sign-grid th,
    .consent-doc .sign-grid td { text-align: center; vertical-align: middle; }
    .print-section-narcotic .section-title { color: #000; }
    .print-section-psychotropic .section-title { color: #000; }
    .section-body {
      padding: 4px 0 12px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .form-row {
      display: flex;
      align-items: flex-end;
      margin: 6px 0;
      page-break-inside: auto;
      break-inside: avoid;
    }
    .form-row.full { margin: 8px 0; }
    .form-label {
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
      line-height: 26px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
    }
    .form-value {
      flex: 1;
      border-bottom: 1px solid #000;
      margin: 0 4px 0 6px;
      min-height: 26px;
      line-height: 26px;
      padding: 0 2px;
      word-break: break-all;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      display: inline-block;
      vertical-align: bottom;
    }
    .form-value:empty::after { content: ''; }
    .form-row.full .form-value {
      border-bottom: 1px solid #000;
      border-top: none;
      border-left: none;
      border-right: none;
      padding: 4px 2px 8px;
      background: #fff;
      min-height: 60px;
      line-height: 1.8;
      white-space: pre-wrap;
      display: block;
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
      max-height: 40px;
      max-width: 120px;
      width: auto;
      height: auto;
      object-fit: contain;
      background: transparent;
      display: block;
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
      break-inside: avoid;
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
      max-height: 40px;
      max-width: 120px;
      width: auto;
      height: auto;
      object-fit: contain;
      background: transparent;
      display: block;
    }
    /* 两行签名布局：第1行 固定宽度标签 + 签名区（横线+姓名+签名图）；第2行 同宽标签 + 日期横线（左端对齐） */
    .sign-block {
      margin-top: 36px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      page-break-inside: avoid;
      break-inside: avoid;
      position: relative;
      width: 100%;
    }
    .sign-block-inner {
      display: flex;
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
      width: 100%;
      position: relative;
      z-index: 1;
      gap: 40px;
    }
    .sign-line-item {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      flex: 1;
    }
    .sign-label {
      width: 80px;
      flex-shrink: 0;
      font-weight: 500;
      color: #000;
      text-align: left;
      white-space: nowrap;
      line-height: 1;
      padding-bottom: 2px;
    }
    .sign-names {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
      padding-left: 4px;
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
      display: flex;
      align-items: flex-end;
      justify-content: center;
      height: 36px;
      flex: 1;
      min-width: 180px;
      overflow: visible;
      position: relative;
      border-bottom: 1px solid #000;
      padding-bottom: 2px;
    }
    .sign-img {
      max-width: 120px;
      max-height: 40px;
      width: auto;
      height: auto;
      object-fit: contain;
      opacity: 0.9;
      display: block;
      background: transparent;
      position: absolute;
      left: 50%;
      bottom: 4px;
      transform: translateX(-50%);
      z-index: 2;
    }
    .sign-text {
      font-family: 'Ma Shan Zheng', KaiTi, 楷体, cursive;
      font-weight: bold;
      font-size: 16px;
      color: #000;
    }
    .sign-date-line {
      display: flex;
      align-items: flex-end;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      font-weight: normal;
      flex-shrink: 0;
    }
    .sign-date-label {
      width: 80px;
      flex-shrink: 0;
      color: #000;
      font-weight: normal;
      text-align: left;
      white-space: nowrap;
      line-height: 1;
      padding-bottom: 2px;
    }
    .sign-date-val {
      flex: 1;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #000;
      white-space: nowrap;
      font-weight: normal;
      min-width: 180px;
      border-bottom: 1px solid #000;
      padding-bottom: 2px;
      text-align: center;
    }

  `;

  const signFields = template.fields.filter(
    (f: DocField) => f.type === 'doctor' || f.label.includes('签名')
  );

  let signatureAreaHtml: string;
  if (signFields.length > 0) {
    const signBlocksHtml = signFields.map((f: DocField) => {
      const rawVal = formData[f.key];
      const names: string[] = rawVal
        ? (Array.isArray(rawVal) ? rawVal : [rawVal])
        : [];
      // 第1行：标签 + 打印体姓名 + 紧跟其后的签名图
      const namesHtml = names.length > 0
        ? names.map((n, i) => i > 0 ? `<span class="sign-sep">/</span><span class="sign-name">${n}</span>` : `<span class="sign-name">${n}</span>`).join('')
        : '';
      const sigsHtml = names.length > 0
        ? names.map((name) => {
            const imgUrl = getSignatureByName(name, 'doctor');
            return `<span class="sign-img-wrap">${imgUrl ? `<img src="${imgUrl}" alt="${name}签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${name}</span>` : `<span class="sign-text">${name}</span>`}</span>`;
          }).join('')
        : '';
      return `<div class="sign-block">
        <div class="sign-block-inner">
          <div class="sign-line-item">
            <span class="sign-label">${f.label}：</span>
            <span class="sign-names">${namesHtml}</span>
            ${sigsHtml}
          </div>
          <div class="sign-date-line">
            <span class="sign-date-label">日期：</span>
            <span class="sign-date-val">${signDateStr}</span>
          </div>
        </div>
      </div>`;
    }).join('');
    signatureAreaHtml = signBlocksHtml;
  } else {
    signatureAreaHtml = `<div class="sign-block">
        <div class="sign-block-inner">
          <div class="sign-line-item">
            <span class="sign-label">医师签名：</span>
            <span class="sign-names">
              <span class="sign-name">${doctorName || ''}</span>
            </span>
            <span class="sign-img-wrap">
              ${signatureImgUrl
                ? `<img src="${signatureImgUrl}" alt="医师签名" class="sign-img" onerror="this.style.display='none';var fb=this.nextElementSibling;if(fb){fb.style.display='inline';}"/><span class="sign-img-fallback" style="display:none;font-family:'Ma Shan Zheng',KaiTi,'楷体',cursive;font-weight:bold;font-size:14px;color:#000;">${doctorName || ''}</span>`
                : ''}
            </span>
          </div>
          <div class="sign-date-line">
            <span class="sign-date-label">日期：</span>
            <span class="sign-date-val">${signDateStr}</span>
          </div>
        </div>
      </div>`;
  }

  const emblemUrl = new URL(nailongEmblem, window.location.href).href;

  // 构建表头 HTML
  let headerHtml: string;


  // 统一表头：使用 buildPrintHeaderHtml 共享工具（整体水平居中 + 中英文等宽 justify + 标题在横线上方）
  headerHtml = buildPrintHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEn: hospitalEnName,
    title: template.name,
    titleEn: getSectionEnglish(template.name),
    cnFontSize: 24,
    enFontSize: 13,
    titleFontSize: 20,
    cnLetterSpacing: '3px',
    enLetterSpacing: '1.5px',
    titleLetterSpacing: '0.15em',
    hospitalBlockWidth: 420,
    titleMarginTop: 10,
    titleMarginBottom: 6,
    showDivider: true,
    dividerWidth: '2px',
    titleFontFamily: `SimHei, 'Microsoft YaHei', sans-serif`,
    bottomInfoHtml: patientRowHtml,
  });
  // 麻醉/精神药品处方标题上色
  if (titleColor !== '#000') {
    headerHtml = headerHtml.replace(
      'class="print-title"',
      `class="print-title" style="color:${titleColor};"`
    );
  }

  return `
    <style>
      ${viewStyles}
      * { background: #fff !important; color: #000 !important; }
    </style>
    <div class="a4-doc-content${isConsent ? ' consent-doc' : ''}" style="position:relative;padding:56px 60px 40px;box-sizing:border-box;min-height:100%;background:#fff !important;font-family:SimSun,'Songti SC',serif;color:#000 !important;">
      ${stamped && stampUrl ? `<img src="${stampUrl}" alt="医院公章" style="position:absolute;right:40px;top:60px;width:110px;height:110px;z-index:10;opacity:0.85;pointer-events:none;object-fit:contain;transform:rotate(-15deg);" />` : ''}
      ${cornerBadge}
      ${headerHtml}
      ${isConsent ? subtitleHtml : ''}
      ${firstCourseRecord ? `<div style="margin: 8px 0 16px; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 4px; background: #f8fafc; page-break-inside: avoid; break-inside: avoid;">
        <div style="font-weight: 600; font-size: 14px; margin-bottom: 6px; color: #334155;">首次病程记录</div>
        <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">记录时间：${firstCourseRecord.createdAt ? new Date(firstCourseRecord.createdAt).toLocaleString('zh-CN') : '—'}</div>
        <div style="font-size: 13px; color: #1e293b; line-height: 1.6; white-space: pre-wrap;">${(firstCourseRecord.formData?.caseFeature || '').toString().slice(0, 500)}${(firstCourseRecord.formData?.caseFeature || '').toString().length > 500 ? '...' : ''}</div>
      </div>` : (template.id === 17 ? `<div style="margin: 8px 0 16px; padding: 12px 14px; border: 1px dashed #f59e0b; border-radius: 4px; background: #fffbeb; page-break-inside: avoid;">
        <div style="font-size: 13px; color: #b45309; font-weight: 500;">首次病程记录未完成</div>
      </div>` : '')}
      ${sections}
      ${signatureAreaHtml}
    </div>
    <script>
    (function() {
      function matchEn() {
        var titles = document.querySelectorAll('.section-title');
        titles.forEach(function(title) {
          var en = title.nextElementSibling;
          if (!en || !en.classList.contains('section-title-en')) return;
          var targetW = title.offsetWidth;
          en.style.letterSpacing = '0';
          en.style.transform = 'none';
          var enW = en.offsetWidth;
          var text = en.textContent || '';
          var gaps = text.length - 1;
          var fontSize = parseFloat(window.getComputedStyle(en).fontSize) || 11;
          var maxLs = 0.12 * fontSize;
          if (gaps > 0 && enW > 0 && targetW > 0) {
            var diff = targetW - enW;
            var ls = diff / gaps;
            if (ls <= maxLs) {
              en.style.letterSpacing = ls + 'px';
            } else {
              en.style.letterSpacing = maxLs + 'px';
              // re-measure with max letter-spacing
              var newW = en.offsetWidth;
              var scale = targetW / newW;
              en.style.transform = 'scaleX(' + scale + ')';
              en.style.transformOrigin = 'left';
            }
          }
        });
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(matchEn);
      } else {
        matchEn();
      }
      // Also run on next frame in case fonts are already loaded but layout not settled
      requestAnimationFrame(function() { setTimeout(matchEn, 0); });
    })();
    </script>
  `;
}

const SECTION_ENGLISH_MAP: Record<string, string> = {
  '基本信息': 'Basic Information',
  '主诉': 'Chief Complaint',
  '现病史': 'History of Present Illness',
  '既往史': 'Past Medical History',
  '个人史': 'Personal History',
  '家族史': 'Family History',
  '月经史': 'Menstrual History',
  '婚育史': 'Obstetrical History',
  '体格检查': 'Physical Examination',
  '专科检查': 'Specialist Examination',
  '辅助检查': 'Auxiliary Examination',
  '实验室检查': 'Laboratory Examination',
  '影像学检查': 'Imaging Examination',
  '初步诊断': 'Preliminary Diagnosis',
  '诊断': 'Diagnosis',
  '入院诊断': 'Admission Diagnosis',
  '出院诊断': 'Discharge Diagnosis',
  '诊疗计划': 'Treatment Plan',
  '治疗计划': 'Treatment Plan',
  '处理意见': 'Treatment Advice',
  '手术记录': 'Operation Record',
  '手术名称': 'Operation Name',
  '麻醉记录': 'Anesthesia Record',
  '麻醉方式': 'Anesthesia Method',
  '术前小结': 'Preoperative Summary',
  '术前诊断': 'Preoperative Diagnosis',
  '术后诊断': 'Postoperative Diagnosis',
  '会诊单': 'Consultation Note',
  '会诊意见': 'Consultation Opinion',
  '转诊单': 'Referral Note',
  '转诊原因': 'Reason for Referral',
  '知情同意书': 'Informed Consent Form',
  '门诊病历': 'Outpatient Medical Record',
  '住院证': 'Admission Certificate',
  '日常病程记录': 'Daily Progress Note',
  '首次病程记录': 'First Progress Note',
  '入院记录': 'Admission Note',
  '出院记录': 'Discharge Summary',
  '死亡记录': 'Death Record',
  '病例讨论': 'Case Discussion',
  '讨论意见': 'Discussion Opinion',
  '医师查房': 'Physician Ward Round',
  '上级医师查房记录': 'Senior Physician Ward Round Note',
  '交接记录': 'Handover Note',
  '交班记录': 'Shift Handover Note',
  '接班记录': 'Shift Takeover Note',
  '转科记录': 'Transfer Note',
  '转入记录': 'Transfer In Note',
  '转出记录': 'Transfer Out Note',
  'LEEP刀门诊手术记录': 'LEEP Outpatient Operation Record',
  '签名': 'Signature',
  '三方签名': 'Tripartite Signature',
  '第一次核查': 'First Verification',
  '第二次核查': 'Second Verification',
  '第三次核查': 'Third Verification',
  '三次安全核查': 'Three Safety Verifications',
  '病情信息': 'Condition Information',
  '病情告知': 'Condition Notification',
  '拒绝治疗后果': 'Consequences of Refusing Treatment',
  '目前诊断和病情严重程度': 'Current Diagnosis and Severity',
  '医师建议的治疗方案及其必要性和预期效果': 'Recommended Treatment Plan and Its Necessity and Expected Outcome',
  '病情加重/恶化': 'Condition Worsening/Aggravation',
  '并发症发生/加重': 'Complications Occurrence/Aggravation',
  '手术/治疗窗口期丧失': 'Loss of Surgical/Treatment Window',
  '签字确认': 'Signature Confirmation',
  '医师信息': 'Physician Information',
  '替代方案': 'Alternatives',
  '知情同意': 'Informed Consent',
  '自费项目说明': 'Self-Pay Item Description',
  '自费项目明细': 'Self-Pay Item Details',
  '患者/家属意见': 'Patient/Family Opinion',
};

const getSectionEnglish = (name: string): string => {
  if (SECTION_ENGLISH_MAP[name]) return SECTION_ENGLISH_MAP[name];
  const directMatch = Object.keys(SECTION_ENGLISH_MAP).find(
    (k) => name.includes(k) || k.includes(name)
  );
  return directMatch ? SECTION_ENGLISH_MAP[directMatch] : '';
};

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

  // 获取打印值：日期字段格式化
  const getPrintValue = (field: DocField): string => {
    const raw = formData[field.key];
    const val = Array.isArray(raw) ? raw.join('、') : (raw || '');
    if (field.type === 'date' && val) {
      // 纯日期字段按 yyyy-MM-dd 展示
      const d = new Date(val);
      if (!isNaN(d.getTime()) && !/\d+:\d+/.test(val)) {
        return formatDate(d);
      }
      return formatDateTimeFull(val).replace(/:\d{2}$/, '');
    }
    // 字段 key 含 Date/Time/date/time 且值是 ISO 日期格式，格式化为 YYYY-MM-DD HH:mm
    if (val && /Date|Time|date|time/.test(field.key) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(val)) {
      const formatted = formatDateTimeFull(val);
      // 去掉秒
      return formatted.replace(/:\d{2}$/, '');
    }
    return val;
  };

  const isSignField = (f: DocField): boolean =>
    f.type === 'doctor' || f.label.includes('签名');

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

  return sections
    .map((section, si) => {
      const rows = section.fields
        .filter((f) => !isSignField(f))
        .map((field) => {
        const span = field.span || 1;
        const value = getPrintValue(field);
        const isLong = field.type === 'textarea' || span === 2 || field.fullWidth;
        if (isLong) {
          return `<div class="form-row full">
            <span class="form-label">${field.label}：</span>
            <span class="form-value">${value || ''}</span>
          </div>`;
        }
        return null;
      }).filter(Boolean);

      const shortFields = section.fields.filter(
        (f) => f.type !== 'textarea' && (f.span || 1) === 1 && !f.fullWidth && !isSignField(f)
      );
      const shortRows: string[] = [];
      for (let i = 0; i < shortFields.length; i += 2) {
        const a = shortFields[i];
        const b = shortFields[i + 1];
        if (!b) {
          shortRows.push(`<div class="form-row">
            <span class="form-label">${a.label}：</span>
            <span class="form-value">${getPrintValue(a)}</span>
          </div>`);
        } else {
          shortRows.push(`<div class="grid-row grid-2">
            <div class="form-row">
              <span class="form-label">${a.label}：</span>
              <span class="form-value">${getPrintValue(a)}</span>
            </div>
            <div class="form-row">
              <span class="form-label">${b.label}：</span>
              <span class="form-value">${getPrintValue(b)}</span>
            </div>
          </div>`);
        }
      }

      const isFirstSameName = si === 0 && section.name === template.name;
      // 去掉序号前缀（一、二、1. 2、等）
      const titleText = section.name.replace(/^[一二三四五六七八九十百]+、|^\d+\.\s+|^\d+、/, '').trim();
      const enTitle = getSectionEnglish(section.name);
      const enTitleHtml = enTitle
        ? `<div class="section-title-en" style="font-size:11px;font-style:normal;color:#475569;letter-spacing:0;margin-top:2px;margin-bottom:6px;text-align:left;display:inline-block;white-space:nowrap;line-height:1.2;font-family:'Times New Roman',Times,serif;text-transform:uppercase;transform-origin:left;">${enTitle.toUpperCase()}</div>`
        : '';
      return `
        ${isFirstSameName ? '' : `<div class="section-title ${sectionBodyClass}">${titleText}</div>${enTitleHtml}`}
        <div class="section-body ${sectionBodyClass}">
          ${shortRows.join('')}
          ${rows.join('')}
        </div>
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
      (f) => f.type !== 'textarea' && (f.span || 1) === 1
    );
    const longFields = basicSection.fields.filter(
      (f) => f.type === 'textarea' || (f.span || 1) === 2
    );
    const shortRows: string[] = [];
    for (let i = 0; i < shortFields.length; i += 2) {
      const a = shortFields[i];
      const b = shortFields[i + 1];
      if (!b) {
        shortRows.push(`<div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${String(formData[a.key] || '')}</span></div>`);
      } else {
        shortRows.push(`<div class="grid-row grid-2"><div class="form-row"><span class="form-label">${a.label}：</span><span class="form-value">${String(formData[a.key] || '')}</span></div><div class="form-row"><span class="form-label">${b.label}：</span><span class="form-value">${String(formData[b.key] || '')}</span></div></div>`);
      }
    }
    const longRows = longFields.map((f) =>
      `<div class="form-row full"><span class="form-label">${f.label}：</span><span class="form-value">${String(formData[f.key] || '')}</span></div>`
    ).join('');
    basicHtml = `<div class="section-title">基本信息</div>${shortRows.join('')}${longRows}`;
  }

  const renderPhaseCol = (phase: { name: string; fields: DocField[] } | undefined, headerBg: string): string => {
    if (!phase) return '<div></div>';
    const rows = phase.fields.map((f) => {
      const val = String(formData[f.key] || '');
      const isGood = val && val !== '有误' && val !== '未执行' && val !== '未签署' && val !== '未完成' && val !== '不合格' && val !== '不齐全' && val !== '未建立';
      return `<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid #000;font-size:12px;">
        <span style="flex:1;color:#000;">${f.label}</span>
        <span style="flex-shrink:0;margin-left:8px;text-align:right;max-width:45%;word-break:break-all;color:#000;">${val || '-'}</span>
      </div>`;
    }).join('');
    return `<div style="background:#fafafa;display:flex;flex-direction:column;page-break-inside:avoid;">
      <div style="color:#000;text-align:center;padding:6px 8px;font-weight:bold;font-size:13px;border-bottom:2px solid #000;">${phase.name}</div>
      <div style="padding:6px 8px;">${rows}</div>
    </div>`;
  };

  const signRows = [
    { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
    { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
    { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
  ].map((row) => `<tr style="border-bottom:1px solid #000;">
    <td style="padding:8px;text-align:center;font-size:13px;font-weight:bold;width:18%;">${row.label}</td>
    ${row.keys.map((key) => `<td style="padding:8px;height:40px;font-size:13px;text-align:center;">${String(formData[key] || '')}</td>`).join('')}
  </tr>`).join('');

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
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:6px;page-break-inside:avoid;">
      ${renderPhaseCol(phase1, '#2563eb')}
      ${renderPhaseCol(phase2, '#d97706')}
      ${renderPhaseCol(phase3, '#059669')}
    </div>
    ${signTable}
  `;
}
