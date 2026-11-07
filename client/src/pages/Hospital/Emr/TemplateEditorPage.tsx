import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  getTemplateById,
  updateTemplate,
  createTemplate,
  type UnifiedTemplateField,
} from '@client/src/data/unified-templates';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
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
  Superscript,
  Subscript,
  Eraser,
  Palette,
  Image as ImageIcon,
  Search,
  Replace as ReplaceIcon,
  Paintbrush,
  ChevronUp,
  ChevronDown as ChevronDownIcon,
} from 'lucide-react';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { richTemplateContents } from '@client/src/data/rich-content-templates';

// ---------- Field Library Data ----------
interface FieldItem {
  key: string;
  name: string;
}

interface FieldGroup {
  name: string;
  fields: FieldItem[];
}

function buildFieldGroups(
  fields: UnifiedTemplateField[]
): FieldGroup[] {
  const groupMap = new Map<string, FieldItem[]>();
  for (const f of fields) {
    const cat = f.category || '默认分组';
    if (!groupMap.has(cat)) {
      groupMap.set(cat, []);
    }
    groupMap.get(cat)!.push({ key: f.key, name: f.name });
  }
  return Array.from(groupMap.entries()).map(([name, items]) => ({
    name,
    fields: items,
  }));
}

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
      { label: '导出图片', key: 'exportImage' },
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
      { label: '插入页码', key: 'insertPageNumber' },
      { label: '关闭页眉页脚', key: 'closeHeaderFooter' },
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
  { label: '普通', top: 2.54, bottom: 2.54, left: 3.17, right: 3.17 },
  { label: '窄', top: 1.27, bottom: 1.27, left: 1.27, right: 1.27 },
  { label: '宽', top: 3.81, bottom: 3.81, left: 5.08, right: 5.08 },
];
const ZOOM_LEVELS = [75, 100, 125, 150, 200];

const COLOR_PALETTE = [
  '#000000', '#434343', '#666666', '#999999', '#cccccc',
  '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff',
  '#0000ff', '#9900ff', '#ff00ff', '#c00000', '#008080',
];

const PAPER_SIZES: { label: string; width: number; height: number }[] = [
  { label: 'A4', width: 794, height: 1123 },
  { label: 'A5', width: 559, height: 794 },
  { label: 'B5', width: 693, height: 980 },
];

// ---------- Initial Content ----------
const getInitialContent = (): string => `
<h1 style="text-align:center; font-size:22px; margin-bottom:8px;">入院记录</h1>
<p style="text-align:center; color:#666; margin-bottom:20px;">
  姓名：<span class="field-placeholder" data-field="patientName">{{患者姓名}}</span>　
  性别：<span class="field-placeholder" data-field="gender">{{性别}}</span>　
  年龄：<span class="field-placeholder" data-field="age">{{年龄}}</span>岁　
  床号：<span class="field-placeholder" data-field="bedNo">{{床号}}</span>
</p>
<h2 class="section-title">主诉</h2>
<p style="text-indent:2em; line-height:1.7;">
  患者因"____________________"于<span class="field-placeholder" data-field="admissionDate">{{入院日期}}</span>步行入院。
</p>
<h2 class="section-title">现病史</h2>
<p style="text-indent:2em; line-height:1.7;">
  患者缘于入院前______天，无明显诱因出现____________________，症状逐渐加重/无明显缓解，为求进一步诊治来我院。门诊以"<span class="field-placeholder" data-field="admissionDiagnosis">{{入院诊断}}</span>"收入院。
</p>
<p style="text-indent:2em; line-height:1.7;">
  患者自发病以来，精神食欲尚可，睡眠欠佳，大小便正常，体重无明显变化。
</p>
<h2 class="section-title">既往史</h2>
<p style="text-indent:2em; line-height:1.7;">
  既往体健，否认高血压、糖尿病、冠心病等慢性病史。否认肝炎、结核等传染病史。否认手术、外伤史，否认输血史。否认食物、药物过敏史。
</p>
<h2 class="section-title">个人史及家族史</h2>
<p style="text-indent:2em; line-height:1.7;">
  生于原籍，久居本地，无疫区旅居史。无吸烟、饮酒等不良嗜好。
  家族中无遗传性疾病及传染病史。
</p>
<h2 class="section-title">体格检查</h2>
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
<h2 class="section-title">初步诊断</h2>
<p style="text-indent:2em; line-height:1.7;">
  <span class="field-placeholder" data-field="mainDiagnosis">{{主要诊断}}</span>
</p>
<h2 class="section-title">诊断依据</h2>
<p style="text-indent:2em; line-height:1.7;">
  1. 病史：__________________________________<br/>
  2. 体征：__________________________________<br/>
  3. 辅助检查：________________________________
</p>
<h2 class="section-title">诊疗计划</h2>
<p style="text-indent:2em; line-height:1.7;">
  1. 完善相关辅助检查（血尿常规、肝肾功能、影像学检查等）<br/>
  2. 对症支持治疗<br/>
  3. 请相关科室会诊，必要时<br/>
  4. 密切观察病情变化
</p>
<p style="text-align:right; margin-top:30px; line-height:1.7;">
  记录医师：<span class="field-placeholder" data-field="recordDoctor">{{记录医师}}</span><br/>
  记录时间：<span class="field-placeholder" data-field="recordTime">{{记录时间}}</span>
</p>
`;

// ---------- Default Template Content ----------
function getDefaultTemplateContent(templateId: string): string {
  const content = richTemplateContents[templateId];
  if (!content || content === '__SPECIAL_KEEP_OLD__') return '';
  return content;
}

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
  const editorRef = useRef<HTMLDivElement>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [template, setTemplate] = useState<ReturnType<typeof getTemplateById> | null>(null);
  const [fontFamily, setFontFamily] = useState('宋体');
  const [fontSize, setFontSize] = useState('14');
  const [lineHeight, setLineHeight] = useState('1.5');
  const [spaceBefore, setSpaceBefore] = useState(0);
  const [spaceAfter, setSpaceAfter] = useState(8);
  const [marginPreset, setMarginPreset] = useState('普通');
  const [zoom, setZoom] = useState(100);
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const fieldGroups = useMemo(() => {
    if (template?.fields && template.fields.length > 0) {
      return buildFieldGroups(template.fields);
    }
    // Fallback default groups for new/empty templates
    return [
      { name: '患者信息', fields: [
        { key: 'patientName', name: '患者姓名' },
        { key: 'gender', name: '性别' },
        { key: 'age', name: '年龄' },
      ]},
      { name: '其他', fields: [
        { key: 'recordTime', name: '记录时间' },
        { key: 'recordDoctor', name: '记录医师' },
      ]},
    ];
  }, [template]);
  const [showRuler, setShowRuler] = useState(true);
  const [showLineNo, setShowLineNo] = useState(true);
  const [wordCount, setWordCount] = useState(0);
  const [templateName, setTemplateName] = useState('新建模板');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [showPageSetup, setShowPageSetup] = useState(false);
  const [paperSizeLabel, setPaperSizeLabel] = useState('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [paperSizeMode, setPaperSizeMode] = useState<'preset' | 'custom'>('preset');
  const [customWidth, setCustomWidth] = useState(PAPER_SIZES[0].width);
  const [customHeight, setCustomHeight] = useState(PAPER_SIZES[0].height);

  // Paper size dimensions in px (96dpi)
  const basePaper = paperSizeMode === 'custom'
    ? { width: customWidth, height: customHeight }
    : (PAPER_SIZES.find((p) => p.label === paperSizeLabel) || PAPER_SIZES[0]);
  const PAGE_WIDTH = orientation === 'landscape' ? basePaper.height : basePaper.width;
  const PAGE_HEIGHT = orientation === 'landscape' ? basePaper.width : basePaper.height;
  const [marginTop, setMarginTop] = useState(2.54);
  const [marginBottom, setMarginBottom] = useState(2.54);
  const [marginLeft, setMarginLeft] = useState(3.17);
  const [marginRight, setMarginRight] = useState(3.17);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Header / Footer
  const [headerFooterMode, setHeaderFooterMode] = useState<'none' | 'header' | 'footer'>('none');
  const [headerContent, setHeaderContent] = useState('');
  const [footerContent, setFooterContent] = useState('');
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  // Changes tracking
  const [hasChanges, setHasChanges] = useState(false);
  const lastModifiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [lastModified, setLastModified] = useState('');

  // Format brush
  const [formatBrushActive, setFormatBrushActive] = useState(false);
  const formatBrushStylesRef = useRef<Record<string, string> | null>(null);

  // Toolbar search
  const [toolbarSearchText, setToolbarSearchText] = useState('');

  // Paragraph style
  const [paragraphStyle, setParagraphStyle] = useState('普通');

  const isSpecialTemplate = template?.isSpecial;
  const canEdit = !isSpecialTemplate;

  // A4 dimensions in px (96dpi) - use paper size from state
  const A4_WIDTH = PAGE_WIDTH;
  const A4_HEIGHT = PAGE_HEIGHT; // eslint-disable-line @typescript-eslint/no-unused-vars

  const marginCm = {
    top: marginTop,
    bottom: marginBottom,
    left: marginLeft,
    right: marginRight,
  };
  const contentWidth = PAGE_WIDTH - (marginLeft + marginRight) * 96 / 2.54;
  const contentHeight = PAGE_HEIGHT - (marginTop + marginBottom) * 96 / 2.54;

  // Load template on mount
  useEffect(() => {
    if (templateId) {
      const tmpl = getTemplateById(templateId);
      setTemplate(tmpl || null);
      if (tmpl) {
        setTemplateName(tmpl.name || '新建模板');
        setFontFamily(tmpl.fontFamily || '宋体');
        setFontSize(String(tmpl.fontSize || 14));
        // Auto-expand first group
        const groups = buildFieldGroups(tmpl.fields);
        if (groups.length > 0) {
          const initial: Record<string, boolean> = {};
          groups.forEach((g, i) => {
            initial[g.name] = i < 2; // expand first two groups
          });
          setExpandedGroups(initial);
        }
      }
      if (editorRef.current) {
        if (tmpl && tmpl.content && tmpl.content !== '__SPECIAL_KEEP_OLD__') {
          editorRef.current.innerHTML = tmpl.content;
        } else if (tmpl && (!tmpl.content || tmpl.content === '__SPECIAL_KEEP_OLD__') && !tmpl.isSpecial) {
          // 模板存在但内容为空 → 从 rich-content-templates 加载默认预置内容
          const defaultHtml = getDefaultTemplateContent(templateId || String(tmpl.id));
          editorRef.current.innerHTML = defaultHtml || getInitialContent();
        } else if (!tmpl) {
          editorRef.current.innerHTML = getInitialContent();
        }
      }
    } else if (editorRef.current) {
      editorRef.current.innerHTML = getInitialContent();
    }
  }, [templateId]);

  // Update word count
  const updateWordCount = useCallback(() => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      setWordCount(text.replace(/\s/g, '').length);
    }
    setHasChanges(true);
    // Throttle last modified update
    if (lastModifiedTimerRef.current) {
      clearTimeout(lastModifiedTimerRef.current);
    }
    lastModifiedTimerRef.current = setTimeout(() => {
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      setLastModified(
        `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
      );
    }, 1000);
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

  // Bold / Italic / Underline / Strike
  const handleBold = () => execCmd('bold');
  const handleItalic = () => execCmd('italic');
  const handleUnderline = () => execCmd('underline');
  const handleStrikeThrough = () => execCmd('strikeThrough');
  const handleSuperscript = () => execCmd('superscript');
  const handleSubscript = () => execCmd('subscript');
  const handleRemoveFormat = () => execCmd('removeFormat');

  // Font color
  const handleForeColor = (color: string) => {
    execCmd('foreColor', color);
    setShowColorPicker(false);
  };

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

  // ---------- Table operations ----------
  const getCurrentCell = (): HTMLTableCellElement | null => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    let node: Node | null = sel.anchorNode;
    while (node && node !== editorRef.current) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        if (el.tagName === 'TD' || el.tagName === 'TH') {
          return el as HTMLTableCellElement;
        }
      }
      node = node.parentNode;
    }
    return null;
  };

  const handleDeleteRow = () => {
    const cell = getCurrentCell();
    if (!cell) {
      toast.info('请将光标放在表格单元格中');
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const table = row.closest('table');
    if (!table) return;
    if (table.rows.length <= 1) {
      table.remove();
    } else {
      row.remove();
    }
    toast.success('已删除行');
    updateWordCount();
  };

  const handleDeleteCol = () => {
    const cell = getCurrentCell();
    if (!cell) {
      toast.info('请将光标放在表格单元格中');
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const table = row.closest('table');
    if (!table) return;
    const colIdx = cell.cellIndex;
    const colCount = row.cells.length;
    if (colCount <= 1) {
      table.remove();
    } else {
      for (let i = 0; i < table.rows.length; i++) {
        const r = table.rows[i];
        if (r.cells[colIdx]) r.deleteCell(colIdx);
      }
    }
    toast.success('已删除列');
    updateWordCount();
  };

  const handleMergeCell = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      toast.info('请先选中要合并的多个单元格');
      return;
    }
    const range = sel.getRangeAt(0);
    const startCell = (() => {
      let n: Node | null = range.startContainer;
      while (n && n !== editorRef.current) {
        if (n.nodeType === Node.ELEMENT_NODE &&
            ((n as HTMLElement).tagName === 'TD' || (n as HTMLElement).tagName === 'TH')) {
          return n as HTMLTableCellElement;
        }
        n = n.parentNode;
      }
      return null;
    })();
    const endCell = (() => {
      let n: Node | null = range.endContainer;
      while (n && n !== editorRef.current) {
        if (n.nodeType === Node.ELEMENT_NODE &&
            ((n as HTMLElement).tagName === 'TD' || (n as HTMLElement).tagName === 'TH')) {
          return n as HTMLTableCellElement;
        }
        n = n.parentNode;
      }
      return null;
    })();
    if (!startCell || !endCell || startCell === endCell) {
      toast.info('请选中多个相邻单元格');
      return;
    }
    const table = startCell.closest('table');
    if (!table || endCell.closest('table') !== table) {
      toast.info('请在同一个表格中选择');
      return;
    }
    const startRow = (startCell.parentElement as HTMLTableRowElement).rowIndex;
    const startCol = startCell.cellIndex;
    const endRow = (endCell.parentElement as HTMLTableRowElement).rowIndex;
    const endCol = endCell.cellIndex;
    const minRow = Math.min(startRow, endRow);
    const maxRow = Math.max(startRow, endRow);
    const minCol = Math.min(startCol, endCol);
    const maxCol = Math.max(startCol, endCol);
    const rowSpan = maxRow - minRow + 1;
    const colSpan = maxCol - minCol + 1;
    const firstCell = table.rows[minRow].cells[minCol];
    // 收集内容
    let mergedContent = '';
    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        const cell = table.rows[r]?.cells[c];
        if (cell && cell !== firstCell) {
          if (cell.innerHTML.trim()) {
            mergedContent += (mergedContent ? ' ' : '') + cell.innerHTML;
          }
        }
      }
    }
    if (mergedContent) {
      firstCell.innerHTML += ' ' + mergedContent;
    }
    firstCell.rowSpan = rowSpan;
    firstCell.colSpan = colSpan;
    // 删除多余单元格（从底向上、从右向左删）
    for (let r = maxRow; r >= minRow; r--) {
      for (let c = maxCol; c >= minCol; c--) {
        if (r === minRow && c === minCol) continue;
        const row = table.rows[r];
        if (row && row.cells[c]) {
          row.deleteCell(c);
        }
      }
    }
    toast.success('已合并单元格');
    updateWordCount();
  };

  const handleSplitCell = () => {
    const cell = getCurrentCell();
    if (!cell) {
      toast.info('请将光标放在单元格中');
      return;
    }
    const rowSpan = cell.rowSpan || 1;
    const colSpan = cell.colSpan || 1;
    if (rowSpan === 1 && colSpan === 1) {
      toast.info('该单元格未被合并，无需拆分');
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const table = row.closest('table');
    if (!table) return;
    const rowIdx = row.rowIndex;
    const colIdx = cell.cellIndex;
    const content = cell.innerHTML;
    cell.rowSpan = 1;
    cell.colSpan = 1;
    // 同一行补充缺失的列
    for (let c = 1; c < colSpan; c++) {
      const newCell = row.insertCell(colIdx + c);
      newCell.innerHTML = '&nbsp;';
      newCell.style.cssText = cell.style.cssText;
      newCell.style.border = '1px solid #000';
      newCell.style.padding = '6px 8px';
    }
    // 补行
    for (let r = 1; r < rowSpan; r++) {
      const targetRow = table.rows[rowIdx + r];
      if (!targetRow) continue;
      for (let c = 0; c < colSpan; c++) {
        const newCell = targetRow.insertCell(colIdx + c);
        newCell.innerHTML = '&nbsp;';
        newCell.style.cssText = cell.style.cssText;
        newCell.style.border = '1px solid #000';
        newCell.style.padding = '6px 8px';
      }
    }
    toast.success('已拆分单元格');
    updateWordCount();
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
    const html = `<span class="field-placeholder" data-field="${field.key}" data-label="${field.name}">{{${field.name}}}</span>&nbsp;`;
    execCmd('insertHTML', html);
    toast.success(`已插入字段：${field.name}`);
  };

  // Insert image via file picker
  const handleInsertImage = () => {
    fileInputRef.current?.click();
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('请选择图片文件');
      return;
    }
    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = evt.target?.result as string;
      if (dataUrl) {
        focusEditor();
        document.execCommand('insertImage', false, dataUrl);
        // 给插入的图片加样式
        const imgs = editorRef.current?.querySelectorAll('img');
        if (imgs) {
          const lastImg = imgs[imgs.length - 1];
          if (lastImg) {
            lastImg.style.maxWidth = '100%';
            lastImg.style.height = 'auto';
            lastImg.style.display = 'block';
            lastImg.style.margin = '8px auto';
          }
        }
        toast.success('图片已插入');
        updateWordCount();
      }
    };
    reader.onerror = () => {
      toast.error('图片读取失败');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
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

  // Insert page break
  const handleInsertPageBreak = () => {
    const html =
      '<div style="page-break-after:always; border-bottom:2px dashed #9ca3af; margin:12px 0; text-align:center; color:#9ca3af; font-size:12px;">—— 分页符 ——</div>';
    execCmd('insertHTML', html);
  };

  // ---------- Header & Footer ----------
  const handleEditHeader = () => {
    setHeaderFooterMode('header');
    setTimeout(() => {
      headerRef.current?.focus();
    }, 50);
  };

  const handleEditFooter = () => {
    setHeaderFooterMode('footer');
    setTimeout(() => {
      footerRef.current?.focus();
    }, 50);
  };

  const handleCloseHeaderFooter = () => {
    if (headerRef.current) {
      setHeaderContent(headerRef.current.innerHTML);
    }
    if (footerRef.current) {
      setFooterContent(footerRef.current.innerHTML);
    }
    setHeaderFooterMode('none');
  };

  const handleInsertPageNumber = () => {
    if (headerFooterMode === 'none') {
      toast.info('请先进入页眉或页脚编辑模式');
      return;
    }
    const targetRef = headerFooterMode === 'header' ? headerRef : footerRef;
    if (!targetRef.current) return;
    targetRef.current.focus();
    document.execCommand('insertHTML', false, '<span class="page-number-field">第 1 页</span>');
    setHasChanges(true);
  };

  // ---------- Format Brush ----------
  const handleFormatBrushToggle = () => {
    if (formatBrushActive) {
      // Turn off
      setFormatBrushActive(false);
      formatBrushStylesRef.current = null;
      return;
    }
    // Capture current selection styles
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      toast.info('请先选中一段带格式的文字');
      return;
    }
    const range = sel.getRangeAt(0);
    let node: Node | null = range.startContainer;
    while (node && node.nodeType !== Node.ELEMENT_NODE) {
      node = node.parentNode;
    }
    const el = node as HTMLElement | null;
    if (el) {
      const cs = window.getComputedStyle(el);
      formatBrushStylesRef.current = {
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        fontStyle: cs.fontStyle,
        textDecoration: cs.textDecoration,
        color: cs.color,
        fontFamily: cs.fontFamily,
        lineHeight: cs.lineHeight,
      };
      setFormatBrushActive(true);
    }
  };

  const applyFormatBrush = (targetEl: HTMLElement) => {
    const styles = formatBrushStylesRef.current;
    if (!styles) return;
    targetEl.style.fontSize = styles.fontSize;
    targetEl.style.fontWeight = styles.fontWeight;
    targetEl.style.fontStyle = styles.fontStyle;
    targetEl.style.textDecoration = styles.textDecoration;
    targetEl.style.color = styles.color;
    targetEl.style.fontFamily = styles.fontFamily;
    targetEl.style.lineHeight = styles.lineHeight;
    updateWordCount();
  };

  // ---------- Style Dropdown ----------
  const STYLE_OPTIONS = [
    { label: '普通', value: '普通' },
    { label: '标题1', value: '标题1' },
    { label: '标题2', value: '标题2' },
    { label: '标题3', value: '标题3' },
    { label: '正文缩进', value: '正文缩进' },
  ];

  const handleStyleChange = (val: string) => {
    setParagraphStyle(val);
    focusEditor();
    switch (val) {
      case '标题1':
        document.execCommand('formatBlock', false, 'h1');
        break;
      case '标题2':
        document.execCommand('formatBlock', false, 'h2');
        break;
      case '标题3':
        document.execCommand('formatBlock', false, 'h3');
        break;
      case '正文缩进':
        document.execCommand('formatBlock', false, 'p');
        // Add text-indent via inline style on current block
        {
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0 && editorRef.current) {
            let node: Node | null = sel.anchorNode;
            while (node && node !== editorRef.current && node.nodeType !== Node.ELEMENT_NODE) {
              node = node.parentNode;
            }
            if (node && node !== editorRef.current && node.nodeType === Node.ELEMENT_NODE) {
              (node as HTMLElement).style.textIndent = '2em';
            }
          }
        }
        break;
      default:
        document.execCommand('formatBlock', false, 'p');
    }
    updateWordCount();
  };

  // ---------- Toolbar Search ----------
  const handleToolbarFindNext = () => {
    if (!toolbarSearchText) return;
    focusEditor();
    (window as any).find(toolbarSearchText, false, false, false, false, true, false);
  };

  const handleToolbarFindPrev = () => {
    if (!toolbarSearchText) return;
    focusEditor();
    (window as any).find(toolbarSearchText, true, false, false, false, true, false);
  };

  const handleToolbarSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleToolbarFindNext();
    }
  };

  // ---------- Close Editor ----------
  const handleClose = async () => {
    if (hasChanges) {
      const confirmed = await showConfirm('有未保存的更改，确定要关闭吗？');
      if (!confirmed) return;
    }
    navigate(-1);
  };

  // ---------- Find & Replace ----------
  const handleFind = () => {
    if (!findText) {
      toast.info('请输入查找内容');
      return;
    }
    focusEditor();
    const found = (window as any).find(findText, false, false, false, false, true, false);
    if (!found) {
      toast.info('未找到匹配内容');
    }
  };

  const handleFindPrev = () => {
    if (!findText) return;
    focusEditor();
    (window as any).find(findText, true, false, false, false, true, false);
  };

  const handleReplaceOne = () => {
    if (!findText) return;
    focusEditor();
    const found = (window as any).find(findText, false, false, false, false, true, false);
    if (found) {
      document.execCommand('insertText', false, replaceText);
      toast.success('已替换一处');
    } else {
      toast.info('未找到匹配内容');
    }
  };

  const handleReplaceAll = () => {
    if (!findText) return;
    focusEditor();
    let count = 0;
    const maxIterations = 1000;
    // 先回到起始位置
    if (editorRef.current) {
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(true);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    for (let i = 0; i < maxIterations; i++) {
      const found = (window as any).find(findText, false, false, false, false, true, false);
      if (!found) break;
      document.execCommand('insertText', false, replaceText);
      count++;
    }
    if (count > 0) {
      toast.success(`已全部替换 ${count} 处`);
    } else {
      toast.info('未找到匹配内容');
    }
    updateWordCount();
  };

  // ---------- Page setup ----------
  const openPageSetup = () => {
    setShowPageSetup(true);
  };

  const applyPageSetup = () => {
    setShowPageSetup(false);
    // Custom size values are already in state, just confirm
    if (paperSizeMode === 'custom') {
      setCustomWidth((w) => w);
      setCustomHeight((h) => h);
    }
    toast.success('页面设置已应用');
  };

  // ---------- Export image ----------
  const handleExportImage = useCallback(async () => {
    if (!editorRef.current) return;
    try {
      const canvas = await (await import('html2canvas')).default(editorRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      const patientName = '患者';
      const docName = templateName.replace(/\s/g, '');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.download = `${patientName}_${docName}_${dateStr}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('导出图片成功');
      logger.info('导出图片成功', { templateName });
    } catch (error) {
      logger.error('导出图片失败', error);
      toast.error('导出图片失败，请重试');
    }
  }, [templateName]);

  // ---------- Print ----------
  const handlePrint = useCallback(() => {
    if (!editorRef.current) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('无法打开打印窗口，请检查浏览器弹窗设置');
      return;
    }
    const content = editorRef.current.innerHTML;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${templateName}</title>
        <style>
          @page { size: A4; margin: 2.54cm 3.17cm; }
          body {
            font-family: 'SimSun', '宋体', serif;
            font-size: 14px;
            line-height: 1.8;
            color: #000;
            margin: 0;
          }
          .field-placeholder {
            color: #d97706;
            background: #fef3c7;
            padding: 1px 4px;
            border-radius: 2px;
          }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  }, [templateName]);

  // Save template
  const handleSave = useCallback(() => {
    setHasChanges(false);
    if (!editorRef.current) return;
    if (isSpecialTemplate) {
      toast.error('特殊保留版式不支持富文本编辑');
      return;
    }
    const content = editorRef.current.innerHTML;
    try {
      if (templateId) {
        const updated = updateTemplate(templateId, {
          name: templateName,
          content,
          updatedAt: Date.now(),
          fontFamily,
          fontSize: Number(fontSize),
        });
        if (updated) {
          setTemplate(updated);
          logger.info(`模板保存成功: ${templateId} - ${templateName}`);
        }
      } else {
        const newTmpl = createTemplate({
          name: templateName,
          category: '自定义模板',
          categoryId: 'cat_custom',
          version: 'V1.0',
          paperSize: 'A4',
          source: 'custom',
          fontFamily,
          fontSize: Number(fontSize),
          content,
          fields: [],
          createdBy: '当前用户',
          updatedBy: '当前用户',
          audited: false,
        });
        toast.success('模板保存成功');
        logger.info(`新模板创建成功: ${newTmpl.id} - ${templateName}`);
        navigate(`/hospital/emr/templates/${newTmpl.id}`);
        return;
      }
      toast.success('模板保存成功');
    } catch (err) {
      logger.error('模板保存失败', err);
      toast.error('保存失败，请重试');
    }
  }, [templateId, templateName, fontFamily, fontSize, isSpecialTemplate, navigate]);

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
      case 'exportImage':
        handleExportImage();
        break;
      case 'close':
        handleClose();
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
        setShowFindReplace(true);
        break;
      case 'paperSize':
      case 'margin':
      case 'orientation':
        setShowPageSetup(true);
        break;
      case 'docProps':
      case 'versionHistory':
        toast.info('文档状态功能开发中');
        break;
      case 'editHeader':
        handleEditHeader();
        break;
      case 'editFooter':
        handleEditFooter();
        break;
      case 'insertPageNumber':
        handleInsertPageNumber();
        break;
      case 'closeHeaderFooter':
        handleCloseHeaderFooter();
        break;
      case 'insertTable':
        // Trigger table insert from toolbar
        setShowTablePicker(true);
        break;
      case 'deleteTable':
        {
          const cell = (() => {
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0) return null;
            let n: Node | null = sel.anchorNode;
            while (n && n !== editorRef.current) {
              if (n.nodeType === Node.ELEMENT_NODE) {
                const el = n as HTMLElement;
                if (el.tagName === 'TD' || el.tagName === 'TH') {
                  return el as HTMLTableCellElement;
                }
              }
              n = n.parentNode;
            }
            return null;
          })();
          if (cell) {
            const table = cell.closest('table');
            if (table) {
              table.remove();
              toast.success('已删除表格');
              updateWordCount();
            }
          } else {
            toast.info('请将光标放在表格中');
          }
        }
        break;
      case 'insertRow':
        {
          const cell = (() => {
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0) return null;
            let n: Node | null = sel.anchorNode;
            while (n && n !== editorRef.current) {
              if (n.nodeType === Node.ELEMENT_NODE) {
                const el = n as HTMLElement;
                if (el.tagName === 'TD' || el.tagName === 'TH') {
                  return el as HTMLTableCellElement;
                }
              }
              n = n.parentNode;
            }
            return null;
          })();
          if (cell) {
            const row = cell.parentElement as HTMLTableRowElement;
            const table = row.closest('table');
            if (table) {
              const newRow = table.insertRow(row.rowIndex + 1);
              for (let i = 0; i < row.cells.length; i++) {
                const newCell = newRow.insertCell();
                newCell.innerHTML = '&nbsp;';
                newCell.style.cssText = row.cells[i].style.cssText;
                newCell.style.border = '1px solid #000';
                newCell.style.padding = '6px 8px';
              }
              toast.success('已插入行');
              updateWordCount();
            }
          } else {
            toast.info('请将光标放在表格中');
          }
        }
        break;
      case 'deleteRow':
        handleDeleteRow();
        break;
      case 'insertCol':
        {
          const cell = (() => {
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0) return null;
            let n: Node | null = sel.anchorNode;
            while (n && n !== editorRef.current) {
              if (n.nodeType === Node.ELEMENT_NODE) {
                const el = n as HTMLElement;
                if (el.tagName === 'TD' || el.tagName === 'TH') {
                  return el as HTMLTableCellElement;
                }
              }
              n = n.parentNode;
            }
            return null;
          })();
          if (cell) {
            const row = cell.parentElement as HTMLTableRowElement;
            const table = row.closest('table');
            if (table) {
              const colIdx = cell.cellIndex;
              for (let i = 0; i < table.rows.length; i++) {
                const r = table.rows[i];
                const newCell = r.insertCell(colIdx + 1);
                newCell.innerHTML = '&nbsp;';
                newCell.style.cssText = r.cells[colIdx].style.cssText;
                newCell.style.border = '1px solid #000';
                newCell.style.padding = '6px 8px';
              }
              toast.success('已插入列');
              updateWordCount();
            }
          } else {
            toast.info('请将光标放在表格中');
          }
        }
        break;
      case 'deleteCol':
        handleDeleteCol();
        break;
      case 'mergeCell':
        handleMergeCell();
        break;
      case 'splitCell':
        handleSplitCell();
        break;
      case 'tableProps':
        toast.info('表格属性功能开发中');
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
    const preset = MARGIN_PRESETS.find((m) => m.label === val);
    if (preset) {
      setMarginTop(preset.top);
      setMarginBottom(preset.bottom);
      setMarginLeft(preset.left);
      setMarginRight(preset.right);
    }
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
        backgroundColor: '#e5e7eb',
        overflow: 'hidden',
        fontFamily: '"Microsoft YaHei", sans-serif',
      }}
    >
      {/* Title bar */}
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
          <button
            onClick={handleExportImage}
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
            <Image size={14} />
            导出图片
          </button>
          <button
            onClick={handleClose}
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
            <X size={14} />
            关闭
          </button>
        </div>
      </div>

      {/* Menu bar */}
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

      {/* Format toolbar - Row 1 */}
      <div
        style={{
          height: 36,
          backgroundColor: '#f9fafb',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          gap: 4,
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

        {/* Bold / Italic / Underline / Strike */}
        <ToolButton icon={<Bold size={16} />} onClick={handleBold} title="加粗 (Ctrl+B)" />
        <ToolButton icon={<Italic size={16} />} onClick={handleItalic} title="斜体 (Ctrl+I)" />
        <ToolButton
          icon={<Underline size={16} />}
          onClick={handleUnderline}
          title="下划线 (Ctrl+U)"
        />
        <ToolButton
          icon={<Strikethrough size={16} />}
          onClick={handleStrikeThrough}
          title="删除线"
        />

        {/* Font color picker */}
        <div style={{ position: 'relative' }}>
          <ToolButton
            icon={<Palette size={16} />}
            onClick={() => setShowColorPicker(!showColorPicker)}
            title="字体颜色"
          />
          {showColorPicker && (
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
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: 4,
              }}>
                {COLOR_PALETTE.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleForeColor(color)}
                    title={color}
                    style={{
                      width: 22,
                      height: 22,
                      backgroundColor: color,
                      border: '1px solid #d1d5db',
                      borderRadius: 3,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                ))}
              </div>
              <div style={{
                marginTop: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}>
                <input
                  type="color"
                  onChange={(e) => handleForeColor(e.target.value)}
                  style={{ width: 22, height: 22, border: 'none', padding: 0, cursor: 'pointer' }}
                  title="自定义颜色"
                />
                <span style={{ fontSize: 11, color: '#6b7280' }}>自定义</span>
              </div>
            </div>
          )}
        </div>

        {/* Superscript / Subscript */}
        <ToolButton
          icon={<Superscript size={16} />}
          onClick={handleSuperscript}
          title="上标"
        />
        <ToolButton
          icon={<Subscript size={16} />}
          onClick={handleSubscript}
          title="下标"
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
      </div>

      {/* Format toolbar - Row 2 */}
      <div
        style={{
          height: 36,
          backgroundColor: '#f9fafb',
          borderBottom: '1px solid #d1d5db',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          gap: 4,
        }}
      >
        {/* Table */}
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

        {/* Image */}
        <ToolButton
          icon={<Image size={16} />}
          onClick={handleInsertImage}
          title="插入图片"
        />

        {/* Format brush */}
        <ToolButton
          icon={<Paintbrush size={16} />}
          onClick={handleFormatBrushToggle}
          title="格式刷 (Esc 退出)"
          active={formatBrushActive}
        />

        {/* Clear format */}
        <ToolButton
          icon={<Eraser size={16} />}
          onClick={handleRemoveFormat}
          title="清除格式"
        />

        <Divider />

        {/* Style dropdown */}
        <DropdownSelect
          value={paragraphStyle}
          options={STYLE_OPTIONS}
          onChange={handleStyleChange}
          width={80}
        />
        <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 2 }}>样式</span>

        <Divider />

        {/* Margin preset */}
        <DropdownSelect
          value={marginPreset}
          options={MARGIN_PRESETS.map((m) => ({ label: m.label, value: m.label }))}
          onChange={handleMarginPreset}
          width={70}
        />
        <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 2 }}>页边距</span>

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

        <Divider />

        {/* Search box */}
        <div style={{ display: 'flex', alignItems: 'center', marginLeft: 'auto' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #d1d5db',
            borderRadius: 4,
            overflow: 'hidden',
            background: '#fff',
            height: 26,
          }}>
            <Search size={14} style={{ marginLeft: 6, color: '#9ca3af', flexShrink: 0 }} />
            <input
              type="text"
              value={toolbarSearchText}
              onChange={(e) => setToolbarSearchText(e.target.value)}
              onKeyDown={handleToolbarSearchKey}
              placeholder="查找"
              style={{
                border: 'none',
                outline: 'none',
                padding: '0 6px',
                fontSize: 12,
                width: 120,
                height: '100%',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e5e7eb' }}>
              <button
                onClick={handleToolbarFindPrev}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: '0 4px',
                  height: 13,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="上一个"
              >
                <ChevronUp size={10} />
              </button>
              <button
                onClick={handleToolbarFindNext}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: '0 4px',
                  height: 13,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderTop: '1px solid #e5e7eb',
                }}
                title="下一个"
              >
                <ChevronDownIcon size={10} />
              </button>
            </div>
          </div>
        </div>
      </div>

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
          style={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '20px 20px 40px',
          }}
        >
          {/* Horizontal ruler + vertical ruler + editor stack */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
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
              {showRuler && <HorizontalRuler width={PAGE_WIDTH} />}
            </div>

            <div style={{ display: 'flex' }}>
              {/* Vertical ruler with line numbers */}
              {showLineNo && <VerticalRuler height={PAGE_HEIGHT} />}

              {/* A4 editor */}
              {isSpecialTemplate ? (
                <div
                  style={{
                    width: A4_WIDTH,
                    height: A4_HEIGHT,
                    backgroundColor: '#fff',
                    padding: '40px 32px',
                    fontFamily: '"SimSun", "宋体", serif',
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: '#1a202c',
                    outline: 'none',
                    overflow: 'auto',
                    wordWrap: 'break-word',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 16,
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      backgroundColor: '#fef3c7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileText size={32} color="#d97706" />
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 'bold', color: '#1a202c', margin: 0 }}>
                    此模板为特殊保留版式
                  </h3>
                  <p style={{ color: '#6b7280', maxWidth: 400, margin: 0, lineHeight: 1.6 }}>
                    「{templateName}」为特殊保留版式，不支持富文本编辑。
                    该模板采用专用表单布局，需使用旧版表单编辑器进行修改。
                  </p>
                  <button
                    onClick={() => {
                      toast.info('旧版表单编辑器开发中');
                    }}
                    style={{
                      marginTop: 8,
                      padding: '8px 20px',
                      backgroundColor: '#2b6cb0',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    前往旧版表单编辑器
                  </button>
                  <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 16 }}>
                    模板ID：{templateId}
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    width: PAGE_WIDTH,
                    height: PAGE_HEIGHT,
                    backgroundColor: '#fff',
                    position: 'relative',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Editor content styles */}
                  <style>{`
                    .template-editor-content h2,
                    .template-editor-content .section-title {
                      border-left: 3px solid #2b6cb0;
                      padding-left: 10px;
                      font-size: 16px;
                      font-weight: bold;
                      margin-top: 16px;
                      margin-bottom: 8px;
                      line-height: 1.4;
                    }
                    .template-editor-content .field-placeholder {
                      background: #f8fafc;
                      color: #475569;
                      padding: 0 2px;
                      border-radius: 2px;
                      cursor: pointer;
                      white-space: nowrap;
                      border: none;
                      font-size: inherit;
                      font-family: inherit;
                    }
                    .template-editor-content .field-placeholder:hover {
                      background: #e0e7ff;
                      color: #1e40af;
                    }
                    .page-header-area,
                    .page-footer-area {
                      font-size: 12px;
                      color: '#6b7280';
                      outline: none;
                      min-height: 24px;
                    }
                    .page-header-area.page-header-active,
                    .page-footer-area.page-footer-active {
                      border-color: #2b6cb0;
                      background-color: #eff6ff;
                    }
                    @media print {
                      .page-header-area,
                      .page-footer-area {
                        border: none !important;
                        background: transparent !important;
                      }
                    }
                  `}</style>

                  <div
                    ref={headerRef}
                    className={`page-header-area${headerFooterMode === 'header' ? ' page-header-active' : ''}`}
                    contentEditable={canEdit}
                    suppressContentEditableWarning
                    style={{
                      display: headerFooterMode !== 'none' ? 'block' : 'none',
                      position: 'absolute',
                      top: `${marginCm.top * 96 / 2.54 - 20}px`,
                      left: `${marginCm.left * 96 / 2.54}px`,
                      right: `${marginCm.right * 96 / 2.54}px`,
                      height: 50,
                      border: '1px dashed #9ca3af',
                      backgroundColor: '#f9fafb',
                      padding: '4px 8px',
                      fontSize: 12,
                      color: '#6b7280',
                      outline: 'none',
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      zIndex: 10,
                    }}
                    dangerouslySetInnerHTML={{ __html: headerContent || '<span style="color:#9ca3af">页眉区域 - 双击编辑</span>' }}
                    onDoubleClick={(e) => {
                      e.currentTarget.focus();
                    }}
                  />

                  <div
                    ref={editorRef}
                    className="template-editor-content"
                    contentEditable={canEdit}
                    suppressContentEditableWarning
                    onInput={updateWordCount}
                    onClick={(e) => {
                      setShowTablePicker(false);
                      setShowColorPicker(false);
                      // Format brush: apply on click inside editor when active
                      if (formatBrushActive && formatBrushStylesRef.current) {
                        const sel = window.getSelection();
                        if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
                          let node: Node | null = sel.anchorNode;
                          while (node && node !== e.currentTarget && node.nodeType !== Node.ELEMENT_NODE) {
                            node = node.parentNode;
                          }
                          if (node && node !== e.currentTarget && node.nodeType === Node.ELEMENT_NODE) {
                            applyFormatBrush(node as HTMLElement);
                          }
                        }
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && formatBrushActive) {
                        setFormatBrushActive(false);
                        formatBrushStylesRef.current = null;
                      }
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      padding: `${marginCm.top * 96 / 2.54}px ${marginCm.right * 96 / 2.54}px ${marginCm.bottom * 96 / 2.54}px ${marginCm.left * 96 / 2.54}px`,
                      fontFamily: '"SimSun", "宋体", serif',
                      fontSize: 14,
                      lineHeight: 1.7,
                      color: '#1a202c',
                      outline: 'none',
                      overflow: 'auto',
                      wordWrap: 'break-word',
                      boxSizing: 'border-box',
                      cursor: formatBrushActive ? 'copy' : 'text',
                    }}
                  />

                  <div
                    ref={footerRef}
                    className={`page-footer-area${headerFooterMode === 'footer' ? ' page-footer-active' : ''}`}
                    contentEditable={canEdit}
                    suppressContentEditableWarning
                    style={{
                      display: headerFooterMode !== 'none' ? 'block' : 'none',
                      position: 'absolute',
                      bottom: `${marginCm.bottom * 96 / 2.54 - 20}px`,
                      left: `${marginCm.left * 96 / 2.54}px`,
                      right: `${marginCm.right * 96 / 2.54}px`,
                      height: 50,
                      border: '1px dashed #9ca3af',
                      backgroundColor: '#f9fafb',
                      padding: '4px 8px',
                      fontSize: 12,
                      color: '#6b7280',
                      outline: 'none',
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      zIndex: 10,
                    }}
                    dangerouslySetInnerHTML={{ __html: footerContent || '<span style="color:#9ca3af">页脚区域 - 双击编辑</span>' }}
                    onDoubleClick={(e) => {
                      e.currentTarget.focus();
                    }}
                  />
                </div>
              )}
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
            {fieldGroups.map((group) => (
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
                          opacity: canEdit ? 1 : 0.5,
                          pointerEvents: canEdit ? 'auto' : 'none',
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
          {lastModified && <span>最近修改：{lastModified}</span>}
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <span>{paperSizeLabel}{orientation === 'landscape' ? '（横向）' : ''}</span>
          <span>{zoom}%</span>
        </div>
      </div>

      {/* Hidden file input for image upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageFileChange}
      />

      {/* Find & Replace dialog */}
      {showFindReplace && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.3)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setShowFindReplace(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 20,
              width: 400,
              boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>查找和替换</h3>
              <button
                onClick={() => setShowFindReplace(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Search size={16} style={{ color: '#6b7280' }} />
                <input
                  type="text"
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  placeholder="查找内容"
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: 4,
                    fontSize: 13,
                  }}
                />
                <button
                  onClick={handleFindPrev}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 12,
                    background: '#fff',
                  }}
                >
                  上一个
                </button>
                <button
                  onClick={handleFind}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 12,
                    background: '#fff',
                  }}
                >
                  下一个
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ReplaceIcon size={16} style={{ color: '#6b7280' }} />
                <input
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="替换为"
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: 4,
                    fontSize: 13,
                  }}
                />
                <button
                  onClick={handleReplaceOne}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 12,
                    background: '#fff',
                  }}
                >
                  替换
                </button>
                <button
                  onClick={handleReplaceAll}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #2b6cb0',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 12,
                    background: '#2b6cb0',
                    color: '#fff',
                  }}
                >
                  全部替换
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Page setup dialog */}
      {showPageSetup && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.3)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setShowPageSetup(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 20,
              width: 360,
              boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>页面设置</h3>
              <button
                onClick={() => setShowPageSetup(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, color: '#374151', marginBottom: 6, display: 'block' }}>
                  纸张大小
                </label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  {PAPER_SIZES.map((ps) => (
                    <button
                      key={ps.label}
                      onClick={() => {
                        setPaperSizeLabel(ps.label);
                        setPaperSizeMode('preset');
                      }}
                      style={{
                        flex: 1,
                        padding: '6px 0',
                        border: `1px solid ${paperSizeMode === 'preset' && paperSizeLabel === ps.label ? '#2b6cb0' : '#d1d5db'}`,
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 12,
                        background: paperSizeMode === 'preset' && paperSizeLabel === ps.label ? '#eff6ff' : '#fff',
                        color: paperSizeMode === 'preset' && paperSizeLabel === ps.label ? '#2b6cb0' : '#374151',
                        fontWeight: paperSizeMode === 'preset' && paperSizeLabel === ps.label ? 500 : 400,
                      }}
                    >
                      {ps.label}
                    </button>
                  ))}
                  <button
                    onClick={() => setPaperSizeMode('custom')}
                    style={{
                      flex: 1,
                      padding: '6px 0',
                      border: `1px solid ${paperSizeMode === 'custom' ? '#2b6cb0' : '#d1d5db'}`,
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: 12,
                      background: paperSizeMode === 'custom' ? '#eff6ff' : '#fff',
                      color: paperSizeMode === 'custom' ? '#2b6cb0' : '#374151',
                      fontWeight: paperSizeMode === 'custom' ? 500 : 400,
                    }}
                  >
                    自定义
                  </button>
                </div>
                {paperSizeMode === 'custom' && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: '#6b7280' }}>宽</span>
                    <input
                      type="number"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(Math.max(100, Number(e.target.value) || 100))}
                      style={{
                        flex: 1,
                        padding: '4px 8px',
                        border: '1px solid #d1d5db',
                        borderRadius: 4,
                        fontSize: 12,
                      }}
                    />
                    <span style={{ fontSize: 12, color: '#6b7280' }}>高</span>
                    <input
                      type="number"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(Math.max(100, Number(e.target.value) || 100))}
                      style={{
                        flex: 1,
                        padding: '4px 8px',
                        border: '1px solid #d1d5db',
                        borderRadius: 4,
                        fontSize: 12,
                      }}
                    />
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>px</span>
                  </div>
                )}
              </div>
              <div>
                <label style={{ fontSize: 13, color: '#374151', marginBottom: 6, display: 'block' }}>
                  纸张方向
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => setOrientation('portrait')}
                    style={{
                      flex: 1,
                      padding: '6px 0',
                      border: `1px solid ${orientation === 'portrait' ? '#2b6cb0' : '#d1d5db'}`,
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: 12,
                      background: orientation === 'portrait' ? '#eff6ff' : '#fff',
                      color: orientation === 'portrait' ? '#2b6cb0' : '#374151',
                      fontWeight: orientation === 'portrait' ? 500 : 400,
                    }}
                  >
                    纵向
                  </button>
                  <button
                    onClick={() => setOrientation('landscape')}
                    style={{
                      flex: 1,
                      padding: '6px 0',
                      border: `1px solid ${orientation === 'landscape' ? '#2b6cb0' : '#d1d5db'}`,
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: 12,
                      background: orientation === 'landscape' ? '#eff6ff' : '#fff',
                      color: orientation === 'landscape' ? '#2b6cb0' : '#374151',
                      fontWeight: orientation === 'landscape' ? 500 : 400,
                    }}
                  >
                    横向
                  </button>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 13, color: '#374151', marginBottom: 6, display: 'block' }}>
                  页边距 (mm)
                </label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                }}>
                  <div>
                    <span style={{ fontSize: 12, color: '#6b7280', display: 'block', marginBottom: 2 }}>上</span>
                    <input
                      type="number"
                      step="0.1"
                      value={Math.round(marginTop * 10) / 10}
                      onChange={(e) => setMarginTop(Math.max(0, Number(e.target.value) || 0))}
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        border: '1px solid #d1d5db',
                        borderRadius: 4,
                        fontSize: 13,
                      }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: 12, color: '#6b7280', display: 'block', marginBottom: 2 }}>下</span>
                    <input
                      type="number"
                      step="0.1"
                      value={Math.round(marginBottom * 10) / 10}
                      onChange={(e) => setMarginBottom(Math.max(0, Number(e.target.value) || 0))}
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        border: '1px solid #d1d5db',
                        borderRadius: 4,
                        fontSize: 13,
                      }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: 12, color: '#6b7280', display: 'block', marginBottom: 2 }}>左</span>
                    <input
                      type="number"
                      step="0.1"
                      value={Math.round(marginLeft * 10) / 10}
                      onChange={(e) => setMarginLeft(Math.max(0, Number(e.target.value) || 0))}
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        border: '1px solid #d1d5db',
                        borderRadius: 4,
                        fontSize: 13,
                      }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: 12, color: '#6b7280', display: 'block', marginBottom: 2 }}>右</span>
                    <input
                      type="number"
                      step="0.1"
                      value={Math.round(marginRight * 10) / 10}
                      onChange={(e) => setMarginRight(Math.max(0, Number(e.target.value) || 0))}
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        border: '1px solid #d1d5db',
                        borderRadius: 4,
                        fontSize: 13,
                      }}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 13, color: '#374151', marginBottom: 6, display: 'block' }}>
                  预设
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {MARGIN_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => handleMarginPreset(preset.label)}
                      style={{
                        flex: 1,
                        padding: '6px 0',
                        border: '1px solid #d1d5db',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 12,
                        background: '#fff',
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 4,
              }}>
                <button
                  onClick={() => setShowPageSetup(false)}
                  style={{
                    padding: '6px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 13,
                    background: '#fff',
                  }}
                >
                  取消
                </button>
                <button
                  onClick={applyPageSetup}
                  style={{
                    padding: '6px 16px',
                    border: '1px solid #2b6cb0',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 13,
                    background: '#2b6cb0',
                    color: '#fff',
                  }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global styles for field placeholders */}
      <style>{`
        .field-placeholder {
          background-color: #f8fafc;
          color: #475569;
          padding: 0 2px;
          border-radius: 2px;
          font-size: inherit;
          font-family: inherit;
          cursor: pointer;
          user-select: all;
          white-space: nowrap;
        }
        .field-placeholder:hover {
          background-color: #e0e7ff;
          color: #1e40af;
        }
        .template-editor-content h2,
        .template-editor-content .section-title {
          border-left: 3px solid #2b6cb0;
          padding-left: 10px;
          font-size: 16px;
          font-weight: bold;
          margin-top: 16px;
          margin-bottom: 8px;
          line-height: 1.4;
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
          text-indent: 2em;
          line-height: 1.7;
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
        .page-number-field {
          color: #6b7280;
          font-size: 12px;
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
