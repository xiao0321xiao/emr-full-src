import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, PenLine, RotateCcw, X, Plus } from 'lucide-react';

import { useDoctors } from '@client/src/hooks/useDoctors';
import { useRoleUsers } from '@client/src/hooks/useRoleUsers';
import type { Doctor } from '@client/src/data/doctors';
import { DEFAULT_DOCTORS } from '@client/src/data/doctors';
import { getSignatureByName, hasRealSignature, type SignatureRole } from '@client/src/utils/signature-utils';
import { Image } from '@client/src/components/ui/image';
import { Button } from '@client/src/components/ui/button';

/** 签名必选的核心医师：即便医院账号库里没有对应账号，也必须出现在签名选择列表 */
const PINNED_SIGN_DOCTORS = ['乐可', '黄昕柔', '小乖', '奶蛙'];

function withPinnedSignDoctors(list: SignaturePerson[]): SignaturePerson[] {
  const existing = new Set(list.map((p) => p.name));
  const extras: SignaturePerson[] = [];
  for (const name of PINNED_SIGN_DOCTORS) {
    if (existing.has(name)) continue;
    const d = DEFAULT_DOCTORS.find((x: Doctor) => x.name === name);
    /* 即使账号库里查无此人，也必须出现在列表里，保证签名可点选 */
    extras.push({
      id: d ? d.id : `pinned-${name}`,
      name,
      title: d ? d.title : '医师',
      department: d ? d.department : '精神心理科',
      role: 'doctor',
    });
    existing.add(name);
  }
  const all = extras.length > 0 ? [...list, ...extras] : list;
  const rank = (name: string) => {
    const idx = PINNED_SIGN_DOCTORS.indexOf(name);
    return idx === -1 ? PINNED_SIGN_DOCTORS.length : idx;
  };
  return all.slice().sort((a, b) => rank(a.name) - rank(b.name));
}

export interface SignaturePerson {
  id: string;
  name: string;
  title: string;
  department: string;
  role?: SignatureRole;
}

export interface SignatureSelectProps {
  /** 角色类型：医生/护士/麻醉医生 */
  role: SignatureRole;
  /** 当前选中的姓名（单值兼容） */
  value?: string;
  /** 当前选中的姓名数组（多医生模式优先） */
  values?: string[];
  /** 标签文字，如"医师签名"、"护士签名"、"麻醉医师签名" */
  label?: string;
  /** 是否可编辑 */
  editable?: boolean;
  /** 选择回调（单值模式） */
  onSelect?: (person: SignaturePerson) => void;
  /** 多值模式：选择变化回调 */
  onChange?: (names: string[]) => void;
  /** 撤销签名回调 */
  onRevoke?: () => void;
  /** 展示样式：text=下划线占位文字，button=按钮形态 */
  variant?: 'text' | 'button';
  className?: string;
  /** 宽度 */
  width?: number;
  /** 是否允许多个医生签名 */
  multiple?: boolean;
  /** 混合角色模式：同时展示多种角色人员（如评估者=医师+治疗师） */
  mixedRoles?: SignatureRole[];
  /** 外部已渲染字段标题时，隐藏选择器自带的“标题：”，避免同一行出现两份标题 */
  hideLabel?: boolean;
}

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

export const SignatureSelect: React.FC<SignatureSelectProps> = ({
  role,
  value,
  values,
  label,
  editable = false,
  onSelect,
  onChange,
  onRevoke,
  variant = 'text',
  className = '',
  width = 90,
  multiple = false,
  mixedRoles,
  hideLabel = false,
}) => {
  const { doctors } = useDoctors();
  const { users: nurseUsers } = useRoleUsers({ role: 'nurse' });
  const { users: medtechUsers } = useRoleUsers({ role: 'medtech' });
  const { users: therapistUsers } = useRoleUsers({ role: 'therapist' });
  const { users: pharmacistUsers } = useRoleUsers({ role: 'pharmacist' });
  const [open, setOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [visibleCount, setVisibleCount] = useState(50);
  const [activeRoleFilter, setActiveRoleFilter] = useState<SignatureRole | 'all'>('all');
  const listRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  /* mousedown 已经处理过选择时，屏蔽随后那次 click，避免多选模式被切换两次 */
  const downHandledRef = useRef(false);

  // 当前选中的名字数组（统一用数组表示）
  const selectedNames = useMemo(() => {
    const raw = values && values.length > 0 ? values : value ? [value] : [];
    return Array.from(new Set(raw.map((n) => String(n || '').trim()).filter(Boolean)));
  }, [value, values]);

  const isSigned = selectedNames.length > 0;

  const defaultLabel = useMemo(() => {
    if (label !== undefined) return label;
    if (role === 'doctor') return '医师签名';
    if (role === 'nurse') return '护士签名';
    if (role === 'anesthesia') return '麻醉医师签名';
    return '技师签名';
  }, [label, role]);

  const personList = useMemo(() => {
    if (mixedRoles && mixedRoles.length > 0) {
      const list: SignaturePerson[] = [];
      for (const r of mixedRoles) {
        if (r === 'doctor' || r === 'anesthesia') {
          const src = r === 'anesthesia'
            ? doctors.filter((d: Doctor) => {
                if (d.isAllDepartments) return true;
                const depts = d.departments?.length ? d.departments : [d.department];
                return depts.some((dept: string) =>
                  dept === '麻醉科' || (dept.includes('麻醉') && dept.includes('科')),
                );
              })
            : doctors;
          for (const d of src) {
            list.push({
              id: d.id,
              name: d.name,
              title: d.title,
              department: d.department,
              role: 'doctor',
            });
          }
        } else if (r === 'nurse') {
          for (const u of nurseUsers) {
            list.push({ ...u, role: 'nurse' });
          }
        } else if (r === 'therapist') {
          for (const u of therapistUsers) {
            list.push({ ...u, role: 'therapist' });
          }
        } else if (r === 'pharmacist') {
          for (const u of pharmacistUsers) {
            list.push({ ...u, role: 'pharmacist' });
          }
        } else if (r === 'technician') {
          for (const u of medtechUsers) {
            list.push({ ...u, role: 'technician' });
          }
        }
      }
      return mixedRoles.includes('doctor') || mixedRoles.includes('anesthesia')
        ? withPinnedSignDoctors(list)
        : list;
    }
    if (role === 'doctor') {
      return withPinnedSignDoctors(doctors.map((d: Doctor) => ({
        id: d.id,
        name: d.name,
        title: d.title,
        department: d.department,
        role: 'doctor' as SignatureRole,
      })));
    }
    if (role === 'nurse') {
      return nurseUsers.map((u) => ({ ...u, role: 'nurse' as SignatureRole }));
    }
    if (role === 'anesthesia') {
      return doctors
        .filter((d: Doctor) => {
          if (d.isAllDepartments) return true;
          const depts = d.departments?.length ? d.departments : [d.department];
          return depts.some((dept: string) =>
            dept === '麻醉科' || (dept.includes('麻醉') && dept.includes('科')),
          );
        })
        .map((d: Doctor) => ({
          id: d.id,
          name: d.name,
          title: d.title,
          department: d.department,
          role: 'anesthesia' as SignatureRole,
        }));
    }
    if (role === 'pharmacist') {
      return pharmacistUsers.map((u) => ({ ...u, role: 'pharmacist' as SignatureRole }));
    }
    return medtechUsers.map((u) => ({ ...u, role: 'technician' as SignatureRole }));
  }, [role, doctors, nurseUsers, medtechUsers, therapistUsers, pharmacistUsers, mixedRoles]);

  const displayName = selectedNames.join('、');
  const showSignature = editable ? isSigned : isSigned;

  const filteredList = useMemo(() => {
    let list = personList;
    if (activeRoleFilter !== 'all') {
      list = list.filter((p) => p.role === activeRoleFilter);
    }
    if (!debouncedKeyword.trim()) return list;
    const kw = debouncedKeyword.toLowerCase();
    return list.filter((p) =>
      p.name.toLowerCase().includes(kw) ||
      p.department.toLowerCase().includes(kw) ||
      p.title.toLowerCase().includes(kw)
    );
  }, [personList, debouncedKeyword, activeRoleFilter]);

  const visibleList = useMemo(() => {
    return filteredList.slice(0, visibleCount);
  }, [filteredList, visibleCount]);

  const roleTabLabel = (r: SignatureRole | 'all'): string => {
    if (r === 'all') return '全部';
    if (r === 'doctor' || r === 'anesthesia') return '医师';
    if (r === 'nurse') return '护士';
    if (r === 'technician') return '医技';
    if (r === 'therapist') return '治疗师';
    if (r === 'pharmacist') return '药师';
    return '全部';
  };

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
      setActiveRoleFilter('all');
    }
  }, [open]);

  const handleScroll = useCallback(() => {
    if (!listRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 40 && hasMore) {
      setVisibleCount((prev) => Math.min(prev + 50, filteredList.length));
    }
  }, [hasMore, filteredList.length]);

  const handleSelect = (person: SignaturePerson) => {
    if (multiple) {
      // 多医生模式：切换选中状态
      const current = selectedNames.includes(person.name);
      const next = current
        ? selectedNames.filter((n) => n !== person.name)
        : [...selectedNames, person.name];
      onChange?.(next);
      // 保持弹窗打开，方便多选
      setSearchKeyword('');
    } else {
      // 单值模式
      setOpen(false);
      setSearchKeyword('');
      onSelect?.(person);
      onChange?.([person.name]);
    }
  };

  /* 按下就选中：电子病历画布会在 document 上拦 mousedown/click，
     只在 click 里处理时表现为“点了没反应、弹层也不关” */
  const handlePointerSelect = (person: SignaturePerson) => {
    downHandledRef.current = true;
    handleSelect(person);
  };
  const handleClickSelect = (person: SignaturePerson) => {
    if (downHandledRef.current) {
      downHandledRef.current = false;
      return;
    }
    handleSelect(person);
  };

  const handleRemove = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = selectedNames.filter((n) => n !== name);
    onChange?.(next);
  };

  const handleRevoke = () => {
    onRevoke?.();
    onChange?.([]);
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
      return <span ref={ref} className="text-[10px] text-slate-300 flex-shrink-0 w-16" />;
    }

    const url = getSignatureByName(name, r);

    return (
      <span ref={ref} className="flex-shrink-0 flex items-center justify-end overflow-visible bg-transparent" style={{ width: '120px', height: '32px' }}>
        {url ? (
          <Image
            src={url}
            alt={`${name}签名`}
            className="w-full h-full !bg-transparent"
            placeholder="empty"
            style={{
              objectFit: 'contain',
              opacity: 0.8,
              backgroundColor: 'transparent',
              backgroundImage: 'none',
            }}
          />
        ) : (
          <span className="text-[10px] text-slate-300">
            文字签名
          </span>
        )}
      </span>
    );
  });
  SignatureThumbnail.displayName = 'SignatureThumbnail';

  const SignatureImg = ({ name, role: r }: { name: string; role: SignatureRole }) => {
    if (!name) {
      return <span className="text-slate-300 text-xs">{FULL_WIDTH_SPACES}</span>;
    }
    const url = getSignatureByName(name, r);
    if (url) {
      return (
        <Image
          src={url}
          alt={`${name}签名`}
          className="w-full h-full object-contain !bg-transparent"
          placeholder="empty"
          style={{ backgroundColor: 'transparent', backgroundImage: 'none', opacity: 0.85 }}
        />
      );
    }
    return null;
  };

  const getPersonRole = (name: string): SignatureRole => {
    const p = personList.find((x) => x.name === name);
    return p?.role || (mixedRoles ? mixedRoles[0] : role);
  };

  const SignatureGroup = () => {
    if (!showSignature || selectedNames.length === 0) {
      return <span className="text-slate-300 text-xs">{FULL_WIDTH_SPACES}</span>;
    }
    return (
      <div className="flex items-center justify-end gap-2 flex-wrap w-full" style={{ minHeight: '40px' }}>
        {selectedNames.map((name, idx) => {
          const personRole = getPersonRole(name);
          const sigUrl = getSignatureByName(name, personRole);
          return (
            <span key={name + '-n-' + idx} className="flex items-center gap-1.5 flex-shrink-0">
              {idx > 0 && <span className="text-slate-400 text-sm">/</span>}
              <span className="text-sm text-slate-700 whitespace-nowrap font-medium">{name}</span>
              {sigUrl && (
                <span
                  className="inline-flex items-center justify-center flex-shrink-0 overflow-visible"
                  style={{ height: '32px', width: '60px' }}
                >
                  <SignatureImg name={name} role={personRole} />
                </span>
              )}
            </span>
          );
        })}
      </div>
    );
  };

  if (!editable && variant === 'text') {
    return (
      <span className={`text-sm text-slate-700 inline-flex items-center gap-2 ${className}`} style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}>
        {!hideLabel && defaultLabel && <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>{defaultLabel}：</span>}
        <span
          className="inline-flex items-center justify-center h-9 overflow-visible"
          style={{ width: width || 120, minWidth: 120 }}
        >
          <SignatureGroup />
        </span>
      </span>
    );
  }

  const triggerContent = variant === 'button'
    ? (showSignature
        ? (
          <button
            type="button"
            onMouseDown={e => { e.preventDefault(); e.stopPropagation(); }}
            className="inline-flex items-center justify-end gap-2 text-sm text-slate-700 hover:text-blue-600 bg-transparent border-0 p-0 cursor-pointer w-full"
            aria-label={`更换${defaultLabel}，当前为${displayName}`}
          >
            <span
              className="inline-flex items-center justify-end min-h-9 overflow-visible w-full"
              style={{ minWidth: 120 }}
            >
              <SignatureGroup />
            </span>
          </button>
        )
        : (
          <button
            type="button"
            onMouseDown={e => { e.preventDefault(); e.stopPropagation(); }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label={defaultLabel}
          >
            <PenLine size={14} />
            {defaultLabel}
          </button>
        )
      )
    : (
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); e.stopPropagation(); }}
        className={`text-sm text-slate-700 inline-flex items-center gap-2 cursor-pointer hover:text-blue-600 bg-transparent border-0 p-0 ${className}`}
        style={{ whiteSpace: 'nowrap', flex: '0 0 auto' }}
      >
        {!hideLabel && defaultLabel && <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>{defaultLabel}：</span>}
        <span
          className="inline-flex items-center justify-center h-9 overflow-visible"
          style={{ width, minWidth: selectedNames.length ? undefined : 96 }}
        >
          {selectedNames.length > 0 ? (
            <SignatureGroup />
          ) : (
            <span className="text-xs text-slate-400 border-b border-dashed border-slate-400 px-2 leading-6 whitespace-nowrap">
              点击选择
            </span>
          )}
        </span>
      </button>
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {triggerContent}
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-0 flex flex-col overflow-hidden"
        align="end"
        style={{
          maxHeight: 'min(var(--radix-popover-content-available-height, 420px), 420px)',
          /* 宿主页面（电子病历画布等）可能给祖先设置 pointer-events:none，这里显式兜住 */
          pointerEvents: 'auto',
        }}
        onMouseDown={e => e.stopPropagation()}
        /* 打开面板时不要让弹出层抢焦点：否则画布失焦、光标被清掉，签名就无处可插 */
        onOpenAutoFocus={e => e.preventDefault()}
      >
        {/* 顶部标题区 */}
        <div className="px-3 pt-3 pb-2 flex-shrink-0">
          <div className="text-xs text-slate-500 font-medium">
            选择{defaultLabel.replace('签名', '')}
            {multiple && <span className="text-blue-500 ml-1">（可多选）</span>}
          </div>
        </div>

        {/* 角色筛选 tabs（仅 mixedRoles 多角色模式显示） */}
        {mixedRoles && mixedRoles.length > 1 && (
          <div className="px-3 pb-2 flex-shrink-0 flex items-center gap-1 flex-wrap">
            <Button
              variant={activeRoleFilter === 'all' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setActiveRoleFilter('all')}
            >
              全部
            </Button>
            {mixedRoles.map((r) => (
              <Button
                key={r}
                variant={activeRoleFilter === r ? 'default' : 'ghost'}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setActiveRoleFilter(r)}
              >
                {roleTabLabel(r)}
              </Button>
            ))}
          </div>
        )}

        {/* 已选医生列表 */}
        {multiple && selectedNames.length > 0 && (
          <div className="px-3 pb-2 flex-shrink-0">
            <div className="p-2 bg-blue-50 rounded-md border border-blue-100">
              <div className="text-xs text-slate-500 mb-1">已选 {selectedNames.length} 位</div>
              <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                {selectedNames.map((name, idx) => (
                  <span
                    key={name + idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-blue-200 rounded-full text-xs text-blue-700 flex-shrink-0"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={(e) => handleRemove(name, e)}
                      className="text-blue-400 hover:text-red-500"
                      aria-label={`移除${name}`}
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 搜索框（固定在列表上方） */}
        <div className="px-3 pb-2 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input
              placeholder="搜索姓名/科室/职称"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="h-8 pl-8 text-sm"
              autoFocus
            />
          </div>
        </div>

        {/* 列表滚动区（中间可滚动部分） */}
        <div
          ref={listRef}
          className="overflow-y-auto overflow-x-hidden space-y-0.5 flex-1 min-h-0 px-3"
          style={{ maxHeight: '320px', overscrollBehavior: 'contain' }}
          onScroll={handleScroll}
        >
          {filteredList.length === 0 ? (
            <div className="text-center py-4 text-xs text-slate-400">无匹配结果</div>
          ) : mixedRoles && mixedRoles.length > 1 ? (
            mixedRoles.map((groupRole) => {
              const groupItems = visibleList.filter((p) => p.role === groupRole);
              if (groupItems.length === 0) return null;
              const groupLabel = groupRole === 'doctor' ? '医师' : groupRole === 'therapist' ? '治疗师' : groupRole === 'nurse' ? '护士' : '技师';
              const groupAvatarBg = groupRole === 'nurse' ? 'bg-pink-100' : groupRole === 'anesthesia' ? 'bg-purple-100' : groupRole === 'technician' ? 'bg-amber-100' : groupRole === 'therapist' ? 'bg-teal-100' : 'bg-emerald-100';
              const groupAvatarText = groupRole === 'nurse' ? 'text-pink-600' : groupRole === 'anesthesia' ? 'text-purple-600' : groupRole === 'technician' ? 'text-amber-600' : groupRole === 'therapist' ? 'text-teal-600' : 'text-emerald-600';
              return (
                <div key={groupRole} className="mb-1">
                  <div className="text-xs text-slate-400 px-2 py-1 font-medium">{groupLabel}（{groupItems.length}）</div>
                  {groupItems.map((person) => {
                    const isSelected = selectedNames.includes(person.name);
                    const personRole = person.role || groupRole;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        /* 编辑器里点人名常常只到 mousedown 就被内核吞掉 click，这里按下即选中 */
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handlePointerSelect(person);
                        }}
                        onClick={() => handleClickSelect(person)}
                        className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors ${
                          isSelected ? 'bg-blue-50 ring-1 ring-blue-300' : ''
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${groupAvatarBg}`}>
                          <span className={`text-xs font-medium ${groupAvatarText}`}>
                            {person.name.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-slate-800 font-medium truncate">{person.name}</div>
                          <div className="text-xs text-slate-400 truncate">
                            {person.title} · {person.department}
                          </div>
                        </div>
                        <SignatureThumbnail name={person.name} role={personRole} />
                      </button>
                    );
                  })}
                </div>
              );
            })
          ) : (
            visibleList.map((person) => {
              const isSelected = selectedNames.includes(person.name);
              const personRole = person.role || role;
              const avatarBg = personRole === 'nurse' ? 'bg-pink-100' : personRole === 'anesthesia' ? 'bg-purple-100' : personRole === 'technician' ? 'bg-amber-100' : personRole === 'therapist' ? 'bg-teal-100' : 'bg-emerald-100';
              const avatarText = personRole === 'nurse' ? 'text-pink-600' : personRole === 'anesthesia' ? 'text-purple-600' : personRole === 'technician' ? 'text-amber-600' : personRole === 'therapist' ? 'text-teal-600' : 'text-emerald-600';
              return (
                <button
                  key={person.id}
                  type="button"
                  /* 同上：按下即选中，避免内核吞 click 导致“点了没反应” */
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handlePointerSelect(person);
                  }}
                  onClick={() => handleClickSelect(person)}
                  className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors ${
                    isSelected ? 'bg-blue-50 ring-1 ring-blue-300' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${avatarBg}`}>
                    <span className={`text-xs font-medium ${avatarText}`}>
                      {person.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-800 font-medium truncate">{person.name}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {person.title} · {person.department}
                    </div>
                  </div>
                  <SignatureThumbnail name={person.name} role={personRole} />
                </button>
              );
            })
          )}
          {hasMore && (
            <div ref={sentinelRef} className="text-center py-2 text-xs text-slate-400">
              加载中...
            </div>
          )}
        </div>

        {/* 底部按钮区（固定在底部） */}
        {multiple && (
          <div className="px-3 pt-2 pb-3 mt-2 border-t border-slate-100 flex justify-end flex-shrink-0 bg-white">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              完成
            </button>
          </div>
        )}
        {showSignature && editable && !multiple && (
          <div className="px-3 pt-2 pb-3 mt-2 border-t border-slate-100 flex-shrink-0 bg-white">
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
        {showSignature && editable && multiple && (
          <div className="px-3 pt-2 pb-3 mt-2 border-t border-slate-100 flex justify-between flex-shrink-0 bg-white">
            <button
              type="button"
              onClick={handleRevoke}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              aria-label="清空全部签名"
            >
              <RotateCcw size={12} />
              清空全部
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default SignatureSelect;

