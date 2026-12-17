import { useRef, useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { emrDocs } from '@client/src/api';
import {
  getTemplateById,
  updateTemplate,
  createTemplate,
  getTemplatesByCategory,
} from '@client/src/data/emr-templates';
import type { TemplateField, EmrTemplate } from '@client/src/data/emr-templates';
import { docTemplates, type DocTemplate } from '@client/src/data/doc-templates';
import { generateFullDocumentHtml } from '@client/src/utils/doc-template-html';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ListOrdered,
  List,
  Table,
  Image,
  Tag,
  Save,
  Printer,
  FileText,
  Edit3,
  Settings,
  FileSpreadsheet,
  AlignVerticalSpaceAround,
  Wrench,
  Box,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  ZoomIn,
  ZoomOut,
  X,
  Type,
  Stethoscope,
  Calendar,
  Scissors,
  FormInput,
} from 'lucide-react';

// ---------- Field Library Data ----------
interface FieldItem {
  key: string;
  name: string;
}

interface FieldGroup {
  name: string;
  fields: FieldItem[];
}

const FIELD_GROUPS: FieldGroup[] = [
  {
    name: '患者信息',
    fields: [
      { key: 'patientName', name: '患者姓名' },
      { key: 'gender', name: '性别' },
      { key: 'age', name: '年龄' },
      { key: 'birthDate', name: '出生日期' },
      { key: 'idCard', name: '身份证号' },
      { key: 'phone', name: '联系电话' },
      { key: 'address', name: '家庭住址' },
      { key: 'ethnicity', name: '民族' },
      { key: 'maritalStatus', name: '婚姻状况' },
      { key: 'occupation', name: '职业' },
    ],
  },
  {
    name: '住院信息',
    fields: [
      { key: 'inpatientNo', name: '住院号' },
      { key: 'admissionDate', name: '入院日期' },
      { key: 'dischargeDate', name: '出院日期' },
      { key: 'department', name: '住院科室' },
      { key: 'ward', name: '病区' },
      { key: 'bedNo', name: '床号' },
      { key: 'attendingDoctor', name: '主治医师' },
      { key: 'admissionDiagnosis', name: '入院诊断' },
      { key: 'dischargeDiagnosis', name: '出院诊断' },
    ],
  },
  {
    name: '诊断信息',
    fields: [
      { key: 'mainDiagnosis', name: '主要诊断' },
      { key: 'secondaryDiagnosis', name: '次要诊断' },
      { key: 'diagnosisBasis', name: '诊断依据' },
      { key: 'differentialDiagnosis', name: '鉴别诊断' },
      { key: 'icdCode', name: 'ICD编码' },
    ],
  },
  {
    name: '医嘱信息',
    fields: [
      { key: 'orderDate', name: '医嘱日期' },
      { key: 'doctorName', name: '开嘱医生' },
      { key: 'nurseName', name: '执行护士' },
      { key: 'medicineName', name: '药品名称' },
      { key: 'dosage', name: '剂量' },
      { key: 'usage', name: '用法' },
      { key: 'frequency', name: '频次' },
    ],
  },
  {
    name: '其他',
    fields: [
      { key: 'recordTime', name: '记录时间' },
      { key: 'recordDoctor', name: '记录医师' },
      { key: 'reviewDoctor', name: '审签医师' },
      { key: 'departmentName', name: '科室名称' },
      { key: 'hospitalName', name: '医院名称' },
    ],
  },
];

// ---------- Menu Definitions ----------
interface MenuItem {
  label: string;
  key: string;
}

interface MenuDef {
  title: string;
  shortcut?: string;
  items: MenuItem[];
}

const MENUS: MenuDef[] = [
  {
    title: '文件(F)',
    items: [
      { label: '新建', key: 'new' },
      { label: '打开', key: 'open' },
      { label: '保存', key: 'save' },
      { label: '另存为', key: 'saveAs' },
      { label: '打印预览', key: 'printPreview' },
      { label: '关闭', key: 'close' },
    ],
  },
  {
    title: '编辑(E)',
    items: [
      { label: '撤销', key: 'undo' },
      { label: '重做', key: 'redo' },
      { label: '剪切', key: 'cut' },
      { label: '复制', key: 'copy' },
      { label: '粘贴', key: 'paste' },
      { label: '全选', key: 'selectAll' },
      { label: '查找', key: 'find' },
      { label: '替换', key: 'replace' },
    ],
  },
  {
    title: '页面设置(S)',
    items: [
      { label: '纸张大小', key: 'paperSize' },
      { label: '页边距', key: 'margin' },
      { label: '方向', key: 'orientation' },
    ],
  },
  {
    title: '文档状态(D)',
    items: [
      { label: '文档属性', key: 'docProps' },
      { label: '版本历史', key: 'versionHistory' },
    ],
  },
  {
    title: '页眉页脚(F)',
    items: [
      { label: '编辑页眉', key: 'editHeader' },
      { label: '编辑页脚', key: 'editFooter' },
      { label: '页码设置', key: 'pageNumber' },
    ],
  },
  {
    title: '表格(A)',
    items: [
      { label: '插入表格', key: 'insertTable' },
      { label: '删除表格', key: 'deleteTable' },
      { label: '插入行', key: 'insertRow' },
      { label: '删除行', key: 'deleteRow' },
      { label: '插入列', key: 'insertCol' },
      { label: '删除列', key: 'deleteCol' },
      { label: '合并单元格', key: 'mergeCell' },
      { label: '拆分单元格', key: 'splitCell' },
      { label: '表格属性', key: 'tableProps' },
    ],
  },
  {
    title: '段落(L)',
    items: [
      { label: '对齐方式', key: 'align' },
      { label: '行距', key: 'lineHeight' },
      { label: '段前段后', key: 'spacing' },
      { label: '缩进', key: 'indent' },
      { label: '项目符号', key: 'bullet' },
      { label: '编号', key: 'numbering' },
    ],
  },
  {
    title: '工具(T)',
    items: [
      { label: '字数统计', key: 'wordCount' },
      { label: '自动纠错', key: 'autoCorrect' },
    ],
  },
  {
    title: '元素(O)',
    items: [
      { label: '插入字段', key: 'insertField' },
      { label: '插入图片', key: 'insertImage' },
      { label: '插入日期', key: 'insertDate' },
      { label: '插入横线', key: 'insertHr' },
      { label: '插入分页符', key: 'insertPageBreak' },
    ],
  },
  {
    title: '选项(R)',
    items: [
      { label: '显示/隐藏标尺', key: 'toggleRuler' },
      { label: '显示/隐藏行号', key: 'toggleLineNo' },
      { label: '显示/隐藏编辑标记', key: 'toggleMarks' },
      { label: '缩放', key: 'zoom' },
    ],
  },
];

// ---------- Toolbar Options ----------
const FONT_FAMILIES = ['宋体', '仿宋', '黑体', '楷体', '微软雅黑'];
const FONT_SIZES = [12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48];
const LINE_HEIGHTS = [1.0, 1.2, 1.5, 1.75, 2.0, 2.5, 3.0];
const MARGIN_PRESETS = [
  { label: '普通', top: 1.27, bottom: 1.27, left: 1.37, right: 1.37 },
  { label: '窄', top: 1.27, bottom: 1.27, left: 1.27, right: 1.27 },
  { label: '宽', top: 3.81, bottom: 3.81, left: 5.08, right: 5.08 },
];
const ZOOM_LEVELS = [75, 100, 125, 150, 200];

// ---------- Initial Content ----------
function generateContentFromFields(fields: TemplateField[], title: string): string {
  const groups: Record<string, TemplateField[]> = {};
  for (const f of fields) {
    const cat = f.category || '其他';
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(f);
  }
  let html = `<h1 style="text-align:center; font-size:22px; margin-bottom:16px; font-family:'SimHei','黑体',sans-serif;">${title}</h1>`;
  const catNames = Object.keys(groups);
  for (let gi = 0; gi < catNames.length; gi++) {
    const cat = catNames[gi];
    const catFields = groups[cat];
    const sectionNum = gi + 1;
    html += `<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px; font-family:'SimHei','黑体',sans-serif;">${sectionNum}、${cat}</h2>`;
    for (const f of catFields) {
      if (f.type === 'textarea') {
        html += `<p style="text-indent:2em; line-height:1.8; margin:4px 0;">${f.name}：<span class="field-placeholder" data-field="${f.key}" data-type="${f.type}">【${f.name}】</span></p>`;
      } else {
        html += `<p style="line-height:1.8; margin:4px 0;">${f.name}：<span class="field-placeholder" data-field="${f.key}" data-type="${f.type}">【${f.name}】</span></p>`;
      }
    }
  }
  html += `<p style="margin-top:32px; text-align:right; line-height:2;">医师签名：____________</p>`;
  html += `<p style="text-align:right; line-height:2;">日期：____________</p>`;
  return html;
}

function mapBuiltinField(field: DocTemplate['fields'][number]): TemplateField {
  const selectTypes = new Set(['select', 'radio', 'checkbox', 'diagnosis', 'surgery', 'exam', 'drug', 'doctor', 'department', 'assessor']);
  const type: TemplateField['type'] = field.type === 'textarea'
    ? 'textarea'
    : field.type === 'date'
      ? 'date'
      : field.type === 'number'
        ? 'number'
        : selectTypes.has(field.type)
          ? 'select'
          : 'text';
  return {
    id: field.key,
    name: field.label,
    key: field.key,
    type,
    category: field.section || '其他',
    options: field.options,
  };
}

const getInitialContent = (): string => `
<h1 style="text-align:center; font-size:22px; margin-bottom:8px;">入院记录</h1>
<p style="text-align:center; color:#666; margin-bottom:20px;">
  姓名：<span class="field-placeholder" data-field="patientName">患者姓名</span>　
  性别：<span class="field-placeholder" data-field="gender">性别</span>　
  年龄：<span class="field-placeholder" data-field="age">年龄</span>岁　
  床号：<span class="field-placeholder" data-field="bedNo">床号</span>
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">一、主诉</h2>
<p style="text-indent:2em; line-height:1.7;">
  患者因"____________________"于<span class="field-placeholder" data-field="admissionDate">入院日期</span>步行入院。
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">二、现病史</h2>
<p style="text-indent:2em; line-height:1.7;">
  患者缘于入院前______天，无明显诱因出现____________________，症状逐渐加重/无明显缓解，为求进一步诊治来我院。门诊以"<span class="field-placeholder" data-field="admissionDiagnosis">入院诊断</span>"收入院。
</p>
<p style="text-indent:2em; line-height:1.7;">
  患者自发病以来，精神食欲尚可，睡眠欠佳，大小便正常，体重无明显变化。
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">三、既往史</h2>
<p style="text-indent:2em; line-height:1.7;">
  既往体健，否认高血压、糖尿病、冠心病等慢性病史。否认肝炎、结核等传染病史。否认手术、外伤史，否认输血史。否认食物、药物过敏史。
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">四、个人史及家族史</h2>
<p style="text-indent:2em; line-height:1.7;">
  生于原籍，久居本地，无疫区旅居史。无吸烟、饮酒等不良嗜好。
  家族中无遗传性疾病及传染病史。
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">五、体格检查</h2>
<p style="text-indent:2em; line-height:1.7;">
  T：____℃　P：____次/分　R：____次/分　BP：____/____mmHg
</p>
<p style="text-indent:2em; line-height:1.7;">
  一般情况：发育正常，营养中等，神志清楚，精神可，自主体位，查体合作。
</p>
<p style="text-indent:2em; line-height:1.7;">
  皮肤黏膜：全身皮肤黏膜无黄染、皮疹及出血点。浅表淋巴结未触及肿大。
</p>
<p style="text-indent:2em; line-height:1.7;">
  头颈部：头颅无畸形，眼睑无水肿，结膜无充血，巩膜无黄染，双瞳孔等大等圆，对光反射灵敏。耳鼻咽喉未见异常。颈软，无抵抗，气管居中，甲状腺不大。
</p>
<p style="text-indent:2em; line-height:1.7;">
  胸部：胸廓对称无畸形，双肺呼吸音清，未闻及干湿性啰音。心前区无隆起，心界不大，心率齐，各瓣膜听诊区未闻及病理性杂音。
</p>
<p style="text-indent:2em; line-height:1.7;">
  腹部：腹平软，无压痛、反跳痛，肝脾肋下未及，移动性浊音阴性，肠鸣音正常。
</p>
<p style="text-indent:2em; line-height:1.7;">
  脊柱四肢：脊柱生理弯曲存在，无畸形，四肢无畸形，关节无红肿，活动自如。双下肢无水肿。
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">六、初步诊断</h2>
<p style="text-indent:2em; line-height:1.7;">
  <span class="field-placeholder" data-field="mainDiagnosis">主要诊断</span>
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">七、诊断依据</h2>
<p style="text-indent:2em; line-height:1.7;">
  1. 病史：__________________________________<br/>
  2. 体征：__________________________________<br/>
  3. 辅助检查：________________________________
</p>
<h2 style="font-size:16px; margin-top:16px; margin-bottom:8px;">八、诊疗计划</h2>
<p style="text-indent:2em; line-height:1.7;">
  1. 完善相关辅助检查（血尿常规、肝肾功能、影像学检查等）<br/>
  2. 对症支持治疗<br/>
  3. 请相关科室会诊，必要时<br/>
  4. 密切观察病情变化
</p>
<p style="text-align:right; margin-top:30px; line-height:1.7;">
  记录医师：<span class="field-placeholder" data-field="recordDoctor">记录医师</span><br/>
  记录时间：<span class="field-placeholder" data-field="recordTime">记录时间</span>
</p>
`;

// ---------- Ruler Components ----------
function HorizontalRuler({ width }: { width: number }) {
  // Draw cm/mm marks for A4 width (21cm = 210mm)
  const totalCm = 21;
  const marks = [];
  for (let cm = 0; cm <= totalCm; cm++) {
    const leftPct = (cm / totalCm) * 100;
    marks.push(
      <div
        key={`cm-${cm}`}
        style={{
          position: 'absolute',
          left: `${leftPct}%`,
          bottom: 0,
          width: 1,
          height: cm % 5 === 0 ? 10 : 6,
          backgroundColor: '#9ca3af',
        }}
      />
    );
    if (cm < totalCm) {
      for (let mm = 1; mm < 10; mm++) {
        const mmLeftPct = ((cm + mm / 10) / totalCm) * 100;
        marks.push(
          <div
            key={`mm-${cm}-${mm}`}
            style={{
              position: 'absolute',
              left: `${mmLeftPct}%`,
              bottom: 0,
              width: 1,
              height: 3,
              backgroundColor: '#d1d5db',
            }}
          />
        );
      }
    }
    if (cm % 5 === 0) {
      marks.push(
        <span
          key={`label-${cm}`}
          style={{
            position: 'absolute',
            left: `${leftPct}%`,
            top: 2,
            transform: 'translateX(-50%)',
            fontSize: 10,
            color: '#6b7280',
          }}
        >
          {cm}
        </span>
      );
    }
  }
  return (
    <div
      style={{
        width,
        height: 24,
        backgroundColor: '#f3f4f6',
        borderBottom: '1px solid #d1d5db',
        borderLeft: '1px solid #d1d5db',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      {marks}
    </div>
  );
}

function VerticalRuler({ height }: { height: number }) {
  const lineCount = 50;
  const lines = [];
  for (let i = 1; i <= lineCount; i++) {
    lines.push(
      <div
        key={i}
        style={{
          height: 21,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingRight: 4,
          fontSize: 10,
          color: '#6b7280',
          borderBottom: '1px solid #f3f4f6',
        }}
      >
        {i}
      </div>
    );
  }
  return (
    <div
      style={{
        width: 36,
        height,
        backgroundColor: '#f3f4f6',
        borderRight: '1px solid #d1d5db',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {lines}
    </div>
  );
}

// ---------- Dropdown Select ----------
interface DropdownSelectProps {
  value: string;
  options: string[] | { label: string; value: string }[];
  onChange: (val: string) => void;
  width?: number;
}

function DropdownSelect({ value, options, onChange, width = 80 }: DropdownSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const optionList = options.map((opt) =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  );

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          height: 28,
          padding: '0 6px 0 8px',
          border: '1px solid #d1d5db',
          borderRadius: 4,
          backgroundColor: '#fff',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          width,
          cursor: 'pointer',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {value}
        </span>
        <ChevronDown size={12} />
      </button>
      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            zIndex: 100,
            backgroundColor: '#fff',
            border: '1px solid #d1d5db',
            borderRadius: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            width: '100%',
            maxHeight: 240,
            overflowY: 'auto',
          }}
        >
          {optionList.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              style={{
                padding: '6px 10px',
                fontSize: 12,
                cursor: 'pointer',
                backgroundColor: opt.value === value ? '#eff6ff' : 'transparent',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f3f4f6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = opt.value === value ? '#eff6ff' : 'transparent';
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Table Insert Picker ----------
function TableInsertPicker({ onInsert }: { onInsert: (rows: number, cols: number) => void }) {
  const [hover, setHover] = useState({ r: 0, c: 0 });
  const maxRows = 8;
  const maxCols = 10;
  const cells = [];
  for (let r = 1; r <= maxRows; r++) {
    for (let c = 1; c <= maxCols; c++) {
      const active = r <= hover.r && c <= hover.c;
      cells.push(
        <div
          key={`${r}-${c}`}
          onMouseEnter={() => setHover({ r, c })}
          onClick={() => onInsert(r, c)}
          style={{
            width: 16,
            height: 16,
            border: `1px solid ${active ? '#2b6cb0' : '#d1d5db'}`,
            backgroundColor: active ? '#dbeafe' : '#fff',
            cursor: 'pointer',
          }}
        />
      );
    }
  }
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${maxCols}, 16px)`,
        gridTemplateRows: `repeat(${maxRows}, 16px)`,
        gap: 1,
        padding: 8,
        backgroundColor: '#f9fafb',
        borderRadius: 4,
      }}
    >
      {cells}
      <div
        style={{
          gridColumn: `1 / ${maxCols + 1}`,
          textAlign: 'center',
          fontSize: 12,
          color: '#4b5563',
          paddingTop: 4,
        }}
      >
        {hover.r} × {hover.c} 表格
      </div>
    </div>
  );
}

// ---------- Main Component ----------
export default function TemplateEditorPage() {
  const { currentUser } = useHisAuth();
  const operatorName = currentUser?.realName || currentUser?.username || '';
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === '1';
  const editorRef = useRef<HTMLDivElement>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [fontFamily, setFontFamily] = useState('宋体');
  const [fontSize, setFontSize] = useState('14');
  const [lineHeight, setLineHeight] = useState('1.5');
  const [spaceBefore, setSpaceBefore] = useState(0);
  const [spaceAfter, setSpaceAfter] = useState(8);
  const [marginPreset, setMarginPreset] = useState('普通');
  const [zoom, setZoom] = useState(100);
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    '患者信息': true,
    '住院信息': true,
    '诊断信息': false,
    '医嘱信息': false,
    '其他': false,
  });
  const [showRuler, setShowRuler] = useState(true);
  const [showLineNo, setShowLineNo] = useState(true);
  const [wordCount, setWordCount] = useState(0);
  const [templateName, setTemplateName] = useState('新建模板');
  const [templateMeta, setTemplateMeta] = useState<EmrTemplate | undefined>(undefined);
  const [sourceBuiltin, setSourceBuiltin] = useState<DocTemplate | null>(null);
  const [templateCategory, setTemplateCategory] = useState('自定义');
  const [templateCategoryId, setTemplateCategoryId] = useState('custom');
  const [allTemplates, setAllTemplates] = useState<EmrTemplate[]>([]);
  const [showMarks, setShowMarks] = useState(false);
  const [editorDialog, setEditorDialog] = useState<
    | null
    | 'saveAs'
    | 'open'
    | 'find'
    | 'pageSetup'
    | 'docStatus'
    | 'headerFooter'
    | 'tableOps'
    | 'paragraph'
  >(null);
  const [saveAsName, setSaveAsName] = useState('');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [findCursor, setFindCursor] = useState(0);
  const [paperSize, setPaperSize] = useState<'A4' | 'A5'>('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [headerText, setHeaderText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [showPageNumber, setShowPageNumber] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  // A4 dimensions in px (96dpi)
  const A4_WIDTH = 794;
  const A4_HEIGHT = 1123;
  const paperW = paperSize === 'A5' ? 559 : A4_WIDTH;
  const paperH = paperSize === 'A5' ? 794 : A4_HEIGHT;
  const pageWidth = orientation === 'landscape' ? paperH : paperW;
  const pageHeight = orientation === 'landscape' ? paperW : paperH;

  const marginCm = MARGIN_PRESETS.find((m) => m.label === marginPreset) || MARGIN_PRESETS[0];
  const contentWidth = A4_WIDTH - (marginCm.left + marginCm.right) * 96 / 2.54;
  const contentHeight = A4_HEIGHT - (marginCm.top + marginCm.bottom) * 96 / 2.54;

  // Load template on mount
  useEffect(() => {
    let cancelled = false;
    const builtinParam = searchParams.get('builtin');
    const load = async (): Promise<void> => {
      if (!editorRef.current) return;
      if (builtinParam) {
        const builtinTpl = docTemplates.find((t) => String(t.id) === String(builtinParam));
        if (cancelled || !editorRef.current) return;
        if (builtinTpl) {
          setSourceBuiltin(builtinTpl);
          setTemplateMeta(undefined);
          setTemplateName(builtinTpl.name);
          setTemplateCategory(builtinTpl.cat);
          setTemplateCategoryId(builtinTpl.cat);
          editorRef.current.innerHTML = generateFullDocumentHtml(builtinTpl);
        } else {
          setSourceBuiltin(null);
          editorRef.current.innerHTML = getInitialContent();
        }
      } else if (!templateId) {
        editorRef.current.innerHTML = getInitialContent();
      } else {
        try {
          const tmpl = await getTemplateById(templateId);
          if (cancelled || !editorRef.current) return;
          setTemplateMeta(tmpl);
          if (tmpl) {
            setTemplateCategory(tmpl.category || '自定义');
            setTemplateCategoryId(tmpl.categoryId || 'custom');
            if (tmpl.content && tmpl.content.trim().length > 0) {
              editorRef.current.innerHTML = tmpl.content;
            } else if (tmpl.code === 'EMR-TPL-011') {
              const editor = editorRef.current;
              editor.innerHTML = getInitialContent();
              emrDocs.listDocRecords({ docId: 11 }).then((res) => {
                const record = res?.items?.[0];
                if (record?.richHtml && editorRef.current === editor) {
                  editorRef.current.innerHTML = record.richHtml;
                }
              }).catch(() => {
                // 接口不可用时保留初始空模板，不报错不阻塞
              });
            } else if (tmpl.fields && tmpl.fields.length > 0) {
              editorRef.current.innerHTML = generateContentFromFields(tmpl.fields, tmpl.name);
            } else {
              editorRef.current.innerHTML = getInitialContent();
            }
            setTemplateName(tmpl.name || '新建模板');
            setFontFamily(tmpl.fontFamily || '宋体');
            setFontSize(String(tmpl.fontSize || 14));
          } else {
            editorRef.current.innerHTML = getInitialContent();
          }
        } catch {
          if (!cancelled && editorRef.current) editorRef.current.innerHTML = getInitialContent();
        }
      }
      try {
        const list = await getTemplatesByCategory();
        if (!cancelled) setAllTemplates(list);
      } catch {
        if (!cancelled) setAllTemplates([]);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [templateId, searchParams]);

  // Preview mode: recursively strip contenteditable from all child elements
  useEffect(() => {
    if (!isPreview) return;
    const editor = editorRef.current;
    if (!editor) return;

    const stripEditable = (root: HTMLElement): void => {
      const all = root.querySelectorAll('[contenteditable]');
      for (let i = 0; i < all.length; i++) {
        const el = all[i] as HTMLElement;
        el.setAttribute('contenteditable', 'false');
      }
    };

    stripEditable(editor);

    const observer = new MutationObserver(() => {
      stripEditable(editor);
    });
    observer.observe(editor, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['contenteditable'],
    });

    return () => observer.disconnect();
  }, [isPreview, templateId]);

  // Update word count
  const updateWordCount = useCallback(() => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      setWordCount(text.replace(/\s/g, '').length);
    }
  }, []);

  // Close menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const menuBar = document.getElementById('menu-bar');
      if (menuBar && !menuBar.contains(e.target as Node)) {
        setActiveMenu(null);
        setShowTablePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Focus editor
  const focusEditor = useCallback(() => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
  }, []);

  // Execute command
  const execCmd = useCallback((cmd: string, value?: string) => {
    focusEditor();
    document.execCommand(cmd, false, value);
    updateWordCount();
  }, [focusEditor, updateWordCount]);

  // Bold / Italic / Underline
  const handleBold = () => execCmd('bold');
  const handleItalic = () => execCmd('italic');
  const handleUnderline = () => execCmd('underline');

  // Alignment
  const handleAlignLeft = () => execCmd('justifyLeft');
  const handleAlignCenter = () => execCmd('justifyCenter');
  const handleAlignRight = () => execCmd('justifyRight');
  const handleAlignJustify = () => execCmd('justifyFull');

  // Lists
  const handleOrderedList = () => execCmd('insertOrderedList');
  const handleUnorderedList = () => execCmd('insertUnorderedList');

  // Font family
  const handleFontFamily = (val: string) => {
    setFontFamily(val);
    execCmd('fontName', val);
  };

  // Font size - execCommand fontSize uses 1-7, we convert px to approximate
  const handleFontSize = (val: string) => {
    setFontSize(val);
    // Use span with style for precise px sizing
    const size = parseInt(val, 10);
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (!range.collapsed) {
        const span = document.createElement('span');
        span.style.fontSize = `${size}px`;
        range.surroundContents(span);
      }
    }
    updateWordCount();
  };

  // Line height
  const handleLineHeight = (val: string) => {
    setLineHeight(val);
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && editorRef.current) {
      // Apply to current block element
      let node: Node | null = selection.anchorNode;
      while (node && node !== editorRef.current && node.nodeType !== Node.ELEMENT_NODE) {
        node = node.parentNode;
      }
      if (node && node !== editorRef.current && node.nodeType === Node.ELEMENT_NODE) {
        (node as HTMLElement).style.lineHeight = val;
      }
    }
  };

  // Insert table
  const handleInsertTable = (rows: number, cols: number) => {
    setShowTablePicker(false);
    let html = '<table style="border-collapse:collapse; width:100%; margin:8px 0;">';
    for (let r = 0; r < rows; r++) {
      html += '<tr>';
      for (let c = 0; c < cols; c++) {
        html +=
          '<td style="border:1px solid #000; padding:6px 8px; min-width:40px;">&nbsp;</td>';
      }
      html += '</tr>';
    }
    html += '</table>';
    execCmd('insertHTML', html);
  };

  // Insert field placeholder
  const handleInsertField = (field: FieldItem) => {
    const html = `<span class="field-placeholder" data-field="${field.key}">${field.name}</span>&nbsp;`;
    execCmd('insertHTML', html);
    toast.success(`已插入字段：${field.name}`);
  };

  // Insert image (placeholder)
  const handleInsertImage = () => {
    const html =
      '<div style="text-align:center; margin: 12px 0;"><div style="display:inline-block; width:200px; height:120px; border:1px dashed #9ca3af; background:#f9fafb; color:#9ca3af; display:flex; align-items:center; justify-content:center; font-size:12px;">图片占位</div></div>';
    execCmd('insertHTML', html);
  };

  // Insert horizontal rule
  const handleInsertHr = () => {
    execCmd('insertHorizontalRule');
  };

  // Insert date
  const handleInsertDate = () => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
    execCmd('insertText', dateStr);
  };

  const handleInsertInput = () => {
    const html = '<span class="field-placeholder input-field" data-type="text" style="display:inline-block; min-width:100px; border-bottom:1px solid #94a3b8; padding:0 4px; color:#64748b;">输入框</span>&nbsp;';
    execCmd('insertHTML', html);
  };

  const handleInsertDiagnosis = () => {
    const html = '<span class="field-placeholder diagnosis-field" data-type="diagnosis" style="display:inline-block; min-width:200px; border:1px solid #93c5fd; background:#eff6ff; padding:2px 6px; color:#2563eb; border-radius:4px; font-size:13px;">[诊断选择器]</span>&nbsp;';
    execCmd('insertHTML', html);
  };

  const handleInsertSurgery = () => {
    const html = '<span class="field-placeholder surgery-field" data-type="surgery" style="display:inline-block; min-width:200px; border:1px solid #93c5fd; background:#eff6ff; padding:2px 6px; color:#2563eb; border-radius:4px; font-size:13px;">[手术选择器]</span>&nbsp;';
    execCmd('insertHTML', html);
  };

  const handleInsertDatePicker = () => {
    const html = '<span class="field-placeholder date-field" data-type="date" style="display:inline-block; min-width:120px; border:1px solid #93c5fd; background:#eff6ff; padding:2px 6px; color:#2563eb; border-radius:4px; font-size:13px;">[日期选择器]</span>&nbsp;';
    execCmd('insertHTML', html);
  };

  // Insert page break
  const handleInsertPageBreak = () => {
    const html =
      '<div style="page-break-after:always; border-bottom:2px dashed #9ca3af; margin:12px 0; text-align:center; color:#9ca3af; font-size:12px;">—— 分页符 ——</div>';
    execCmd('insertHTML', html);
  };

  // Save template
  const handleSave = useCallback(async () => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;
    try {
      if (templateId) {
        const updated = await updateTemplate(templateId, {
          name: templateName,
          content,
          updatedAt: Date.now(),
          fontFamily,
          fontSize: Number(fontSize),
        });
        if (updated) setTemplateMeta(updated);
        setAllTemplates(await getTemplatesByCategory());
      } else {
        const newTmpl = await createTemplate({
          code: sourceBuiltin ? `DOC-${sourceBuiltin.id}-COPY` : `TPL_${Date.now()}`,
          name: templateName,
          category: templateCategory,
          categoryId: templateCategoryId,
          version: 'V1.0',
          paperSize,
          fontFamily,
          fontSize: Number(fontSize),
          singleDoublePage: 'single',
          showHeaderFooter: Boolean(headerText || footerText),
          content,
          fields: sourceBuiltin ? sourceBuiltin.fields.map(mapBuiltinField) : [],
          createdBy: operatorName,
          updatedBy: operatorName,
          audited: false,
        });
        setTemplateMeta(newTmpl);
        navigate(`/hospital/emr/templates/${newTmpl.id}`, { replace: true });
      }
      toast.success('模板保存成功');
      setLastSavedAt(new Date());
    } catch {
      toast.error('保存失败，请重试');
    }
  }, [templateId, templateName, fontFamily, fontSize, paperSize, headerText, footerText, navigate, operatorName]);

  // Print preview
  const handlePrintPreview = useCallback(() => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;
    const win = window.open('', '_blank', 'width=900,height=1000');
    if (!win) {
      toast.error('浏览器阻止了弹窗，请允许弹窗后重试');
      return;
    }
    const printHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>打印预览 - ${templateName}</title>
  <style>
    @page { size: ${paperSize} ${orientation}; margin: ${marginCm.top}cm ${marginCm.right}cm ${marginCm.bottom}cm ${marginCm.left}cm; }
    body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.7; margin: 0; }
    .print-header { font-size: 11px; color: #475569; text-align: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 8px; }
    .print-footer { font-size: 11px; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 2px; margin-top: 12px; display: flex; justify-content: space-between; }
    .field-placeholder {
      background: #fef3c7;
      border: 1px dashed #f59e0b;
      padding: 1px 4px;
      border-radius: 3px;
      color: #92400e;
    }
    h1, h2, h3 { font-weight: bold; }
    table { border-collapse: collapse; }
    td, th { border: 1px solid #000; padding: 6px 8px; }
  </style>
</head>
<body>
${headerText.trim() ? `<div class="print-header">${headerText}</div>` : ''}
${content}
${footerText.trim() || showPageNumber ? `<div class="print-footer"><span>${footerText}</span>${showPageNumber ? '<span>第 1 页</span>' : ''}</div>` : ''}
</body>
</html>`;
    win.document.write(printHtml);
    win.document.close();
    toast.success('打印预览已打开');
  }, [templateName, marginCm, paperSize, orientation, headerText, footerText, showPageNumber]);

  // ---------- 编辑器实用功能 ----------
  const collectTextNodes = (root: HTMLElement): Text[] => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.nodeValue && n.nodeValue.trim().length > 0
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT,
    });
    const out: Text[] = [];
    let cur = walker.nextNode();
    while (cur) {
      out.push(cur as Text);
      cur = walker.nextNode();
    }
    return out;
  };

  const handleFindNext = () => {
    const editor = editorRef.current;
    const needle = findText;
    if (!editor) return;
    if (!needle) {
      toast.error('请输入要查找的内容');
      return;
    }
    focusEditor();
    const nodes = collectTextNodes(editor);
    let count = 0;
    let matched = false;
    for (const node of nodes) {
      const text = node.textContent || '';
      let from = 0;
      while (true) {
        const pos = text.indexOf(needle, from);
        if (pos === -1) break;
        if (count === findCursor) {
          const range = document.createRange();
          range.setStart(node, pos);
          range.setEnd(node, pos + needle.length);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
          node.parentElement?.scrollIntoView({ block: 'center', behavior: 'smooth' });
          matched = true;
          break;
        }
        count += 1;
        from = pos + needle.length;
      }
      if (matched) break;
    }
    if (!matched) {
      if (findCursor > 0) {
        setFindCursor(0);
        toast.info('已到文末，重新从头查找');
      } else {
        toast.info('未找到匹配内容');
      }
      return;
    }
    setFindCursor(findCursor + 1);
  };

  const handleReplaceAllText = () => {
    const editor = editorRef.current;
    if (!editor) return;
    if (!findText) {
      toast.error('请输入要查找的内容');
      return;
    }
    const nodes = collectTextNodes(editor);
    let replaced = 0;
    for (const node of nodes) {
      const text = node.textContent || '';
      if (!text.includes(findText)) continue;
      const parts = text.split(findText);
      replaced += parts.length - 1;
      node.textContent = parts.join(replaceText);
    }
    updateWordCount();
    setFindCursor(0);
    if (replaced === 0) {
      toast.info('未找到匹配内容');
    } else {
      toast.success(`已替换 ${replaced} 处`);
    }
  };

  const getCurrentCell = (): HTMLTableCellElement | null => {
    const sel = window.getSelection();
    const node = sel?.anchorNode;
    const el = node instanceof Element ? node : node?.parentElement;
    const cell = el?.closest('td, th');
    return (cell as HTMLTableCellElement) || null;
  };

  const handleTableOp = (op: string) => {
    const cell = getCurrentCell();
    const table = cell?.closest('table') as HTMLTableElement | null;
    if (!table || !cell) {
      toast.error('请先把光标放在表格单元格内');
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const colIndex = cell.cellIndex;
    switch (op) {
      case 'deleteTable':
        table.remove();
        toast.success('表格已删除');
        break;
      case 'insertRow': {
        const newRow = table.insertRow(row.rowIndex + 1);
        for (let i = 0; i < row.cells.length; i += 1) {
          const newCell = newRow.insertCell(-1);
          newCell.innerHTML = '&nbsp;';
          newCell.style.border = '1px solid #000';
          newCell.style.padding = '6px 8px';
        }
        toast.success('已插入一行');
        break;
      }
      case 'deleteRow':
        if (table.rows.length <= 1) {
          table.remove();
          toast.success('表格已删除');
        } else {
          row.remove();
          toast.success('已删除一行');
        }
        break;
      case 'insertCol': {
        for (let r = 0; r < table.rows.length; r += 1) {
          const targetRow = table.rows[r];
          const ref = targetRow.cells[Math.min(colIndex + 1, targetRow.cells.length)];
          const newCell = targetRow.insertCell(colIndex + 1);
          newCell.innerHTML = '&nbsp;';
          newCell.style.border = '1px solid #000';
          newCell.style.padding = '6px 8px';
          if (!ref) targetRow.appendChild(newCell);
        }
        toast.success('已插入一列');
        break;
      }
      case 'deleteCol': {
        if (row.cells.length <= 1) {
          toast.error('表格只剩一列，无法删除');
          return;
        }
        for (let r = 0; r < table.rows.length; r += 1) {
          const targetRow = table.rows[r];
          if (targetRow.cells[colIndex]) targetRow.deleteCell(colIndex);
        }
        toast.success('已删除一列');
        break;
      }
      case 'mergeCell': {
        const next = cell.nextElementSibling as HTMLTableCellElement | null;
        if (!next) {
          toast.error('右侧没有可合并的单元格');
          return;
        }
        const span = (cell.colSpan || 1) + (next.colSpan || 1);
        cell.colSpan = span;
        next.remove();
        toast.success('已向右合并单元格');
        break;
      }
      case 'splitCell':
        cell.colSpan = 1;
        cell.rowSpan = 1;
        toast.success('已拆分为单个单元格');
        break;
      case 'tableProps':
        table.style.width = '100%';
        table.style.borderCollapse = 'collapse';
        for (let r = 0; r < table.rows.length; r += 1) {
          for (let c = 0; c < table.rows[r].cells.length; c += 1) {
            const cur = table.rows[r].cells[c];
            cur.style.border = '1px solid #000';
            cur.style.padding = '6px 8px';
          }
        }
        toast.success('表格已统一为全宽实线边框');
        break;
      default:
        break;
    }
    updateWordCount();
    setEditorDialog(null);
  };

  const getCurrentBlock = (): HTMLElement | null => {
    const editor = editorRef.current;
    const sel = window.getSelection();
    let node: Node | null = sel?.anchorNode ?? null;
    while (node && node !== editor) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        if (/^(P|DIV|H1|H2|H3|H4|H5|H6|LI|TD|TH)$/.test(el.tagName)) return el;
      }
      node = node.parentNode;
    }
    return null;
  };

  const applyParagraphStyle = (key: 'indent' | 'outdent' | 'spaceBefore' | 'spaceAfter' | 'lineHeight', value?: string) => {
    focusEditor();
    if (key === 'indent' || key === 'outdent') {
      document.execCommand(key === 'indent' ? 'indent' : 'outdent', false);
      updateWordCount();
      toast.success(key === 'indent' ? '已增加缩进' : '已减少缩进');
      return;
    }
    const block = getCurrentBlock();
    if (!block) {
      toast.error('请先把光标放到要设置的段落内');
      return;
    }
    if (key === 'lineHeight') {
      block.style.lineHeight = value || lineHeight;
      toast.success('行距已应用');
    } else if (key === 'spaceBefore') {
      block.style.marginTop = `${value ?? spaceBefore}px`;
      toast.success('段前距已应用');
    } else {
      block.style.marginBottom = `${value ?? spaceAfter}px`;
      toast.success('段后距已应用');
    }
    setEditorDialog(null);
  };

  const handleAutoCorrect = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const rules: [RegExp, string][] = [
      [/,/g, '，'],
      [/;/g, '；'],
      [/:/g, '：'],
      [/\?/g, '？'],
      [/!/g, '！'],
      [/\(/g, '（'],
      [/\)/g, '）'],
    ];
    const nodes = collectTextNodes(editor);
    let fixed = 0;
    for (const node of nodes) {
      const before = node.textContent || '';
      let after = before;
      for (const [re, to] of rules) {
        re.lastIndex = 0;
        after = after.replace(re, to);
      }
      after = after.replace(/ {2,}/g, ' ');
      after = after.replace(/[ \t]+\n/g, '\n');
      if (after !== before) {
        node.textContent = after;
        fixed += 1;
      }
    }
    updateWordCount();
    if (fixed === 0) {
      toast.info('未发现需要纠正的标点或空格');
    } else {
      toast.success(`已纠正 ${fixed} 处标点/空格`);
    }
  };

  const confirmSaveAs = async () => {
    if (!editorRef.current) return;
    const name = saveAsName.trim();
    if (!name) {
      toast.error('请输入另存为的模板名称');
      return;
    }
    try {
      const created = await createTemplate({
        code: sourceBuiltin ? `DOC-${sourceBuiltin.id}-COPY` : `TPL_${Date.now()}`,
        name,
        category: templateCategory,
        categoryId: templateCategoryId,
        version: 'V1.0',
        paperSize,
        fontFamily,
        fontSize: Number(fontSize),
        singleDoublePage: 'single',
        showHeaderFooter: Boolean(headerText || footerText),
        content: editorRef.current.innerHTML,
        fields: sourceBuiltin ? sourceBuiltin.fields.map(mapBuiltinField) : [],
        createdBy: operatorName,
        updatedBy: operatorName,
        audited: false,
      });
      setLastSavedAt(new Date());
      setTemplateName(name);
      setEditorDialog(null);
      toast.success(`已另存为：${name}`);
      navigate(`/hospital/emr/templates/${created.id}`, { replace: true });
    } catch {
      toast.error('另存为失败，请稍后重试');
    }
  };

  // Handle menu item click
  const handleMenuAction = (menuKey: string, itemKey: string) => {
    setActiveMenu(null);
    switch (itemKey) {
      case 'save':
        handleSave();
        break;
      case 'saveAs':
        setSaveAsName(`${templateName} - 副本`);
        setEditorDialog('saveAs');
        break;
      case 'new':
        if (editorRef.current) {
          editorRef.current.innerHTML = '<p><br></p>';
          setTemplateName('新建模板');
        }
        break;
      case 'open':
        setEditorDialog('open');
        break;
      case 'printPreview':
        handlePrintPreview();
        break;
      case 'close':
        navigate('/hospital/emr/templates');
        break;
      case 'undo':
        execCmd('undo');
        break;
      case 'redo':
        execCmd('redo');
        break;
      case 'cut':
        execCmd('cut');
        break;
      case 'copy':
        execCmd('copy');
        break;
      case 'paste':
        toast.info('请使用 Ctrl+V 粘贴');
        break;
      case 'selectAll':
        execCmd('selectAll');
        break;
      case 'find':
      case 'replace':
        setFindCursor(0);
        setEditorDialog('find');
        break;
      case 'paperSize':
      case 'margin':
      case 'orientation':
        setEditorDialog('pageSetup');
        break;
      case 'docProps':
      case 'versionHistory':
        setEditorDialog('docStatus');
        break;
      case 'editHeader':
      case 'editFooter':
      case 'pageNumber':
        setEditorDialog('headerFooter');
        break;
      case 'insertTable':
        // Trigger table insert from toolbar
        setShowTablePicker(true);
        break;
      case 'deleteTable':
      case 'insertRow':
      case 'deleteRow':
      case 'insertCol':
      case 'deleteCol':
      case 'mergeCell':
      case 'splitCell':
      case 'tableProps':
        handleTableOp(itemKey);
        break;
      case 'align':
      case 'lineHeight':
      case 'spacing':
      case 'indent':
        setEditorDialog('paragraph');
        break;
      case 'bullet':
        handleUnorderedList();
        break;
      case 'numbering':
        handleOrderedList();
        break;
      case 'wordCount':
        updateWordCount();
        toast.info(`当前字数：${wordCount}`);
        break;
      case 'autoCorrect':
        handleAutoCorrect();
        break;
      case 'insertField':
        toast.info('请从右侧字段库选择要插入的字段');
        break;
      case 'insertImage':
        handleInsertImage();
        break;
      case 'insertDate':
        handleInsertDate();
        break;
      case 'insertHr':
        handleInsertHr();
        break;
      case 'insertPageBreak':
        handleInsertPageBreak();
        break;
      case 'toggleRuler':
        setShowRuler((v) => !v);
        break;
      case 'toggleLineNo':
        setShowLineNo((v) => !v);
        break;
      case 'toggleMarks':
        setShowMarks((v) => {
          toast.success(v ? '已隐藏编辑标记' : '已显示编辑标记（¶ 段落符、· 空格）');
          return !v;
        });
        break;
      case 'zoom':
        setEditorDialog(null);
        break;
      default:
        break;
    }
  };

  const toggleGroup = (name: string) => {
    setExpandedGroups((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleZoomChange = (val: string) => {
    setZoom(parseInt(val, 10));
  };

  const handleMarginPreset = (val: string) => {
    setMarginPreset(val);
  };

  // Compute scaled editor dimensions
  const scaledWidth = pageWidth * (zoom / 100);

  const menuIconMap: Record<string, typeof FileText> = {
    '文件(F)': FileText,
    '编辑(E)': Edit3,
    '页面设置(S)': Settings,
    '文档状态(D)': FileSpreadsheet,
    '页眉页脚(F)': Type,
    '表格(A)': Table,
    '段落(L)': AlignVerticalSpaceAround,
    '工具(T)': Wrench,
    '元素(O)': Box,
    '选项(R)': SlidersHorizontal,
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        backgroundColor: '#eceff3',
        overflow: 'hidden',
        fontFamily: '"Microsoft YaHei", sans-serif',
      }}
    >
      <style>{`
        .template-editor-scroll::-webkit-scrollbar { width: 10px; height: 10px; }
        .template-editor-scroll::-webkit-scrollbar-track { background: #f1f3f6; }
        .template-editor-scroll::-webkit-scrollbar-thumb { background: #c7ced8; border-radius: 5px; }
        .template-editor-scroll::-webkit-scrollbar-thumb:hover { background: #aab4c1; }
        .template-editor-scroll { scrollbar-width: thin; scrollbar-color: #c7ced8 #f1f3f6; }
      `}</style>
      {/* Preview header bar */}
      {isPreview ? (
        <div
          style={{
            height: 32,
            backgroundColor: '#2b6cb0',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
            fontSize: 13,
            gap: 12,
          }}
        >
          <button
            onClick={() => navigate('/hospital/emr/templates')}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: 3,
              cursor: 'pointer',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            ← 返回模板列表
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
            <FileText size={16} />
            <span>{templateName} - 模板预览</span>
            <span
              style={{
                fontSize: 11,
                backgroundColor: 'rgba(255,255,255,0.2)',
                padding: '1px 6px',
                borderRadius: 3,
              }}
            >
              只读
            </span>
          </div>
          <button
            onClick={handlePrintPreview}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: 3,
              cursor: 'pointer',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Printer size={14} />
            打印预览
          </button>
        </div>
      ) : (
      <div
        style={{
          height: 32,
          backgroundColor: '#2b6cb0',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          fontSize: 13,
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={16} />
          <span>{templateName} - 模板编辑器</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={handleSave}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: 3,
              cursor: 'pointer',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Save size={14} />
            保存
          </button>
          <button
            onClick={handlePrintPreview}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: 3,
              cursor: 'pointer',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Printer size={14} />
            打印预览
          </button>
        </div>
      </div>
      )}

      {/* Menu bar */}
      {!isPreview && (
      <div
        id="menu-bar"
        style={{
          height: 32,
          backgroundColor: '#f3f4f6',
          borderBottom: '1px solid #d1d5db',
          display: 'flex',
          alignItems: 'stretch',
          padding: '0 4px',
          position: 'relative',
        }}
      >
        {MENUS.map((menu) => {
          const Icon = menuIconMap[menu.title] || FileText;
          const isActive = activeMenu === menu.title;
          return (
            <div key={menu.title} style={{ position: 'relative' }}>
              <button
                onClick={() => setActiveMenu(isActive ? null : menu.title)}
                style={{
                  height: '100%',
                  padding: '0 10px',
                  border: 'none',
                  backgroundColor: isActive ? '#2b6cb0' : 'transparent',
                  color: isActive ? '#fff' : '#1f2937',
                  fontSize: 13,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  borderRadius: 2,
                }}
                onMouseEnter={(e) => {
                  if (activeMenu && activeMenu !== menu.title) {
                    setActiveMenu(menu.title);
                  }
                }}
              >
                <Icon size={14} />
                {menu.title}
              </button>
              {isActive && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    zIndex: 200,
                    backgroundColor: '#fff',
                    border: '1px solid #d1d5db',
                    borderRadius: 4,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    minWidth: 180,
                    padding: '4px 0',
                  }}
                >
                  {menu.items.map((item) => (
                    <div
                      key={item.key}
                      onClick={() => handleMenuAction(menu.title, item.key)}
                      style={{
                        padding: '6px 16px',
                        fontSize: 13,
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#eff6ff';
                        e.currentTarget.style.color = '#2b6cb0';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#1f2937';
                      }}
                    >
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      )}

      {/* Format toolbar */}
      {!isPreview && (
      <div
        style={{
          height: 40,
          backgroundColor: '#f9fafb',
          borderBottom: '1px solid #d1d5db',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          gap: 4,
          flexWrap: 'wrap',
        }}
      >
        {/* Font family */}
        <DropdownSelect
          value={fontFamily}
          options={FONT_FAMILIES}
          onChange={handleFontFamily}
          width={90}
        />

        {/* Font size */}
        <DropdownSelect
          value={fontSize}
          options={FONT_SIZES.map((s) => s.toString())}
          onChange={handleFontSize}
          width={60}
        />

        <Divider />

        {/* Bold / Italic / Underline */}
        <ToolButton icon={<Bold size={16} />} onClick={handleBold} title="加粗 (Ctrl+B)" />
        <ToolButton icon={<Italic size={16} />} onClick={handleItalic} title="斜体 (Ctrl+I)" />
        <ToolButton
          icon={<Underline size={16} />}
          onClick={handleUnderline}
          title="下划线 (Ctrl+U)"
        />

        <Divider />

        {/* Alignment */}
        <ToolButton
          icon={<AlignLeft size={16} />}
          onClick={handleAlignLeft}
          title="左对齐"
        />
        <ToolButton
          icon={<AlignCenter size={16} />}
          onClick={handleAlignCenter}
          title="居中对齐"
        />
        <ToolButton
          icon={<AlignRight size={16} />}
          onClick={handleAlignRight}
          title="右对齐"
        />
        <ToolButton
          icon={<AlignJustify size={16} />}
          onClick={handleAlignJustify}
          title="两端对齐"
        />

        <Divider />

        {/* Line height */}
        <DropdownSelect
          value={lineHeight}
          options={LINE_HEIGHTS.map((h) => h.toFixed(1))}
          onChange={handleLineHeight}
          width={60}
        />
        <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 4 }}>行距</span>

        {/* Space before/after */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginLeft: 8 }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>段前</span>
          <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #d1d5db', borderRadius: 3, height: 26 }}>
            <button
              onClick={() => setSpaceBefore(Math.max(0, spaceBefore - 2))}
              style={{ border: 'none', background: 'transparent', padding: '0 4px', cursor: 'pointer', height: '100%' }}
            >
              <Minus size={12} />
            </button>
            <span style={{ fontSize: 12, width: 30, textAlign: 'center' }}>{spaceBefore}</span>
            <button
              onClick={() => setSpaceBefore(spaceBefore + 2)}
              style={{ border: 'none', background: 'transparent', padding: '0 4px', cursor: 'pointer', height: '100%' }}
            >
              <Plus size={12} />
            </button>
          </div>
          <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 6 }}>段后</span>
          <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #d1d5db', borderRadius: 3, height: 26 }}>
            <button
              onClick={() => setSpaceAfter(Math.max(0, spaceAfter - 2))}
              style={{ border: 'none', background: 'transparent', padding: '0 4px', cursor: 'pointer', height: '100%' }}
            >
              <Minus size={12} />
            </button>
            <span style={{ fontSize: 12, width: 30, textAlign: 'center' }}>{spaceAfter}</span>
            <button
              onClick={() => setSpaceAfter(spaceAfter + 2)}
              style={{ border: 'none', background: 'transparent', padding: '0 4px', cursor: 'pointer', height: '100%' }}
            >
              <Plus size={12} />
            </button>
          </div>
        </div>

        <Divider />

        {/* Lists */}
        <ToolButton
          icon={<ListOrdered size={16} />}
          onClick={handleOrderedList}
          title="编号"
        />
        <ToolButton
          icon={<List size={16} />}
          onClick={handleUnorderedList}
          title="项目符号"
        />

        <Divider />

        {/* Table / Image / Field */}
        <div style={{ position: 'relative' }}>
          <ToolButton
            icon={<Table size={16} />}
            onClick={() => setShowTablePicker(!showTablePicker)}
            title="插入表格"
          />
          {showTablePicker && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                zIndex: 150,
                backgroundColor: '#fff',
                border: '1px solid #d1d5db',
                borderRadius: 4,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: 8,
              }}
            >
              <TableInsertPicker onInsert={handleInsertTable} />
            </div>
          )}
        </div>
        <ToolButton
          icon={<Image size={16} />}
          onClick={handleInsertImage}
          title="插入图片"
        />
        <ToolButton
          icon={<Tag size={16} />}
          onClick={() => toast.info('请从右侧字段库选择要插入的字段')}
          title="插入字段"
        />
        <ToolButton
          icon={<FormInput size={16} />}
          onClick={handleInsertInput}
          title="插入输入框"
        />
        <ToolButton
          icon={<Stethoscope size={16} />}
          onClick={handleInsertDiagnosis}
          title="插入诊断选择"
        />
        <ToolButton
          icon={<Scissors size={16} />}
          onClick={handleInsertSurgery}
          title="插入手术选择"
        />
        <ToolButton
          icon={<Calendar size={16} />}
          onClick={handleInsertDatePicker}
          title="插入日期选择"
        />

        <Divider />

        {/* Margin preset */}
        <DropdownSelect
          value={marginPreset}
          options={MARGIN_PRESETS.map((m) => ({ label: m.label, value: m.label }))}
          onChange={handleMarginPreset}
          width={70}
        />

        <Divider />

        {/* Zoom */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            onClick={() => setZoom(Math.max(50, zoom - 25))}
            style={{
              width: 26,
              height: 26,
              border: '1px solid #d1d5db',
              borderRadius: 3,
              background: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ZoomOut size={14} />
          </button>
          <DropdownSelect
            value={zoom.toString()}
            options={ZOOM_LEVELS.map((z) => ({ label: `${z}%`, value: z.toString() }))}
            onChange={handleZoomChange}
            width={60}
          />
          <button
            onClick={() => setZoom(Math.min(400, zoom + 25))}
            style={{
              width: 26,
              height: 26,
              border: '1px solid #d1d5db',
              borderRadius: 3,
              background: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ZoomIn size={14} />
          </button>
        </div>
      </div>
      )}

      {/* Main area: editor + field library */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        {/* Editor area with ruler and line numbers */}
        <div
          className="template-editor-scroll"
          style={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '20px 0 40px',
          }}
        >
          {/* Horizontal ruler + vertical ruler + editor stack */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 1px 8px rgba(0,0,0,0.14)',
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              margin: '0 26px',
            }}
          >
            {/* Top spacer + horizontal ruler */}
            <div style={{ display: 'flex' }}>
              {/* Left top corner */}
              <div
                style={{
                  width: showLineNo ? 36 : 0,
                  height: showRuler ? 24 : 0,
                  backgroundColor: '#f3f4f6',
                  borderBottom: '1px solid #d1d5db',
                  borderRight: '1px solid #d1d5db',
                  flexShrink: 0,
                }}
              />
              {showRuler && <HorizontalRuler width={pageWidth} />}
            </div>

            <div style={{ display: 'flex' }}>
              {/* Vertical ruler with line numbers */}
              {showLineNo && <VerticalRuler height={pageHeight} />}

              {/* A4 editor */}
              <div
                style={{
                  position: 'relative',
                  width: pageWidth,
                  height: pageHeight,
                  flexShrink: 0,
                }}
              >
                {headerText.trim() && (
                  <div
                    style={{
                      position: 'absolute',
                      top: Math.max(4, (marginCm.top * 96) / 2.54 / 3),
                      left: (marginCm.left * 96) / 2.54,
                      right: (marginCm.right * 96) / 2.54,
                      fontSize: 11,
                      color: '#475569',
                      textAlign: 'center',
                      borderBottom: '1px solid #cbd5e1',
                      paddingBottom: 2,
                      pointerEvents: 'none',
                      zIndex: 2,
                    }}
                  >
                    {headerText}
                  </div>
                )}
                <div
                  ref={editorRef}
                  contentEditable={!isPreview}
                  suppressContentEditableWarning
                  onInput={updateWordCount}
                  onClick={() => setShowTablePicker(false)}
                  className={showMarks ? 'editor-show-marks' : undefined}
                  style={{
                    width: '100%',
                    height: '100%',
                    backgroundColor: '#fff',
                    userSelect: isPreview ? 'text' : 'text',
                    cursor: isPreview ? 'default' : 'text',
                    padding: `${marginCm.top * 96 / 2.54}px ${marginCm.right * 96 / 2.54}px ${marginCm.bottom * 96 / 2.54}px ${marginCm.left * 96 / 2.54}px`,
                    fontFamily: '"SimSun", "宋体", serif',
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: '#1a202c',
                    outline: 'none',
                    overflow: 'auto',
                    wordWrap: 'break-word',
                    boxSizing: 'border-box',
                  }}
                />
                {(footerText.trim() || showPageNumber) && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: Math.max(4, (marginCm.bottom * 96) / 2.54 / 3),
                      left: (marginCm.left * 96) / 2.54,
                      right: (marginCm.right * 96) / 2.54,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: footerText.trim() && showPageNumber ? 'space-between' : 'center',
                      fontSize: 11,
                      color: '#475569',
                      borderTop: '1px solid #cbd5e1',
                      paddingTop: 2,
                      pointerEvents: 'none',
                      zIndex: 2,
                    }}
                  >
                    <span>{footerText}</span>
                    {showPageNumber && <span>第 1 页</span>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar: field library */}
        <div
          style={{
            width: 260,
            backgroundColor: '#fff',
            borderLeft: '1px solid #d1d5db',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              padding: '10px 12px',
              borderBottom: '1px solid #d1d5db',
              fontWeight: 600,
              fontSize: 14,
              color: '#1a202c',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#f9fafb',
            }}
          >
            <Tag size={16} color="#2b6cb0" />
            字段库
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
            {FIELD_GROUPS.map((group) => (
              <div key={group.name} style={{ marginBottom: 4 }}>
                <button
                  onClick={() => toggleGroup(group.name)}
                  style={{
                    width: '100%',
                    padding: '6px 12px',
                    border: 'none',
                    background: 'none',
                    textAlign: 'left',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  {expandedGroups[group.name] ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  )}
                  {group.name}
                  <span
                    style={{
                      marginLeft: 'auto',
                      fontSize: 11,
                      color: '#9ca3af',
                      fontWeight: 'normal',
                    }}
                  >
                    {group.fields.length}
                  </span>
                </button>
                {expandedGroups[group.name] && (
                  <div
                    style={{
                      padding: '4px 12px 8px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 6,
                    }}
                  >
                    {group.fields.map((field) => (
                      <button
                        key={field.key}
                        onClick={() => handleInsertField(field)}
                        title={`点击插入：${field.name}`}
                        style={{
                          padding: '3px 8px',
                          fontSize: 12,
                          backgroundColor: '#fef3c7',
                          color: '#92400e',
                          border: '1px dashed #f59e0b',
                          borderRadius: 12,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#fde68a';
                          e.currentTarget.style.borderStyle = 'solid';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#fef3c7';
                          e.currentTarget.style.borderStyle = 'dashed';
                        }}
                      >
                        {field.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div
            style={{
              padding: '10px 12px',
              borderTop: '1px solid #d1d5db',
              fontSize: 11,
              color: '#9ca3af',
              backgroundColor: '#f9fafb',
            }}
          >
            点击字段即可插入到光标位置
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div
        style={{
          height: 24,
          backgroundColor: '#2b6cb0',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          fontSize: 12,
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', gap: 16 }}>
          <span>第 1 页 / 共 1 页</span>
          <span>字数：{wordCount}</span>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <span>A4</span>
          <span>{zoom}%</span>
        </div>
      </div>

      {/* Global styles for field placeholders */}
      <style>{`
        .field-placeholder {
          background-color: #fef3c7;
          border: 1px dashed #f59e0b;
          padding: 1px 4px;
          border-radius: 3px;
          color: #92400e;
          font-size: inherit;
          font-family: inherit;
          cursor: pointer;
          user-select: all;
          white-space: nowrap;
        }
        .field-placeholder:hover {
          background-color: #fde68a;
          border-style: solid;
        }
        [contenteditable] h1,
        [contenteditable] h2,
        [contenteditable] h3,
        [contenteditable] h4 {
          font-weight: bold;
          margin-block-start: 0.6em;
          margin-block-end: 0.4em;
        }
        [contenteditable] p {
          margin-block-start: 0.3em;
          margin-block-end: 0.3em;
        }
        [contenteditable] ul,
        [contenteditable] ol {
          padding-left: 2em;
          margin-block-start: 0.3em;
          margin-block-end: 0.3em;
        }
        [contenteditable] hr {
          border: none;
          border-top: 1px solid #9ca3af;
          margin: 12px 0;
        }
        .editor-show-marks p::after {
          content: '¶';
          color: #cbd5e1;
          font-size: 11px;
          margin-left: 2px;
        }
        .editor-show-marks a,
        .editor-show-marks .field-placeholder,
        .editor-show-marks .input-field,
        .editor-show-marks .diagnosis-field,
        .editor-show-marks .surgery-field,
        .editor-show-marks .date-field {
          outline: 1px dashed #93c5fd;
        }
      `}</style>

      {editorDialog && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15,23,42,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onMouseDown={() => setEditorDialog(null)}
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              width: editorDialog === 'open' ? 560 : 460,
              maxHeight: '80vh',
              overflow: 'auto',
              backgroundColor: '#fff',
              borderRadius: 6,
              boxShadow: '0 18px 45px rgba(15,23,42,0.25)',
              padding: '16px 18px',
              fontFamily: '"Microsoft YaHei", sans-serif',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1a202c' }}>
                {editorDialog === 'saveAs' && '另存为'}
                {editorDialog === 'open' && '打开模板'}
                {editorDialog === 'find' && '查找 / 替换'}
                {editorDialog === 'pageSetup' && '页面设置'}
                {editorDialog === 'docStatus' && '文档状态'}
                {editorDialog === 'headerFooter' && '页眉页脚'}
                {editorDialog === 'tableOps' && '表格操作'}
                {editorDialog === 'paragraph' && '段落设置'}
              </div>
              <button
                onClick={() => setEditorDialog(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b', display: 'flex' }}
                title="关闭"
              >
                <X size={16} />
              </button>
            </div>

            {editorDialog === 'saveAs' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ fontSize: 12, color: '#475569' }}>新模板名称</label>
                <input
                  value={saveAsName}
                  onChange={(e) => setSaveAsName(e.target.value)}
                  style={{ height: 32, border: '1px solid #cbd5e1', borderRadius: 4, padding: '0 8px', fontSize: 13 }}
                  placeholder="请输入模板名称"
                />
                <div style={{ fontSize: 11, color: '#94a3b8' }}>将以当前内容另存为一个新模板，不覆盖原模板。</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                  <button onClick={() => setEditorDialog(null)} style={{ height: 30, padding: '0 14px', border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>取消</button>
                  <button onClick={confirmSaveAs} style={{ height: 30, padding: '0 14px', border: 'none', background: '#2b6cb0', color: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>保存</button>
                </div>
              </div>
            )}

            {editorDialog === 'open' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {allTemplates.slice(0, 60).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setEditorDialog(null);
                      navigate(`/hospital/emr/templates/${t.id}`);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      textAlign: 'left',
                      padding: '8px 10px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 4,
                      background: t.id === templateId ? '#eff6ff' : '#fff',
                      cursor: 'pointer',
                      fontSize: 13,
                      color: '#1e293b',
                    }}
                  >
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontWeight: 500 }}>{t.name}</span>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>{t.code} · {t.category} · {t.version}</span>
                    </span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>
                      {new Date(t.updatedAt).toLocaleDateString('zh-CN')}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {editorDialog === 'find' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: 12, color: '#475569' }}>查找内容</label>
                <input
                  value={findText}
                  onChange={(e) => { setFindText(e.target.value); setFindCursor(0); }}
                  style={{ height: 32, border: '1px solid #cbd5e1', borderRadius: 4, padding: '0 8px', fontSize: 13 }}
                  placeholder="输入要查找的文字"
                />
                <label style={{ fontSize: 12, color: '#475569' }}>替换为</label>
                <input
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  style={{ height: 32, border: '1px solid #cbd5e1', borderRadius: 4, padding: '0 8px', fontSize: 13 }}
                  placeholder="输入替换后的文字"
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  <button onClick={handleFindNext} style={{ height: 30, padding: '0 12px', border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>查找下一个</button>
                  <button onClick={handleReplaceAllText} style={{ height: 30, padding: '0 12px', border: 'none', background: '#2b6cb0', color: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>全部替换</button>
                </div>
              </div>
            )}

            {editorDialog === 'pageSetup' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#475569', marginBottom: 4 }}>纸张</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {(['A4', 'A5'] as const).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPaperSize(p)}
                        style={{
                          height: 30,
                          padding: '0 14px',
                          borderRadius: 4,
                          border: paperSize === p ? '1px solid #2b6cb0' : '1px solid #cbd5e1',
                          background: paperSize === p ? '#eff6ff' : '#fff',
                          color: paperSize === p ? '#2b6cb0' : '#334155',
                          cursor: 'pointer',
                          fontSize: 13,
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#475569', marginBottom: 4 }}>方向</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => setOrientation('portrait')}
                      style={{ height: 30, padding: '0 14px', borderRadius: 4, border: orientation === 'portrait' ? '1px solid #2b6cb0' : '1px solid #cbd5e1', background: orientation === 'portrait' ? '#eff6ff' : '#fff', cursor: 'pointer', fontSize: 13 }}
                    >
                      纵向
                    </button>
                    <button
                      onClick={() => setOrientation('landscape')}
                      style={{ height: 30, padding: '0 14px', borderRadius: 4, border: orientation === 'landscape' ? '1px solid #2b6cb0' : '1px solid #cbd5e1', background: orientation === 'landscape' ? '#eff6ff' : '#fff', cursor: 'pointer', fontSize: 13 }}
                    >
                      横向
                    </button>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#475569', marginBottom: 4 }}>页边距</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {MARGIN_PRESETS.map((m) => (
                      <button
                        key={m.label}
                        onClick={() => setMarginPreset(m.label)}
                        style={{ height: 30, padding: '0 12px', borderRadius: 4, border: marginPreset === m.label ? '1px solid #2b6cb0' : '1px solid #cbd5e1', background: marginPreset === m.label ? '#eff6ff' : '#fff', cursor: 'pointer', fontSize: 13 }}
                      >
                        {m.label}（{m.top}/{m.bottom}cm）
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>
                  当前版面：{paperSize} · {orientation === 'portrait' ? '纵向' : '横向'} · 页边距 {marginPreset}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => { setEditorDialog(null); toast.success('页面设置已应用'); }} style={{ height: 30, padding: '0 14px', border: 'none', background: '#2b6cb0', color: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>完成</button>
                </div>
              </div>
            )}

            {editorDialog === 'docStatus' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#334155' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>模板名称</span><span>{templateName}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>模板编号</span><span>{templateId ? (templateMeta?.code || templateId) : '未保存'}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>字数（不含空白）</span><span>{wordCount}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>段落数</span><span>{editorRef.current?.querySelectorAll('p, div, h1, h2, h3, h4, li').length ?? 0}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>字体 / 字号</span><span>{fontFamily} / {fontSize}px</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>纸张 / 方向</span><span>{paperSize} / {orientation === 'portrait' ? '纵向' : '横向'}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>最后保存</span><span>{lastSavedAt ? lastSavedAt.toLocaleString('zh-CN', { hour12: false }) : '本次未保存'}</span></div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                  版本记录：{templateId ? (templateMeta?.version || 'V1.0') : '尚未生成版本'}
                </div>
              </div>
            )}

            {editorDialog === 'headerFooter' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ fontSize: 12, color: '#475569' }}>页眉文字</label>
                <input
                  value={headerText}
                  onChange={(e) => setHeaderText(e.target.value)}
                  style={{ height: 32, border: '1px solid #cbd5e1', borderRadius: 4, padding: '0 8px', fontSize: 13 }}
                  placeholder="如：奶龙国奶蛙市第一人民医院"
                />
                <label style={{ fontSize: 12, color: '#475569' }}>页脚文字</label>
                <input
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  style={{ height: 32, border: '1px solid #cbd5e1', borderRadius: 4, padding: '0 8px', fontSize: 13 }}
                  placeholder="如：病历文书专用纸"
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
                  <input type="checkbox" checked={showPageNumber} onChange={(e) => setShowPageNumber(e.target.checked)} />
                  页脚显示页码
                </label>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button
                    onClick={() => { setHeaderText(''); setFooterText(''); setShowPageNumber(false); setEditorDialog(null); }}
                    style={{ height: 30, padding: '0 14px', border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}
                  >
                    清除
                  </button>
                  <button
                    onClick={() => { setEditorDialog(null); toast.success('页眉页脚已应用'); }}
                    style={{ height: 30, padding: '0 14px', border: 'none', background: '#2b6cb0', color: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}
                  >
                    应用
                  </button>
                </div>
              </div>
            )}

            {editorDialog === 'tableOps' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  ['insertRow', '插入行'],
                  ['deleteRow', '删除行'],
                  ['insertCol', '插入列'],
                  ['deleteCol', '删除列'],
                  ['mergeCell', '向右合并'],
                  ['splitCell', '拆分单元格'],
                  ['tableProps', '统一边框'],
                  ['deleteTable', '删除表格'],
                ].map(([op, label]) => (
                  <button
                    key={op}
                    onClick={() => handleTableOp(op)}
                    style={{ height: 32, border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 13, color: '#334155' }}
                  >
                    {label}
                  </button>
                ))}
                <div style={{ gridColumn: '1 / -1', fontSize: 11, color: '#94a3b8' }}>
                  操作前请先把光标放到要处理的表格单元格内。
                </div>
              </div>
            )}

            {editorDialog === 'paragraph' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#475569', marginBottom: 4 }}>对齐</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {([
                      ['justifyLeft', '左对齐'],
                      ['justifyCenter', '居中'],
                      ['justifyRight', '右对齐'],
                      ['justifyFull', '两端对齐'],
                    ] as const).map(([cmd, label]) => (
                      <button
                        key={cmd}
                        onClick={() => { execCmd(cmd); toast.success(`已设置${label}`); }}
                        style={{ height: 30, padding: '0 10px', border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#475569', marginBottom: 4 }}>行距</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['1', '1.25', '1.5', '1.75', '2'].map((v) => (
                      <button
                        key={v}
                        onClick={() => { setLineHeight(v); handleLineHeight(v); toast.success(`行距 ${v}`); }}
                        style={{ height: 30, padding: '0 10px', border: lineHeight === v ? '1px solid #2b6cb0' : '1px solid #cbd5e1', background: lineHeight === v ? '#eff6ff' : '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: '#475569', marginBottom: 4 }}>段前距（px）</div>
                    <input
                      type="number"
                      value={spaceBefore}
                      onChange={(e) => setSpaceBefore(Number(e.target.value) || 0)}
                      style={{ height: 30, width: '100%', border: '1px solid #cbd5e1', borderRadius: 4, padding: '0 8px', fontSize: 13 }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: '#475569', marginBottom: 4 }}>段后距（px）</div>
                    <input
                      type="number"
                      value={spaceAfter}
                      onChange={(e) => setSpaceAfter(Number(e.target.value) || 0)}
                      style={{ height: 30, width: '100%', border: '1px solid #cbd5e1', borderRadius: 4, padding: '0 8px', fontSize: 13 }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => applyParagraphStyle('spaceBefore')} style={{ flex: 1, height: 30, border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>应用段前距</button>
                  <button onClick={() => applyParagraphStyle('spaceAfter')} style={{ flex: 1, height: 30, border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>应用段后距</button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => applyParagraphStyle('indent')} style={{ flex: 1, height: 30, border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>增加缩进</button>
                  <button onClick={() => applyParagraphStyle('outdent')} style={{ flex: 1, height: 30, border: '1px solid #cbd5e1', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>减少缩进</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Helper Components ----------
function Divider() {
  return (
    <div
      style={{
        width: 1,
        height: 22,
        backgroundColor: '#d1d5db',
        margin: '0 4px',
      }}
    />
  );
}

interface ToolButtonProps {
  icon: React.ReactNode;
  onClick: () => void;
  title?: string;
  active?: boolean;
}

function ToolButton({ icon, onClick, title, active }: ToolButtonProps) {
  const [hover, setHover] = useState(false);
  const bgColor = active ? '#dbeafe' : hover ? '#e5e7eb' : 'transparent';
  const textColor = active ? '#2b6cb0' : '#374151';
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title={title}
      style={{
        width: 28,
        height: 28,
        border: 'none',
        borderRadius: 3,
        backgroundColor: bgColor,
        color: textColor,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background-color 0.1s',
      }}
    >
      {icon}
    </button>
  );
}
