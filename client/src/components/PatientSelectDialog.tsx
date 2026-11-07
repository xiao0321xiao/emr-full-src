import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Input } from '@client/src/components/ui/input';
import { Search, User, Hospital, Stethoscope } from 'lucide-react';
import { patientService, type PatientInfo } from '@client/src/services/patient-service';
import { cn } from '@client/src/lib/utils';

interface PatientSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (patient: PatientInfo) => void;
  defaultType?: 'inpatient' | 'outpatient';
  placeholder?: string;
}

const TABS: { key: 'inpatient' | 'outpatient'; label: string; icon: React.ReactNode }[] = [
  { key: 'inpatient', label: '住院', icon: <Hospital className="w-3.5 h-3.5" /> },
  { key: 'outpatient', label: '门诊', icon: <Stethoscope className="w-3.5 h-3.5" /> },
];

export default function PatientSelectDialog({
  open,
  onOpenChange,
  onSelect,
  defaultType = 'inpatient',
  placeholder,
}: PatientSelectDialogProps) {
  const [activeTab, setActiveTab] = useState<'inpatient' | 'outpatient'>(defaultType);
  const [keyword, setKeyword] = useState('');
  const [patients, setPatients] = useState<PatientInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // 打开弹窗时重置状态并聚焦
  useEffect(() => {
    if (open) {
      setKeyword('');
      setSelectedIndex(0);
      setPatients([]);
      // 下一帧聚焦
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  // 搜索
  useEffect(() => {
    if (!open) return;

    const tabType = activeTab;
    setLoading(true);

    let cancelled = false;
    patientService.searchDebounced(keyword, tabType).then((res) => {
      if (cancelled) return;
      setPatients(res);
      setSelectedIndex(0);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [keyword, activeTab, open]);

  // 选中项滚动到可视区域
  useEffect(() => {
    if (!listRef.current) return;
    const items = listRef.current.querySelectorAll('[data-patient-item]');
    const el = items[selectedIndex] as HTMLElement | undefined;
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const handleSelect = useCallback(
    (patient: PatientInfo) => {
      onSelect(patient);
      onOpenChange(false);
    },
    [onSelect, onOpenChange],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (patients.length > 0) {
        setSelectedIndex((prev) => Math.min(prev + 1, patients.length - 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (patients.length > 0) {
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }
    } else if (e.key === 'Enter' && patients.length > 0) {
      e.preventDefault();
      handleSelect(patients[selectedIndex]);
    } else if (e.key === 'Escape') {
      onOpenChange(false);
    }
  };

  const getTypeBadge = (type: PatientInfo['type']) => {
    if (type === 'inpatient') {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
          住院
        </span>
      );
    }
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
        门诊
      </span>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <DialogHeader className="px-5 pt-5 pb-3">
          <DialogTitle className="text-base">选择患者</DialogTitle>
        </DialogHeader>

        {/* 搜索框 */}
        <div className="px-5 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              ref={inputRef}
              className="pl-9 h-10 text-sm"
              placeholder={
                placeholder ||
                '搜索姓名 / 住院号 / 门诊号 / 床号 / 身份证号'
              }
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>

        {/* Tab 切换 */}
        <div className="flex gap-1 px-5 pb-3 border-b">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                activeTab === tab.key
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700',
              )}
              onClick={() => {
                setActiveTab(tab.key);
                setSelectedIndex(0);
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* 患者列表 */}
        <div
          ref={listRef}
          className="max-h-96 overflow-y-auto"
          data-ai-section-type="card-list"
        >
          {loading ? (
            <div className="p-10 text-center text-slate-400 text-sm">
              搜索中...
            </div>
          ) : patients.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm leading-relaxed">
              未找到匹配患者
              <br />
              <span className="text-xs">可切换分组或检查关键字</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {patients.map((p, i) => (
                <div
                  key={p.id}
                  data-patient-item
                  role="button"
                  tabIndex={0}
                  aria-label={`选择患者 ${p.name}`}
                  className={cn(
                    'px-5 py-3 cursor-pointer transition-colors',
                    i === selectedIndex ? 'bg-blue-50' : 'hover:bg-slate-50',
                  )}
                  onClick={() => handleSelect(p)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelect(p);
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-medium text-slate-800">
                        {p.name}
                      </span>
                    </div>
                    {getTypeBadge(p.type)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1.5 ml-10 flex flex-wrap gap-x-4 gap-y-1">
                    <span>{p.gender}</span>
                    <span>{p.age}</span>
                    {p.type === 'inpatient' && p.inpatientNo && (
                      <span>住院号：{p.inpatientNo}</span>
                    )}
                    {p.type === 'outpatient' && p.outpatientNo && (
                      <span>门诊号：{p.outpatientNo}</span>
                    )}
                    {(p.department || p.clinicDept) && (
                      <span>{p.department || p.clinicDept}</span>
                    )}
                    {p.type === 'inpatient' && p.ward && (
                      <span>{p.ward}</span>
                    )}
                    {p.bedNo && <span>床号：{p.bedNo}</span>}
                    {p.status && <span>{p.status}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 底部提示 */}
        <div className="px-5 py-2.5 border-t bg-slate-50 text-xs text-slate-400 flex items-center justify-between">
          <span>共 {patients.length} 条结果</span>
          <span className="hidden sm:inline">
            ↑↓ 选择 · 回车确认 · Esc 关闭
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
