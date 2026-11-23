import { useRef, useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { emrDocs } from '@client/src/api';
import {
  getTemplateById,
  updateTemplate,
  createTemplate,
  getTemplateFields,
} from '@client/src/data/emr-templates';
import type { TemplateField } from '@client/src/data/emr-templates';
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

  // A4 dimensions in px (96dpi)
  const A4_WIDTH = 794;
  const A4_HEIGHT = 1123;

  const marginCm = MARGIN_PRESETS.find((m) => m.label === marginPreset) || MARGIN_PRESETS[0];
  const contentWidth = A4_WIDTH - (marginCm.left + marginCm.right) * 96 / 2.54;
  const contentHeight = A4_HEIGHT - (marginCm.top + marginCm.bottom) * 96 / 2.54;

  // Load template on mount
  useEffect(() => {
    if (templateId && editorRef.current) {
      const tmpl = getTemplateById(templateId);
      if (tmpl) {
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
    } else if (editorRef.current) {
      editorRef.current.innerHTML = getInitialContent();
    }
  }, [templateId]);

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
  const handleSave = useCallback(() => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;
    try {
      if (templateId) {
        updateTemplate(templateId, {
          name: templateName,
          content,
          updatedAt: Date.now(),
          fontFamily,
          fontSize: Number(fontSize),
        });
      } else {
        const newTmpl = createTemplate({
          code: `TPL_${Date.now()}`,
          name: templateName,
          category: '自定义',
          categoryId: 'custom',
          version: 'V1.0',
          paperSize: 'A4',
          fontFamily,
          fontSize: Number(fontSize),
          singleDoublePage: 'single',
          showHeaderFooter: true,
          content,
          fields: getTemplateFields('default'),
          createdBy: '当前用户',
          updatedBy: '当前用户',
          audited: false,
        });
        toast.success('模板保存成功');
        return;
      }
      toast.success('模板保存成功');
    } catch {
      toast.error('保存失败，请重试');
    }
  }, [templateId, templateName, fontFamily, fontSize]);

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
    @page { size: A4; margin: ${marginCm.top}cm ${marginCm.right}cm ${marginCm.bottom}cm ${marginCm.left}cm; }
    body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.7; margin: 0; }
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
${content}
</body>
</html>`;
    win.document.write(printHtml);
    win.document.close();
    toast.success('打印预览已打开');
  }, [templateName, marginCm]);

  // Handle menu item click
  const handleMenuAction = (menuKey: string, itemKey: string) => {
    setActiveMenu(null);
    switch (itemKey) {
      case 'save':
        handleSave();
        break;
      case 'saveAs':
        handleSave();
        toast.info('另存为功能开发中');
        break;
      case 'new':
        if (editorRef.current) {
          editorRef.current.innerHTML = '<p><br></p>';
          setTemplateName('新建模板');
        }
        break;
      case 'open':
        toast.info('打开模板功能开发中');
        break;
      case 'printPreview':
        handlePrintPreview();
        break;
      case 'close':
        toast.info('关闭功能开发中');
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
        toast.info('查找/替换功能开发中');
        break;
      case 'paperSize':
      case 'margin':
      case 'orientation':
        toast.info('页面设置功能开发中');
        break;
      case 'docProps':
      case 'versionHistory':
        toast.info('文档状态功能开发中');
        break;
      case 'editHeader':
      case 'editFooter':
      case 'pageNumber':
        toast.info('页眉页脚功能开发中');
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
        toast.info('表格操作功能开发中');
        break;
      case 'align':
      case 'lineHeight':
      case 'spacing':
      case 'indent':
        toast.info('段落设置功能开发中');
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
        toast.info('自动纠错功能开发中');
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
        toast.info('编辑标记功能开发中');
        break;
      case 'zoom':
        toast.info('缩放请使用工具栏缩放按钮');
        break;
      default:
        toast.info('该功能开发中');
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
  const scaledWidth = A4_WIDTH * (zoom / 100);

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
              {showRuler && <HorizontalRuler width={A4_WIDTH} />}
            </div>

            <div style={{ display: 'flex' }}>
              {/* Vertical ruler with line numbers */}
              {showLineNo && <VerticalRuler height={A4_HEIGHT} />}

              {/* A4 editor */}
              <div
                ref={editorRef}
                contentEditable={!isPreview}
                suppressContentEditableWarning
                onInput={updateWordCount}
                onClick={() => setShowTablePicker(false)}
                style={{
                  width: A4_WIDTH,
                  height: A4_HEIGHT,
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
      `}</style>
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
