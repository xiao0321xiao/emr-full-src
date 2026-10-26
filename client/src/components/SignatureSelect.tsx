import React, { useState, useMemo } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, PenLine, RotateCcw } from 'lucide-react';
import { Image } from '@client/src/components/ui/image';
import { useDoctors } from '@client/src/hooks/useDoctors';
import type { Doctor } from '@client/src/data/doctors';
import { DEFAULT_NURSES, type Nurse } from '@client/src/data/nurses';
import { DEFAULT_ANESTHESIA_DOCTORS, type AnesthesiaDoctor } from '@client/src/data/anesthesia-doctors';
import { DEFAULT_TECHNICIANS, type Technician } from '@client/src/data/technicians';
import { getSignatureByName, hasRealSignature, type SignatureRole } from '@client/src/utils/signature-utils';

export interface SignatureSelectProps {
  /** 角色类型：医生/护士/麻醉医生 */
  role: SignatureRole;
  /** 当前选中的姓名 */
  value?: string;
  /** 标签文字，如"医师签名"、"护士签名"、"麻醉医师签名" */
  label?: string;
  /** 是否可编辑 */
  editable?: boolean;
  /** 选择回调 */
  onSelect?: (person: { id: string; name: string; title: string; department: string }) => void;
  /** 撤销签名回调 */
  onRevoke?: () => void;
  /** 展示样式：text=下划线占位文字，button=按钮形态 */
  variant?: 'text' | 'button';
  className?: string;
  /** 宽度 */
  width?: number;
}

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

export const SignatureSelect: React.FC<SignatureSelectProps> = ({
  role,
  value,
  label,
  editable = false,
  onSelect,
  onRevoke,
  variant = 'text',
  className = '',
  width = 120,
}) => {
  const { doctors } = useDoctors();
  const [open, setOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isSigned, setIsSigned] = useState(Boolean(value));

  const defaultLabel = useMemo(() => {
    if (label) return label;
    if (role === 'doctor') return '医师签名';
    if (role === 'nurse') return '护士签名';
    if (role === 'anesthesia') return '麻醉医师签名';
    return '技师签名';
  }, [label, role]);

  const personList = useMemo(() => {
    if (role === 'doctor') {
      return doctors.map((d: Doctor) => ({
        id: d.id,
        name: d.name,
        title: d.title,
        department: d.department,
      }));
    }
    if (role === 'nurse') {
      return DEFAULT_NURSES.map((n: Nurse) => ({
        id: n.id,
        name: n.name,
        title: n.title,
        department: n.department,
      }));
    }
    if (role === 'anesthesia') {
      return DEFAULT_ANESTHESIA_DOCTORS.map((a: AnesthesiaDoctor) => ({
        id: a.id,
        name: a.name,
        title: a.title,
        department: a.department,
      }));
    }
    return DEFAULT_TECHNICIANS.map((t: Technician) => ({
      id: t.id,
      name: t.name,
      title: t.title,
      department: t.department,
    }));
  }, [role, doctors]);

  const displayName = value || '';
  const showSignature = editable ? isSigned : Boolean(value);

  const filteredList = useMemo(() => {
    if (!searchKeyword.trim()) return personList;
    const kw = searchKeyword.toLowerCase();
    return personList.filter((p) =>
      p.name.toLowerCase().includes(kw) ||
      p.department.toLowerCase().includes(kw) ||
      p.title.toLowerCase().includes(kw)
    );
  }, [personList, searchKeyword]);

  const signatureUrl = displayName ? getSignatureByName(displayName, role) : '';
  const hasRealSig = displayName ? hasRealSignature(displayName, role) : false;

  const handleSelect = (person: { id: string; name: string; title: string; department: string }) => {
    setIsSigned(true);
    onSelect?.(person);
    setOpen(false);
    setSearchKeyword('');
  };

  const handleRevoke = () => {
    setIsSigned(false);
    onRevoke?.();
  };

  const SignatureImg = () => {
    if (!showSignature || !displayName) {
      return <span className="text-slate-300 text-xs">{FULL_WIDTH_SPACES}</span>;
    }
    if (signatureUrl) {
      return (
        <Image
          src={signatureUrl}
          alt={`${displayName}签名`}
          className="max-w-full max-h-full w-auto h-auto object-contain"
          style={{ transform: 'rotate(-6deg)', backgroundColor: 'transparent', opacity: 0.85 }}
        />
      );
    }
    return (
      <span
        className="font-bold text-slate-800 text-base"
        style={{ fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive' }}
      >
        {displayName}
      </span>
    );
  };

  if (!editable && variant === 'text') {
    return (
      <span className={`text-sm text-slate-700 inline-flex items-center gap-2 ${className}`}>
        {defaultLabel}：
        <span
          className="inline-flex items-center justify-center border-b border-slate-400 h-9 pb-0.5 overflow-hidden"
          style={{ width }}
        >
          <SignatureImg />
        </span>
      </span>
    );
  }

  const triggerContent = variant === 'button'
    ? (showSignature && displayName
        ? (
          <button
            type="button"
            className="inline-flex items-center gap-2 text-sm text-slate-700 hover:text-blue-600"
            aria-label={`更换${defaultLabel}，当前为${displayName}`}
          >
            <span
              className="inline-flex items-center justify-center border-b border-slate-400 h-9 pb-0.5 overflow-hidden"
              style={{ width }}
            >
              <SignatureImg />
            </span>
          </button>
        )
        : (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label={defaultLabel}
          >
            <PenLine size={14} />
            {defaultLabel}
          </button>
        )
      )
    : (
      <span className={`text-sm text-slate-700 inline-flex items-center gap-2 cursor-pointer hover:text-blue-600 ${className}`}>
        {defaultLabel}：
        <span
          className="inline-flex items-center justify-center border-b border-slate-400 h-9 pb-0.5 overflow-hidden"
          style={{ width }}
        >
          <SignatureImg />
        </span>
      </span>
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {triggerContent}
      </PopoverTrigger>
      <PopoverContent className="w-72 p-3" align="end">
        <div className="text-xs text-slate-500 mb-2 font-medium">
          选择{defaultLabel.replace('签名', '')}
        </div>
        <div className="relative mb-2">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            placeholder="搜索姓名/科室/职称"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="h-8 pl-8 text-sm"
            autoFocus
          />
        </div>
        <div className="max-h-56 overflow-y-auto space-y-1 -mx-1">
          {filteredList.length === 0 ? (
            <div className="text-center py-4 text-xs text-slate-400">无匹配结果</div>
          ) : (
            filteredList.map((person) => {
              const url = getSignatureByName(person.name, role);
              const real = hasRealSignature(person.name, role);
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => handleSelect(person)}
                  className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors ${
                    displayName === person.name ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                     role === 'nurse' ? 'bg-pink-100' : role === 'anesthesia' ? 'bg-purple-100' : role === 'technician' ? 'bg-amber-100' : 'bg-emerald-100'
                  }`}>
                    <span className={`text-xs font-medium ${
                       role === 'nurse' ? 'text-pink-600' : role === 'anesthesia' ? 'text-purple-600' : role === 'technician' ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {person.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-800 font-medium truncate">{person.name}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {person.title} · {person.department}
                    </div>
                  </div>
                  {url ? (
                    <Image
                      src={url}
                      alt={`${person.name}签名`}
                      className="h-5 w-14 object-contain opacity-80 flex-shrink-0"
                      style={{ transform: 'rotate(-4deg)', backgroundColor: 'transparent' }}
                    />
                  ) : (
                    <span className="text-[10px] text-slate-300 flex-shrink-0">
                      {real ? '电子签名' : '文字签名'}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
        {showSignature && editable && (
          <div className="mt-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleRevoke}
              className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              aria-label="撤销签名"
            >
              <RotateCcw size={12} />
              撤销签名
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default SignatureSelect;
