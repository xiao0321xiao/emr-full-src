import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Search,
  Plus,
  Save,
  Printer,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  X,
  FolderOpen,
  File,
  User,
  BedDouble,
  Home,
  CheckCircle2,
  Clock,
  Stethoscope,
  Scissors,
  ClipboardList,
  HeartPulse,
  UserCheck,
  ScrollText,
  Sparkles,
  Trash2,
  FileCog,
  History,
} from 'lucide-react';
import { saveVersion, getActiveHtml, getVersionState, activateVersion, deleteVersion, type DocTemplateVersionState } from '@client/src/utils/doc-template-versions';
import { CONSENT_OVERRIDES } from '@client/src/data/consent-overrides';
import BOOK_SPLIT_JSON from '@client/src/data/consent-book-split.json';
import { normalizeHospitalAssetUrls } from '@client/src/utils/hospital-assets';
/* 整册 JSON 里的表头图还是 /hospital-header.png 这类根路径，子路径部署下必 404，
   读入时统一换成本地打包后的地址 */
const BOOK_SPLIT_OVERRIDES: Record<string, string> = (() => {
  const source = BOOK_SPLIT_JSON as unknown as Record<string, string>;
  const resolved: Record<string, string> = {};
  for (const key of Object.keys(source)) {
    resolved[key] = normalizeHospitalAssetUrls(source[key]);
  }
  return resolved;
})();
/* 置顶文书（用户自己排版的 14 份同意书）ID 列表：这批文书的医师签名处一律留空，不自动回填当前医师 */
const PIN_TEMPLATE_IDS = [1000, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1010, 1011, 1012, 1013, 1014, 1015, 1016];
/* 置顶文书下的二级文件夹：这 16 份本院自排的同意书统一收进这个文件夹 */
const CONSENT_FOLDER_CAT = '知情同意书（湘雅二医院同款）';
/* 新建文书时的默认首行缩进：按锚点句定位到那一段，模板里的 text-indent 内核不认，必须落到元素属性。
   只对新开的模板生效；已保存记录按存盘里的缩进标记显示，用户取消了缩进也不会被顶回来 */
const NEW_DOC_DEFAULT_INDENTS = [
  { anchor: '自愿要求入住临床心理病区', px: 30 },
  { anchor: '以上内容，作为监护人已了解清楚', px: 30 },
];
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { ScrollArea } from '@client/src/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@client/src/components/ui/tooltip';
import { Badge } from '@client/src/components/ui/badge';
import { Separator } from '@client/src/components/ui/separator';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  getAllGlobalPatients as readPatients,
  syncGlobalPatientsFromApi,
  type GlobalPatient,
} from '@client/src/utils/patient-store';
import { toast } from 'sonner';
import { listDocumentRecords, listUsers, listInpatients } from '@client/src/api/his';
import { listDocRecords, deleteDocRecord } from '@client/src/api/emr-docs';
import { searchAssessments } from '@client/src/api';
import { aiChat, getAiHealth, type AiMessage } from '@client/src/api/ai';
import { sanitizeNarrativeIdentity, dedupeNarrativeBlocks, localizeMedicalTerms } from '@client/src/utils/ai-doc-writer';
import { buildPatientClinicalContext } from '@client/src/utils/ai-patient-context';
import { splitDiagnosisNames, joinDiagnosisNames } from '@client/src/utils/diagnosis-split';
import { stripThink, cleanDocMarkdown } from '@client/src/utils/ai-parse';
import { docTemplates } from '@client/src/data/doc-templates';
import { generateCanvasDocumentHtml } from '@client/src/utils/doc-template-html';

/* 编辑器导出的换行写在 span 文本里（裸 \n），浏览器重绘时会折成空格，导致重新打开少行、内容被挤到下一页。
   这里给含换行的 span 加 white-space:pre-wrap，换行与首行缩进的全角空格都原样保留 */
const preserveWhitespace = (html: string) =>  String(html)
    .replace(/<span([^>]*?)style="([^"]*)"([^>]*)>([^<]*\n[^<]*)<\/span>/g, '<span$1style="$2;white-space:pre-wrap;"$3>$4</span>')
    .replace(/<span(?![^>]*style=)([^>]*)>([^<]*\n[^<]*)<\/span>/g, '<span$1 style="white-space:pre-wrap;">$2</span>')
    /* 正文里的空心方框（□/☐/▢）统一换成编辑器原生复选框：点一下打勾、再点取消，
       打印和导出图片都带勾。只替换标签之外的文字，避免动到属性与已有控件 */
    .replace(/(<[^>]*>)|([^<]+)/g, (_m, tag: string, text: string) =>
      (tag ? tag : String(text).replace(/[□☐▢]/g, '<input type="checkbox">')));

/* 已保存版本是否真属于这份文书：防止早前误存把“心理咨询”存成别的文书后打开显示错份 */
const savedVersionFitsDoc = (html: string, docName: string) => {
  try {
    const text = String(html)
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ');
    if (text.includes(docName)) return true;
    const key = docName
      .replace(/知情同意书|同意书|告知书|申明|申请书/g, '')
      .replace(/[（(].*?[)）]/g, '')
      .trim();
    if (!key) return true;
    return text.slice(0, 300).includes(key);
  } catch {
    return false;
  }
};

/* 把当前患者信息与接诊医师填进用户版式的表格栏目/签名线 */
const fillConsentInfo = (html: string, p: Record<string, any>, opts?: { noDoctorSign?: boolean; noSignPatientName?: boolean }) => {
  const v = (x: any) => (x === undefined || x === null || String(x).trim() === '' ? '' : String(x).trim());
  const rows: Array<[string[], string]> = [
    [['患者姓名', '姓名'], v(p.name)],
    [['性别'], v(p.gender)],
    [['年龄'], v(p.age)],
    [['病历号', '住院号', '病例号', '病案号'], v(p.inpatientNo)],
    [['床号'], v(p.bedNo)],
    [['病区', '所在病室', '病室'], v(p.ward || p.dept)],
    [['科室'], v(p.dept || p.department)],
    [['临床诊断', '诊断'], v(p.diagnosis)],
  ];
  let out = html;
  for (const [labels, value] of rows) {
    if (!value) continue;
    for (const label of labels) {
      const re = new RegExp(
        "(<td[^>]*>\\s*(?:<div[^>]*>\\s*)?(?:<span[^>]*>\\s*)?" + label + "\\s*(?::|：)?(?:</span>)?(?:</div>)?\\s*</td>\\s*<td[^>]*>)([\\s\\S]*?)(</td>)"
      );
      out = out.replace(re, (_m, g1, _g2, g3) => g1 + '<span style="font-family: SimSun; color: rgb(31, 34, 41); font-size: ' + (value.length > 12 ? '10px' : value.length > 10 ? '11px' : '15px') + '; text-align: left; white-space: nowrap;">' + value + '</span>' + g3);
    }
  }
  /* 标准两行信息栏（姓名/性别/年龄 + 住院号/病区/床号）：按固定列宽重排，
     让上下两行的“性别/年龄”“病区/床号”都落在同一条竖线上，且年龄、床号不再漏填 */
  const infoWidth = (s: string) => [...s].reduce(
    (a, c) => a + (/[\u2e80-\u9fff\u3000-\u303f\uff01-\uff60]/.test(c) ? 16 : 8),
    0,
  );
  const infoPad = (text: string, colWidth: number) => {
    const n = Math.max(0, Math.round((colWidth - infoWidth(text)) / 8));
    return text + ' '.repeat(n);
  };
  /* 外出检查途中风险知情同意书：三列两行信息栏（姓名/性别/年龄 + 住院号/病区/床号）。
     模板里是整片空格，按空格补宽会把值推到右侧甚至折行；这里用全角空格按整字宽定列，
     值紧贴标签左端，三列落在固定竖线上，行宽不足以折行 */
  {
    const fwHalf = (s: string) => [...s].reduce(
      (a, c) => a + (/[\u2e80-\u9fff\u3000-\u303f\uff01-\uff60]/.test(c) ? 2 : 1), 0);
    const padFw = (text: string, colUnits: number) => {
      const need = colUnits * 2 - fwHalf(text);
      return text + '\u3000'.repeat(Math.max(0, Math.ceil(need / 2)));
    };
    const threeCol = /姓名：\s{4,}性别：\s{4,}年龄：[\s\u3000]*住院号：\s{4,}病区：\s{4,}床号：/;
    if (threeCol.test(out)) {
      const rowA = padFw('姓名：' + v(p.name), 15) + padFw('性别：' + v(p.gender), 14) + '年龄：' + v(p.age);
      const rowB = padFw('住院号：' + v(p.inpatientNo), 15) + padFw('病区：' + (v(p.ward) || v(p.dept)), 14) + '床号：' + v(p.bedNo);
      const cellStyle = 'font-family: SimSun; color: rgb(31, 34, 41); font-size: 16px; white-space: pre;';
      out = out.replace(threeCol, () => '<div style="' + cellStyle + '">' + rowA + '</div>'
        + '<div style="' + cellStyle + '">' + rowB + '</div>');
    }
  }
  if (v(p.name) || v(p.gender) || v(p.inpatientNo) || v(p.bedNo)) {
    const row1 = infoPad('姓名：' + v(p.name), 259) + infoPad('性别：' + v(p.gender), 232) + '年龄：' + v(p.age);
    const row2 = infoPad('住院号：' + v(p.inpatientNo), 259) + infoPad('病区：' + (v(p.ward) || v(p.dept)), 232) + '床号：' + v(p.bedNo);
    out = out.replace(/姓名：[^<]*?床号：/g, () => row1 + '\n' + row2);
  }
  /* 病史提供者页等“患者姓名/性别/住院号”单行信息栏：同样按固定列宽重排 */
  if (v(p.name) || v(p.gender) || v(p.inpatientNo)) {
    const row0 = infoPad('患者姓名：' + v(p.name), 259) + infoPad('性别：' + v(p.gender), 232) + '住院号：' + v(p.inpatientNo);
    out = out.replace(/患者姓名：[^\n<]*?住院号[：:]?/g, () => row0);
    const row1b = infoPad('病史提供者姓名：', 259) + '与患者关系：';
    out = out.replace(/病史提供者姓名：[^\n<]*?与患者关系[：:]?/g, () => row1b);
    /* 了解程度三个勾选项也落到第二列，和前两行同竖线 */
    const row1c = infoPad('与患者情况了解：', 259) + '□欠了解；  □一般；  □非常了解';
    out = out.replace(/与患者情况了解：[^\n<]*/g, () => row1c);
  }
  /* 自杀风险告知书：信息栏是“床号 姓名 性别 年龄 住院号”单行式，按 14px 固定列宽重排 */
  if (v(p.name) || v(p.bedNo) || v(p.inpatientNo)) {
    const pad14 = (t: string, w: number) => {
      const px = [...t].reduce(
        (a, c) => a + (/[\u2e80-\u9fff\u3000-\u303f\uff01-\uff60]/.test(c) ? 14 : 7),
        0,
      );
      return t + ' '.repeat(Math.max(0, Math.round((w - px) / 7)));
    };
    /* 住院号（ZY+日期+流水）比原来长很多，四列基数收窄，整行仍留在页宽内不折行 */
    out = out.replace(/床号[^\n<]{0,30}姓名[：:][^\n<]{0,40}?住院号[：:]?/g, () =>
      pad14('床号：' + v(p.bedNo), 110) + pad14('姓名：' + v(p.name), 160)
      + pad14('性别：' + v(p.gender), 100) + pad14('年龄：' + v(p.age), 90)
      + '住院号：' + v(p.inpatientNo));
    /* 正文“患者____，  岁” */
    if (v(p.name) && v(p.age)) {
      out = out.replace(/患者_{3,}，[ \u3000]{2,}岁/g, '患者' + v(p.name) + '，' + v(p.age) + '岁');
    }
    /* 入院日期：于______入住 */
    const admitRaw = v(p.admissionDate) || v(p.admissions && p.admissions[0] && p.admissions[0].admissionDate);
    const admitMatch = admitRaw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (admitMatch) {
      const admitCn = admitMatch[1] + '年' + admitMatch[2] + '月' + admitMatch[3] + '日';
      out = out.replace(/于_{3,}入住/g, '于' + admitCn + '入住');
    }
    /* 目前诊断考虑：______。 */
    if (v(p.diagnosis)) {
      out = out.replace(/目前诊断考虑：[_\s]{3,}。/g, '目前诊断考虑：' + v(p.diagnosis) + '。');
    }
  }
  const doc = v(p.doctorName);  /* 文字式信息栏（姓名：____ 性别：____）也一并填上患者信息。
     关键：填入的值必须占用原来的空白宽度（值 + 剩余空格），
     否则整行宽度变化，后面的“性别/年龄/病区/床号”会被推着移位 */
  const textMap: Array<[string, string]> = [
    /* 置顶同意书签名区的“患者姓名：____”留给本人手写，不自动回填 */
    ['患者姓名', opts?.noSignPatientName ? '' : v(p.name)],
    ['性别', v(p.gender)],
    ['年龄', v(p.age)],
    ['病历号', v(p.inpatientNo)],
    ['住院号', v(p.inpatientNo)],
    ['床号', v(p.bedNo)],
    ['病区', v(p.ward || p.dept)],
    ['所在病室', v(p.ward || p.dept)],
    ['临床诊断', v(p.diagnosis)],
    ['科室', v(p.dept || p.department)],
  ];
  const widthOf = (s: string) => [...s].reduce(
    (a, c) => a + (/[\u2e80-\u9fff\u3000-\u303f\uff01-\uff60\u2014\u2018\u2019\u201c\u201d]/.test(c) ? 16 : 8),
    0,
  );
  const fillGap = (label: string, sep: string, gap: string, value: string) => {
    /* 画面实测：16px 宋体半角空格约 6px，按 6px 计宽补足原列位置，避免整行被挤换行 */
    const gapPx = gap.includes('&nbsp;')
      ? (gap.match(/&nbsp;/g)?.length || 0) * 6
      : gap.replace(/[\r\n]/g, '').length * 6;
    const pad = Math.max(0, Math.round((gapPx - widthOf(value)) / 6));
    /* 填在原有文字节点里：不新建 span，避免导入时被裁掉行尾空格或触发换行 */
    return label + sep + value + ' '.repeat(pad);
  };
  for (const [label, value] of textMap) {
    if (!value) continue;
    const re = new RegExp(
      label + "(\\s*[:：])((?:&nbsp;){2,}|[ \\t]{2,}|_{3,})",
      'g'
    );
    out = out.replace(re, (_m, sep, gap) => fillGap(label, sep, gap, value));
  }
  /* 单独出现的“姓名：____”再补一次（不含已被“患者姓名”带过的地方） */
  if (v(p.name)) {
    out = out.replace(/(?<!患者)(?<!提供者)(?<!监护人)(?<!陪护人)(?<!家属)姓名(\s*[:：])((?:&nbsp;){2,}|[ \t]{2,}|_{3,})/g,
      (_m, sep, gap) => fillGap('姓名', sep, gap, v(p.name)));
  }
  if (v(p.name)) {
    /* 住院申请书：我是____的____（关系）——只填患者姓名，关系留给家属手写（父母/父亲/舅舅等） */
    out = out.replace(/我是_{3,}的_{2,}（关系）/g, '我是' + v(p.name) + '的_____（关系）');
  }
  if (doc && !opts?.noDoctorSign) {
    /* 签名线后面紧跟“日期/时间”时，保留名字与日期之间的间隔，避免“签名乐可日期：”粘连 */
    out = out.replace(/(医师签名|医师签字|医生签字|医生签名|医务人员签名|经管医师|医护人员签名|科主任签字)(\s*[:：]?\s*)(?:_{3,}|(?:&nbsp;){2,}|[ \u3000]{2,})(?=[ \u3000]*(?:日期|时间))/g, (_m, g1, g2) => g1 + '<span style="font-family: SimSun;">' + doc + '</span>' + '\u3000\u3000');
    out = out.replace(/(医师签名|医师签字|医生签字|医生签名|医务人员签名|经管医师|医护人员签名|科主任签字)(\s*[:：]?\s*)(?:_{3,}|(?:&nbsp;){2,}|[ \u3000]{2,})/g, (_m, g1, g2) => g1 + '<span style="font-family: SimSun;">' + doc + '</span>');
    /* 标签独占一个 span、后面紧跟别的 span（如“医务人员签名：</span>”）时，把名字写在标签后 */
    out = out.replace(/(医务人员签名)(\s*[:：])(<\/span>)/g, (_m, g1, g2, g3) => g1 + g2 + doc + g3);
    /* 标签在一个 span、下划线在下一个 span（如“医师签名</span><span>____”）时，同样补名字并与后面的“签名日期”留出间隔 */
    out = out.replace(/(医师签名|医师签字|医生签字|医生签名|经管医师|医护人员签名|科主任签字)(\s*[:：]?)(<\/span>)(<span[^>]*>)(_{3,}|(?:&nbsp;){2,}|[ \u3000]{2,})/g, (_m, g1, g2, g3, g4) => g1 + '<span style="font-family: SimSun;">' + doc + '</span>' + '\u3000\u3000' + g3 + g4);
    /* 签名后的日期统一改为当天中文年月日：模板里遗留的旧日期不再固定显示 */
    const now = new Date();
    const cnToday = now.getFullYear() + '年' + String(now.getMonth() + 1).padStart(2, '0') + '月' + String(now.getDate()).padStart(2, '0') + '日';
    out = out.replace(
      /((?:医师签名|医师签字|医生签字|医生签名|医务人员签名|经管医师|医护人员签名|科主任签字)[^\n]{0,160}?(?:日\s*期|签名日期)[：:]?[\s\u3000]*)(?:\d{4}-\d{1,2}-\d{1,2}|\d{4}年\d{1,2}月\d{1,2}日)/g,
      (_m, prefix) => prefix + cnToday
    );
  }
  /* “本人（姓名）____”“医院工作人员（姓名）____”这类无冒号的签名位：直接写姓名 */
  if (v(p.name)) {
    out = out.replace(/(本人（姓名）)((?:<\/span>\s*<span[^>]*>)?)\s*_{3,}/g, (_m, g1, g2) => g1 + g2 + v(p.name) + '\u3000');
  }
  if (doc) {
    out = out.replace(/(医院工作人员（姓名）)((?:<\/span>\s*<span[^>]*>)?)\s*_{3,}/g, (_m, g1, g2) => g1 + g2 + doc + '\u3000');
  }
  if (v(p.diagnosis)) {
    out = out.replace(/(诊断为)((?:<\/span>\s*<span[^>]*>)?)\s*_{3,}/g, (_m, g1, g2) => g1 + g2 + v(p.diagnosis));
  }
  return out;
};

/* 用户整册版式的文书：把患者信息填进表格单元格，并把医师签名线写成当前医师 */
import { saveDocRecord, getDocRecord } from '@client/src/utils/doc-storage';
import CanvasDocEditor, { fillPatientInSnapshot } from '@client/src/components/CanvasDocEditor';
import { useEmrPatientSafe } from './EmrPatientContext';

/** 实际住院天数：入院到出院（在院按今天），至少 1 天 */
function hospitalDaysText(admission?: string, discharge?: string): string {
  if (!admission) return '';
  const start = Date.parse(String(admission).replace(' ', 'T'));
  const end = discharge ? Date.parse(String(discharge).replace(' ', 'T')) : Date.now();
  if (Number.isNaN(start) || Number.isNaN(end)) return '';
  return String(Math.max(1, Math.ceil((end - start) / 86400000)));
}

/** 住院时间在文书里统一显示成「2026年11月11日 23时02分」 */
function formatCnDateText(value?: string): string {
  if (!value) return '';
  const m = String(value).match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})(?:[ T日](\d{1,2})[:时](\d{2}))?/);
  if (!m) return String(value);
  const d = `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
  if (m[4] === undefined) return d;
  return `${d} ${Number(m[4])}时${m[5]}分`;
}

/** 只保留日期：「2026年11月11日」 */
function formatCnDateOnly(value?: string): string {
  const text = formatCnDateText(value);
  return text.split(' ')[0] || '';
}

interface TemplateGroup {
  key: string;
  name: string;
  icon: React.ReactNode;
  templates: TemplateItem[];
}

interface TemplateItem {
  key: string;
  name: string;
  type: string;
}

interface RecordItem {
  id: string;
  docId?: string;
  templateName: string;
  templateKey: string;
  patientName: string;
  status: 'draft' | 'completed';
  updatedAt: string;
}

const TEMPLATE_GROUPS: TemplateGroup[] = [
  {
    key: 'inpatient',
    name: '住院病人病历',
    icon: <Home size={14} />,
    templates: [
      { key: 'ip_overview', name: '住院病案首页', type: 'inpatient' },
      { key: 'ip_admission', name: '入院记录', type: 'inpatient' },
      { key: 'ip_discharge', name: '出院记录', type: 'inpatient' },
      { key: 'ip_death', name: '死亡记录', type: 'inpatient' },
      { key: 'ip_24h_in_out', name: '24小时入出院记录', type: 'inpatient' },
    ],
  },
  {
    key: 'admission',
    name: '入院记录',
    icon: <FileText size={14} />,
    templates: [
      { key: 'admission_note', name: '入院记录', type: 'admission' },
      { key: 'admission_again', name: '再次入院记录', type: 'admission' },
      { key: 'admission_24h', name: '24小时内入院记录', type: 'admission' },
    ],
  },
  {
    key: 'course',
    name: '病程记录',
    icon: <ScrollText size={14} />,
    templates: [
      { key: 'course_daily', name: '日常病程记录', type: 'course' },
      { key: 'course_first', name: '首次病程记录', type: 'course' },
      { key: 'course_superior', name: '上级医师查房记录', type: 'course' },
      { key: 'course_difficult', name: '疑难病例讨论记录', type: 'course' },
      { key: 'course_preop', name: '术前小结', type: 'course' },
      { key: 'course_postop', name: '术后首次病程记录', type: 'course' },
      { key: 'course_rescue', name: '抢救记录', type: 'course' },
    ],
  },
  {
    key: 'surgery',
    name: '手术记录',
    icon: <Scissors size={14} />,
    templates: [
      { key: 'surgery_record', name: '手术记录', type: 'surgery' },
      { key: 'surgery_apply', name: '手术申请单', type: 'surgery' },
      { key: 'surgery_safety', name: '手术安全核查表', type: 'surgery' },
    ],
  },
  {
    key: 'discharge',
    name: '出院记录',
    icon: <ClipboardList size={14} />,
    templates: [
      { key: 'discharge_summary', name: '出院记录', type: 'discharge' },
      { key: 'discharge_death', name: '死亡记录', type: 'discharge' },
      { key: 'discharge_24h', name: '24小时内出院记录', type: 'discharge' },
    ],
  },
  {
    key: 'nursing',
    name: '护理表单',
    icon: <HeartPulse size={14} />,
    templates: [
      { key: 'nursing_admission', name: '入院护理评估单', type: 'nursing' },
      { key: 'nursing_record', name: '护理记录单', type: 'nursing' },
      { key: 'nursing_temp', name: '体温单', type: 'nursing' },
      { key: 'nursing_execute', name: '医嘱执行单', type: 'nursing' },
    ],
  },
];


export default function EmrWorkbenchPage({ historyMode = false }: { historyMode?: boolean } = {}) {
  const navigate = useNavigate();
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(() => typeof window !== 'undefined' && window.innerWidth < 900);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('admission_note');
  const [selectedGroupName, setSelectedGroupName] = useState<string>('入院记录');
  const [searchKeyword, setSearchKeyword] = useState('');
  /* 患者检索范围：住院 / 门诊（不再提供“全部”，默认在院患者） */
  const [patientScope, setPatientScope] = useState<'inpatient' | 'outpatient'>('inpatient');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(() => {
    // 工作台直接打开/重启时沿用上次选择：患者面板不能每次都回到“未选择”。
    try {
      const raw = window.localStorage.getItem('emr_selected_patient');
      const saved = raw ? JSON.parse(raw) : null;
      return saved?.id ? String(saved.id) : null;
    } catch {
      return null;
    }
  });
  const [globalPatient, setGlobalPatient] = useEmrPatientSafe();
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [selectedRecordIds, setSelectedRecordIds] = useState<Set<string>>(new Set());
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(['inpatient', 'admission', 'course', 'surgery', 'discharge', 'nursing'])
  );
  const [patients, setPatients] = useState<GlobalPatient[]>([]);
  /* 在院住院记录（直接来自 /api/his/inpatients），作为住院患者面板的权威名单 */
  const [admittedRoster, setAdmittedRoster] = useState<GlobalPatient[]>([]);
  /* 在院名单刷新信号：切回页面/窗口重新聚焦时再拉一次，刚收的患者不用手动刷新页面 */
  const [rosterTick, setRosterTick] = useState(0);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  /* 首页在切换回旧版 HM 编辑器时 iframe 才挂载，首帧消息会丢；先存起来等 onLoad 再发 */
  const pendingBridgeMessageRef = useRef<Record<string, unknown> | null>(null);
  const currentDocRef = useRef<{ id: string | number; name: string } | null>(null);
  /* doc 参数只在进入页面时消费一次：openTemplateInRichEditor 每次渲染都是新函数，
     若把它放进依赖，点击左侧模板后的重渲染会被这里重新打开 doc=12（入院记录）覆盖。 */
  const autoDocAppliedRef = useRef<string | null>(null);
  /* 全部文书统一由内置 canvas-editor 承载；旧版 HM 编辑器已删除 */
  const [bridgeReady, setBridgeReady] = useState(false);
  const [nativeMode, setNativeMode] = useState(true);
  const [nativeHtml, setNativeHtml] = useState('');
  /* 编辑过程中的正文只存 ref，不回写 state：一旦回写会触发整个工作台重渲染，
     编辑器隐藏输入框失焦，用户连打几个数字只有第一个生效 */
  const nativeEditedRef = useRef('');
  const [nativeDocName, setNativeDocName] = useState('');
/* 当前编辑器里是新开模板（false）还是打开的历史记录（true） */
  const [nativeIsRecord, setNativeIsRecord] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState('');
  /* 当前编辑的是哪一份已保存记录：再次点保存时走 PATCH 覆盖，不再新建一条 */
  const activeRecordIdRef = useRef<string | null>(null);
  const editorNative = nativeMode;
  const autoDocId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('doc') || '' : '';
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const aiContextHtmlRef = useRef('');
  const aiCtxRidRef = useRef('');
  /** 该患者全部已保存病历 + 测评结果，AI 撰写时作为既往资料一并送入 */
  const aiPatientHistoryRef = useRef('');
  const [aiHistoryLoading, setAiHistoryLoading] = useState(false);
  const [aiHistoryStats, setAiHistoryStats] = useState({ docs: 0, assessments: 0, chars: 0 });
  const nativeDocRef = useRef<{ id: string | number; name: string } | null>(null);
  const topBarHeight = 56;

  useEffect(() => {
    let alive = true;
    /* 住院面板改为以「在院住院记录」为准：患者主档的 patientType 在云端可能为空，
       只按主档筛选会出现「在院患者列表里有人、工作台里未找到匹配患者」。 */
    const loadAdmittedRoster = async () => {
      let mapped: GlobalPatient[] = [];
      /* 云端首帧 token/csrf 未就绪时该接口会 401/403 直接抛错，之前只拉一次且吞掉异常，
         结果住院名单空着不再重试，表现就是「住院 tab 搜不到刚收的患者」。这里退避重试。 */
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const res = await listInpatients({ page: 1, pageSize: 500, status: 'admitted' });
          const items = (res?.items || []) as Array<Record<string, any>>;
          mapped = items
          .filter((it) => it && (it.patientName || it.name))
          .map((it) => {
            const name = String(it.patientName || it.name || '');
            const pid = String(it.patientId || it.patient_id || '');
            const ward = String(it.ward || it.currentDeptName || it.department || '');
            return {
              id: pid || `ip_${String(it.id || name)}`,
              patientNo: String(it.patientNo || ''),
              inpatientNo: String(it.inpatientNo || ''),
              inpatientNos: [String(it.inpatientNo || '')].filter(Boolean),
              outpatientNo: '',
              outpatientNos: [],
              admissions: [],
              name,
              gender: String(it.gender || ''),
              age: it.age ?? '',
              phone: String(it.phone || ''),
              idCard: String(it.idCard || it.id_card || ''),
              address: String(it.address || ''),
              department: String(it.currentDeptName || it.department || ''),
              ward,
              bedNo: String(it.bedNo || ''),
              patientType: '住院' as const,
              diagnosis: String(it.diagnosis || ''),
              status: it.status,
              admissionDate: String(it.admissionDate || ''),
              source: 'his' as const,
            } as GlobalPatient;
          });
          if (mapped.length > 0 || !alive) break;
        } catch {
          mapped = [];
        }
        if (!alive) break;
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
      if (alive) setAdmittedRoster(mapped);
    };
    void loadAdmittedRoster();
    return () => { alive = false; };
  }, [rosterTick]);

  /* 回到本页（窗口重新聚焦/可见）时刷新在院名单：刚办理住院的患者立刻能选到 */
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') setRosterTick((t) => t + 1);
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  useEffect(() => {
    const applyPatients = () => {
      const pts = readPatients();
      const ipPts = pts.filter((p) => p.patientType === '住院');
      const opPts = pts.filter((p) => p.patientType !== '住院');
      const patientKey = (p: GlobalPatient) => `${p.name || ''}|${p.gender || ''}|${p.age ?? ''}`;
      const inpatientKeys = new Set(ipPts.map(patientKey));
      const seenIds = new Set<string>();
      const deduped = [...ipPts, ...opPts].filter((p) => {
        if (!p.id || seenIds.has(p.id)) return false;
        if (!ipPts.includes(p) && inpatientKeys.has(patientKey(p))) return false;
        seenIds.add(p.id);
        return true;
      });
      /* 在院患者永远排在前面，且不参与 50 条截断，避免主档人多时住院患者被切掉看不到 */
      const merged: GlobalPatient[] = [...admittedRoster];
      for (const p of deduped) {
        const existed = merged.some(
          (rp) =>
            rp.id === p.id ||
            (Boolean(p.inpatientNo) && rp.inpatientNo === p.inpatientNo) ||
            (rp.name === p.name && String(rp.age ?? '') === String(p.age ?? '')),
        );
        if (!existed) merged.push(p);
      }
      setPatients(merged.slice(0, 200));
    };
    applyPatients();
    void syncGlobalPatientsFromApi().catch(() => undefined).then(applyPatients);
  }, [admittedRoster]);

  useEffect(() => {
    let alive = true;
    getAiHealth()
      .then((h) => { if (alive) setAiEnabled(Boolean(h?.enabled)); })
      .catch(() => { if (alive) setAiEnabled(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let active = true;
    listDocumentRecords({ page: 1, pageSize: 200 })
      .then((res) => {
        if (!active) return;
        const mapTemplateKey = (typeNameRaw: unknown) => {
          const typeName = typeof typeNameRaw === 'string' ? typeNameRaw : '';
          if (typeName.includes('入院')) return 'admission_note';
          if (typeName.includes('首次病程')) return 'course_first';
          if (typeName.includes('病案首页')) return 'ip_overview';
          if (typeName.includes('出院')) return 'discharge_summary';
          return 'admission_note';
        };
        setRecords((res?.items ?? []).map((item) => ({
          id: item.id,
          templateName: item.typeName || '未命名文书',
          templateKey: mapTemplateKey(item.typeName),
          patientName: item.patientName,
          status: 'completed' as const,
          updatedAt: item.createdAt ? item.createdAt.slice(0, 16).replace('T', ' ') : '—',
        })));
      })
      .catch(() => { if (active) setRecords([]); });
    return () => { active = false; };
  }, []);

  const currentTemplate = useMemo(() => {
    for (const g of TEMPLATE_GROUPS) {
      const t = g.templates.find((t) => t.key === selectedTemplateKey);
      if (t) return t;
    }
    return null;
  }, [selectedTemplateKey]);

  /* 首页专用 HM 编辑器只保留「住院病案首页」这一份，其余 309 份全部由 canvas-editor 承担 */
  const bridgeTemplates = useMemo(
    () => docTemplates.filter((t) => t.name === '住院病案首页').map((t) => ({ id: String(t.id), cat: t.cat, name: t.name })),
    []
  );

  const currentPatient = useMemo(
    () => patients.find((pt) => pt.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  /* 患者主档异步加载后，用全局患者/本地缓存把工作台选中患者补上。
     这样从任意住院子目录切回来、或重启应用，右侧患者面板仍停在同一位患者。 */
  useEffect(() => {
    if (selectedPatientId && patients.some((pt) => pt.id === selectedPatientId)) return;
    let savedId = '';
    let savedName = '';
    try {
      const raw = window.localStorage.getItem('emr_selected_patient');
      const saved = raw ? JSON.parse(raw) : null;
      savedId = saved?.id ? String(saved.id) : '';
      savedName = saved?.name ? String(saved.name) : '';
    } catch {
      // 本地缓存不可用时仅依赖全局上下文
    }
    const hit =
      patients.find((pt) => pt.id === (globalPatient?.id || savedId)) ||
      patients.find((pt) => savedName && pt.name === savedName) ||
      patients.find((pt) => globalPatient?.name && pt.name === globalPatient.name);
    if (hit) setSelectedPatientId(hit.id);
  }, [patients, globalPatient, selectedPatientId]);

  /* 新文书开单医生：必须选一位，默认第一位本院医生 */
  const [selectedDocDoctor, setSelectedDocDoctor] = useState(() => {
    try {
      return window.localStorage.getItem('emr_new_doc_doctor')?.trim() || '';
    } catch {
      return '';
    }
  });
  /* 左侧模板树搜索关键词 */
  const [tplQuery, setTplQuery] = useState('');
  /* 开单医生搜索选择器 */
  const [doctorPickerOpen, setDoctorPickerOpen] = useState(false);
  const [doctorQuery, setDoctorQuery] = useState('');
  /* 医院人员台账（/api/his/users）：开单医生只认医院库，不用编辑器自带的演示医生 */
  const [rosterDoctors, setRosterDoctors] = useState<Array<{ name: string; title: string; department: string }>>([]);
  const [rosterLoading, setRosterLoading] = useState(true);
  const [rosterError, setRosterError] = useState('');
  const [rosterReloadKey, setRosterReloadKey] = useState(0);
  const doctorPickerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!doctorPickerOpen) return;
    const onDown = (e: MouseEvent) => {
      if (doctorPickerRef.current && !doctorPickerRef.current.contains(e.target as Node)) {
        setDoctorPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [doctorPickerOpen]);
  const changeDocDoctor = (name: string) => {
    setSelectedDocDoctor(name);
    try {
      if (name) window.localStorage.setItem('emr_new_doc_doctor', name);
      else window.localStorage.removeItem('emr_new_doc_doctor');
    } catch {
      // 本地缓存不可用不影响本次选择
    }
  };

  const dutyDoctorName = useMemo(() => {
    try {
      const raw = window.localStorage.getItem('his_duty_doctor');
      if (raw) {
        const saved = JSON.parse(raw) as { name?: string };
        if (saved?.name?.trim()) return saved.name.trim();
      }
    } catch {
      // 值班医生缓存不可用时留空，由医院台账第一位兜底
    }
    return '';
  }, []);

  /* 拉取医院人员台账：开单医生只认医院库，不再使用编辑器演示医生或旧缓存兜底 */
  useEffect(() => {
    let alive = true;
    setRosterLoading(true);
    setRosterError('');
    (async () => {
      try {
        const { items } = await listUsers();
        const rows = (items || [])
          .filter((u) => u.isActive !== false)
          .filter((u) => {
            const roles = Array.isArray(u.roles) ? u.roles : [];
            const title = String(u.title || '');
            return roles.includes('doctor') || /医师/.test(title);
          })
          .map((u) => ({
            id: String(u.id || ''),
            name: String(u.realName || u.username || '').trim(),
            title: String(u.title || '').trim(),
            department: String(u.department || '').trim(),
            empNo: String(u.employeeNo || '').trim(),
          }))
          .filter((u) => u.name);
        if (!alive) return;
        if (rows.length === 0) {
          setRosterDoctors([]);
          setRosterError('医院医生库返回为空，请检查本地 API 是否启动');
          return;
        }
        /* 置顶顺序：乐可第一、奶蛙第二、黄昕柔第三、小乖（工号 X0001）第四，其余按医院台账顺序 */
        const pin = (match: (u: { name: string; empNo: string }) => boolean, targetIndex: number) => {
          const idx = rows.findIndex(match);
          if (idx < 0) return;
          const [item] = rows.splice(idx, 1);
          rows.splice(Math.min(targetIndex, rows.length), 0, item);
        };
        pin((u) => u.name === '小乖' || u.empNo === 'X0001', 3);
        pin((u) => u.name === '黄昕柔', 2);
        pin((u) => u.name === '奶蛙' || u.name === '奶蛙医生', 1);
        pin((u) => u.name === '乐可', 0);
        setRosterDoctors(rows);
        setSelectedDocDoctor((cur) => {
          const next = cur && rows.some((r) => r.name === cur)
            ? cur
            : (rows.find((r) => r.name === dutyDoctorName)?.name || rows[0]?.name || '');
          try {
            if (next) window.localStorage.setItem('emr_new_doc_doctor', next);
          } catch {
            // 缓存不可用不影响本次选择
          }
          return next;
        });
        try {
          window.localStorage.setItem('his_doctors', JSON.stringify(rows));
        } catch {
          // 缓存配额不足不影响本次选择器使用
        }
      } catch {
        if (alive) {
          setRosterDoctors([]);
          setRosterError('医院医生库连接失败，请确认本地 API（3000）已启动');
        }
      } finally {
        if (alive) setRosterLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [dutyDoctorName, rosterReloadKey]);

  /* 全院医生库：完全取自医院人员台账，不再回退编辑器演示数据 */
  const doctorOptions = useMemo(() => {
    const list: Array<{ name: string; title: string; department: string }> = [];
    rosterDoctors.forEach((raw) => {
      const name = String(raw.name || '').trim();
      if (!name || list.some((x) => x.name === name)) return;
      list.push({ name, title: String(raw.title || '').trim(), department: String(raw.department || '').trim() });
    });
    return list;
  }, [rosterDoctors]);

  const effectiveDocDoctor = selectedDocDoctor;
  const selectedDoctorMeta = doctorOptions.find((d) => d.name === effectiveDocDoctor);
  const filteredDoctorOptions = useMemo(() => {
    const kw = doctorQuery.trim().toLowerCase();
    if (!kw) return doctorOptions;
    return doctorOptions.filter((d) =>
      [d.name, d.title, d.department].join(' ').toLowerCase().includes(kw),
    );
  }, [doctorOptions, doctorQuery]);

  const patientBridgeInfo = useMemo(() => {
    if (!currentPatient) return {};
    const outpatientNo = currentPatient.outpatientNo || currentPatient.outpatientNos?.[0] || '';
    const primaryNo = currentPatient.patientType === '门诊'
      ? (outpatientNo || currentPatient.patientNo)
      : (currentPatient.inpatientNo || outpatientNo || currentPatient.patientNo);
    return {
      name: currentPatient.name,
      gender: currentPatient.gender,
      age: String(currentPatient.age ?? ''),
      department: currentPatient.department,
      dept: currentPatient.department,
      ward: currentPatient.ward,
      bedNo: currentPatient.bedNo,
      inpatientNo: currentPatient.inpatientNo || primaryNo,
      outpatientNo,
      patientNo: primaryNo,
      patientType: currentPatient.patientType,
      diagnosis: currentPatient.diagnosis,
      admissionDate: currentPatient.admissionDate,
      dischargeDate: currentPatient.dischargeDate,
      visitDate: currentPatient.admissionDate,
      idCard: currentPatient.idCard,
      phone: currentPatient.phone,
      address: currentPatient.address,
      doctorName: effectiveDocDoctor,
      /* 医师分工：在院患者页设置后，病案首页的科主任/主治/住院医师栏自动带出 */
      superiorDoctor: currentPatient.superiorDoctor || '',
      attendingDoctor: currentPatient.attendingDoctor || '',
      primaryDoctor: currentPatient.primaryDoctor || '',
      /* 在院患者页「住院设置」保存的诊断与时间 */
      outpatientDiagnosis: (currentPatient as unknown as { outpatientDiagnosis?: string }).outpatientDiagnosis || '',
      admissionDiagnosis:
        (currentPatient as unknown as { admissionDiagnosis?: string }).admissionDiagnosis ||
        currentPatient.diagnosis ||
        '',
      dischargeDiagnosis: (currentPatient as unknown as { dischargeDiagnosis?: string }).dischargeDiagnosis || '',
      /* 首页人口学、联系人：在院患者页预设 */
      birthDate: (currentPatient as unknown as { birthDate?: string }).birthDate || '',
      nativePlace: (currentPatient as unknown as { nativePlace?: string }).nativePlace || '',
      nationality: (currentPatient as unknown as { nationality?: string }).nationality || '',
      maritalStatus: (currentPatient as unknown as { maritalStatus?: string }).maritalStatus || '',
      occupation: (currentPatient as unknown as { occupation?: string }).occupation || '',
      workUnit: (currentPatient as unknown as { workUnit?: string }).workUnit || '',
      contactName: (currentPatient as unknown as { contactName?: string }).contactName || '',
      contactPhone: (currentPatient as unknown as { contactPhone?: string }).contactPhone || '',
      contactRelation: (currentPatient as unknown as { contactRelation?: string }).contactRelation || '',
    };
  }, [currentPatient, effectiveDocDoctor]);

  const openTemplateInRichEditor = (tpl: { id: number; name: string }) => {
    /* 模板树/历史记录里的 id 可能是字符串，严格相等会让点击后直接 return，
       表现为“点了左侧文书，编辑区仍停在入院记录”。统一按字符串比较。 */
    const full = docTemplates.find((item) => String(item.id) === String(tpl.id));
    if (!full) return;
    currentDocRef.current = { id: full.id, name: full.name };
    const richPatient = {
      name: patientBridgeInfo.name,
      gender: patientBridgeInfo.gender,
      age: patientBridgeInfo.age,
      dept: patientBridgeInfo.dept || patientBridgeInfo.department,
      department: patientBridgeInfo.department || patientBridgeInfo.dept,
      ward: patientBridgeInfo.ward,
      bedNo: patientBridgeInfo.bedNo,
      inpatientNo: patientBridgeInfo.inpatientNo,
      inpatientNos: currentPatient?.inpatientNos || [],
      outpatientNo: patientBridgeInfo.outpatientNo,
      outpatientNos: currentPatient?.outpatientNos || [],
      patientNo: patientBridgeInfo.patientNo,
      patientType: patientBridgeInfo.patientType,
      diagnosis: patientBridgeInfo.diagnosis,
      admissionDate: patientBridgeInfo.admissionDate,
      dischargeDate: patientBridgeInfo.dischargeDate,
      visitDate: patientBridgeInfo.visitDate,
      idCard: patientBridgeInfo.idCard,
      phone: patientBridgeInfo.phone,
      address: patientBridgeInfo.address,
      doctorName: effectiveDocDoctor,
      superiorDoctor: patientBridgeInfo.superiorDoctor,
      attendingDoctor: patientBridgeInfo.attendingDoctor,
      primaryDoctor: patientBridgeInfo.primaryDoctor,
      outpatientDiagnosis: patientBridgeInfo.outpatientDiagnosis,
      admissionDiagnosis: patientBridgeInfo.admissionDiagnosis,
      dischargeDiagnosis: patientBridgeInfo.dischargeDiagnosis,
      birthDate: patientBridgeInfo.birthDate,
      nativePlace: patientBridgeInfo.nativePlace,
      nationality: patientBridgeInfo.nationality,
      maritalStatus: patientBridgeInfo.maritalStatus,
      occupation: patientBridgeInfo.occupation,
      workUnit: patientBridgeInfo.workUnit,
      contactName: patientBridgeInfo.contactName,
      contactPhone: patientBridgeInfo.contactPhone,
      contactRelation: patientBridgeInfo.contactRelation,
    };
    /* 病案首页只有“主要诊断／其他诊断”栏：按出院→入院→门诊优先级取第一顺位为主要诊断，其余为其他诊断 */
    const diagnosisSourceText = String(
      patientBridgeInfo.dischargeDiagnosis
      || patientBridgeInfo.admissionDiagnosis
      || patientBridgeInfo.outpatientDiagnosis
      || patientBridgeInfo.diagnosis
      || '',
    );
    const diagnosisTags = splitDiagnosisNames(diagnosisSourceText);
    const primaryDiagnosisText = diagnosisTags[0] || '';
    const otherDiagnosesText = joinDiagnosisNames(diagnosisTags.slice(1));
    pendingBridgeMessageRef.current = null;
    /* 若该文书存过“更改模板”的版本，优先用当前启用版本；其次按 id 覆盖重制正文；否则用内置模板 */
    const rawTplHtml = getActiveHtml(full.id);
    const savedTplHtml = rawTplHtml && savedVersionFitsDoc(rawTplHtml, full.name) ? rawTplHtml : undefined;
    const splitHtmlRaw = BOOK_SPLIT_OVERRIDES[String(full.id)];
    /* 置顶文书（14 份同意书）：医师签名处一律留空（保留模板原有下划线），不自动回填当前医师 */
    const noDoctorSign = PIN_TEMPLATE_IDS.includes(Number(full.id));
    /* 置顶同意书签名区的患者姓名同样留空，保留下划线供手写 */
    const noSignPatientName = PIN_TEMPLATE_IDS.includes(Number(full.id));
    const splitHtml = splitHtmlRaw
      ? fillConsentInfo(splitHtmlRaw, { ...richPatient, doctorName: noDoctorSign ? '' : effectiveDocDoctor }, { noDoctorSign, noSignPatientName })
      : undefined;
    const html = savedTplHtml ? preserveWhitespace(savedTplHtml) : (splitHtml ? preserveWhitespace(splitHtml) : (CONSENT_OVERRIDES[full.id] || (() => {
      try {
        /* 纯图片整册（如精神心理病区住院知情同意书）：只用扫描页图，不拼院徽表头与患者信息栏 */
        if (full.barePage && full.fixedHtml) return full.fixedHtml;
        return generateCanvasDocumentHtml(full, richPatient);
      } catch (err) {
        /* 生成失败也要把文书打开，至少显示标题与提示，避免点击后一片空白 */
        logger.error('[EMR] 文书生成失败', { doc: full.name, err });
        try { localStorage.setItem('emr:lastGenErr', `${full.name}: ${(err as any)?.stack || err}`); } catch { /* 忽略 */ }
        return `<p style="text-align:center;font-size:22px;font-weight:bold;margin:24px 0 12px;">${full.name}</p>` +
          `<p style="font-size:15px;line-height:2.0;">该文书模板数据不完整，已按空白模板打开，可手工填写。</p>`;
      }
    })()));
    nativeDocRef.current = { id: full.id, name: full.name };
    activeRecordIdRef.current = null;
    setNativeIsRecord(false);
    setNativeDocName(full.name);
    /* 内置正文若带内核快照（CDEJSON），HTML 层的信息栏填充不生效，改为直接改写快照文本，
       让“选择患者”后表头患者信息栏自动带出姓名/性别/年龄/住院号/病区/床号 */
    const filledHtml = currentPatient
      ? fillPatientInSnapshot(html, {
          name: richPatient.name,
          gender: richPatient.gender,
          age: /^\d+$/.test(String(richPatient.age || '')) ? `${richPatient.age}岁` : String(richPatient.age || ''),
          inpatientNo: richPatient.inpatientNo,
          ward: richPatient.ward,
          dept: richPatient.dept,
          bedNo: richPatient.bedNo,
          superiorDoctor: richPatient.superiorDoctor,
          attendingDoctor: richPatient.attendingDoctor,
          primaryDoctor: richPatient.primaryDoctor,
          outpatientDiagnosis: richPatient.outpatientDiagnosis,
          admissionDiagnosis: richPatient.admissionDiagnosis,
          dischargeDiagnosis: richPatient.dischargeDiagnosis,
          primaryDiagnosis: primaryDiagnosisText,
          otherDiagnoses: otherDiagnosesText,
          admissionDate: formatCnDateText(richPatient.admissionDate),
          dischargeDate: formatCnDateText(richPatient.dischargeDate),
          hospitalDays: hospitalDaysText(richPatient.admissionDate, richPatient.dischargeDate),
          idCard: richPatient.idCard,
          birthDate: formatCnDateOnly(richPatient.birthDate),
          nativePlace: richPatient.nativePlace,
          nationality: richPatient.nationality,
          maritalStatus: richPatient.maritalStatus,
          occupation: richPatient.occupation,
          workUnit: richPatient.workUnit,
          address: richPatient.address,
          contactName: richPatient.contactName,
          contactPhone: richPatient.contactPhone,
          contactRelation: richPatient.contactRelation,
        })
      : html;
    nativeEditedRef.current = filledHtml;
    setNativeHtml(filledHtml);
  };

  /* 内置富文本内核（线上兜底）用：本院 309 份文书按分类分组 */
  const nativeGroups = useMemo(() => {
    const order: string[] = [];
    const map = new Map<string, Array<{ id: number; name: string }>>();
    /* 置顶文书：用户自己排版的新增同意书 14 份置顶，其余 pin 的照旧 */
    const PIN_IDS = PIN_TEMPLATE_IDS;
    const pinned = docTemplates
      .filter((t) => PIN_IDS.includes(Number(t.id)))
      .sort((a, b) => Number(a.id) - Number(b.id))
      .map((t) => ({ id: t.id, name: t.name }));
    for (const t of docTemplates) {
      if (t.name === '住院病案首页') continue;
      /* 整册 1018“精神心理病区住院知情同意书”已拆成 14 份单册，整册条目从列表移除 */
      if (Number(t.id) === 1018) continue;
      if (PIN_IDS.includes(Number(t.id))) continue;
      /* 入院须知与入院宣教属于整册同意书内的连续内容，不再单独列出 */
      if (t.name === '入院须知与入院宣教') continue;
      if (typeof t.pin === 'number') continue;
      if (!map.has(t.cat)) {
        map.set(t.cat, []);
        order.push(t.cat);
      }
      map.get(t.cat)!.push({ id: t.id, name: t.name });
    }
    /* 分类顺序：置顶文书固定最上，住院病案第二，知情同意书紧随其后，其余按原插入顺序 */
    const HEAD_CATS = ['住院病案', '知情同意书'];
    const ordered = order.filter((c) => c !== '置顶文书' && !HEAD_CATS.includes(c));
    const head = HEAD_CATS.filter((c) => map.has(c));
    /* 置顶文书这一组本身不再直接放条目，条目全部收进“知情同意书（湘雅二医院同款）”文件夹（二级） */
    const groups: Array<{
      cat: string;
      items: Array<{ id: number; name: string }>;
      folders?: Array<{ cat: string; items: Array<{ id: number; name: string }> }>;
    }> = [];
    if (pinned.length) {
      /* 置顶文书（第一组）保留在最上方；本院自排的同意书整组下移到第二组“湘雅二医院同款文书”，
         组内再套一个文件夹“知情同意书（湘雅二医院同款）” */
      groups.push({ cat: '置顶文书', items: [], folders: [] });
      groups.push({
        cat: '湘雅二医院同款文书',
        items: [],
        folders: [{ cat: CONSENT_FOLDER_CAT, items: pinned }],
      });
    }
    for (const cat of [...head, ...ordered]) {
      groups.push({ cat, items: map.get(cat) || [] });
    }
    return groups;
  }, []);

  /* 模板搜索：命中名称即过滤，分类自动展开 */
  const visibleNativeGroups = useMemo(() => {
    const kw = tplQuery.trim();
    if (!kw) return nativeGroups;
    return nativeGroups
      .map((g) => ({
        cat: g.cat,
        items: g.items.filter((t) => t.name.includes(kw) || g.cat.includes(kw)),
        folders: g.folders
          ?.map((f) => ({
            cat: f.cat,
            items: f.items.filter((t) => t.name.includes(kw) || f.cat.includes(kw) || g.cat.includes(kw)),
          }))
          .filter((f) => f.items.length > 0),
      }))
      .filter((g) => g.items.length > 0 || (g.folders && g.folders.length > 0));
  }, [nativeGroups, tplQuery]);


  /* 内置内核首次进入时把 309 份文书的分类全部展开，避免用户以为没加载 */
  useEffect(() => {
    if (!nativeMode) return;
    setExpandedGroups(
      new Set(nativeGroups.flatMap((g) => [g.cat, ...(g.folders || []).map((f) => f.cat)])),
    );
  }, [nativeMode, nativeGroups]);

  /* 富文本编辑器默认不预开任何文书：用户从左侧文书树点选后才加载，避免一进来就顶上一份入院记录 */
  useEffect(() => {
    if (!nativeMode || nativeHtml) return;
    if (autoDocId) return;
    nativeEditedRef.current = '';
    setNativeHtml('');
    setNativeDocName('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nativeMode, autoDocId]);

  /* 切换患者后，当前 canvas 文书按新患者信息重建，保证姓名/床号/住院号同步 */
  useEffect(() => {
    if (!nativeMode) return;
    const cur = nativeDocRef.current;
    if (!cur) return;
    openTemplateInRichEditor(cur);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientBridgeInfo, nativeMode]);

  /* 从模板管理器/文书列表带 doc=id 进入时，内置内核也直接在富文本画布打开，不跳填空表单。
     只消费一次，避免之后点左侧其他模板时又被 doc 参数重置回入院记录。 */
  useEffect(() => {
    if (!nativeMode || !autoDocId) return;
    if (autoDocAppliedRef.current === String(autoDocId)) return;
    autoDocAppliedRef.current = String(autoDocId);
    const tpl = docTemplates.find((t) => String(t.id) === String(autoDocId));
    if (tpl) openTemplateInRichEditor(tpl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nativeMode, autoDocId]);

  /* 内置内核打印：只输出 A4 画布，隐藏工具栏、文书树、患者面板，避免打印到工作台外壳 */
  useEffect(() => {
    if (!nativeMode) return;
    const style = document.createElement('style');
    style.id = 'emr-native-print-style';
    style.textContent = `
      @media print {
        body * { visibility: hidden !important; }
        .emr-native-canvas, .emr-native-canvas * { visibility: visible !important; }
        .emr-native-canvas {
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          min-height: 0 !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .cde-root, .cde-body, .cde-canvas-scroll, .cde-editor-canvas {
          overflow: visible !important;
          height: auto !important;
          max-height: none !important;
          min-height: 0 !important;
        }
        .cde-toolbar, .cde-statusbar { display: none !important; }
        .emr-native-docname { display: none !important; }
        @page { size: A4 portrait; margin: 10mm; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, [nativeMode]);

  const filteredPatients = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    /* 住院 tab 直接并入「在院住院记录」：即便主档 patientType 缺失、或名单刷新晚到，
       在院患者也不会从选择面板里消失 */
    const pool: GlobalPatient[] = patientScope === 'inpatient'
      ? (() => {
        const union: GlobalPatient[] = [...admittedRoster];
        for (const p of patients) {
          const dup = union.some(
            (rp) =>
              rp.id === p.id ||
              (Boolean(p.inpatientNo) && rp.inpatientNo === p.inpatientNo) ||
              (rp.name === p.name && String(rp.age ?? '') === String(p.age ?? '')),
          );
          if (!dup) union.push(p);
        }
        return union;
      })()
      : patients;
    const list = pool.filter((p) => {
      if (patientScope === 'inpatient' && p.patientType !== '住院') return false;
      if (patientScope === 'outpatient' && p.patientType === '住院') return false;
      if (!kw) return true;
      return (
        p.name.toLowerCase().includes(kw) ||
        (p.patientNo || '').toLowerCase().includes(kw) ||
        (p.inpatientNo || '').toLowerCase().includes(kw) ||
        (p.outpatientNo || '').toLowerCase().includes(kw)
      );
    });
    /* 按住院号分栏排列：最新住院号在上（住院号越大越新），没有住院号的排在最后 */
    const noOf = (p: { inpatientNo?: string; patientNo?: string }) => String(p.inpatientNo || p.patientNo || '');
    return [...list].sort((a, b) => {
      const na = noOf(a);
      const nb = noOf(b);
      if (na && !nb) return -1;
      if (!na && nb) return 1;
      if (na.length !== nb.length) return nb.length - na.length;
      const cmp = nb.localeCompare(na, 'zh-CN', { numeric: true });
      if (cmp !== 0) return cmp;
      return a.name.localeCompare(b.name, 'zh-CN');
    });
  }, [patients, admittedRoster, searchKeyword, patientScope]);

  /* 右侧列表读的是“编辑器保存”的文书库（emr-docs），与保存动作同一套数据源；
     之前读的是另一套病历接口，所以保存完在列表里永远看不到 */
  const [savedDocs, setSavedDocs] = useState<
    Array<{ id: string; docId: string; templateName: string; status: 'completed' | 'draft'; updatedAt: string }>
  >([]);
  /* 从「历史文书中心」子目录跳进来时，要回填的那份记录 */
  const pendingOpenRef = useRef<{ id: string; docId: string; templateName: string } | null>(null);
  const pendingDocQueryRef = useRef<{ recordId: string; patientId: string } | null>(null);
  /* 带着「查看编辑」记录进来时，先压住“切患者自动开模板”，等那份记录回填后再放开 */
  const suppressTemplateRef = useRef(false);
  useEffect(() => {
    if (!selectedPatientId) {
      setSavedDocs([]);
      return;
    }
    let active = true;
    listDocRecords({ patientId: selectedPatientId })
      .then((res) => {
        if (!active) return;
        setSavedDocs(
          [...(res?.items ?? [])]
            .sort((a, b) => {
              const ta = String(a.updatedAt || (a as { createdAt?: string }).createdAt || '');
              const tb = String(b.updatedAt || (b as { createdAt?: string }).createdAt || '');
              return tb.localeCompare(ta);
            })
            .map((item) => ({
            id: String(item.id),
            docId: String(item.docId ?? ''),
            templateName: item.docName || '未命名文书',
            status: item.status === 'draft' ? 'draft' : 'completed',
            updatedAt: (() => {
              const raw = item.updatedAt || (item as { createdAt?: string }).createdAt;
              return raw ? String(raw).slice(0, 16).replace('T', ' ') : '—';
            })(),
          })),
        );
      })
      .catch(() => {
        if (active) setSavedDocs([]);
      });
    return () => {
      active = false;
    };
  }, [selectedPatientId, records]);

  const patientRecords = savedDocs;

  /* 点开历史列表里的某一份：按记录 id 取回正文 HTML，回填编辑器，可继续编辑、另行保存 */
  const openSavedRecord = async (rec: { id: string; docId: string; templateName: string }) => {
    try {
      const full = await getDocRecord(rec.id);
      /* 保存下来的正文里换行是 span 内的裸 \n，浏览器重绘会把 \n 折成空格，
         必须补 white-space:pre-wrap 才能原样还原用户保存时的换行与首行缩进 */
      const html = preserveWhitespace(String(full?.richHtml || ''));
      if (!html.trim()) {
        toast.error('该记录没有可编辑的正文');
        return;
      }
      currentDocRef.current = { id: rec.docId, name: rec.templateName };
      nativeDocRef.current = { id: rec.docId, name: rec.templateName };
      activeRecordIdRef.current = rec.id;
      setNativeIsRecord(true);
      setNativeDocName(rec.templateName);
      nativeEditedRef.current = html;
    setNativeHtml(html);
      toast.success(`已打开：${rec.templateName}`);
    } catch (err) {
      console.error('打开已存文书失败', err);
      toast.error('打开失败，请重试');
    }
  };

  const saveDocHtml = async (html: string, docArg?: { id: string | number; name: string } | null) => {
    const doc = docArg || currentDocRef.current;
    if (!doc) {
      toast.warning('请先在左侧文书树中选择文书');
      return;
    }
    if (!currentPatient) {
      toast.warning('请先选择患者');
      return;
    }
    if (!html.trim()) {
      toast.warning('编辑器内容为空，未保存');
      return;
    }
    try {
      const now = new Date().toISOString();
      /* 落盘前统一补 white-space:pre-wrap：画布导出的换行是 span 里的裸 \n，
         不补的话重新打开/打印时换行会被折成空格，等于用户删的、加的空行都白做。
         已经是 pre-wrap 的不重复加。 */
      const storedHtml = preserveWhitespace(String(html));
      /* 已打开的历史记录：再次保存走 PATCH 覆盖同一条，不生成新文书 */
      const openedId = activeRecordIdRef.current;
      if (openedId && /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(openedId)) {
        await saveDocRecord({
          id: openedId,
          docId: String(doc.id),
          docName: doc.name,
          patientId: currentPatient.id,
          patientName: currentPatient.name,
          formData: {},
          richHtml: storedHtml,
          doctorName: effectiveDocDoctor || currentPatient.doctor || '',
          doctorSigned: false,
          status: 'saved',
          createdAt: now,
          updatedAt: now,
        });
        const timeText = now.slice(0, 16).replace('T', ' ');
        setRecords((prev) =>
          prev.map((r) => (r.id === openedId ? { ...r, templateName: doc.name, updatedAt: timeText } : r)),
        );
        setSavedDocs((prev) =>
          prev.map((d) =>
            d.id === openedId ? { ...d, templateName: doc.name, updatedAt: timeText } : d,
          ),
        );
        setLastSavedAt(timeText);
        toast.success('已覆盖保存到当前文书');
        return;
      }
      const saved = await saveDocRecord({
        id: `doc_${doc.id}_${Date.now()}`,
        docId: String(doc.id),
        docName: doc.name,
        patientId: currentPatient.id,
        patientName: currentPatient.name,
        formData: {},
        richHtml: storedHtml,
        doctorName: effectiveDocDoctor || currentPatient.doctor || '',
        doctorSigned: false,
        status: 'saved',
        createdAt: now,
        updatedAt: now,
      });
      activeRecordIdRef.current = saved.id;
      const timeText = now.slice(0, 16).replace('T', ' ');
      setRecords((prev) => [
        {
          id: saved.id,
          docId: saved.docId,
          templateName: saved.docName,
          templateKey: `doc_${doc.id}`,
          patientName: saved.patientName || currentPatient.name,
          status: 'completed',
          updatedAt: timeText,
        },
        ...prev,
      ]);
      setLastSavedAt(timeText);
      toast.success('文书已保存到当前患者名下');
    } catch (err) {
      console.error('保存文书失败', err);
      toast.error('保存失败，请重试');
    }
  };

  const sendBridgeMessage = (message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(message, '*');
  };

  const stripAiHtml = (html: string) => String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 300)
    .join('\n');

  const aiStorageKey = () => `emr_ai_chat_${String(currentDocRef.current?.id || 'current')}`;

  const loadAiHistory = () => {
    try {
      const raw = window.localStorage.getItem(aiStorageKey());
      const parsed = raw ? (JSON.parse(raw) as AiMessage[]) : [];
      setAiMessages(parsed.filter((m) => m.role === 'user' || m.role === 'assistant'));
    } catch {
      setAiMessages([]);
    }
  };

  const persistAiHistory = (messages: AiMessage[]) => {
    try {
      window.localStorage.setItem(aiStorageKey(), JSON.stringify(messages));
    } catch {
      // 历史记录仅作本地草稿缓存，写入失败不影响对话
    }
  };

  const clearAiHistory = () => {
    setAiMessages([]);
    persistAiHistory([]);
  };

  const requestAiContext = () => {
    if (editorNative) {
      aiContextHtmlRef.current = nativeHtml;
      return;
    }
    const rid = `aiCtx_${Date.now()}`;
    aiCtxRidRef.current = rid;
    sendBridgeMessage({ type: 'emr:getHtml', rid });
  };

  /**
   * 读取该患者全部历史资料：
   * 1) 已保存的全部病历文书（入院记录、首次病程、日常病程、出院小结等）
   * 2) 全部量表测评结果（分数、分级、诊断与建议）
   * AI 撰写入院记录时必须能引用已经写好的病程，否则只会空写。
   */
  const loadPatientHistoryContext = async () => {
    const p = currentPatient;
    if (!p) {
      aiPatientHistoryRef.current = '';
      setAiHistoryStats({ docs: 0, assessments: 0, chars: 0 });
      return;
    }
    setAiHistoryLoading(true);
    const blocks: string[] = [];
    let docCount = 0;
    let assessmentCount = 0;
    let charCount = 0;
    try {
      const res = await listDocRecords({ patientId: p.id });
      const items = [...(res?.items || [])].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      for (const item of items.slice(0, 16)) {
        let rec = item;
        if (!rec.richHtml) {
          try {
            rec = (await getDocRecord(item.id)) || item;
          } catch {
            rec = item;
          }
        }
        const text = stripAiHtml(rec?.richHtml || '').replace(/\s+/g, ' ').trim();
        if (!text) continue;
        const date = String(rec.updatedAt || item.updatedAt || '').slice(0, 10);
        blocks.push(`【${rec.docName || item.docName || '病历文书'}｜${date}】\n${text.slice(0, 1400)}`);
        docCount += 1;
        charCount += (text.match(/[\u4e00-\u9fff]/g) || []).length;
        if (blocks.join('\n\n').length > 18000) break;
      }
    } catch (error) {
      logger.warn('[AI] 读取历史病历失败', error);
    }
    /* 病程记录、知情同意书、处方、编辑器保存的文书：统一补进上下文 */
    try {
      const ctx = await buildPatientClinicalContext(p as unknown as import('@client/src/data/patients').Patient, { includeCloudDocs: false });
      if (ctx.text) {
        blocks.push(ctx.text);
        docCount += ctx.stats.docCount;
        charCount += ctx.stats.charCount;
      }
    } catch (error) {
      logger.warn('[AI] 读取病程/同意书/处方失败', error);
    }
    try {
      const res = await searchAssessments({ userName: p.name, pageSize: 20 });
      const items = res?.items || [];
      for (const a of items.slice(0, 12)) {
        const date = String(a.createdAt || '').slice(0, 10);
        const factorText = a.factorScores && Object.keys(a.factorScores).length > 0
          ? `；因子分：${Object.entries(a.factorScores).map(([k, v]) => `${k} ${v}`).join('、')}`
          : '';
        blocks.push(
          `【量表测评｜${date}】${a.scaleName}：总分 ${a.totalScore ?? '—'}，分级 ${a.resultLevel || '—'}，结论 ${a.resultDiagnosis || '—'}，建议 ${a.resultSuggestion || '—'}${factorText}`
        );
        assessmentCount += 1;
        charCount += 80;
      }
    } catch (error) {
      logger.warn('[AI] 读取历史测评失败', error);
    }
    aiPatientHistoryRef.current = blocks.join('\n\n').slice(0, 20000);
    setAiHistoryStats({ docs: docCount, assessments: assessmentCount, chars: charCount });
    setAiHistoryLoading(false);
  };

  const openAiDialog = () => {
    loadAiHistory();
    requestAiContext();
    void loadPatientHistoryContext();
    setAiOpen(true);
  };

  const buildAiUserPrompt = (input: string) => {
    const docName = currentDocRef.current?.name || nativeDocName || '当前文书';
    const patientLine = [
      `患者：${patientBridgeInfo.name || '未填写'}，${patientBridgeInfo.gender || ''}，${patientBridgeInfo.age || ''}`,
      patientBridgeInfo.department || patientBridgeInfo.dept ? `科室：${patientBridgeInfo.department || patientBridgeInfo.dept}` : '',
      patientBridgeInfo.ward ? `病区：${patientBridgeInfo.ward}` : '',
      patientBridgeInfo.bedNo ? `床号：${patientBridgeInfo.bedNo}` : '',
      patientBridgeInfo.diagnosis ? `诊断：${patientBridgeInfo.diagnosis}` : '',
      patientBridgeInfo.doctorName ? `医师：${patientBridgeInfo.doctorName}` : '',
    ].filter(Boolean).join('；');
    const existingText = stripAiHtml(aiContextHtmlRef.current || nativeHtml).slice(0, 5000);
    const historyText = aiPatientHistoryRef.current.slice(0, 16000);
    return [
      `当前文书：${docName}`,
      patientLine,
      historyText ? `【该患者既往全部病历与测评资料（写当前文书必须据此保持连续、不得重复或矛盾；入院记录必须写清病程中已经出现的症状变化、用药与检查结果）】\n${historyText}` : '',
      existingText ? `现有正文（仅供理解上下文，不要整段照抄，更不要复述其中身份表头）：\n${existingText}` : '',
      `本次只处理用户要求的题目/分节/字段；不要补写其他未要求的分节。写作要求：${input}`,
    ].filter(Boolean).join('\n\n');
  };

  const handleAiSend = async () => {
    const input = aiInput.trim();
    if (!input || aiLoading) return;
    if (aiHistoryLoading) {
      toast.info('正在读取该患者的历史病历与测评，请稍候再发送');
      return;
    }
    setAiLoading(true);
    const nextUser: AiMessage = { role: 'user', content: input };
    const nextMessages = [...aiMessages, nextUser];
    setAiMessages(nextMessages);
    setAiInput('');
    try {
      const system = [
        '你是医院电子病历写作助手。只输出可直接写入当前文书的中文病历内容；只处理用户本次指定的题目/分节/字段，不撰写其他分节或其他字段，不复述表头身份信息，不输出标题、签名区、Markdown 代码围栏或“以下是”之类的解释。',
        '必须先通读用户提供的“该患者既往全部病历与测评资料”，把其中已记录的起病、症状演变、病程变化、用药调整、检查结果、量表分数与诊断结论作为事实依据写进当前文书；不得装作用户没写过病程而重新空写，也不得与既往记录矛盾。既往资料未提到的检查结果、诊断或用药不得编造。',
        '身份、编号、日期、签名等短字段只输出该字段所需值；病史、经过、记录、意见等叙事/正文类内容应完整、具体，默认不少于 5300 汉字，分段落充分展开；叙事正文只用“患者”指代，不要复述姓名、性别、年龄、床号、住院号、科室、病区或诊断全称。',
        '保持病历客观、规范；不得编造未提供的检查结果、诊断或用药；不确定的内容用“待补充”。',
        '全文必须是简体中文病历表述：严禁出现任何英文单词、英文缩写或英文短语（含 severity、mild、moderate、diagnosis、improved 这类普通英文词，以及 MECT、CBT、MRI、ECG、EEG、PANSS、HAMD 等缩写）；剂量单位一律写“毫克/克/毫升/毫米汞柱”，频次写“每日一次/每晚一次”等中文；需要写疾病严重程度时写“轻/中/重度”，不得中英文混写。若已生成的段落里出现英文，必须改写成对应中文后再输出，不得保留原文。',
      ].join('\n');
      const messages: AiMessage[] = [
        ...nextMessages.slice(0, -1),
        { role: 'user', content: buildAiUserPrompt(input) },
      ];
      const countHan = (text: string) => (text.match(/[\u4e00-\u9fff]/g) || []).length;
      const narrative = /病史|现病史|既往史|个人史|家族史|经过|病程|讨论|会诊|意见|小结|护理|评估|检查所见|查体|诊断依据|鉴别诊断|备注|补充/.test(input);
      const workingMessages = [...messages];
      let reply = '';
      for (let round = 0; round < 4; round += 1) {
        const res = await aiChat({ system, messages: workingMessages, temperature: 0.25, maxTokens: 16000 });
        const rawReply = cleanDocMarkdown(stripThink(res.reply || ''));
        const part = localizeMedicalTerms(sanitizeNarrativeIdentity(rawReply, currentPatient));
        reply = round === 0 ? part : `${reply}\n${part}`;
        workingMessages.push({ role: 'assistant', content: part });
        const han = countHan(reply);
        if (!narrative || han >= 5300 || round === 3) break;
        workingMessages.push({
          role: 'user',
          content: `继续围绕当前题目续写：当前正文约 ${han} 个汉字，需补足到不少于 5300 个汉字；请换用尚未展开的角度补充，不要重复上文已写段落，不要新增其他分节，不要复述表头身份信息，不要输出标题或签名区。`,
        });
      }
      reply = dedupeNarrativeBlocks(reply);
      if (!reply) throw new Error('AI 未返回内容');
      const nextAll = [...nextMessages, { role: 'assistant' as const, content: reply }];
      setAiMessages(nextAll);
      persistAiHistory(nextAll);
    } catch (err) {
      console.error('AI 对话失败', err);
      toast.error(err instanceof Error ? err.message : 'AI 生成失败，请检查本地模型是否启动');
    } finally {
      setAiLoading(false);
    }
  };

  const escapeAiHtml = (text: string) => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const insertAiReply = (text: string) => {
    const content = localizeMedicalTerms(text).trim();
    if (!content) return;
    if (editorNative) {
      const paragraphs = content.split(/\n+/).filter(Boolean)
        .map((line) => `<p>${escapeAiHtml(line)}</p>`)
        .join('');
      const base = nativeEditedRef.current || nativeHtml;
      nativeEditedRef.current = base + paragraphs;
      setNativeHtml(nativeEditedRef.current);
    } else {
      sendBridgeMessage({ type: 'emr:aiInsert', text: content });
    }
    toast.success('AI 内容已追加到当前文书');
  };

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = (e.data || {}) as Record<string, unknown>;
      const type = typeof d.type === 'string' ? d.type : '';
      if (type === 'emr:ready') {
        setBridgeReady(true);
        // 桥接就绪后保持 HM 原生编辑器（顶部固定工具栏 + A4 分页），不再切回内置内核。
        sendBridgeMessage({ type: 'emr:templates', templates: bridgeTemplates });
        if (Object.keys(patientBridgeInfo).length > 0) {
          sendBridgeMessage({ type: 'emr:patient', patient: patientBridgeInfo });
        }
        const autoTpl = autoDocId ? docTemplates.find((t) => String(t.id) === String(autoDocId)) : undefined;
        if (autoTpl) openTemplateInRichEditor(autoTpl);
        return;
      }
      if (type === 'emr:needTemplate') {
        const requestedId = String(d.id || '');
        const requestedName = String(d.name || '').trim();
        const tpl =
          docTemplates.find((t) => String(t.id) === requestedId) ||
          (requestedName ? docTemplates.find((t) => t.name === requestedName) : undefined) ||
          (requestedName ? docTemplates.find((t) => t.name.includes(requestedName) || requestedName.includes(t.name)) : undefined);
        if (!tpl) {
          logger.warn('[EMR] 未匹配到文书模板', { requestedId, requestedName });
          toast.error(`未找到文书：${requestedName || requestedId}`);
          return;
        }
        openTemplateInRichEditor(tpl);
        return;
      }
      if (type === 'emr:loaded') {
        const loadedName = typeof d.name === 'string' ? d.name.trim() : '';
        if (loadedName) {
          const loadedCode = typeof d.tpl === 'string' && d.tpl.trim() ? d.tpl.trim() : loadedName;
          currentDocRef.current = { id: loadedCode, name: loadedName };
        }
        return;
      }
      if (type === 'emr:html') {
        const rid = typeof d.rid === 'string' ? d.rid : '';
        if (rid.startsWith('aiCtx_') && rid === aiCtxRidRef.current) {
          aiContextHtmlRef.current = typeof d.html === 'string' ? d.html : '';
          return;
        }
        void saveDocHtml(typeof d.html === 'string' ? d.html : '');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [bridgeTemplates, patientBridgeInfo, saveDocHtml, openTemplateInRichEditor, autoDocId]);

  useEffect(() => {
    if (Object.keys(patientBridgeInfo).length === 0) return;
    sendBridgeMessage({ type: 'emr:patient', patient: patientBridgeInfo });
  }, [patientBridgeInfo]);

  /* 不再自动打开“入院记录”：刷新或首次进入时画布保持空白，必须由用户从左侧文书树选择 */

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleTemplateClick = (group: TemplateGroup, tpl: TemplateItem) => {
    setSelectedTemplateKey(tpl.key);
    setSelectedGroupName(group.name);
  };

  /* 内置富文本内核：点本院文书 → 在当前富文本画布打开模板 HTML，不再跳转填空式表单 */
  const handleNativeTemplateClick = (tpl: { id: number; name: string }) => {
    /* 住院病案首页直接在本编辑器里填，不再跳 HIS 表单页 */
    if (tpl.name === '住院病案首页') {
      const real = docTemplates.find((item) => String(item.id) === '1017');
      if (real) {
        openTemplateInRichEditor({ id: real.id, name: real.name });
        return;
      }
    }
    openTemplateInRichEditor(tpl);
  };

  const handlePatientClick = (patient: GlobalPatient) => {
    setSelectedPatientId(patient.id);
    /* 写回全局患者上下文与本地缓存：切到其他住院子目录、重启应用都沿用这位患者。 */
    setGlobalPatient(patient as any);
    try {
      window.localStorage.setItem('emr_selected_patient', JSON.stringify(patient));
    } catch {
      // 缓存写失败不影响当前页面继续选患者
    }
    setSelectedRecordIds(new Set());
  };

  /* 从住院工作台点「查看编辑」跳进来时，地址栏带记录与患者：解析一次后抹掉参数 */
  useEffect(() => {
    if (!historyMode) return;
    const params = new URLSearchParams(window.location.search);
    const recordId = params.get('docRecordId');
    if (!recordId) return;
    pendingDocQueryRef.current = { recordId, patientId: params.get('patientId') || '' };
    suppressTemplateRef.current = true;
    params.delete('docRecordId');
    params.delete('patientId');
    const qs = params.toString();
    window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [historyMode]);

  useEffect(() => {
    if (!historyMode) return;
    const q = pendingDocQueryRef.current;
    if (!q || patients.length === 0) return;
    pendingDocQueryRef.current = null;
    void (async () => {
      const full = await getDocRecord(q.recordId).catch(() => null);
      if (!full) {
        suppressTemplateRef.current = false;
        toast.error('该历史文书已不存在');
        return;
      }
      const target = {
        id: q.recordId,
        docId: String(full.docId || ''),
        templateName: full.docName || '未命名文书',
      };
      const patient = q.patientId ? patients.find((p) => String(p.id) === q.patientId) : undefined;
      if (patient && String(patient.id) !== String(selectedPatientId)) {
        /* 先切患者；切患者的自动开模板被 suppressTemplateRef 压住，稳定后再回填这份记录 */
        handlePatientClick(patient);
        window.setTimeout(() => {
          void openSavedRecord(target);
          suppressTemplateRef.current = false;
        }, 500);
        return;
      }
      await openSavedRecord(target);
      suppressTemplateRef.current = false;
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patients, historyMode]);

  /* 患者切换后，把当前正在编辑的模板按新患者重新生成一遍，
     避免右侧已选新患者、中间编辑器还停留在上一位患者的文书。 */
  useEffect(() => {
    if (!selectedPatientId || !currentPatient) return;
    /* 从「查看编辑」带记录进来时，不让模板覆盖那份历史文书 */
    if (suppressTemplateRef.current) return;
    /* 从「历史文书中心」跨患者打开时，优先回填那一份已存文书，不被当前模板覆盖 */
    if (pendingOpenRef.current) {
      const pending = pendingOpenRef.current;
      pendingOpenRef.current = null;
      void openSavedRecord(pending);
      return;
    }
    /* 历史文书中心：切患者不自动开模板，只把上一份文书清掉，等用户点左侧对应文书 */
    if (historyMode) {
      currentDocRef.current = null;
      nativeDocRef.current = null;
      activeRecordIdRef.current = null;
      nativeEditedRef.current = '';
      setNativeIsRecord(false);
      setNativeDocName('');
      setNativeHtml('');
      return;
    }
    const doc = currentDocRef.current;
    const tpl = doc
      ? docTemplates.find((item) => String(item.id) === String(doc.id))
      : (docTemplates.find((item) => item.name === '入院记录') || docTemplates[0]);
    if (tpl) openTemplateInRichEditor(tpl);
    // 只在患者变化时重载；openTemplateInRichEditor 内部会更新编辑器状态
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPatientId, currentPatient?.id]);

  const toggleRecordSelect = (recId: string) => {
    setSelectedRecordIds((prev) => {
      const next = new Set(prev);
      if (next.has(recId)) {
        next.delete(recId);
      } else {
        next.add(recId);
      }
      return next;
    });
  };

  /* 删除勾选的历史文书：云端记录真删，删完立刻从列表移除 */
  const handleDeleteRecords = async () => {
    if (selectedRecordIds.size === 0) {
      toast.warning('请先勾选要删除的记录');
      return;
    }
    const ids = Array.from(selectedRecordIds);
    if (!window.confirm(`确定删除已勾选的 ${ids.length} 份历史文书？删除后不可恢复。`)) return;
    try {
      await Promise.all(ids.map((id) => deleteDocRecord(id)));
      setSavedDocs((prev) => prev.filter((d) => !ids.includes(d.id)));
      setSelectedRecordIds(new Set());
      toast.success(`已删除 ${ids.length} 份历史文书`);
    } catch (err) {
      console.error('删除历史文书失败', err);
      toast.error('删除失败，请重试');
    }
  };

  /* 模板历史版本面板 */
  const [tplVerOpen, setTplVerOpen] = useState(false);
  const [tplVerState, setTplVerState] = useState<DocTemplateVersionState | null>(null);
  const tplKey = () => {
    const doc: any = nativeDocRef.current;
    return doc ? (doc.id ?? doc.name) : null;
  };
  const openTplHistory = () => {
    const key = tplKey();
    if (!key) {
      toast.warning('请先在左侧选择文书模板');
      return;
    }
    setTplVerState(getVersionState(key));
    setTplVerOpen(true);
  };
  /* 切换/删除版本后必须强制把内容灌回画布：setNativeHtml 在内容相同时会被跳过，
     用户会误以为按钮没反应 */
  const applyTemplateHtml = (html: string) => {
    const safe = preserveWhitespace(html);
    nativeEditedRef.current = safe;
    setNativeHtml(safe);
    try {
      const inst = (document.body as any).__cde || (window as any).__emrCde;
      inst?.command?.executeSetHTML?.({ main: safe });
    } catch {
      /* 内核未就绪时留给下次打开 */
    }
  };
  const handleActivateVersion = (v: number) => {
    const key = tplKey();
    if (!key) return;
    setTplVerState(activateVersion(key, v));
    const html = getActiveHtml(key);
    if (html) {
      applyTemplateHtml(html);
      toast.success(`已切换到第 ${v} 版`);
    }
    setTplVerOpen(false);
  };
  const handleDeleteVersion = (v: number) => {
    const key = tplKey();
    if (!key) return;
    const next = deleteVersion(key, v);
    setTplVerState(next);
    if (!next) {
      toast.success(`已删除第 ${v} 版（该文书已无自定义版本，恢复内置模板）`);
      return;
    }
    const html = getActiveHtml(key);
    if (html) applyTemplateHtml(html);
    toast.success(`已删除第 ${v} 版`);
  };

  /** 取当前画布最新 HTML（图片插入有防抖，必须现取） */
  const currentCanvasHtml = () => {    let fresh = nativeEditedRef.current || nativeHtml;
    try {
      const inst = (document.body as any).__cde || (window as any).__emrCde;
      const html = inst?.command?.getHTML?.()?.main;
      if (typeof html === 'string' && html.trim()) {
        fresh = html;
        nativeEditedRef.current = html;
      }
    } catch {
      /* 取不到内核实例时退回缓存 */
    }
    return fresh;
  };

  /** 更改模板：把当前画布内容存成该文书模板的新版本，之后打开默认用它 */
  const handleSaveAsTemplate = () => {
    const doc: any = nativeDocRef.current;
    if (!doc) {
      toast.warning('请先在左侧选择文书模板');
      return;
    }
    const key = doc.id ?? doc.name;
    const html = currentCanvasHtml();
    if (!html || !String(html).trim()) {
      toast.warning('内容为空，未保存模板');
      return;
    }
    /* 原封不动保存，但把空行写成带实体的空段落：
       纯 <p><br></p> 在编辑器重新载入时会被内核塌缩掉，导致少换行、原本一页的内容被挤到下一页 */
    const raw = String(html);
    const stabilized = preserveWhitespace(raw).replace(/<p><br\s*\/?><\/p>/g, '<p><span style="font-size:15px;">&nbsp;</span></p>');
    const state = saveVersion(key, stabilized, { note: '更改模板' });
    toast.success(`已保存为模板第 ${state.active} 版，下次打开默认使用`);
  };

  const handleSave = () => {
    if (!selectedPatientId) {
      toast.warning('请先选择患者');
      return;
    }
    if (editorNative) {
      if (!nativeDocRef.current) {
        toast.warning('请先在左侧选择文书模板');
        return;
      }
      /* 保存时必须现取画布 HTML：图片插入后正文变更回调有 260ms 防抖，
         直接读缓存的 nativeEditedRef 会把刚插的图片漏掉 */
      let fresh = nativeEditedRef.current || nativeHtml;
      try {
        const inst = (document.body as any).__cde || (window as any).__emrCde;
        const html = inst?.command?.getHTML?.()?.main;
        if (typeof html === 'string' && html.trim()) {
          fresh = html;
          nativeEditedRef.current = html;
        }
      } catch {
        // 取不到内核实例时退回缓存内容
      }
      /* 内核导出会吞掉结尾空段落，存入时补一行，再次打开才不会少一行把整页顶上去 */
      /* 内核导出会吞掉结尾空段落，只在正文末尾不是空段落时补一行，
         已经以 <p><br></p> 结尾的不再重复补，避免凭空多出用户删掉的空行 */
      const trimmedTail = String(fresh).replace(/(?:\s|&nbsp;)+$/i, '');
      const padded = /<p[^>]*>\s*(?:<br\s*\/?>)?\s*<\/p>\s*$/i.test(trimmedTail)
        ? trimmedTail
        : `${trimmedTail}<p><br></p>`;
      void saveDocHtml(padded, nativeDocRef.current);
      return;
    }
    if (!currentDocRef.current) {
      toast.warning('请先在左侧文书树中选择文书');
      return;
    }
    sendBridgeMessage({ type: 'emr:getHtml', rid: Date.now() });
  };

  const handlePrint = () => {
    if (editorNative) {
      window.dispatchEvent(new CustomEvent('emr:canvas-print'));
      return;
    }
    sendBridgeMessage({ type: 'emr:print', mode: 'print' });
  };

  const handleExportImage = () => {
    setExportDialogOpen(true);
  };

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const handleClose = () => {
    window.history.back();
  };

  const leftWidth = leftCollapsed ? 0 : 220;
  const embeddedHm = false;
  const compactTopbar = embeddedHm && !isFullscreen;
  const rightPanelWidth = embeddedHm ? 260 : 320;
  const rightWidth = rightCollapsed ? 0 : rightPanelWidth;

  return (
    <TooltipProvider delayDuration={200}>
      <div
        style={{
          position: 'relative',
          inset: 'auto',
          width: '100%',
          height: '100%',
          minHeight: '100%',
          background: '#f3f5f7',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
        }}
      >
        {/* 顶部标题栏 */}
        <div
          style={{
            height: topBarHeight,
            minHeight: topBarHeight,
            background: '#ffffff',
            borderBottom: '1px solid #e4e7ed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
            zIndex: 10,
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Stethoscope size={20} style={{ color: '#2b6cb0' }} />
            <span
              style={{
                fontSize: '16px',
                fontWeight: 600,
                color: '#1f2937',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {historyMode ? '历史文书中心 · 电子病历编辑器' : currentPatient ? '住院病人病历 · 电子病历编辑器' : '住院工作台'}
            </span>
            {currentPatient && (nativeDocName || currentTemplate) && (
              <>
                <span style={{ color: '#d1d5db' }}>|</span>
                <Badge
                  variant="outline"
                  style={{
                    background: '#eff6ff',
                    color: '#2b6cb0',
                    borderColor: '#bfdbfe',
                    fontWeight: 500,
                  }}
                >
                  {nativeDocName || currentTemplate?.name}
                </Badge>
              </>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div ref={doctorPickerRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setDoctorPickerOpen((v) => !v)}
                title="选择后，之后打开的新文书落款医师都用这位医生"
                style={{ display: 'flex', alignItems: 'center', gap: 6, height: 30, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontSize: 12.5, color: '#0f172a', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <Stethoscope size={14} style={{ color: '#2563eb', flexShrink: 0 }} />
                {!compactTopbar && <span style={{ color: '#475569' }}>开单医生</span>}
                <b style={{ fontWeight: 600 }}>{effectiveDocDoctor || (rosterLoading ? '加载中…' : '请选择医生')}</b>
                {selectedDoctorMeta?.title ? <span style={{ color: '#64748b', fontSize: 11.5 }}>{selectedDoctorMeta.title}</span> : null}
                <ChevronDown size={13} style={{ color: '#94a3b8' }} />
              </button>
              {doctorPickerOpen && (
                <div style={{ position: 'absolute', top: 36, right: 0, zIndex: 80, width: 300, background: '#fff', border: '1px solid #dbe2ea', borderRadius: 8, boxShadow: '0 12px 32px rgba(15,23,42,0.18)', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', borderBottom: '1px solid #f1f5f9' }}>
                    <Search size={13} style={{ color: '#94a3b8', flexShrink: 0 }} />
                    <input
                      autoFocus
                      value={doctorQuery}
                      onChange={(e) => setDoctorQuery(e.target.value)}
                      placeholder="搜索医生姓名 / 职称"
                      style={{ flex: 1, minWidth: 0, height: 26, border: '1px solid #dcdfe6', borderRadius: 4, padding: '0 8px', fontSize: 12, outline: 'none' }}
                    />
                  </div>
                  <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                    {rosterLoading ? (
                      <div style={{ padding: '12px 10px', fontSize: 12, color: '#64748b' }}>正在加载医院医生库…</div>
                    ) : rosterError ? (
                      <div style={{ padding: '10px 10px', fontSize: 12, color: '#b91c1c' }}>
                        {rosterError}
                        <button
                          type="button"
                          onClick={() => setRosterReloadKey((v) => v + 1)}
                          style={{ marginLeft: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', borderRadius: 4, padding: '2px 8px', cursor: 'pointer' }}
                        >重试</button>
                      </div>
                    ) : filteredDoctorOptions.length === 0 ? (
                      <div style={{ padding: '12px 10px', fontSize: 12, color: '#94a3b8' }}>没有匹配的医生</div>
                    ) : (
                      filteredDoctorOptions.map((d) => (
                        <button
                          key={`${d.name}-${d.department}`}
                          type="button"
                          onClick={() => {
                            changeDocDoctor(d.name);
                            setDoctorPickerOpen(false);
                            setDoctorQuery('');
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '7px 10px',
                            border: 'none',
                            borderBottom: '1px solid #f8fafc',
                            background: d.name === effectiveDocDoctor ? '#eff6ff' : '#fff',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{d.name}</span>
                          {d.title ? <span style={{ fontSize: 11, color: '#2563eb', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '0 6px' }}>{d.title}</span> : null}
                          {d.department ? <span style={{ marginLeft: 'auto', fontSize: 11, color: '#94a3b8' }}>{d.department}</span> : null}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            {aiEnabled && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={openAiDialog}
                    className="gap-1.5 h-8"
                  >
                    <Sparkles size={14} />
                    {!compactTopbar && 'AI 对话'}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>打开 AI 病历写作对话，保留本次文书历史对话</TooltipContent>
              </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSave}
                  className="gap-1.5 h-8"
                >
                  <Save size={14} />
                  {!compactTopbar && '保存'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>保存当前文书</TooltipContent>
            </Tooltip>
            {editorNative && tplVerOpen && (
              <div
                style={{
                  position: 'fixed',
                  top: 80,
                  right: 24,
                  width: 380,
                  maxHeight: '70vh',
                  overflow: 'auto',
                  background: '#fff',
                  border: '1px solid #d0d7de',
                  borderRadius: 8,
                  boxShadow: '0 8px 24px rgba(0,0,0,.18)',
                  padding: 12,
                  zIndex: 90,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600 }}>模板更改历史</span>
                  <button
                    type="button"
                    onClick={() => setTplVerOpen(false)}
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}
                  >
                    ✕
                  </button>
                </div>
                {!tplVerState || tplVerState.versions.length === 0 ? (
                  <div style={{ fontSize: 13, color: '#666', padding: '12px 0' }}>还没有更改记录，点“更改模板”保存后会出现在这里。</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[...tplVerState.versions].reverse().map(v => (
                      <div
                        key={v.version}
                        style={{
                          border: '1px solid #e5e7eb',
                          borderRadius: 6,
                          padding: '8px 10px',
                          background: v.version === tplVerState.active ? '#f0f7ff' : '#fff',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>
                            第 {v.version} 版{v.version === tplVerState.active ? '（当前使用）' : ''}
                          </span>
                          <span style={{ fontSize: 12, color: '#888' }}>{new Date(v.savedAt).toLocaleString()}</span>
                        </div>
                        {v.note ? <div style={{ fontSize: 12, color: '#666' }}>{v.note}</div> : null}
                        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                          <button
                            type="button"
                            onClick={() => handleActivateVersion(v.version)}
                            style={{ fontSize: 12, padding: '2px 8px', cursor: 'pointer' }}
                          >
                            {v.version === tplVerState.active ? '重新载入此版' : '启用此版'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteVersion(v.version)}
                            style={{ fontSize: 12, padding: '2px 8px', cursor: 'pointer', color: '#b91c1c' }}
                          >
                            删除
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {editorNative && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.dispatchEvent(new CustomEvent('emr:canvas-export-images'))}
                  className="gap-1.5 h-8"
                >
                  <ImageIcon size={14} />
                  {!compactTopbar && '导出图片'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>按页导出图片（每页一张）</TooltipContent>
            </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  className="gap-1.5 h-8"
                >
                  <Printer size={14} />
                  {!compactTopbar && '打印'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>打印文书</TooltipContent>
            </Tooltip>
            {!editorNative && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportImage}
                  className="gap-1.5 h-8"
                >
                  <ImageIcon size={14} />
                  {!compactTopbar && '导出图片'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>导出为图片</TooltipContent>
            </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleFullscreen}
                  className="gap-1.5 h-8"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 size={14} />
                      {!compactTopbar && '退出全屏'}
                    </>
                  ) : (
                    <>
                      <Maximize2 size={14} />
                      {!compactTopbar && '全屏'}
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isFullscreen ? '退出全屏' : '全屏显示'}
              </TooltipContent>
            </Tooltip>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="gap-1.5 h-8 text-slate-600 hover:text-red-600 hover:bg-red-50"
                >
                  <X size={14} />
                  {!compactTopbar && '关闭工作台'}
                </Button>
              </TooltipTrigger>
              <TooltipContent>关闭并返回</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* 主体三区布局 */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            overflow: 'hidden',
            minHeight: 0,
          }}
        >
          {/* 左侧模板树（本地源码版编辑器自带模板树，故本地环境隐藏避免重复） */}
          <div
            style={{
              width: leftWidth,
              minWidth: leftCollapsed ? 0 : 220,
              maxWidth: leftCollapsed ? 0 : 220,
              transition: 'width 0.2s ease, min-width 0.2s ease',
              background: '#ffffff',
              borderRight: '1px solid #e4e7ed',
              overflow: 'hidden',
              display: nativeMode ? 'flex' : 'none',
              flexDirection: 'column',
            }}
          >
            {!leftCollapsed && (
              <>
                <div
                  style={{
                    padding: '12px 14px',
                    borderBottom: '1px solid #f0f2f5',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#606266',
                    letterSpacing: '0.5px',
                  }}
                >
                  <FolderOpen size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
                  {historyMode ? '历史文书' : '病历模板'}
                </div>
                {/* 模板搜索：按名称过滤，输入即筛，清空恢复分组树 */}
                <div style={{ padding: '8px 10px', borderBottom: '1px solid #f0f2f5', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Search size={13} style={{ color: '#94a3b8', flexShrink: 0 }} />
                  <input
                    value={tplQuery}
                    onChange={(e) => setTplQuery(e.target.value)}
                    placeholder={historyMode ? '搜索历史文书名称' : '搜索模板名称'}
                    style={{ flex: 1, minWidth: 0, height: 26, padding: '0 8px', fontSize: 12, border: '1px solid #dcdfe6', borderRadius: 4, outline: 'none', background: '#fff', color: '#303133' }}
                  />
                  {tplQuery && (
                    <button type="button" onClick={() => setTplQuery('')} title="清空搜索" style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#909399', fontSize: 12 }}>×</button>
                  )}
                </div>
                <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
                  {historyMode ? (
                    <div style={{ padding: '4px 0' }}>
                      {!selectedPatientId ? (
                        <div style={{ padding: '24px 14px', fontSize: 12, color: '#909399', lineHeight: 1.8 }}>
                          请先在右侧「选择患者」中选择一位患者，
                          <br />左侧会自动列出该患者的全部历史文书。
                        </div>
                      ) : (
                        (() => {
                          const kw = tplQuery.trim();
                          const list = kw
                            ? savedDocs.filter((d) => d.templateName.includes(kw))
                            : savedDocs;
                          if (list.length === 0) {
                            return (
                              <div style={{ padding: '20px 14px', fontSize: 12, color: '#909399' }}>
                                {kw ? '没有匹配的文书' : '该患者还没有保存过文书'}
                              </div>
                            );
                          }
                          return list.map((rec) => (
                            <div
                              key={rec.id}
                              style={{
                                display: 'flex',
                                alignItems: 'stretch',
                                borderBottom: '1px solid #f5f7fa',
                                background: activeRecordIdRef.current === rec.id ? '#ecf5ff' : 'transparent',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => void openSavedRecord({ id: rec.id, docId: rec.docId, templateName: rec.templateName })}
                                style={{
                                  flex: 1,
                                  minWidth: 0,
                                  textAlign: 'left',
                                  padding: '8px 6px 8px 14px',
                                  border: 'none',
                                  background: 'transparent',
                                  cursor: 'pointer',
                                }}
                                title={`${rec.templateName} · ${rec.updatedAt}`}
                              >
                                <div style={{ fontSize: 12.5, color: '#303133', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {rec.templateName}
                                </div>
                                <div style={{ marginTop: 2, fontSize: 11, color: '#909399', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {(rec.updatedAt || '').slice(5, 16)} · {rec.status === 'draft' ? '草稿' : '已完成'}
                                </div>
                              </button>
                              <button
                                type="button"
                                title="删除这份文书"
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  if (!window.confirm(`确定删除「${rec.templateName}」这份文书？删除后不可恢复。`)) return;
                                  try {
                                    await deleteDocRecord(rec.id);
                                    setSavedDocs((prev) => prev.filter((d) => d.id !== rec.id));
                                    setSelectedRecordIds((prev) => {
                                      const next = new Set(prev);
                                      next.delete(rec.id);
                                      return next;
                                    });
                                    if (activeRecordIdRef.current === rec.id) {
                                      activeRecordIdRef.current = null;
                                      nativeEditedRef.current = '';
                                      setNativeHtml('');
                                    }
                                    toast.success('已删除这份历史文书');
                                  } catch (err) {
                                    console.error('删除历史文书失败', err);
                                    toast.error('删除失败，请重试');
                                  }
                                }}
                                style={{
                                  flex: 'none',
                                  width: 34,
                                  border: 'none',
                                  background: 'transparent',
                                  cursor: 'pointer',
                                  color: '#a8abb2',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#e53e3e'; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#a8abb2'; }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ));
                        })()
                      )}
                    </div>                  ) : nativeMode ? (
                    <div style={{ padding: '6px 0' }}>
                      {visibleNativeGroups.map((group) => (
                        <div key={group.cat}>
                          <button
                            onClick={() => toggleGroup(group.cat)}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '8px 14px',
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#303133',
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            {expandedGroups.has(group.cat) ? (
                              <ChevronRight size={12} style={{ transform: 'rotate(90deg)', color: '#909399' }} />
                            ) : (
                              <ChevronRight size={12} style={{ color: '#909399' }} />
                            )}
                            <span>{group.cat}</span>
                            <span
                              style={{
                                marginLeft: 'auto',
                                fontSize: '11px',
                                color: '#909399',
                                background: '#f5f7fa',
                                padding: '1px 6px',
                                borderRadius: '8px',
                              }}
                            >
                              {group.items.length +
                                (group.folders?.reduce((n, f) => n + f.items.length, 0) || 0)}
                            </span>
                          </button>
                          {(tplQuery.trim() || expandedGroups.has(group.cat)) && (
                            <div style={{ paddingLeft: '22px' }}>
                              {group.items.map((tpl) => (
                                <button
                                  key={tpl.id}
                                  onClick={() => handleNativeTemplateClick(tpl)}
                                  style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '6px 10px 6px 6px',
                                    fontSize: '12.5px',
                                    color: nativeDocName === tpl.name ? '#2b6cb0' : '#606266',
                                    background: nativeDocName === tpl.name ? '#ecf5ff' : 'transparent',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  <FileText size={12} style={{ flexShrink: 0, color: '#a0aec0', marginTop: 2 }} />
                                  <span style={{ flex: 1, minWidth: 0, whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.45 }}>
                                    {tpl.name}
                                  </span>
                                </button>
                              ))}
                              {/* 二级文件夹：知情同意书（湘雅二医院同款） */}
                              {(group.folders || []).map((folder) => (
                                <div key={folder.cat}>
                                  <button
                                    onClick={() => toggleGroup(folder.cat)}
                                    title={folder.cat}
                                    style={{
                                      width: '100%',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      padding: '7px 10px 7px 2px',
                                      fontSize: '12.5px',
                                      fontWeight: 500,
                                      color: '#303133',
                                      background: '#f7f8fa',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      textAlign: 'left',
                                    }}
                                  >
                                    {expandedGroups.has(folder.cat) ? (
                                      <ChevronRight size={12} style={{ transform: 'rotate(90deg)', color: '#909399' }} />
                                    ) : (
                                      <ChevronRight size={12} style={{ color: '#909399' }} />
                                    )}
                                    <FolderOpen size={13} style={{ flexShrink: 0, color: '#c58b2a', marginTop: 2 }} />
                                    <span style={{ flex: 1, minWidth: 0, whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.45 }}>
                                      {folder.cat}
                                    </span>
                                    <span
                                      style={{
                                        marginLeft: 'auto',
                                        fontSize: '11px',
                                        color: '#909399',
                                        background: '#ffffff',
                                        padding: '1px 6px',
                                        borderRadius: '8px',
                                      }}
                                    >
                                      {folder.items.length}
                                    </span>
                                  </button>
                                  {(tplQuery.trim() || expandedGroups.has(folder.cat)) && (
                                    <div style={{ paddingLeft: '16px' }}>
                                      {folder.items.map((tpl) => (
                                        <button
                                          key={tpl.id}
                                          onClick={() => handleNativeTemplateClick(tpl)}
                                          style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '6px 10px 6px 6px',
                                            fontSize: '12.5px',
                                            color: nativeDocName === tpl.name ? '#2b6cb0' : '#606266',
                                            background: nativeDocName === tpl.name ? '#ecf5ff' : 'transparent',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                          }}
                                        >
                                          <FileText size={12} style={{ flexShrink: 0, color: '#a0aec0', marginTop: 2 }} />
                                          <span style={{ flex: 1, minWidth: 0, whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.45 }}>
                                            {tpl.name}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                              {group.items.length === 0 && (group.folders || []).length === 0 && (
                                <div style={{ padding: '4px 10px 8px 6px', fontSize: '12px', color: '#a0aec0' }}>
                                  暂无置顶文书
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                      {visibleNativeGroups.length === 0 && (
                        <div style={{ padding: '16px 14px', fontSize: 12, color: '#909399', textAlign: 'center' }}>
                          没有找到“{tplQuery.trim()}”相关模板
                        </div>
                      )}
                    </div>
                  ) : (
                  <div style={{ padding: '6px 0' }}>
                    {TEMPLATE_GROUPS.map((group) => (
                      <div key={group.key}>
                        <button
                          onClick={() => toggleGroup(group.key)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#303133',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'none',
                            boxShadow: 'none',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#303133';
                            e.currentTarget.style.boxShadow = 'none';
                            e.currentTarget.style.transform = 'none';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#303133';
                            e.currentTarget.style.boxShadow = 'none';
                            e.currentTarget.style.transform = 'none';
                          }}
                        >
                          {expandedGroups.has(group.key) ? (
                            <ChevronRight size={12} style={{ transform: 'rotate(90deg)', color: '#909399' }} />
                          ) : (
                            <ChevronRight size={12} style={{ color: '#909399' }} />
                          )}
                          <span style={{ color: '#2b6cb0' }}>{group.icon}</span>
                          <span>{group.name}</span>
                          <span
                            style={{
                              marginLeft: 'auto',
                              fontSize: '11px',
                              color: '#909399',
                              background: '#f5f7fa',
                              padding: '1px 6px',
                              borderRadius: '8px',
                            }}
                          >
                            {group.templates.length}
                          </span>
                        </button>
                        {expandedGroups.has(group.key) && (
                          <div style={{ paddingLeft: '22px' }}>
                            {group.templates.map((tpl) => (
                              <button
                                key={tpl.key}
                                onClick={() => handleTemplateClick(group, tpl)}
                                style={{
                                  width: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '6px 10px 6px 6px',
                                  fontSize: '12.5px',
                                  color:
                                    selectedTemplateKey === tpl.key
                                      ? '#2b6cb0'
                                      : '#606266',
                                  background: 'transparent',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  margin: '1px 6px 1px 0',
                                  transition: 'none',
                                  boxShadow: 'none',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color =
                                    selectedTemplateKey === tpl.key
                                      ? '#2b6cb0'
                                      : '#606266';
                                  e.currentTarget.style.boxShadow = 'none';
                                  e.currentTarget.style.transform = 'none';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color =
                                    selectedTemplateKey === tpl.key
                                      ? '#2b6cb0'
                                      : '#606266';
                                  e.currentTarget.style.boxShadow = 'none';
                                  e.currentTarget.style.transform = 'none';
                                }}
                              >
                                <File size={12} style={{ flexShrink: 0, marginTop: 2 }} />
                                <span
                                  style={{
                                    flex: 1,
                                    minWidth: 0,
                                    whiteSpace: 'normal',
                                    wordBreak: 'break-word',
                                    lineHeight: 1.45,
                                  }}
                                >
                                  {tpl.name}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* 左折叠按钮 */}
          <button
            onClick={() => setLeftCollapsed((prev) => !prev)}
            style={{
              width: '16px',
              flexShrink: 0,
              border: 'none',
              background: '#ffffff',
              borderRight: '1px solid #e4e7ed',
              cursor: 'pointer',
              display: nativeMode ? 'flex' : 'none',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#909399',
            }}
            title={leftCollapsed ? '展开模板列表' : '收起模板列表'}
          >
            {leftCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
          </button>

          {/* 中间编辑器区 */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              position: 'relative',
              overflow: 'hidden',
              background: '#eceff3',
            }}
          >
            {/* 编辑器画布外框（模拟A4纸在区域内） */}
            {!currentPatient && !nativeDocName ? (
              <div style={{ position: 'absolute', inset: 0, background: '#eceff3' }} />

            ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* 全部文书统一由内置 canvas 编辑器承载，旧版 HM 编辑器已删除 */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                }}
              >
                <CanvasDocEditor
                  key={`native-${nativeDocRef.current?.id ?? 'none'}-${nativeDocName ?? ''}`}
                  value={nativeHtml}
                  onChange={(html) => { nativeEditedRef.current = html; }}
                  docName={nativeDocName}
                  patientName={patients.find(p => String(p.id) === String(selectedPatientId))?.name}
                  onSave={handleSave}
                  savedAt={lastSavedAt}
                  defaultIndents={nativeIsRecord ? undefined : NEW_DOC_DEFAULT_INDENTS}
                />
              </div>
            </div>
            )}
          </div>

          {/* 右折叠按钮 */}
          <button
            onClick={() => setRightCollapsed((prev) => !prev)}
            style={{
              width: '16px',
              flexShrink: 0,
              border: 'none',
              background: '#ffffff',
              borderLeft: '1px solid #e4e7ed',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#909399',
            }}
            title={rightCollapsed ? '展开患者面板' : '收起患者面板'}
          >
            {rightCollapsed ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
          </button>

          {/* 右侧患者与记录面板（本地源码版编辑器自带关联患者，故本地环境隐藏避免重复） */}
          <div
            style={{
              width: rightWidth,
              minWidth: rightCollapsed ? 0 : rightPanelWidth,
              maxWidth: rightCollapsed ? 0 : rightPanelWidth,
              transition: 'width 0.2s ease, min-width 0.2s ease',
              background: '#ffffff',
              borderLeft: '1px solid #e4e7ed',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {!rightCollapsed && (
              <>
                {/* 患者搜索 */}
                <div style={{ padding: '12px 14px', borderBottom: '1px solid #f0f2f5' }}>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#606266',
                      letterSpacing: '0.5px',
                      marginBottom: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <User size={14} />
                    选择患者
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={14}
                      style={{
                        position: 'absolute',
                        left: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#909399',
                      }}
                    />
                    <Input
                      placeholder="搜索姓名/住院号"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      style={{
                        paddingLeft: '32px',
                        height: '32px',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    {([
                      { key: 'inpatient', label: '住院' },
                      { key: 'outpatient', label: '门诊' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setPatientScope(opt.key)}
                        style={{
                          flex: 1,
                          height: 26,
                          borderRadius: 13,
                          border: `1px solid ${patientScope === opt.key ? '#3b82f6' : '#e2e8f0'}`,
                          background: patientScope === opt.key ? '#eff6ff' : '#fff',
                          color: patientScope === opt.key ? '#1d4ed8' : '#64748b',
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >{opt.label}</button>
                    ))}
                  </div>
                </div>
                <ScrollArea style={{ maxHeight: historyMode ? undefined : '200px', minHeight: historyMode ? 240 : '120px', flex: historyMode ? 1 : undefined }}>
                  {filteredPatients.length === 0 ? (
                    <div
                      style={{
                        padding: '20px',
                        textAlign: 'center',
                        fontSize: '12px',
                        color: '#909399',
                      }}
                    >
                      未找到匹配患者
                    </div>
                  ) : (
                    filteredPatients.map((patient) => (
                      <button
                        key={patient.id}
                        onClick={() => handlePatientClick(patient)}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          textAlign: 'left',
                          border: 'none',
                          background:
                            selectedPatientId === patient.id
                              ? '#ecf5ff'
                              : 'transparent',
                          borderBottom: '1px solid #f5f7fa',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '14px',
                              fontWeight: 500,
                              color: '#303133',
                            }}
                          >
                            {patient.name}
                          </span>
                          <Badge
                            variant="outline"
                            style={{
                              fontSize: '10px',
                              padding: '0 6px',
                              height: '18px',
                              background:
                                patient.gender === '男' ? '#eff6ff' : '#fdf2f8',
                              color: patient.gender === '男' ? '#2b6cb0' : '#be185d',
                              borderColor:
                                patient.gender === '男' ? '#bfdbfe' : '#fbcfe8',
                            }}
                          >
                            {patient.gender}
                          </Badge>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '11.5px',
                            color: '#909399',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <BedDouble size={11} />
                            {patient.bedNo || '-'}床
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <UserCheck size={11} />
                            {patient.age || '-'}岁
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: '11px',
                            color: '#c0c4cc',
                            fontFamily: 'monospace',
                          }}
                        >
                          {patient.inpatientNo || patient.patientNo || ''}
                        </div>
                      </button>
                    ))
                  )}
                </ScrollArea>

                {/* 文书记录列表（历史文书中心模式下由左侧历史文书列表承担，这里整块让给患者列表） */}
                <div
                  style={{
                    flex: 1,
                    display: historyMode ? 'none' : 'flex',
                    flexDirection: 'column',
                    minHeight: 0,
                    borderTop: '1px solid #f0f2f5',
                  }}
                >
                  <div
                    style={{
                      padding: '10px 14px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#606266',
                      letterSpacing: '0.5px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={14} />
                      该患者历史文书
                      {savedDocs.length > 0 && (
                        <span style={{ fontSize: '11px', color: '#909399', fontWeight: 400 }}>
                          {savedDocs.length} 份
                        </span>
                      )}
                    </div>
                    {selectedRecordIds.size > 0 && (
                      <span style={{ fontSize: '11px', color: '#2b6cb0', fontWeight: 400 }}>
                        已选 {selectedRecordIds.size} 份
                      </span>
                    )}
                  </div>
                  <ScrollArea style={{ flex: 1, minHeight: 0 }}>
                    {!selectedPatientId ? (
                      <div
                        style={{
                          padding: '30px 20px',
                          textAlign: 'center',
                          fontSize: '12px',
                          color: '#c0c4cc',
                        }}
                      >
                        请先选择患者
                      </div>
                    ) : patientRecords.length === 0 ? (
                      <div
                        style={{
                          padding: '20px 14px',
                          fontSize: '12px',
                          color: '#909399',
                        }}
                      >
                        该患者还没有保存过文书：从左侧「病历模板」选一份写完点「保存」，就会出现在这里
                      </div>
                    ) : (
                      patientRecords.map((rec) => (
                        <label
                          key={rec.id}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            padding: '10px 14px',
                            borderBottom: '1px solid #f5f7fa',
                            cursor: 'pointer',
                            userSelect: 'none',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedRecordIds.has(rec.id)}
                            onChange={() => toggleRecordSelect(rec.id)}
                            style={{ marginTop: '2px', flexShrink: 0 }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                color: '#303133',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <span
                                style={{
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {rec.templateName}
                              </span>
                              <Badge
                                variant="outline"
                                style={{
                                  fontSize: '10px',
                                  padding: '0 6px',
                                  height: '16px',
                                  flexShrink: 0,
                                  background:
                                    rec.status === 'completed'
                                      ? '#f0fdf4'
                                      : '#fef3c7',
                                  color:
                                    rec.status === 'completed'
                                      ? '#15803d'
                                      : '#b45309',
                                  borderColor:
                                    rec.status === 'completed'
                                      ? '#bbf7d0'
                                      : '#fde68a',
                                }}
                              >
                                {rec.status === 'completed' ? '已完成' : '草稿'}
                              </Badge>
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginTop: '4px',
                                fontSize: '11px',
                                color: '#909399',
                              }}
                            >
                              <Clock size={11} />
                              <span>{rec.status === 'completed' ? '完成于' : '保存于'} {rec.updatedAt}</span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                /* 查看编辑统一去「历史文书中心」子目录：带上记录与患者，过去即打开 */
                                const qs = new URLSearchParams({ docRecordId: rec.id });
                                if (selectedPatientId) qs.set('patientId', selectedPatientId);
                                window.location.assign(`/hospital/inpatient-station/doc-center?${qs.toString()}`);
                              }}
                              style={{
                                marginTop: '6px',
                                padding: 0,
                                border: 'none',
                                background: 'none',
                                fontSize: '11px',
                                color: '#2563eb',
                                cursor: 'pointer',
                              }}
                            >
                              查看编辑
                            </button>
                          </div>
                        </label>
                      ))
                    )}
                  </ScrollArea>
                </div>

                {/* 底部操作按钮（历史文书中心模式隐藏，右侧只留选择患者） */}
                <div
                  style={{
                    padding: '12px 14px',
                    borderTop: '1px solid #e4e7ed',
                    display: historyMode ? 'none' : 'flex',
                    gap: '8px',
                    background: '#fafbfc',
                  }}
                >
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDeleteRecords}
                    className="gap-1 flex-1 h-8 text-red-600 border-red-200 hover:bg-red-50"
                    disabled={selectedRecordIds.size === 0}
                  >
                    <Trash2 size={14} />
                    删除
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {exportDialogOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.45)',
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setExportDialogOpen(false)}
        >
          <div
            style={{
              width: 460,
              maxWidth: '92vw',
              background: '#fff',
              borderRadius: 12,
              padding: 20,
              boxShadow: '0 20px 45px rgba(15,23,42,0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b' }}>导出文书图片</div>
            <div style={{ marginTop: 12, fontSize: 13, color: '#64748b', lineHeight: 1.7 }}>
              内嵌编辑器已改为本院自带的 canvas 编辑器，不再依赖外部站点，可直接导出图片和打印：
            </div>
            <div style={{ marginTop: 10, fontSize: 13, color: '#334155', lineHeight: 1.9 }}>
              1. 点编辑器底部状态栏的「预览」，逐页查看分页大图并另存；<br />
              2. 点「打印」可直接输出 PDF 或纸稿；<br />
              3. 如需整屏留档，可使用系统截图（Win + Shift + S）后保存。
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}>
              <Button size="sm" variant="outline" onClick={() => setExportDialogOpen(false)}>
                关闭
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setExportDialogOpen(false);
                  toast.info('请使用编辑器底部「预览」或「打印」导出图片/PDF');
                }}
              >
                知道了
              </Button>
            </div>
          </div>
        </div>
      )}
      {aiOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.45)',
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => { if (!aiLoading) setAiOpen(false); }}
        >
          <div
            style={{
              width: 640,
              maxWidth: '92vw',
              height: '78vh',
              background: '#fff',
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 45px rgba(15,23,42,0.25)',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid #e4e7ed',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 600, color: '#1e293b' }}>
                <Sparkles size={16} />
                AI 病历对话
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Button variant="outline" size="sm" onClick={clearAiHistory} disabled={aiLoading || aiMessages.length === 0}>
                  清空记录
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { if (!aiLoading) setAiOpen(false); }}>
                  <X size={14} />
                </Button>
              </div>
            </div>

            <div
              style={{
                padding: '6px 18px',
                fontSize: 12,
                color: aiHistoryLoading ? '#b45309' : '#64748b',
                background: '#f8fafc',
                borderBottom: '1px solid #eef2f7',
              }}
            >
              {aiHistoryLoading
                ? '正在读取该患者全部历史病历与测评资料…'
                : `已读取到 ${aiHistoryStats.docs} 份文书、约 ${aiHistoryStats.chars} 字（含测评 ${aiHistoryStats.assessments} 项），已作为本次撰写依据`}
            </div>

            <div
              style={{
                flex: 1,
                overflow: 'auto',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                background: '#f8fafc',
              }}
            >
              {aiMessages.length === 0 && (
                <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13, marginTop: 36 }}>
                  可直接描述需要补写的章节，例如：根据患者现有病史补写今天的日常病程记录，包含主诉、查体、处理意见。
                </div>
              )}
              {aiMessages.map((msg, idx) => (
                <div
                  key={`${msg.role}-${idx}`}
                  style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      fontSize: 13,
                      lineHeight: 1.7,
                      whiteSpace: 'pre-wrap',
                      color: msg.role === 'user' ? '#fff' : '#1e293b',
                      background: msg.role === 'user' ? '#2563eb' : '#fff',
                      border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                    }}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'assistant' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => insertAiReply(msg.content)}
                      style={{ alignSelf: 'flex-start' }}
                    >
                      插入到当前文书
                    </Button>
                  )}
                </div>
              ))}
              {aiLoading && (
                <div style={{ alignSelf: 'flex-start', color: '#64748b', fontSize: 13 }}>AI 正在撰写…</div>
              )}
            </div>

            <div style={{ padding: '12px 18px 14px', borderTop: '1px solid #e4e7ed', background: '#fff' }}>
              <textarea
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void handleAiSend();
                }}
                placeholder="输入写作要求，Ctrl/⌘ + Enter 发送；历史对话会保留在本文书中"
                style={{
                  width: '100%',
                  minHeight: 72,
                  resize: 'none',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  padding: '10px 12px',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>AI 内容为辅助草稿，插入后请医师核对修改再保存。</span>
                <Button size="sm" onClick={() => void handleAiSend()} disabled={aiLoading || !aiInput.trim()}>
                  {aiLoading ? '生成中…' : '发送'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </TooltipProvider>
  );
}


