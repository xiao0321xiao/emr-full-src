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
  Quote,
  Calendar as CalendarIcon,
  RotateCcw,
  Search,
  Eye,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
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
import { useEmrPatient } from './EmrPatientContext';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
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
  return `${datePart} ${h}:${min}`;
};

const splitDateTime = (dtStr: string): { date: string; time: string } => {
  if (!dtStr) return { date: '', time: '' };
  const parts = dtStr.trim().split(/\s+/);
  return {
    date: parts[0] || '',
    time: parts[1] || '00:00',
  };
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
  if (!dtStr) return '';
  const { date, time } = splitDateTime(dtStr);
  const cnDate = formatChineseDate(date);
  if (!time || time === '00:00') return cnDate;
  const [h, min] = time.split(':');
  return `${cnDate} ${h}时${min || '00'}分`;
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

// 医院表头：湘雅二样式（左缘竖排院名+院徽）+ 中间大标题 + 右上页码
// 知情同意书样式：院徽+院名居中+标题居中
function HospitalHeader({
  hospitalName,
  hospitalEnName,
  title,
  titleColor = '#000',
  layout = 'left-vertical',
  pageNum = 1,
  patientInfo,
}: {
  hospitalName: string;
  hospitalEnName: string;
  title: string;
  titleColor?: string;
  layout?: 'left-vertical' | 'center';
  pageNum?: number;
  patientInfo?: {
    ward?: string;
    bedNo?: string;
    inpatientNo?: string;
    patientName?: string;
    gender?: string;
    age?: string;
  };
}) {
  const chineseRef = useRef<HTMLDivElement>(null);
  const [chineseHeight, setChineseHeight] = useState<number>(0);

  // 测量竖排中文名高度，用于让英文名等宽（竖排时 width 对应横排的 height）
  useEffect(() => {
    if (!chineseRef.current) return;
    const measure = () => {
      const el = chineseRef.current;
      if (!el) return;
      // 竖排时，中文名的 "宽度" 是 offsetHeight
      const h = el.offsetHeight || 0;
      if (h > 0) setChineseHeight(h);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(chineseRef.current);
    return () => ro.disconnect();
  }, [hospitalName, layout]);

  if (layout === 'center') {
    // 居中布局：知情同意书等
    const enRef = useRef<HTMLDivElement>(null);
    const [cnWidth, setCnWidth] = useState<number>(0);

    useEffect(() => {
      if (!chineseRef.current) return;
      const measure = () => {
        const w = chineseRef.current?.offsetWidth || 0;
        if (w > 0) setCnWidth(w);
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(chineseRef.current);
      return () => ro.disconnect();
    }, [hospitalName]);

    return (
      <div className="mb-4">
        <div className="flex items-center justify-center gap-3">
          <Image
            src={nailongEmblem}
            alt="医院院徽"
            className="rounded-full object-cover flex-shrink-0"
            style={{ height: '52px', width: '52px' }}
          />
          <div style={{ textAlign: 'center' }}>
            <div
              ref={chineseRef}
              className="font-bold text-slate-800 inline-block"
              style={{
                fontSize: '22px',
                letterSpacing: '3px',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
              }}
            >
              {hospitalName}
            </div>
            <div
              className="text-slate-500 mx-auto"
              ref={enRef}
              style={{
                fontSize: '11px',
                marginTop: '5px',
                fontFamily: 'Georgia, "Times New Roman", serif',
                whiteSpace: 'nowrap',
                width: cnWidth > 0 ? `${cnWidth}px` : 'auto',
                textAlign: 'justify',
                textAlignLast: 'justify',
                letterSpacing: '0.5px',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: '100%',
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                }}
              >
                {hospitalEnName}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // left-vertical 布局：湘雅二病程记录样式
  // 左缘：院徽 + 竖排院名（中文在上，英文在下）
  // 中间：大标题
  // 右上：页码
  // 标题下方：患者信息行（上下横线）
  return (
    <div className="relative mb-2" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
      {/* 右上角页码 */}
      <div
        className="absolute top-0 right-0 text-slate-700"
        style={{
          fontSize: '13px',
          fontFamily: 'SimSun, "宋体", serif',
        }}
      >
        第 {pageNum} 页
      </div>

      {/* 左侧竖排院名 + 院徽 */}
      <div
        className="absolute left-0 top-0 flex flex-col items-center"
        style={{ height: '90px', gap: '4px' }}
      >
        {/* 院徽 */}
        <div className="flex-shrink-0" style={{ paddingTop: '4px' }}>
          <Image
            src={nailongEmblem}
            alt="医院院徽"
            className="rounded-full object-cover"
            style={{ height: '36px', width: '36px' }}
          />
        </div>
        {/* 竖排院名：中文 + 英文并列竖排，高度一致 */}
        <div
          className="flex items-start justify-center"
          style={{ writingMode: 'vertical-rl', textOrientation: 'upright', height: chineseHeight > 0 ? `${chineseHeight}px` : '60px' }}
        >
          {/* 中文名（竖排） */}
          <div
            ref={chineseRef}
            className="font-bold text-slate-800"
            style={{
              fontSize: '18px',
              letterSpacing: '3px',
              lineHeight: 1.2,
              fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
              whiteSpace: 'nowrap',
              height: 'auto',
            }}
          >
            {hospitalName}
          </div>
          {/* 英文名（竖排，用 transform 拉伸使总高度 = 中文名高度） */}
          <div
            className="text-slate-600"
            style={{
              fontSize: '9px',
              fontFamily: 'Georgia, "Times New Roman", serif',
              letterSpacing: '0.5px',
              lineHeight: 1.15,
              whiteSpace: 'nowrap',
              // 用 transform scaleY 拉伸英文名使其高度匹配中文名
              transformOrigin: 'top center',
              transform: chineseHeight > 0
                ? `scaleY(${chineseHeight / Math.max(12, hospitalEnName.length * 11)})`
                : 'none',
              marginRight: '4px',
            }}
          >
            {hospitalEnName}
          </div>
        </div>
      </div>

      {/* 中间标题区 */}
      <div
        className="flex flex-col items-center justify-center"
        style={{ minHeight: '90px', marginLeft: '80px', marginRight: '60px' }}
      >
        <div
          className="font-bold text-center"
          style={{
            fontSize: '22px',
            letterSpacing: '6px',
            lineHeight: 1.3,
            color: titleColor,
            fontFamily: 'SimHei, "Microsoft YaHei", sans-serif',
            paddingTop: '18px',
            paddingBottom: '4px',
          }}
        >
          {title}
        </div>
      </div>

      {/* 患者信息行（上下横线） */}
      {patientInfo && (
        <div
          className="mt-1"
          style={{
            borderTop: '1px solid #1a1a1a',
            borderBottom: '1px solid #1a1a1a',
            padding: '5px 0',
            marginLeft: '80px',
            marginRight: '0',
          }}
        >
          <div
            className="flex items-center justify-between flex-wrap"
            style={{
              fontSize: '12px',
              fontFamily: 'SimSun, "宋体", serif',
              color: '#1a1a1a',
              gap: '6px 12px',
            }}
          >
            {/* 左侧：姓名、性别、年龄 */}
            <div className="flex items-center gap-3 flex-wrap">
              <PatientInfoItem label="姓名" value={patientInfo.patientName} />
              <PatientInfoItem label="性别" value={patientInfo.gender} />
              <PatientInfoItem label="年龄" value={patientInfo.age ? `${patientInfo.age}岁` : ''} />
            </div>
            {/* 右侧：病区、床号、住院号 */}
            <div className="flex items-center gap-3 flex-wrap">
              <PatientInfoItem label="病区" value={patientInfo.ward} />
              <PatientInfoItem label="床号" value={patientInfo.bedNo} />
              <PatientInfoItem label="住院号" value={patientInfo.inpatientNo} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PatientInfoItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center" style={{ minWidth: 0 }}>
      <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>{label}：</span>
      <span
        style={{
          minWidth: '3em',
          borderBottom: '1px solid #1a1a1a',
          padding: '0 2px',
          lineHeight: '1.4',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          flexShrink: 1,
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
  const a4ContentRef = useRef<HTMLDivElement>(null);
  const [a4Scale, setA4Scale] = useState(1);

  useEffect(() => {
    if (!showViewDialog) return;
    // 计算 A4 缩放比例：使 A4 内容适配弹窗高度
    const calcScale = () => {
      const vh = window.innerHeight;
      const maxHeight = vh - 80;
      // A4 比例：210 × 297mm，按高度适配
      const a4HeightPx = 1123; // 297mm @ 96dpi 近似值，用比例即可
      const a4WidthPx = 794;  // 210mm
      const scale = maxHeight / a4HeightPx;
      setA4Scale(Math.min(scale, 1));
    };
    calcScale();
    window.addEventListener('resize', calcScale);
    return () => window.removeEventListener('resize', calcScale);
  }, [showViewDialog]);

  const template = docTemplates.find(
    (t: DocTemplate) => t.id === Number(docId)
  );

  const [record, setRecord] = useState<DocRecord | null>(null);
  const [recordLoading, setRecordLoading] = useState<boolean>(true);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<DocRecord[]>([]);
  const [contextPatient, setContextPatient] = useEmrPatient();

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
            // 如果记录有关联患者，同步到 context
            if (existing.patientId && contextPatient?.id !== existing.patientId) {
              if (!contextPatient) {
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
      template.fields.forEach((f: DocField) => {
        if (f.type === 'date' && !newRec.formData[f.key]) {
          newRec.formData[f.key] = dateTimeNow;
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
        };
      }
      setRecord(newRec);
      setRecordLoading(false);
    }

    loadRecord();
    return () => { cancelled = true; };
  }, [template, recordId]);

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

  const isLiRenjie = (patient: Patient): boolean => {
    return (
      patient.name === '李仁杰' ||
      patient.patientNo === 'MZ202610242199'
    );
  };

  const LI_RENJIE_INPATIENT_INFO: Record<string, string> = {
    patientName: '李仁杰',
    gender: '男',
    age: '15',
    inpatientNo: 'ZY0978545449',
    bedNo: '005',
    department: '精神心理科',
    ward: '一病区',
    admissionDate: '2026-11-03',
    doctorName: '乐可',
    attendingDoctor: '乐可',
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
      };
      // 新建草稿且患者为李仁杰时，自动预填充住院相关字段
      const isNewDraft =
        prev.status === 'draft' && Object.keys(prev.formData).length === 0;
      if (isNewDraft && isLiRenjie(patient) && template) {
        const templateKeys = new Set(template.fields.map((f: DocField) => f.key));
        for (const [key, value] of Object.entries(LI_RENJIE_INPATIENT_INFO)) {
          if (templateKeys.has(key)) {
            baseFormData[key] = value;
          }
        }
      }
      return {
        ...prev,
        patientId: patient.id,
        patientName: patient.name,
        formData: baseFormData,
      };
    });
  };

  const handleSave = async (status: DocRecord['status'] = 'draft') => {
    if (!record) return;
    // 只升级状态，不降级（draft < saved < pending_review < qc_pending < qc_done）
    const currentLevel = STATUS_LEVELS[record.status];
    const targetLevel = STATUS_LEVELS[status];
    const finalStatus = targetLevel > currentLevel ? status : record.status;
    const toSave = { ...record, status: finalStatus };
    try {
      const saved = await saveDocRecord(toSave);
      setRecord(saved);
    } catch {
      setRecord(toSave);
    }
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
      setRecord(saved);
    } catch {
      setRecord(toSave);
    }
    toast.success('已撤回，可重新编辑');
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

  const handlePrint = () => {
    if (!contextPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (!printRef.current || !record) return;
    const title = template.name;
    const win = window.open('', '_blank');
    if (!win) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }

    const docHtml = buildViewDocumentHtml(
      template,
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
    );

    win.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        html, body { margin: 0; padding: 0; width: 210mm; min-height: 297mm; }
        body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.6; color: #1a1a1a; background: #fff; }
        * { box-sizing: border-box; }
      </style></head><body>
      ${docHtml}
      <script>window.onload = function() { setTimeout(function() { window.print(); }, 300); }</script>
      </body></html>
    `);
    win.document.close();
  };

  const handleExportImage = () => {
    if (!contextPatient) {
      toast.info('请先选择患者');
      return;
    }
    if (!record) return;

    // 构建导出用的隐藏容器（与打印/查看同源，同一套HTML渲染逻辑）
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
      record.formData,
      record.doctorName || '',
      record.doctorSigned || false,
      hospitalName,
      hospitalEnName,
    );
    document.body.appendChild(exportContainer);

    import('@client/src/utils/export-a4-image')
      .then(({ exportA4PagedImages }) => {
        exportA4PagedImages(exportContainer, {
          fileName: template.name,
        })
          .catch(() => {})
          .finally(() => {
            document.body.removeChild(exportContainer);
          });
      })
      .catch(() => {
        document.body.removeChild(exportContainer);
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
    );
    document.body.appendChild(exportContainer);

    import('@client/src/utils/export-a4-image')
      .then(({ exportA4PagedImages }) => {
        exportA4PagedImages(exportContainer, {
          fileName: `${template.name}-模板`,
        })
          .catch(() => {})
          .finally(() => {
            document.body.removeChild(exportContainer);
          });
      })
      .catch(() => {
        document.body.removeChild(exportContainer);
      });
  };

  // 加载历史记录列表（云端优先）
  useEffect(() => {
    if (!template || !record) return;
    let cancelled = false;
    async function loadHistory() {
      try {
        const list = await getDocHistory(template.id, record.patientId);
        if (!cancelled) setHistory(list);
      } catch {
        if (!cancelled) setHistory([]);
      }
    }
    loadHistory();
    return () => { cancelled = true; };
  }, [template, record?.patientId, record?.id]);

  return (
    <div className="space-y-4 pb-8">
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
                  <button
                    onClick={() => {
                      navigate(`${listPath}/${template.id}/${h.id}`);
                      setShowHistory(false);
                    }}
                    className="flex-1 text-left min-w-0 flex items-center justify-between"
                  >
                    <span className="truncate">{h.patientName || '未关联患者'}</span>
                    <span className="text-xs text-slate-400 flex items-center gap-2 flex-shrink-0 ml-2">
                      {new Date(h.updatedAt).toLocaleString('zh-CN')}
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

      <div className="max-w-[210mm] mx-auto w-full px-2">
        <div
          ref={printRef}
          data-print-content
          className="bg-white shadow-lg relative w-full"
          style={{
            fontFamily: '"SimSun", "宋体", serif',
            minHeight: '297mm',
            padding: '48px 52px',
            fontSize: '14px',
            lineHeight: '1.8',
            color: '#1a1a1a',
            boxSizing: 'border-box',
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
            layout={isConsentTemplate(template) ? 'center' : 'left-vertical'}
            pageNum={1}
            patientInfo={{
              ward: String(record.formData.ward || ''),
              bedNo: String(record.formData.bedNo || ''),
              inpatientNo: String(record.formData.inpatientNo || record.formData.patientNo || ''),
              patientName: record.patientName || String(record.formData.patientName || ''),
              gender: String(record.formData.gender || ''),
              age: String(record.formData.age || ''),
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

            <div className="print:hidden mb-5 pb-4 border-b border-slate-200 flex items-center gap-4 flex-wrap mt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">关联患者：</span>
                <PatientSelect
                  value={record.patientId}
                  onChange={handlePatientChange}
                  placeholder="选择患者"
                />
              </div>
            </div>

            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              {template.id === 79
                ? renderSurgerySafetyForm(template.fields, record.formData, updateField)
                : renderFormSections(template.fields, record.formData, updateField, updateFieldArray, template.id)}
            </div>

            <div
              className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between"
              style={{ fontFamily: '"PingFang SC", sans-serif' }}
            >
              <div className="text-sm text-slate-500">
                状态：
                <span className={getStatusBadgeClass(record.status)}>
                  {getStatusLabel(record.status)}
                </span>
                <span className="ml-4">
                  更新时间：{new Date(record.updatedAt).toLocaleString('zh-CN')}
                </span>
              </div>
            </div>
        </div>
      </div>

      {/* A4 查看弹窗 */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent
          className="p-0 overflow-hidden bg-slate-100"
          style={{
            maxHeight: 'calc(100vh - 80px)',
            maxWidth: 'none',
            width: 'auto',
            border: 'none',
          }}
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">{template.name} - A4 预览</DialogTitle>
          {/* 工具栏 */}
          <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
            <span className="text-sm font-medium text-slate-700">{template.name}</span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="gap-1 h-7 text-xs"
              >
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
          {/* A4 内容区：transform scale 适配，禁止溢出滚动 */}
          <div
            className="flex items-center justify-center bg-slate-200 overflow-hidden"
            style={{
              height: 'calc(100vh - 130px)',
              padding: '20px',
            }}
          >
            <div
              ref={a4ContentRef}
              style={{
                width: '210mm',
                height: '297mm',
                transform: `scale(${a4Scale})`,
                transformOrigin: 'center center',
                flexShrink: 0,
                background: '#fff',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                overflow: 'hidden',
              }}
              dangerouslySetInnerHTML={{
                __html: record
                  ? buildViewDocumentHtml(
                      template,
                      record.formData,
                      record.doctorName || '',
                      record.doctorSigned || false,
                      hospitalName,
                      hospitalEnName,
                    )
                  : '',
              }}
            />
          </div>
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
    '麻醉医师', '医师签名', '主刀', '助手',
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
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors"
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
          className="flex-1 w-full h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors"
          style={{ fontFamily: '"SimSun", "宋体", serif' }}
        >
          {value ? (
            <span className="text-slate-800">{value}</span>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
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
  templateId?: number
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
    ? 'text-red-700 border-red-400 bg-red-100/40 px-2 rounded-t'
    : isPsychotropic
    ? 'text-pink-700 border-pink-400 bg-pink-100/40 px-2 rounded-t'
    : 'text-slate-800 border-slate-300';
  const cardBgClass = isNarcotic
    ? 'bg-red-50/50 border border-red-200 rounded-md p-3'
    : isPsychotropic
    ? 'bg-pink-50/50 border border-pink-200 rounded-md p-3'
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
      const dateLabel = df.label.replace(/日期|时间/g, '');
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
          <div className="w-full">
            {/* 签名行：打印体姓名在左，签名图在右 */}
            <div className="flex items-center justify-between w-full gap-4" style={{ minHeight: '48px' }}>
              {/* 左侧：打印体姓名，多人用 / 分隔 */}
              <div className="flex items-center gap-1 flex-shrink-0">
                {names.map((name: string, idx: number) => (
                  <span key={name + '-name-' + idx} className="flex items-center gap-1">
                    {idx > 0 && <span className="text-slate-500 text-sm">/</span>}
                    <span className="text-sm text-slate-700 whitespace-nowrap font-medium">{name}</span>
                  </span>
                ))}
              </div>
              {/* 右侧：签名图并排，等比缩放不变形 */}
              <div className="flex items-center gap-2 flex-1 justify-end flex-wrap">
                {names.map((name: string, idx: number) => {
                  const sigUrl = getSignatureByName(name, 'doctor');
                  return (
                    <span
                      key={name + '-sig-' + idx}
                      className="inline-flex items-center justify-center flex-shrink-0"
                      style={{
                        maxWidth: '140px',
                        maxHeight: '48px',
                        width: 'auto',
                        height: 'auto',
                      }}
                    >
                      {sigUrl ? (
                        <img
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
                          className="font-bold text-slate-700 text-base"
                          style={{ fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive' }}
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
          {/* 已选签名展示（独立展示行，多医生并排：左名右图） */}
          {names.length > 0 && (
            <div className="mt-1">
              {renderSignatures()}
            </div>
          )}
          {/* 日期时间：在签名区最底部（签名行下方） */}
          {dateField && (
            <div className="mt-3 flex items-center gap-2" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
              <span className="text-xs text-slate-500 whitespace-nowrap flex-shrink-0">{dateField.label}：</span>
              <div className="flex items-center gap-2 flex-1">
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
            className="text-sm"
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
            className="flex-1 w-full h-9 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus:ring-0"
            style={{ fontFamily: '"SimSun", "宋体", serif' }}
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
      const { date: datePart, time: timePart } = splitDateTime(val);
      const dateObj = datePart ? new Date(datePart) : undefined;
      const displayText = val || '请选择日期';
      return (
        <div className="flex-1 w-full flex items-center gap-2 min-w-0">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={`flex-1 h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors ${!val ? 'text-slate-400' : 'text-slate-800'}`}
                style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: 0 }}
              >
                <span className="inline-flex items-center gap-1 w-full">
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
                    const newDate = formatDate(d);
                    const existingTime = timePart || '00:00';
                    updateField(field.key, `${newDate} ${existingTime}`);
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <input
            type="time"
            value={timePart || '00:00'}
            onChange={(e) => {
              const existingDate = datePart || formatDate(new Date());
              updateField(field.key, `${existingDate} ${e.target.value}`);
            }}
            className="w-16 h-7 text-sm px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors text-slate-700 flex-shrink-0"
            style={{ fontFamily: '"SimSun", "宋体", serif' }}
          />
        </div>
      );
    }
    if (field.type === 'textarea') {
      return (
        <Textarea
          value={formData[field.key] || ''}
          onChange={(e) => updateField(field.key, e.target.value)}
          placeholder={field.placeholder || getFieldPlaceholder(field.label, field.section)}
          className="w-full min-h-[80px] text-sm border border-slate-300 rounded-md px-2 py-1.5 bg-white focus-visible:ring-1 focus-visible:ring-blue-500 focus-visible:border-blue-500 resize-y"
          style={{ fontFamily: '"SimSun", "宋体", serif', lineHeight: '1.8' }}
        />
      );
    }
    return (
      <Input
        type="text"
        value={formData[field.key] || ''}
        onChange={(e) => updateField(field.key, e.target.value)}
        placeholder={field.placeholder || '请输入'}
        className="flex-1 w-full h-7 text-sm border-0 border-b border-slate-400 rounded-none px-1 bg-transparent focus-visible:ring-0 focus-visible:border-blue-500"
        style={{ fontFamily: '"SimSun", "宋体", serif' }}
      />
    );
  };

  return sections.map((section, si) => (
    <div key={si} className="mb-5" style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
      <div
        className={`font-bold mb-2 pb-1 border-b ${titleClass}`}
        style={{ fontSize: '15px' }}
      >
        {section.name}
      </div>
      <div className={`grid grid-cols-2 gap-x-6 gap-y-3 ${cardBgClass}`}>
        {section.fields.map((field) => {
          const span = field.span || 1;
          const stacked = isStackedField(field);
          return (
            <div
              key={field.key}
              className={`${span === 2 ? 'col-span-2' : ''} ${field.fullWidth ? 'col-span-2' : ''} ${stacked ? 'flex flex-col gap-1' : 'flex items-baseline'}`}
            >
              {/* doctor 类型字段的 label 由 SignatureSelect 内部渲染，避免重复 */}
              {field.type !== 'doctor' && (
                <span className={`text-slate-700 ${stacked || field.fullWidth ? 'text-sm font-bold' : 'whitespace-nowrap flex-shrink-0'} ${field.fullWidth ? 'w-full block' : ''}`}>
                  {field.label}：
                </span>
              )}
              <div className={stacked ? 'w-full' : 'flex-1 ml-2 min-w-0'}>
                {renderFieldInput(field, section.fields)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  ));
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
      <div className="border border-slate-300 rounded-md overflow-hidden flex flex-col">
        <div className={`text-center font-bold text-white py-2 text-sm ${accent}`}>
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
                  ) : field.type === 'date' ? (
                    <div className="flex-1 ml-2 flex items-center gap-2 min-w-0">
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={`flex-1 h-7 text-sm text-left px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors ${!formData[field.key] ? 'text-slate-400' : 'text-slate-800'}`}
                            style={{ fontFamily: '"SimSun", "宋体", serif', minWidth: 0 }}
                          >
                            {splitDateTime(String(formData[field.key] || '')).date || '请选择日期'}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start" side="bottom" sideOffset={2}>
                          <Calendar
                            mode="single"
                            selected={formData[field.key] ? new Date(splitDateTime(String(formData[field.key])).date) : undefined}
                            onSelect={(d) => {
                              if (d) {
                                const { time } = splitDateTime(String(formData[field.key] || ''));
                                updateField(field.key, `${formatDate(d)} ${time || '00:00'}`);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <input
                        type="time"
                        value={splitDateTime(String(formData[field.key] || '')).time || '00:00'}
                        onChange={(e) => {
                          const { date } = splitDateTime(String(formData[field.key] || ''));
                          if (date) {
                            updateField(field.key, `${date} ${e.target.value}`);
                          } else {
                            updateField(field.key, `${formatDate(new Date())} ${e.target.value}`);
                          }
                        }}
                        className="w-16 h-7 text-sm px-1 bg-transparent border-0 border-b border-slate-400 focus:outline-none focus:border-blue-500 hover:border-slate-500 transition-colors text-slate-700 flex-shrink-0"
                        style={{ fontFamily: '"SimSun", "宋体", serif' }}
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
          <table className="w-full text-sm border-collapse border border-slate-300">
            <thead>
              <tr>
                <th className="border border-slate-300 bg-slate-100 py-2 px-2 text-xs font-medium text-slate-700 w-[18%]">签名人员</th>
                <th className="border border-slate-300 bg-blue-50 py-2 px-2 text-xs font-medium text-blue-700">麻醉实施前</th>
                <th className="border border-slate-300 bg-amber-50 py-2 px-2 text-xs font-medium text-amber-700">切皮前</th>
                <th className="border border-slate-300 bg-green-50 py-2 px-2 text-xs font-medium text-green-700">离室前</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
                { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
                { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="border border-slate-300 bg-slate-50 py-2 px-2 text-xs text-slate-700 font-medium text-center">
                    {row.label}
                  </td>
                  {row.keys.map((key) => (
                    <td key={key} className="border border-slate-300 py-1 px-2">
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

// 构建A4文档视图HTML（与打印同源，用于查看模式和导出图片）
function buildViewDocumentHtml(
  template: DocTemplate,
  formData: Record<string, string | string[]>,
  doctorName: string,
  doctorSigned: boolean,
  hospitalName: string,
  hospitalEnName: string,
): string {
  const dateField = template.fields.find(
    (f) => f.key === 'issueDate' || f.key === 'visitDate' || f.key === 'admissionDate' || f.key === 'startTime' || f.key === 'noticeDateTime'
  );
  const dateVal = dateField ? String(formData[dateField.key] || '') : '';
  const signDateStr = formatChineseDateTime(dateVal || formatDateTime(new Date()));
  const sections = buildPrintSections(template, formData);

  const isNarcotic = template.id === 54;
  const isPsychotropic = template.id === 55;

  const bodyBorder = isNarcotic
    ? 'border: 3px solid #dc2626;'
    : isPsychotropic
    ? 'border: 3px solid #ec4899;'
    : 'border: 1px solid #e2e8f0;';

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
  const patientWard = String(formData.ward || '');
  const patientBedNo = String(formData.bedNo || '');
  const patientInpatientNo = String(formData.inpatientNo || formData.patientNo || '');
  const hasPatientInfo = !!(patientName || patientWard || patientInpatientNo);

  const viewStyles = `
    .section-title {
      font-weight: 700;
      font-size: 14px;
      margin: 16px 0 8px;
      padding-bottom: 4px;
      border-bottom: 1.5px solid #1a1a1a;
      page-break-after: avoid;
      break-after: avoid;
      color: #111;
      letter-spacing: 1px;
    }
    .print-section-narcotic .section-title { color: #b91c1c; border-bottom-color: #dc2626; }
    .print-section-psychotropic .section-title { color: #be185d; border-bottom-color: #db2777; }
    .section-body {
      padding: 4px 0 12px;
      page-break-inside: auto;
      break-inside: auto;
    }
    .form-row {
      display: flex;
      align-items: flex-end;
      margin: 6px 0;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .form-row.full { margin: 8px 0; }
    .form-label {
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
      color: #1a1a1a;
      line-height: 26px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
    }
    .form-value {
      flex: 1;
      border-bottom: 1px solid #333;
      margin: 0 4px 0 6px;
      min-height: 26px;
      line-height: 26px;
      padding: 0 2px;
      word-break: break-all;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #1a1a1a;
      display: inline-block;
      vertical-align: bottom;
    }
    .form-value:empty::after { content: ''; }
    .form-row.full .form-value {
      border-bottom: none;
      border: 1px solid #666;
      border-radius: 0;
      padding: 8px 12px;
      background: #fff;
      min-height: 80px;
      line-height: 1.8;
      white-space: pre-wrap;
      display: block;
    }
    .grid-row { display: grid; gap: 16px 24px; }
    .grid-2 { grid-template-columns: 1fr 1fr; }
    .grid-3 { grid-template-columns: 1fr 1fr 1fr; }
    .sign-line {
      position: relative;
      border-bottom: 1px solid #1a1a1a;
      min-height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .sign-line img {
      max-height: 34px;
      max-width: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      position: absolute;
      bottom: 2px;
      left: 50%;
      transform: translateX(-50%);
    }
    .date-inline {
      line-height: 26px;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
    }
    .sign-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 32px;
      margin-top: 36px;
      page-break-inside: avoid;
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
    }
    .sign-item-line {
      flex: 1;
      margin-left: 6px;
      border-bottom: 1px solid #1a1a1a;
      min-height: 42px;
      position: relative;
    }
    .sign-item-line img {
      position: absolute;
      bottom: 3px;
      left: 50%;
      transform: translateX(-50%);
      max-height: 28px;
      width: auto;
      height: auto;
      max-width: 90%;
      object-fit: contain;
    }
    .sign-line {
      flex: 1;
      margin-left: 6px;
      border-bottom: 1px solid #1a1a1a;
      min-height: 36px;
      position: relative;
    }
    .sign-line img {
      position: absolute;
      bottom: 3px;
      left: 50%;
      transform: translateX(-50%);
      max-height: 28px;
      width: auto;
      height: auto;
      max-width: 90%;
      object-fit: contain;
    }
    /* 新签名布局：姓名左 + 签名图右 + 日期在下（整行） */
    .sign-grid-new {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 36px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .sign-item-new {
      display: flex;
      flex-direction: column;
    }
    .sign-item-new.sign-date-row {
      border-top: 1px solid #1a1a1a;
      padding-top: 6px;
    }
    .sign-row-main {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 40px;
      border-bottom: 1px solid #1a1a1a;
    }
    .sign-doctors-row {
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 1;
      justify-content: flex-end;
    }
    .sign-doctor-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .sign-sep {
      font-size: 14px;
      color: #666;
      margin: 0 4px;
    }
    .sign-name {
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      color: #1a1a1a;
      white-space: nowrap;
      flex-shrink: 0;
      font-weight: 500;
    }
    .sign-img-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 120px;
      height: 28px;
      overflow: hidden;
      flex-shrink: 0;
    }
    .sign-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      opacity: 0.85;
    }
    .sign-text {
      font-family: 'Ma Shan Zheng', KaiTi, 楷体, cursive;
      font-weight: bold;
      font-size: 16px;
      color: #1a1a1a;
    }
    .sign-date-val {
      flex: 1;
      font-size: 14px;
      font-family: SimSun, 'Songti SC', serif;
      padding: 0 4px;
    }
    .sign-placeholder {
      flex: 1;
    }
  `;

  const signFields = template.fields.filter(
    (f: DocField) => f.type === 'doctor' || f.label.includes('签名')
  );

  let signatureAreaHtml: string;
  if (signFields.length > 0) {
    const signItems = signFields.map((f: DocField) => {
      const rawVal = formData[f.key];
      const names: string[] = rawVal
        ? (Array.isArray(rawVal) ? rawVal : [rawVal])
        : [];
      // 打印体姓名（左） + 签名图（右），多医生用 / 分隔
      const namesHtml = names.length > 0
        ? names.map((n, i) => i > 0 ? `<span class="sign-sep">/</span><span class="sign-name">${n}</span>` : `<span class="sign-name">${n}</span>`).join('')
        : '<span class="sign-placeholder">&nbsp;</span>';
      const sigsHtml = names.length > 0
        ? names.map((name) => {
            const imgUrl = getSignatureByName(name, 'doctor');
            return `<span class="sign-img-wrap">${imgUrl ? `<img src="${imgUrl}" alt="${name}签名" class="sign-img" />` : `<span class="sign-text">${name}</span>`}</span>`;
          }).join('')
        : '<span class="sign-placeholder">&nbsp;</span>';
      return `<div class="sign-item-new">
        <div class="sign-row-main">
          <span class="sign-item-label">${f.label}：</span>
          <div style="display:flex;align-items:center;gap:8px;flex:1;justify-content:space-between;">
            <span style="display:flex;align-items:center;gap:4px;">${namesHtml}</span>
            <span class="sign-doctors-row">${sigsHtml}</span>
          </div>
        </div>
      </div>`;
    }).join('');
    signatureAreaHtml = `<div class="sign-grid-new">
        ${signItems}
        <div class="sign-item-new sign-date-row">
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="sign-item-label">日期：</span>
            <span class="sign-date-val">${signDateStr}</span>
          </div>
        </div>
      </div>`;
  } else {
    signatureAreaHtml = `<div style="margin-top:36px;page-break-inside:avoid;break-inside:avoid;">
        <div style="display:flex;justify-content:space-between;gap:32px;align-items:flex-end;">
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:6px;min-height:42px;border-bottom:1px solid #1a1a1a;">
              <span style="font-size:14px;white-space:nowrap;flex-shrink:0;line-height:28px;font-family:SimSun,'Songti SC',serif;">医师签名：</span>
              <span class="sign-img-wrap" style="display:inline-flex;align-items:center;justify-content:center;min-width:80px;height:36px;">
                ${signatureImgUrl
                  ? `<img src="${signatureImgUrl}" alt="医师签名" class="sign-img" style="width:100%;height:100%;object-fit:contain;opacity:0.85;" />`
                  : ''}
              </span>
            </div>
          </div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:6px;min-height:42px;border-bottom:1px solid #1a1a1a;">
              <span style="font-size:14px;white-space:nowrap;flex-shrink:0;line-height:28px;font-family:SimSun,'Songti SC',serif;">日期：</span>
              <span style="flex:1;font-size:14px;font-family:SimSun,'Songti SC',serif;padding:0 4px;">
                ${signDateStr}
              </span>
            </div>
          </div>
        </div>
      </div>`;
  }

  const emblemUrl = new URL(nailongEmblem, window.location.href).href;

  // 构建表头 HTML
  let headerHtml: string;
  if (isConsent) {
    // 知情同意书：院徽+院名+英文水平居中排列
    headerHtml = `
      <div style="text-align:center;margin-bottom:18px;padding-bottom:12px;border-bottom:2px solid #1a1a1a;">
        <div style="display:flex;align-items:center;justify-content:center;gap:16px;margin-bottom:2px;">
          <img src="${emblemUrl}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;flex-shrink:0;" alt="院徽" />
          <div style="text-align:center;display:inline-block;min-width:0;">
            <div style="font-size:24px;font-weight:700;letter-spacing:4px;line-height:1.2;text-align:center;font-family:SimHei,'Microsoft YaHei',sans-serif;white-space:nowrap;display:inline-block;">${hospitalName}</div>
            <div style="font-size:11px;letter-spacing:1.5px;color:#333;margin-top:6px;font-family:Georgia,'Times New Roman',serif;font-weight:500;margin-left:auto;margin-right:auto;text-align:justify;text-align-last:justify;">
              <span style="display:inline-block;text-align:justify;text-align-last:justify;letter-spacing:normal;transform:scaleX(${Math.max(1, (hospitalName.length * 17) / Math.max(hospitalEnName.length * 6.5, 1))});transform-origin:center center;">${hospitalEnName}</span>
            </div>
          </div>
        </div>
      </div>
      <div style="font-size:22px;font-weight:700;margin:18px 0 14px;letter-spacing:4px;text-align:center;color:${titleColor};font-family:SimHei,'Microsoft YaHei',sans-serif;">${template.name}</div>
    `;
  } else {
    // 病程记录类：左缘竖排院名 + 右上页码 + 中间标题 + 患者信息行
    const patientRowHtml = hasPatientInfo ? `
      <div style="margin-top:8px;margin-left:90px;border-top:1px solid #1a1a1a;border-bottom:1px solid #1a1a1a;padding:6px 0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;font-size:13px;font-family:SimSun,'Songti SC',serif;color:#1a1a1a;gap:8px 16px;">
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
            <span>姓名：<span style="display:inline-block;min-width:3em;border-bottom:1px solid #1a1a1a;padding:0 2px;line-height:1.4;text-align:center;">${patientName || ''}</span></span>
            <span>性别：<span style="display:inline-block;min-width:3em;border-bottom:1px solid #1a1a1a;padding:0 2px;line-height:1.4;text-align:center;">${patientGender || ''}</span></span>
            <span>年龄：<span style="display:inline-block;min-width:3em;border-bottom:1px solid #1a1a1a;padding:0 2px;line-height:1.4;text-align:center;">${patientAge || ''}</span></span>
          </div>
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
            <span>病区：<span style="display:inline-block;min-width:3em;border-bottom:1px solid #1a1a1a;padding:0 2px;line-height:1.4;text-align:center;">${patientWard || ''}</span></span>
            <span>床号：<span style="display:inline-block;min-width:3em;border-bottom:1px solid #1a1a1a;padding:0 2px;line-height:1.4;text-align:center;">${patientBedNo || ''}</span></span>
            <span>住院号：<span style="display:inline-block;min-width:3em;border-bottom:1px solid #1a1a1a;padding:0 2px;line-height:1.4;text-align:center;">${patientInpatientNo || ''}</span></span>
          </div>
        </div>
      </div>
    ` : '';

    headerHtml = `
      <div style="position:relative;margin-bottom:8px;min-height:90px;">
        <!-- 右上角页码 -->
        <div style="position:absolute;top:0;right:0;font-size:13px;font-family:SimSun,'Songti SC',serif;color:#333;">
          第 1 页
        </div>
        <!-- 左侧竖排院名 + 院徽 -->
        <div style="position:absolute;left:0;top:0;display:flex;align-items:flex-start;gap:8px;height:90px;">
          <div style="flex-shrink:0;padding-top:8px;">
            <img src="${emblemUrl}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;" alt="院徽" />
          </div>
          <div style="display:flex;align-items:flex-start;gap:6px;writing-mode:vertical-rl;text-orientation:upright;">
            <!-- 中文名（竖排，右列） -->
            <div style="font-size:20px;font-weight:700;letter-spacing:4px;line-height:1.15;font-family:SimHei,'Microsoft YaHei',sans-serif;white-space:nowrap;color:#1a1a1a;">
              ${hospitalName}
            </div>
            <!-- 英文名（竖排，等宽匹配中文名高度） -->
            <div style="font-size:9px;font-family:Georgia,'Times New Roman',serif;color:#555;letter-spacing:0.5px;line-height:1.15;white-space:nowrap;writing-mode:vertical-rl;text-orientation:upright;display:flex;align-items:center;justify-content:center;height:${Math.round(hospitalName.length * 22)}px;">
              <span style="transform:scaleY(${Math.round(hospitalName.length * 22) / Math.max(12, hospitalEnName.length * 10)});transform-origin:top center;">${hospitalEnName}</span>
            </div>
          </div>
        </div>
        <!-- 中间标题区 -->
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:90px;margin-left:90px;margin-right:60px;">
          <div style="font-size:24px;font-weight:700;letter-spacing:6px;line-height:1.3;color:${titleColor};font-family:SimHei,'Microsoft YaHei',sans-serif;padding-top:20px;padding-bottom:4px;text-align:center;">
            ${template.name}
          </div>
        </div>
        ${patientRowHtml}
      </div>
    `;
  }

  return `
    <style>${viewStyles}</style>
    <div style="position:relative;padding:56px 60px 40px;box-sizing:border-box;min-height:100%;background:#fff !important;font-family:SimSun,'Songti SC',serif;color:#1a1a1a;">
      * { background: transparent !important; }
      ${cornerBadge}
      ${headerHtml}
      ${isConsent ? subtitleHtml : ''}
      ${sections}
      ${signatureAreaHtml}
    </div>
  `;
}

function buildPrintSections(
  template: DocTemplate,
  formData: Record<string, string | string[]>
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

  // 获取打印值：日期字段格式化为中文年月日时分
  const getPrintValue = (field: DocField): string => {
    const raw = formData[field.key];
    const val = Array.isArray(raw) ? raw.join('、') : (raw || '');
    if (field.type === 'date' && val) {
      return formatChineseDateTime(val);
    }
    return val;
  };

  const isSignField = (f: DocField): boolean =>
    f.type === 'doctor' || f.label.includes('签名');

  return sections
    .map((section) => {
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

      return `
        <div class="section-title ${sectionBodyClass}">${section.name}</div>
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
      return `<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid #e2e8f0;font-size:12px;">
        <span style="flex:1;color:#334155;">${f.label}</span>
        <span style="flex-shrink:0;margin-left:8px;text-align:right;max-width:45%;word-break:break-all;${isGood ? 'color:#047857;' : val ? 'color:#b45309;' : 'color:#94a3b8;'}">${val || '-'}</span>
      </div>`;
    }).join('');
    return `<div style="border:1px solid #cbd5e1;border-radius:4px;overflow:hidden;display:flex;flex-direction:column;page-break-inside:avoid;">
      <div style="background:${headerBg};color:#fff;text-align:center;padding:6px;font-weight:bold;font-size:13px;">${phase.name}</div>
      <div style="padding:6px 8px;">${rows}</div>
    </div>`;
  };

  const signRows = [
    { label: '手术医师', keys: ['preanesthSurgeonSign', 'preincisionSurgeonSign', 'leaveroomSurgeonSign'] },
    { label: '麻醉医师', keys: ['preanesthAnesthSign', 'preincisionAnesthSign', 'leaveroomAnesthSign'] },
    { label: '巡回护士', keys: ['preanesthNurseSign', 'preincisionNurseSign', 'leaveroomNurseSign'] },
  ].map((row) => `<tr>
    <td style="border:1px solid #cbd5e1;background:#f1f5f9;padding:8px;text-align:center;font-size:13px;font-weight:bold;width:18%;">${row.label}</td>
    ${row.keys.map((key) => `<td style="border:1px solid #cbd5e1;padding:8px;height:40px;font-size:13px;">${String(formData[key] || '')}</td>`).join('')}
  </tr>`).join('');

  const signTable = `<div class="section-title">三方签名</div>
  <table style="width:100%;border-collapse:collapse;margin-top:6px;">
    <thead>
      <tr>
        <th style="border:1px solid #cbd5e1;background:#f1f5f9;padding:6px;font-size:12px;width:18%;">签名人员</th>
        <th style="border:1px solid #cbd5e1;background:#eff6ff;padding:6px;font-size:12px;color:#1d4ed8;">麻醉实施前</th>
        <th style="border:1px solid #cbd5e1;background:#fffbeb;padding:6px;font-size:12px;color:#b45309;">切皮前</th>
        <th style="border:1px solid #cbd5e1;background:#f0fdf4;padding:6px;font-size:12px;color:#047857;">离室前</th>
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
