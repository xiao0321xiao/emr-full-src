import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Search, RefreshCw, X, Calendar } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { useDoctors } from '@client/src/hooks/useDoctors';
import { useRoleUsers } from '@client/src/hooks/useRoleUsers';
import type { Doctor } from '@client/src/data/doctors';
import {
  getSignatureByName,
  hasRealSignature,
  type SignatureRole,
} from '@client/src/utils/signature-utils';
import { Image } from '@client/src/components/ui/image';
import { formatCnDateTime } from '@client/src/utils/format-cn-datetime';

export interface SignatureEditorValue {
  signerName: string;
  signImageKey: string;
  signedAt: string;
}

export interface SignatureEditorProps {
  label: string;
  role: SignatureRole;
  value: SignatureEditorValue;
  onChange: (value: SignatureEditorValue) => void;
  departmentFilter?: string;
  defaultDate?: string;
}

interface PersonOption {
  id: string;
  name: string;
  title: string;
  department: string;
}

function toDateTimeLocal(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDateTimeLocal(local: string): string {
  if (!local) return '';
  const d = new Date(local);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString();
}

export const SignatureEditor: React.FC<SignatureEditorProps> = ({
  label,
  role,
  value,
  onChange,
  departmentFilter,
  defaultDate,
}) => {
  const { doctors } = useDoctors();
  const { users: nurseUsers } = useRoleUsers({ role: 'nurse' });
  const [signerOpen, setSignerOpen] = useState(false);
  const [signImageOpen, setSignImageOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [imageSearchKeyword, setImageSearchKeyword] = useState('');
  const [visibleCount, setVisibleCount] = useState(50);
  const [imgVisibleCount, setImgVisibleCount] = useState(50);
  const listRef = useRef<HTMLDivElement>(null);
  const imgListRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const imgSearchInputRef = useRef<HTMLInputElement>(null);

  const personList = useMemo<PersonOption[]>(() => {
    let list: PersonOption[] = [];
    if (role === 'doctor' || role === 'anesthesia') {
      list = doctors
        .filter((d: Doctor) => {
          if (d.isAllDepartments) return true;
          const depts = d.departments?.length ? d.departments : [d.department];
          if (role === 'anesthesia') {
            return depts.some((dept: string) =>
              dept === '麻醉科' || (dept.includes('麻醉') && dept.includes('科')),
            );
          }
          if (departmentFilter) {
            return depts.some((dept: string) => dept.includes(departmentFilter));
          }
          return true;
        })
        .map((d: Doctor) => ({
          id: d.id,
          name: d.name,
          title: d.title,
          department: d.department,
        }));
      if (role === 'anesthesia') {
        if (!list.some((p) => p.name === '乐漂')) {
          list.push({
            id: 'special-yuepiao',
            name: '乐漂',
            title: '麻醉科医师',
            department: '麻醉科',
          });
        }
      }
      /* 奶蛙为院内在用签名（真迹图），不受科室过滤影响，始终可选 */
      if (!list.some((p) => p.name === '奶蛙')) {
        const matched = doctors.find((d: Doctor) => d.name === '奶蛙');
        list.push({
          id: matched?.id || 'special-naiwa',
          name: '奶蛙',
          title: matched?.title || '主任医师',
          department: matched?.department || '精神病学科',
        });
      }
    } else if (role === 'nurse') {
      list = nurseUsers;
    }
    return list;
  }, [role, doctors, nurseUsers, departmentFilter]);

  const signImageList = useMemo<{ name: string; url: string; department: string; title: string }[]>(() => {
    const results: { name: string; url: string; department: string; title: string }[] = [];
    const seen = new Set<string>();
    personList.forEach((p) => {
      if (hasRealSignature(p.name, role) && !seen.has(p.name)) {
        seen.add(p.name);
        results.push({
          name: p.name,
          url: getSignatureByName(p.name, role),
          department: p.department || '',
          title: p.title || '',
        });
      }
    });
    return results;
  }, [personList, role]);

  const filteredSigners = useMemo(() => {
    if (!searchKeyword.trim()) return personList;
    const kw = searchKeyword.toLowerCase();
    return personList.filter(
      (p) =>
        p.name.toLowerCase().includes(kw) ||
        p.department.toLowerCase().includes(kw) ||
        p.title.toLowerCase().includes(kw),
    );
  }, [personList, searchKeyword]);

  const filteredSignImages = useMemo(() => {
    if (!imageSearchKeyword.trim()) return signImageList;
    const kw = imageSearchKeyword.toLowerCase();
    return signImageList.filter((s) => s.name.toLowerCase().includes(kw));
  }, [signImageList, imageSearchKeyword]);

  const visibleSigners = filteredSigners.slice(0, visibleCount);
  const visibleSignImages = filteredSignImages.slice(0, imgVisibleCount);
  const hasMoreSigners = visibleCount < filteredSigners.length;
  const hasMoreSignImages = imgVisibleCount < filteredSignImages.length;

  const sigSrc = value.signImageKey
    ? getSignatureByName(value.signImageKey, role)
    : '';

  const displayName = value.signerName || '未选择';

  const handleSelectSigner = (person: PersonOption) => {
    onChange({
      signerName: person.name,
      signImageKey: person.name,
      signedAt: value.signedAt || defaultDate || new Date().toISOString(),
    });
    setSignerOpen(false);
    setSearchKeyword('');
  };

  const handleSelectSignImage = (name: string) => {
    onChange({
      ...value,
      signImageKey: name,
    });
    setSignImageOpen(false);
    setImageSearchKeyword('');
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const iso = fromDateTimeLocal(e.target.value);
    onChange({ ...value, signedAt: iso });
  };

  const handleClearSigner = () => {
    onChange({ signerName: '', signImageKey: '', signedAt: '' });
  };

  const handleScroll = useCallback(
    (list: 'signer' | 'image') => {
      const ref = list === 'signer' ? listRef : imgListRef;
      const setCount = list === 'signer' ? setVisibleCount : setImgVisibleCount;
      const current = list === 'signer' ? visibleCount : imgVisibleCount;
      const hasMore = list === 'signer' ? hasMoreSigners : hasMoreSignImages;
      if (!ref.current || !hasMore) return;
      const { scrollTop, scrollHeight, clientHeight } = ref.current;
      if (scrollTop + clientHeight >= scrollHeight - 20) {
        setCount((c) => c + 30);
      }
    },
    [visibleCount, imgVisibleCount, hasMoreSigners, hasMoreSignImages],
  );

  useEffect(() => {
    if (signerOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [signerOpen]);

  useEffect(() => {
    if (signImageOpen && imgSearchInputRef.current) {
      setTimeout(() => imgSearchInputRef.current?.focus(), 50);
    }
  }, [signImageOpen]);

  const dateText = value.signedAt ? formatCnDateTime(value.signedAt) : '';

  return (
    <div className="flex flex-col gap-2">
      <div className="text-xs font-semibold text-gray-700">{label}</div>

      <div className="flex items-center gap-2">
        <Popover open={signerOpen} onOpenChange={setSignerOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="justify-between font-normal min-w-[140px] h-8"
            >
              <span className={value.signerName ? 'text-gray-900' : 'text-gray-400'}>
                {displayName}
              </span>
              <Search className="w-3.5 h-3.5 ml-2 text-gray-400" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[260px] p-2" align="start">
            <div className="flex items-center gap-1.5 mb-2">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <Input
                ref={searchInputRef}
                value={searchKeyword}
                onChange={(e) => {
                  setSearchKeyword(e.target.value);
                  setVisibleCount(50);
                }}
                placeholder="搜索姓名/科室"
                className="h-7 text-xs"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSignerOpen(false);
                  }
                }}
              />
            </div>
            <div
              ref={listRef}
              onScroll={() => handleScroll('signer')}
              className="max-h-[260px] overflow-y-auto space-y-0.5"
            >
              {visibleSigners.length === 0 && (
                <div className="text-xs text-gray-400 text-center py-4">无匹配结果</div>
              )}
              {visibleSigners.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectSigner(p)}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs hover:bg-blue-50 ${
                    value.signerName === p.name ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                  }`}
                >
                  <div className="font-medium">{p.name}</div>
                  <div className="text-[10px] text-gray-400">{p.department} · {p.title}</div>
                </button>
              ))}
              {hasMoreSigners && (
                <div className="text-[10px] text-gray-400 text-center py-2">向下滚动加载更多</div>
              )}
            </div>
          </PopoverContent>
        </Popover>

        {value.signerName && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleClearSigner}
            aria-label="清除签名"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2 min-h-[40px] px-3 py-1.5 bg-gray-50 border border-dashed border-gray-200 rounded">
        {sigSrc ? (
          <>
            <Image
              src={sigSrc}
              alt={`${value.signerName || '签名'}签名`}
              className="h-8 w-auto max-w-[140px] object-contain opacity-90"
            />
            <Popover open={signImageOpen} onOpenChange={setSignImageOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-[11px] text-gray-500 hover:text-blue-600"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  更换签名
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[280px] p-2" align="start">
                <div className="text-[11px] text-amber-600 mb-2 px-1">
                  更换签名将替换当前签名图
                </div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <Input
                    ref={imgSearchInputRef}
                    value={imageSearchKeyword}
                    onChange={(e) => {
                      setImageSearchKeyword(e.target.value);
                      setImgVisibleCount(50);
                    }}
                    placeholder="搜索签名人姓名"
                    className="h-7 text-xs"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setSignImageOpen(false);
                    }}
                  />
                </div>
                <div
                  ref={imgListRef}
                  onScroll={() => handleScroll('image')}
                  className="max-h-[260px] overflow-y-auto space-y-0.5"
                >
                  {visibleSignImages.length === 0 && (
                    <div className="text-xs text-gray-400 text-center py-4">
                      无匹配签名
                    </div>
                  )}
                  {visibleSignImages.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => handleSelectSignImage(s.name)}
                      className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-blue-50 ${
                        value.signImageKey === s.name ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                      }`}
                    >
                      <Image
                        src={s.url}
                        alt={s.name}
                        className="h-6 w-auto max-w-[64px] shrink-0 object-contain"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium">{s.name}</span>
                        <span className="block truncate text-[10px] text-gray-400">
                          {s.department || '—'}{s.title ? ` · ${s.title}` : ''}
                        </span>
                      </span>
                    </button>
                  ))}
                  {hasMoreSignImages && (
                    <div className="text-[10px] text-gray-400 text-center py-2">
                      向下滚动加载更多
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </>
        ) : value.signerName ? (
          <span className="text-xs text-gray-400">该人员暂无签名图</span>
        ) : (
          <span className="text-xs text-gray-400">（签名）</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        <input
          type="datetime-local"
          value={toDateTimeLocal(value.signedAt)}
          onChange={handleDateChange}
          className="flex-1 h-7 px-2 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:border-blue-400"
          aria-label={`${label}签名日期`}
        />
      </div>
      {dateText && (
        <div className="text-[10px] text-gray-400 pl-5">显示为：{dateText}</div>
      )}
    </div>
  );
};
