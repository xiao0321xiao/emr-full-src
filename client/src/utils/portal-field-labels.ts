/**
 * 患者端（网页版）服务申请提交的字段键是英文，医生端/管理端展示时必须换成中文，
 * 避免出现 department / description / phone 这类看不懂的英文键。
 */
export const PORTAL_FIELD_LABELS: Record<string, string> = {
  department: '咨询科室',
  description: '病情描述',
  phone: '联系电话',
  email: '接收邮箱',
  amount: '退款金额',
  caregiverName: '陪护人姓名',
  caregiverPhone: '联系电话',
  copies: '复印份数',
  date: '期望日期',
  hospital: '会诊医院',
  insuranceType: '参保类型',
  invoiceTitle: '发票抬头',
  item: '预约项目',
  package: '体检套餐',
  period: '时段',
  purpose: '复印用途',
  refundMethod: '退款方式',
  relation: '与患者关系',
  remark: '备注/补充说明',
  returnDate: '预计归还日期',
  slides: '借出片数',
  taxNo: '纳税人识别号',
  patientName: '患者姓名',
  patientId: '患者编号',
  cardNo: '就诊卡号',
  doctor: '指定医师',
  dept: '就诊科室',
  title: '标题',
  content: '内容',
  type: '申请类型',
};

export const portalFieldLabel = (key: string): string => PORTAL_FIELD_LABELS[key] || key;
