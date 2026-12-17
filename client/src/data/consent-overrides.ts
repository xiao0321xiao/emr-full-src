/* 按新版扫描件重制的正文，直接覆盖原有同名文书的模板内容（不新增子目录、不改名称）。
   打开文书时优先取：用户锁定版本 > 这里的覆盖内容 > 内置旧模板。 */
import { P_VOLUNTARY } from './consent-voluntary';
import { P_VOLUNTARY2 } from './consent-voluntary2';
import { P_PROTECTIVE, P_HISTORY, P_INPATIENT, P_REFUSE, P_PSYCH, P_ESCORT, P_OUTING, P_APPLY, P_RTMS, P_SUICIDE, P_OUTTEST } from './consent-pages-v2';
import { P_OFFLABEL, P_ADMISSION } from './consent-offlabel';

export const CONSENT_OVERRIDES: Record<number, string> = {
  1003: P_INPATIENT,      // 住院病人知情同意书
  1002: P_APPLY,          // 住院申请书
  1004: P_ESCORT,         // 陪护知情同意书
  1005: P_OUTING,         // 病人/陪同家属外出告知书
  1007: P_SUICIDE,        // 自杀风险告知书
  1008: P_VOLUNTARY,      // 自愿住院同意书（附件一）
  1006: P_HISTORY,        // 病史提供者风险行为申明
  1009: P_ADMISSION,      // 入院须知与入院宣教（框式表格）
  1010: P_VOLUNTARY2,     // 自愿住院治疗知情同意书（附件二）
  1011: P_OFFLABEL,       // 超说明书用药知情同意书
  1012: P_OUTTEST,        // 外出检查途中风险知情同意书
  1013: P_REFUSE,         // 拒绝检查/治疗告知书
  1014: P_PSYCH,          // 心理咨询治疗知情同意书
  1015: P_RTMS,           // 重复经颅磁刺激治疗（rTMS）知情同意书
  1016: P_PROTECTIVE,     // 关于保护性治疗措施知情同意书
};
