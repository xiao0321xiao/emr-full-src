import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useDoctors } from '@client/src/hooks/useDoctors';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, PenLine, RotateCcw, X } from 'lucide-react';
import { Image } from '@client/src/components/ui/image';
import { DEFAULT_NURSES } from '@client/src/data/nurses';
import type { Nurse } from '@client/src/data/nurses';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';

export interface DoctorSignaturePerson {
  id: string;
  name: string;
  title?: string;
  department?: string;
}

// 医生 / 护士统一签名人选条目（字段对齐，便于同套渲染）
interface SignaturePerson {
  id: string;
  name: string;
  title: string;
  department: string;
  hasSignature?: boolean;
}

interface DoctorSignatureProps {
  doctorName?: string;
  /** 多医生名字数组（优先） */
  doctorNames?: string[];
  showImage?: boolean;
  label?: string;
  /** 单值选择回调 */
  onSelect?: (doctor: DoctorSignaturePerson) => void;
  /** 多值变化回调 */
  onChange?: (names: string[]) => void;
  /** 签名人选数据源：doctor 医生库（默认）/ nurse 护士库 */
  personKind?: 'doctor' | 'nurse';
  editable?: boolean;
  /** 以按钮形式展示：未签名时显示按钮，点击弹出选择框 */
  buttonMode?: boolean;
  className?: string;
  /** 当前登录用户名，传入后只能签当前用户自己的名（绑定登录账号） */
  currentUserName?: string;
  /** 撤销签名回调 */
  onRevoke?: () => void;
  /** 签名尺寸：xs 约60px宽，sm 约80px宽，md 约120px宽（默认），lg 约160px宽 */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** 是否允许多个医生 */
  multiple?: boolean;
}

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

const SIGNATURE_SIZE_MAP = {
  xs: { minWidth: '60px', minHeight: '22px', maxHeight: '22px' },
  sm: { minWidth: '80px', minHeight: '28px', maxHeight: '28px' },
  md: { minWidth: '120px', minHeight: '36px', maxHeight: '48px' },
  lg: { minWidth: '160px', minHeight: '40px', maxHeight: '48px' },
} as const;

// 列表中的小签名图：含 onError 兜底横线
const DoctorSignatureImage: React.FC<{ src: string; name: string }> = ({ src, name }) => {
  const [imgError, setImgError] = useState(false);

  const handleError = useCallback(() => {
    setImgError(true);
  }, []);

  if (imgError) {
    return (
      <span
        className="block"
        style={{
          width: '60px',
          height: '1px',
          background: '#000',
          margin: '0 auto',
        }}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={`${name}签名`}
      className="max-w-full max-h-full w-auto h-auto object-contain opacity-80"
      placeholder="empty"
      loading="eager"
      onError={handleError}
      style={{
        backgroundColor: 'transparent',
        backgroundImage: 'none',
        maxWidth: '100%',
        maxHeight: '100%',
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
        display: 'block',
      }}
    />
  );
};

// 签名显示内容（图片或文字签名）——完整显示，不截断
const SignatureContent: React.FC<{
  name: string;
  withImage: boolean;
  size: 'xs' | 'sm' | 'md' | 'lg';
}> = ({ name, withImage, size }) => {
  const url = withImage ? getDoctorSignature(name) : undefined;
  const [imgError, setImgError] = useState(false);
  const maxHeight = SIGNATURE_SIZE_MAP[size].maxHeight;

  const handleError = useCallback(() => {
    setImgError(true);
  }, []);

  // 图片加载失败时显示黑色横线占位
  const signaturePlaceholder = (
    <span
      className="block"
      style={{
        width: '120px',
        height: '1px',
        background: '#000',
        margin: '0 auto',
      }}
    />
  );

  // 有有效 URL 且未加载失败时，显示签名图
  if (url && !imgError) {
    return (
      <span
        className="inline-flex items-center justify-center overflow-visible"
        style={{ minWidth: '40px', minHeight: maxHeight }}
      >
        <Image
          src={url}
          alt={`${name}签名`}
          className="!bg-transparent opacity-85"
          placeholder="empty"
          loading="eager"
          onError={handleError}
          style={{
            maxHeight,
            maxWidth: '100%',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
            verticalAlign: 'middle',
            backgroundColor: 'transparent',
            backgroundImage: 'none',
          }}
        />
      </span>
    );
  }
  // 无签名图片或加载失败时，显示黑色横线占位
  return (
    <span
      className="inline-flex items-center justify-center"
      style={{ minWidth: '120px', minHeight: maxHeight }}
    >
      {signaturePlaceholder}
    </span>
  );
};

export const DoctorSignature: React.FC<DoctorSignatureProps> = ({
  doctorName,
  doctorNames,
  showImage = false,
  label = '医师签名',
  onSelect,
  onChange,
  editable = false,
  buttonMode = false,
  className = '',
  currentUserName,
  onRevoke,
  size = 'md',
  multiple = false,
  personKind = 'doctor',
}) => {
  const sigStyle = SIGNATURE_SIZE_MAP[size];
  const sigMinWidth = sigStyle.minWidth;
  const sigMinHeight = sigStyle.minHeight;
  const { doctors: doctorList } = useDoctors();

  // 护士库静态映射为统一签名人选结构；医生库沿用远程/默认医生
  const nurseList: SignaturePerson[] = useMemo(
    () =>
      DEFAULT_NURSES.map((n: Nurse) => ({
        id: n.id,
        name: n.name,
        title: n.title,
        department: n.department,
        hasSignature: n.hasSignature,
      })),
    [],
  );
  const people: SignaturePerson[] = personKind === 'nurse' ? nurseList : doctorList;
  const kindLabel = personKind === 'nurse' ? '护士' : '医生';
  const [open, setOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');

  // 选中的名字数组（统一用数组）
  const selectedNames = useMemo(() => {
    if (multiple && doctorNames && doctorNames.length > 0) return doctorNames;
    if (doctorName) return [doctorName];
    return [];
  }, [doctorName, doctorNames, multiple]);

  const isSigned = selectedNames.length > 0;

  // 搜索防抖 200ms
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(searchKeyword), 200);
    return () => clearTimeout(timer);
  }, [searchKeyword]);

  // 绑定登录账号模式：只能签当前用户自己的名
  const isLoginBound = Boolean(currentUserName && editable);
  const boundDoctor = currentUserName
    ? doctorList.find((d) => d.name === currentUserName)
    : undefined;

  const displayName = selectedNames.length > 0
    ? selectedNames.join('、')
    : (isLoginBound ? (currentUserName || '') : '');

  const hasSignatureImg = (name: string): boolean => {
    const person = people.find((d) => d.name === name);
    return name === '乐可' || (person?.hasSignature ?? false);
  };

  // 决定是否展示签名
  const showSignature = editable ? isSigned : showImage || isSigned;

  const handleRevoke = () => {
    onRevoke?.();
    onChange?.([]);
  };

  const handleDirectSign = () => {
    if (!currentUserName) return;
    if (boundDoctor) {
      onSelect?.(boundDoctor);
      onChange?.([currentUserName]);
    }
  };

  // 过滤签名人选列表（医生 / 护士同源）
  const filteredDoctors = useMemo(() => {
    const kw = debouncedKeyword.toLowerCase();
    let results = people;
    if (kw.trim()) {
      results = people.filter((person: SignaturePerson) => {
        return (
          person.name.toLowerCase().includes(kw) ||
          person.department.toLowerCase().includes(kw) ||
          person.title.toLowerCase().includes(kw)
        );
      });
    }
    // 最多渲染 100 条
    return results.slice(0, 100);
  }, [people, debouncedKeyword]);

  const handleSelectDoctor = (doc: SignaturePerson) => {
    if (multiple) {
      const exists = selectedNames.includes(doc.name);
      const next = exists
        ? selectedNames.filter((n) => n !== doc.name)
        : [...selectedNames, doc.name];
      onChange?.(next);
      // 保持弹窗打开
      setSearchKeyword('');
    } else {
      onSelect?.(doc);
      onChange?.([doc.name]);
      setOpen(false);
      setSearchKeyword('');
    }
  };

  const handleRemoveName = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = selectedNames.filter((n) => n !== name);
    onChange?.(next);
  };

  // 多医生签名展示组：姓名 + 签名图 并排
  const MultiSigDisplay = () => {
    if (!showSignature || selectedNames.length === 0) {
      return <span className="text-slate-400 text-sm">—</span>;
    }
    return (
      <div className="flex items-center gap-[10px] flex-wrap">
        {selectedNames.map((name, idx) => (
          <div key={name + idx} className="flex items-center gap-[10px]">
            {idx > 0 && <span className="text-slate-400 text-xs">/</span>}
            <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">
              {name}
            </span>
            <span
              className="inline-flex items-center justify-center overflow-visible flex-shrink-0"
              style={{ minWidth: sigMinWidth, minHeight: sigMinHeight, width: 'auto', maxWidth: '200px' }}
            >
              <SignatureContent name={name} withImage={hasSignatureImg(name)} size={size} />
            </span>
          </div>
        ))}
      </div>
    );
  };

  // 展示态：标签 + 签名内容（无下划线）
  const signatureDisplay = (
    <span
      className={`text-sm text-slate-700 inline-flex items-center gap-[10px] ${
        editable ? 'cursor-pointer hover:text-blue-600' : ''
      } ${className}`}
    >
       {label}：
         <span
          className="inline-flex items-center justify-center w-auto overflow-visible"
          style={{ minWidth: sigMinWidth, minHeight: sigMinHeight }}
        >
          {multiple ? (
            <MultiSigDisplay />
          ) : showSignature ? (
           <SignatureContent name={displayName} withImage={hasSignatureImg(displayName)} size={size} />
         ) : (
           <span className="text-slate-400 text-sm">—</span>
         )}
       </span>
     </span>
   );

   // 非编辑态直接展示
  if (!editable && !buttonMode) {
    return signatureDisplay;
  }

  // 登录绑定模式（按钮形态）：只能签当前用户，直接签名/撤销，不弹选择框
  if (buttonMode && isLoginBound) {
    return (
      <div className={`inline-flex items-center gap-[10px] ${className}`}>
        {showSignature ? (
          <>
            <span className="text-sm text-slate-700 whitespace-nowrap flex-shrink-0">
              {displayName}
            </span>
            <span
              className="inline-flex items-center justify-center w-auto overflow-visible flex-shrink-0"
              style={{ minWidth: sigMinWidth, minHeight: sigMinHeight, width: 'auto', maxWidth: '200px' }}
            >
              <SignatureContent name={displayName} withImage={hasSignatureImg(displayName)} size={size} />
            </span>
             <button
               type="button"
               onClick={handleRevoke}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 border border-slate-300 rounded hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition-colors"
               aria-label="撤销签名"
            >
              <RotateCcw size={12} />
              撤销签名
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleDirectSign}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-blue-400 text-blue-600 text-sm rounded-md hover:bg-blue-50 transition-colors bg-blue-50/50"
            aria-label={`签名：${displayName}`}
          >
            <PenLine size={14} />
            签名（{displayName}）
          </button>
        )}
      </div>
    );
  }

  // 按钮模式：未签名时显示按钮，已签名时显示签名
  if (buttonMode) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {showSignature ? (
            <button
              type="button"
              className="inline-flex items-center gap-4 text-sm text-slate-700 hover:text-blue-600"
              aria-label={`更换签名${kindLabel}，当前为${displayName}`}
            >
            {!multiple && (
              <span className="whitespace-nowrap flex-shrink-0">{displayName}</span>
            )}
            <span
              className="inline-flex items-center justify-center w-auto overflow-visible flex-shrink-0"
              style={{ minWidth: sigMinWidth, minHeight: sigMinHeight, width: 'auto', maxWidth: '200px' }}
            >
              {multiple ? (
                <MultiSigDisplay />
              ) : (
                <SignatureContent name={displayName} withImage={hasSignatureImg(displayName)} size={size} />
             )}
               </span>
             </button>
           ) : (
             <button
               type="button"
               className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-600 text-sm rounded-md hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
               aria-label={label}
             >
               <PenLine size={14} />
               {label}
             </button>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-72 p-3 max-h-96 flex flex-col" align="end">
          <div className="text-xs text-slate-500 mb-2 font-medium flex-shrink-0">
            选择签名{kindLabel}
            {multiple && <span className="text-blue-500 ml-1">（可多选）</span>}
          </div>
          {multiple && selectedNames.length > 0 && (
            <div className="mb-2 p-2 bg-blue-50 rounded-md border border-blue-100 flex-shrink-0">
              <div className="text-xs text-slate-500 mb-1">已选 {selectedNames.length} 位</div>
              <div className="flex flex-wrap gap-1">
                {selectedNames.map((name, idx) => (
                  <span
                    key={name + idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-blue-200 rounded-full text-xs text-blue-700"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={(e) => handleRemoveName(name, e)}
                      className="text-blue-400 hover:text-red-500"
                      aria-label={`移除${name}`}
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="relative mb-2 flex-shrink-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input
              placeholder={`搜索${kindLabel}姓名/科室/职称`}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="h-8 pl-8 text-sm"
              autoFocus
            />
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 min-h-0">
            {filteredDoctors.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-400">
                无匹配{kindLabel}
              </div>
            ) : (
              filteredDoctors.map((doc: SignaturePerson) => {
                const url = getDoctorSignature(doc.name, doc.id);
                const isSelected = selectedNames.includes(doc.name);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => handleSelectDoctor(doc)}
                    className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors ${
                      isSelected ? 'bg-blue-50 ring-1 ring-blue-300' : ''
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-emerald-600 text-xs font-medium">
                        {doc.name.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-slate-800 font-medium truncate">
                        {doc.name}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {doc.title} · {doc.department}
                      </div>
                    </div>
                    {url ? (
                      <div className="w-16 h-6 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        <DoctorSignatureImage src={url} name={doc.name} />
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-300 flex-shrink-0">
                        文字签名
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
          {multiple ? (
            <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between flex-shrink-0">
              <button
                type="button"
                onClick={handleRevoke}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                aria-label="清空全部"
              >
                <RotateCcw size={12} />
                清空
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                完成
              </button>
            </div>
          ) : isSigned && (
            <div className="mt-2 pt-2 border-t border-slate-100 flex-shrink-0">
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
  }

  // 登录绑定模式（editable 形态）：点击文字直接签名/撤销，不弹选择框
  if (isLoginBound) {
    return (
      <span
        className={`text-sm text-slate-700 inline-flex items-center gap-4 ${className}`}
      >
         {label}：
         <span className="whitespace-nowrap flex-shrink-0">{displayName || '—'}</span>
          <span
           className="inline-flex items-center justify-center w-auto overflow-visible flex-shrink-0"
           style={{ minWidth: sigMinWidth, minHeight: sigMinHeight, maxWidth: '200px' }}
         >
          {showSignature ? (
            <SignatureContent name={displayName} withImage={hasSignatureImg(displayName)} size={size} />
          ) : (
            <span className="text-slate-400 text-sm">—</span>
          )}
         </span>
        {showSignature ? (
         <button
           type="button"
           onClick={handleRevoke}
           className="text-xs text-slate-400 hover:text-red-500 transition-colors"
           aria-label="撤销签名"
         >
           撤销
         </button>
        ) : (
         <button
           type="button"
           onClick={handleDirectSign}
           className="text-xs text-blue-500 hover:text-blue-600 transition-colors"
           aria-label={`签名：${displayName}`}
         >
           签名
         </button>
       )}
      </span>
    );
  }

  // editable 模式：点击签名文字弹出选择
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <span className="inline-flex">{signatureDisplay}</span>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2 max-h-96 flex flex-col" align="start">
        <div className="text-xs text-slate-500 mb-2 px-1 flex-shrink-0">
          选择{kindLabel}签名
          {multiple && <span className="text-blue-500 ml-1">（可多选）</span>}
        </div>
        <div className="relative mb-2 flex-shrink-0">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            placeholder={`搜索${kindLabel}姓名/科室/职称`}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="h-8 pl-8 text-sm"
            autoFocus
          />
        </div>
        {multiple && selectedNames.length > 0 && (
          <div className="mb-2 p-2 bg-blue-50 rounded-md border border-blue-100 flex-shrink-0">
            <div className="flex flex-wrap gap-1">
              {selectedNames.map((name, idx) => (
                <span
                  key={name + idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-blue-200 rounded-full text-xs text-blue-700"
                >
                  {name}
                  <button
                    type="button"
                    onClick={(e) => handleRemoveName(name, e)}
                    className="text-blue-400 hover:text-red-500"
                    aria-label={`移除${name}`}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 min-h-0">
          {filteredDoctors.length === 0 ? (
            <div className="text-center py-4 text-xs text-slate-400">
              无匹配{kindLabel}
            </div>
          ) : (
            filteredDoctors.map((doctor: SignaturePerson) => {
              const url = getDoctorSignature(doctor.name, doctor.id);
              const isSelected = selectedNames.includes(doctor.name);
              return (
                <button
                  key={doctor.id}
                  type="button"
                  onClick={() => handleSelectDoctor(doctor)}
                  className={`w-full flex items-center gap-3 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors ${
                    isSelected ? 'bg-blue-50 ring-1 ring-blue-300' : ''
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-800 font-medium truncate">
                      {doctor.name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {doctor.title}{doctor.title && doctor.department ? ' · ' : ''}{doctor.department}
                    </div>
                  </div>
                  {url ? (
                    <div className="w-16 h-6 flex items-center justify-center flex-shrink-0">
                      <DoctorSignatureImage src={url} name={doctor.name} />
                    </div>
                  ) : (
                    <span className="text-xs text-slate-300 flex-shrink-0">
                      无签名
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
        {multiple ? (
          <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between flex-shrink-0">
            <button
              type="button"
              onClick={handleRevoke}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            >
              <RotateCcw size={12} />
              清空
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              完成
            </button>
          </div>
        ) : isSigned && (
          <div className="mt-2 pt-2 border-t border-slate-100 flex-shrink-0">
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

export default DoctorSignature;
