import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, PenLine, RotateCcw } from 'lucide-react';
import { Image } from '@client/src/components/ui/image';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { useRoleUsers } from '@client/src/hooks/useRoleUsers';
import type { Doctor } from '@client/src/data/doctors';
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
  width = 90,
}) => {
  const { doctors } = useDoctors();
  const { users: nurseUsers } = useRoleUsers({ role: 'nurse' });
  const { users: medtechUsers } = useRoleUsers({ role: 'medtech' });
  const [open, setOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [visibleCount, setVisibleCount] = useState(50);
  const [isSigned, setIsSigned] = useState(Boolean(value));
  const listRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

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
      return nurseUsers;
    }
    if (role === 'anesthesia') {
      return doctors
        .filter((d: Doctor) => {
          if (d.isAllDepartments) return true;
          const depts = d.departments?.length ? d.departments : [d.department];
          return depts.some((dept: string) =>
            dept === '麻醉科' || dept.includes('麻醉') && dept.includes('科'),
          );
        })
        .map((d: Doctor) => ({
          id: d.id,
          name: d.name,
          title: d.title,
          department: d.department,
        }));
    }
    return medtechUsers;
  }, [role, doctors, nurseUsers, medtechUsers]);

  const displayName = value || '';
  const showSignature = editable ? isSigned : Boolean(value);

  const filteredList = useMemo(() => {
    if (!debouncedKeyword.trim()) return personList;
    const kw = debouncedKeyword.toLowerCase();
    return personList.filter((p) =>
      p.name.toLowerCase().includes(kw) ||
      p.department.toLowerCase().includes(kw) ||
      p.title.toLowerCase().includes(kw)
    );
  }, [personList, debouncedKeyword]);

  const visibleList = useMemo(() => {
    return filteredList.slice(0, visibleCount);
  }, [filteredList, visibleCount]);

  const hasMore = visibleCount < filteredList.length;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(searchKeyword);
      setVisibleCount(50);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchKeyword]);

  useEffect(() => {
    if (!open) {
      setVisibleCount(50);
      setSearchKeyword('');
      setDebouncedKeyword('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleWheel = (e: WheelEvent) => {
      const el = listRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) return;
      const { scrollTop, scrollHeight, clientHeight } = el;
      const goingDown = e.deltaY > 0;
      const goingUp = e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
      const atTop = scrollTop <= 0;
      if ((goingDown && atBottom) || (goingUp && atTop)) {
        e.stopPropagation();
        e.preventDefault();
      }
    };
    document.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    return () => {
      document.removeEventListener('wheel', handleWheel, { capture: true });
    };
  }, [open]);

  const handleScroll = useCallback(() => {
    if (!listRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 40 && hasMore) {
      setVisibleCount((prev) => Math.min(prev + 50, filteredList.length));
    }
  }, [hasMore, filteredList.length]);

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

  const SignatureThumbnail = React.memo(({ name, role: r }: { name: string; role: SignatureRole }) => {
    const [visible, setVisible] = useState(false);
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
      if (!ref.current) return;
      const el = ref.current;
      if (typeof IntersectionObserver !== 'undefined') {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setVisible(true);
                io.disconnect();
              }
            });
          },
          { root: listRef.current, threshold: 0.1 }
        );
        io.observe(el);
        return () => io.disconnect();
      }
      setVisible(true);
      return undefined;
    }, []);

    if (!visible) {
      return <span ref={ref} className="text-[10px] text-slate-300 flex-shrink-0 w-14" />;
    }

    const url = getSignatureByName(name, r);
    const real = hasRealSignature(name, r);

    return (
      <span ref={ref} className="flex-shrink-0 flex items-center justify-end w-14">
        {url ? (
          <Image
            src={url}
            alt={`${name}签名`}
            className="h-5 w-14 object-contain opacity-80"
            style={{ backgroundColor: 'transparent' }}
          />
        ) : (
          <span className="text-[10px] text-slate-300">
            {real ? '电子签名' : '文字签名'}
          </span>
        )}
      </span>
    );
  });
  SignatureThumbnail.displayName = 'SignatureThumbnail';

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
          style={{ backgroundColor: 'transparent', opacity: 0.85 }}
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
          className="inline-flex items-center justify-center border-b border-slate-400 min-h-9 pb-0.5 overflow-visible"
          style={{ width: width || 'auto', minWidth: 120 }}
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
              className="inline-flex items-center justify-center border-b border-slate-400 min-h-9 pb-0.5 overflow-visible"
              style={{ width: width || 'auto', minWidth: 120 }}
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
      <PopoverContent className="w-72 p-3 flex flex-col" align="end" style={{ maxHeight: '320px' }}>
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
        <div
          ref={listRef}
          className="overflow-y-auto overflow-x-hidden space-y-1"
          style={{ maxHeight: '220px' }}
          onScroll={handleScroll}
        >
          {filteredList.length === 0 ? (
            <div className="text-center py-4 text-xs text-slate-400">无匹配结果</div>
          ) : (
            visibleList.map((person) => (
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
                <SignatureThumbnail name={person.name} role={role} />
              </button>
            ))
          )}
          {hasMore && (
            <div ref={sentinelRef} className="text-center py-2 text-xs text-slate-400">
              加载中...
            </div>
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
