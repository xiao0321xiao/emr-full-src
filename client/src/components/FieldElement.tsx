import { useState, useRef, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Calendar } from '@client/src/components/ui/calendar';
import { Search, User, BookOpen, MessageSquare, Edit3, Check } from 'lucide-react';
import type { Patient } from '@client/src/data/patients';
import { getPatientFieldValue, isDateField } from '@client/src/utils/field-mappings';

export interface FieldElementProps {
  fieldKey: string;
  fieldLabel: string;
  value?: string;
  width?: string; // 如 '4em'、'6em'，默认 '4em'
  editable?: boolean;
  onChange?: (value: string) => void;
  patient?: Patient | null;
  /** 点击常用短语时的回调，若提供则优先调用（用于插入到编辑器光标处） */
  onInsertPhrase?: (phrase: string) => void;
}

/**
 * 字典候选数据
 */
const DICTIONARY_DATA: Record<string, string[]> = {
  department: [
    '神经内科', '心内科', '呼吸内科', '消化内科',
    '普外科', '骨科', '妇产科', '儿科',
    '精神心理科', '内分泌科', '急诊科', '重症医学科',
  ],
  ward: [
    '神经一病区', '神经二病区', '心内一病区', '呼吸病区',
    '消化病区', '普外病区', 'ICU', '急诊观察',
  ],
  diagnosis: [
    '脑梗死', '脑出血', '冠心病', '高血压',
    '糖尿病', '肺炎', '胃炎', '精神分裂症',
    '抑郁症', '焦虑症',
  ],
  doctor: [
    '张医生', '李医生', '王医生', '赵医生',
    '陈医生', '刘医生', '黄医生',
  ],
  drug: [
    '阿司匹林肠溶片', '硝苯地平缓释片', '奥美拉唑肠溶胶囊',
    '头孢克肟片', '左氧氟沙星片', '布洛芬缓释胶囊',
    '二甲双胍片', '阿托伐他汀钙片',
  ],
  surgery: [
    '开颅血肿清除术', '脑室腹腔分流术', '脊柱内固定术',
    '椎间盘切除术', '颅骨修补术', '脑肿瘤切除术',
  ],
  exam: [
    '血常规', '尿常规', '肝功能', '肾功能',
    '电解质', '血糖', '心电图', '胸部CT',
    '头颅MRI', '腹部B超',
  ],
};

/**
 * 常用短语
 */
const QUICK_PHRASES = [
  '无特殊',
  '未见异常',
  '定期复查',
  '注意休息',
  '继续观察',
  '病情平稳',
  '好转出院',
  '对症治疗',
];

/**
 * 根据字段 key 匹配对应的字典分类
 */
function matchDictionary(fieldKey: string): string[] {
  const key = fieldKey.toLowerCase();
  const label = fieldKey;

  // 精确/宽松匹配
  if (key === 'department' || /科室|部门/.test(label)) return DICTIONARY_DATA.department;
  if (/ward|病区/.test(key) || /病区/.test(label)) return DICTIONARY_DATA.ward;
  if (/diagnosis|诊断/.test(key) || /诊断/.test(label)) return DICTIONARY_DATA.diagnosis;
  if (/doctor|医师|医生/.test(key) || /医师|医生/.test(label)) return DICTIONARY_DATA.doctor;
  if (/drug|medicine|药品/.test(key) || /药品/.test(label)) return DICTIONARY_DATA.drug;
  if (/surgery|手术/.test(key) || /手术/.test(label)) return DICTIONARY_DATA.surgery;
  if (/exam|检查/.test(key) || /检查/.test(label)) return DICTIONARY_DATA.exam;

  return [];
}

/**
 * 字段元素组件
 *
 * 编辑态：显示 {字段名} 样式，浅色底纹 + 虚线边框
 * 只读态：有值显示值，无值显示空白横线
 */
export function FieldElement({
  fieldKey,
  fieldLabel,
  value = '',
  width = '4em',
  editable = false,
  onChange,
  patient,
  onInsertPhrase,
}: FieldElementProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [searchText, setSearchText] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    value ? new Date(value) : undefined,
  );

  // 同步外部 value
  useEffect(() => {
    setInputValue(value);
    if (value) {
      setSelectedDate(new Date(value));
    }
  }, [value]);

  const patientValue = getPatientFieldValue(fieldKey, patient ?? null);
  const dictOptions = matchDictionary(fieldKey);
  const isDate = isDateField(fieldKey);

  const handleConfirm = (val: string) => {
    onChange?.(val);
    setOpen(false);
  };

  const handleManualConfirm = () => {
    handleConfirm(inputValue);
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      const formatted = date.toISOString().split('T')[0];
      handleConfirm(formatted);
    }
  };

  const filteredDictOptions = dictOptions.filter((opt) =>
    opt.toLowerCase().includes(searchText.toLowerCase()),
  );

  // ========== 只读态渲染 ==========
  if (!editable) {
    if (value && value.trim()) {
      return (
        <span
          className="inline-block"
          style={{
            minWidth: width,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          {value}
        </span>
      );
    }

    // 无值时显示空白横线
    return (
      <span
        className="inline-block align-baseline"
        style={{
          width: width,
          minWidth: width,
          borderBottom: '1px solid #333',
          height: '1em',
          lineHeight: '1',
        }}
        aria-label={fieldLabel}
      />
    );
  }

  // ========== 编辑态渲染 ==========
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <span
          className="field-element inline-block cursor-pointer rounded transition-colors"
          style={{
            padding: '2px 8px',
            backgroundColor: 'rgba(219, 234, 254, 0.5)', // bg-blue-50
            border: '1px dashed #93c5fd', // border-blue-300
            borderRadius: '4px',
            fontSize: 'inherit',
            lineHeight: 'inherit',
            color: 'inherit',
            whiteSpace: 'nowrap',
            verticalAlign: 'baseline',
          }}
          data-field={fieldKey}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(191, 219, 254, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(219, 234, 254, 0.5)';
          }}
          aria-label={`字段：${fieldLabel}`}
        >
          <span className="text-blue-600 font-mono text-[0.9em]">
            {`{${fieldLabel}}`}
          </span>
        </span>
      </PopoverTrigger>
      <PopoverContent
        className="p-0 min-w-[220px] max-w-[320px]"
        side="bottom"
        align="start"
        sideOffset={4}
        collisionPadding={8}
      >
        <Tabs defaultValue={patientValue ? 'archive' : (isDate ? 'dictionary' : 'dictionary')} className="w-full">
          <TabsList className="w-full justify-start px-3 pt-2 bg-transparent h-auto">
            <TabsTrigger value="archive" className="text-xs px-2 py-1">
              <User size={12} className="mr-1" />
              档案值
            </TabsTrigger>
            <TabsTrigger value="dictionary" className="text-xs px-2 py-1">
              <BookOpen size={12} className="mr-1" />
              {isDate ? '日期' : '字典'}
            </TabsTrigger>
            <TabsTrigger value="phrases" className="text-xs px-2 py-1">
              <MessageSquare size={12} className="mr-1" />
              常用短语
            </TabsTrigger>
            <TabsTrigger value="manual" className="text-xs px-2 py-1">
              <Edit3 size={12} className="mr-1" />
              手动输入
            </TabsTrigger>
          </TabsList>

          {/* 档案值 Tab */}
          <TabsContent value="archive" className="p-3 pt-2">
            {patientValue ? (
              <button
                type="button"
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors border border-slate-200"
                onClick={() => handleConfirm(patientValue)}
              >
                <span className="truncate">{patientValue}</span>
                <Check size={14} className="text-green-500 flex-shrink-0 ml-2" />
              </button>
            ) : (
              <div className="py-4 text-center text-sm text-slate-400">
                {patient ? '该患者无此字段档案值' : '暂无患者信息'}
              </div>
            )}
          </TabsContent>

          {/* 字典 / 日期 Tab */}
          <TabsContent value="dictionary" className="p-3 pt-2">
            {isDate ? (
              <div className="flex flex-col items-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  className="rounded-md border"
                />
              </div>
            ) : dictOptions.length > 0 ? (
              <div className="space-y-2">
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    placeholder="搜索字典项"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="pl-8 h-8 text-sm"
                  />
                </div>
                <div
                  className="border border-slate-200 rounded-md overflow-y-auto"
                  style={{ maxHeight: '220px' }}
                >
                  {filteredDictOptions.length === 0 ? (
                    <div className="py-6 text-center text-sm text-slate-400">
                      暂无匹配项
                    </div>
                  ) : (
                    filteredDictOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 hover:text-blue-700 transition-colors border-b border-slate-100 last:border-b-0"
                        onClick={() => handleConfirm(opt)}
                      >
                        {opt}
                      </button>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-sm text-slate-400">
                该字段暂无字典数据
              </div>
            )}
          </TabsContent>

          {/* 常用短语 Tab */}
          <TabsContent value="phrases" className="p-3 pt-2">
            <div className="flex flex-wrap gap-2">
              {QUICK_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  className="px-3 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-full hover:bg-blue-100 hover:text-blue-600 transition-colors"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (onInsertPhrase) {
                      // 优先插入到编辑器光标处
                      onInsertPhrase(phrase);
                      // 同时更新字段值并关闭
                      handleConfirm(phrase);
                    } else {
                      handleConfirm(phrase);
                    }
                  }}
                >
                  {phrase}
                </button>
              ))}
            </div>
          </TabsContent>

          {/* 手动输入 Tab */}
          <TabsContent value="manual" className="p-3 pt-2">
            <div className="space-y-3">
              <Input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="请输入内容"
                className="text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleManualConfirm();
                  }
                }}
                autoFocus
              />
              <div className="flex justify-end">
                <Button size="sm" onClick={handleManualConfirm}>
                  确定
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}

export default FieldElement;
