import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useDoctors } from '@client/src/hooks/useDoctors';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, PenLine, RotateCcw, X } from 'lucide-react';

import type { Doctor } from '@client/src/data/doctors';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';
import { Image } from '@client/src/components/ui/image';

// ========== 签名展示组件（统一入口，带 onError 楷体姓名兜底） ==========
export interface DoctorSignatureDisplayProps {
  doctorName: string;
  doctorId?: string;
  /** 高度（px），默认 28 */
  height?: number;
  className?: string;
  /** 兜底文字，默认 doctorName */
  fallbackText?: string;
}

/**
 * 医生签名统一渲染组件
 * - 有签名图时渲染原生 img（保证 onError 可靠）
 * - 加载失败 / 无签名图时自动回退为楷体姓名
 * - 任何情况不会出现破图图标
 */
export const DoctorSignatureDisplay: React.FC<DoctorSignatureDisplayProps> = ({
  doctorName,
  doctorId,
  height = 28,
  className = '',
  fallbackText,
}) => {
  const sigUrl = getDoctorSignature(doctorName, doctorId);
  const [imgError, setImgError] = useState(false);

  // 切换医生时重置错误状态
  useEffect(() => {
    setImgError(false);
  }, [sigUrl]);

  const displayText = fallbackText ?? doctorName ?? '';

  // 无 URL 或加载失败 → 楷体姓名兜底
  if (!sigUrl || imgError) {
    return (
      <span
        className={className}
        style={{
          fontFamily: "'Ma Shan Zheng','STKaiti','KaiTi','楷体',serif",
          color: '#1a202c',
          fontSize: `${height}px`,
          lineHeight: 1,
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
      >
        {displayText}
      </span>
    );
  }

  return (
    <Image
      src={sigUrl}
      alt={`${doctorName}签名`}
      className={className}
      style={{
        height: `${height}px`,
        width: 'auto',
        objectFit: 'contain',
        verticalAlign: 'middle',
        display: 'inline-block',
        background: 'transparent',
      }}
      onError={() => setImgError(true)}
    />
  );
};

export interface DoctorSignaturePerson {
  id: string;
  name: string;
  title?: string;
  department?: string;
}

interface DoctorSignatureProps {
  doctorName?: string;
  /** 多医生名字数组（优先） */
  doctorNames?: string[];
  showImage?: boolean;
  label?: string;
  /** 单值选择回调 */
  onSelect?: (doctor: Doctor) => void;
  /** 多值变化回调 */
  onChange?: (names: string[]) => void;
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

const SIGNATURE_SIZE_MAP = {
  xs: { minWidth: '60px', minHeight: '22px', maxHeight: '22px' },
  sm: { minWidth: '80px', minHeight: '28px', maxHeight: '28px' },
  md: { minWidth: '120px', minHeight: '36px', maxHeight: '36px' },
  lg: { minWidth: '160px', minHeight: '40px', maxHeight: '40px' },
} as const;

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

  // 有有效 URL 且未加载失败时，显示签名图（用原生 img 保证透明背景、onError 可靠）
  if (url && !imgError) {
    return (
      <span
        className="inline-flex items-center justify-center overflow-hidden"
        style={{ minWidth: '40px', minHeight: maxHeight, width: 'auto', maxWidth: '100%' }}
      >
        <Image
          src={url}
          alt={`${name}签名`}
          onError={handleError}
          style={{
            maxHeight,
            maxWidth: '100%',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
            background: 'transparent',
            opacity: 0.85,
          }}
        />
      </span>
    );
  }
  // 无签名图片或加载失败时，显示文字签名（楷体手写风格）
  return (
    <span
      className="font-bold text-slate-800 text-base"
      style={{
        fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
        lineHeight: 1,
      }}
    >
      {name}
    </span>
  );
};

// 极简签名图 + 楷体兜底（用于列表项等紧凑场景，加载失败时直接显示楷体姓名，无破图）
const SigImgWithFallback: React.FC<{ url: string; name: string; height: number }> = ({
  url,
  name,
  height,
}) => {
  const [error, setError] = useState(false);
  useEffect(() => setError(false), [url]);
  if (error) {
    return (
      <span
        className="text-slate-600"
        style={{
          fontFamily: "'Ma Shan Zheng','STKaiti','KaiTi','楷体',serif",
          fontSize: `${height}px`,
          lineHeight: 1,
        }}
      >
        {name}
      </span>
    );
  }
  return (
    <Image
      src={url}
      alt={`${name}签名`}
      onError={() => setError(true)}
      style={{
        maxWidth: '100%',
        maxHeight: '100%',
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
        display: 'block',
        background: 'transparent',
        opacity: 0.85,
      }}
    />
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
}) => {
  const sigStyle = SIGNATURE_SIZE_MAP[size];
  const sigMinWidth = sigStyle.minWidth;
  const sigMinHeight = sigStyle.minHeight;
  const { doctors } = useDoctors();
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
    ? doctors.find((d) => d.name === currentUserName)
    : undefined;

  const displayName = selectedNames.length > 0
    ? selectedNames.join('、')
    : (isLoginBound ? (currentUserName || '') : '');

  const hasSignatureImg = (name: string): boolean => {
    const doc = doctors.find((d) => d.name === name);
    return name === '乐可' || (doc?.hasSignature ?? false);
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

  // 过滤医生列表（按姓名去重，同名只保留第一个，优先保留有签名的）
  const filteredDoctors = useMemo(() => {
    const kw = debouncedKeyword.toLowerCase();
    let results = doctors;
    if (kw.trim()) {
      results = doctors.filter((doc: Doctor) => {
        return (
          doc.name.toLowerCase().includes(kw) ||
          doc.department.toLowerCase().includes(kw) ||
          doc.title.toLowerCase().includes(kw)
        );
      });
    }
    // 按姓名去重：同名只保留一个，优先保留有签名图片的
    const seen = new Map<string, Doctor>();
    for (const doc of results) {
      const existing = seen.get(doc.name);
      if (!existing) {
        seen.set(doc.name, doc);
      } else if (!existing.hasSignature && doc.hasSignature) {
        // 已有条目无签名、新条目有签名 → 替换为有签名的
        seen.set(doc.name, doc);
      }
      // 否则保留第一个
    }
    const deduped = Array.from(seen.values());
    // 最多渲染 100 条
    return deduped.slice(0, 100);
  }, [doctors, debouncedKeyword]);

  const handleSelectDoctor = (doc: Doctor) => {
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
              className="inline-flex items-center justify-center overflow-hidden flex-shrink-0"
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
          className="inline-flex items-center justify-center w-auto overflow-hidden"
          style={{ minWidth: sigMinWidth, minHeight: sigMinHeight, maxWidth: '100%' }}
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
              className="inline-flex items-center justify-center w-auto overflow-hidden flex-shrink-0"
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
              aria-label={`更换签名医生，当前为${displayName}`}
            >
            {!multiple && (
              <span className="whitespace-nowrap flex-shrink-0">{displayName}</span>
            )}
            <span
              className="inline-flex items-center justify-center w-auto overflow-hidden flex-shrink-0"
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
            选择签名医生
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
              placeholder="搜索医生姓名/科室/职称"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="h-8 pl-8 text-sm"
              autoFocus
            />
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 min-h-0">
            {filteredDoctors.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-400">
                无匹配医生
              </div>
            ) : (
              filteredDoctors.map((doc: Doctor) => {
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
                      <div
                        className="flex-shrink-0 flex items-center justify-center"
                        style={{
                          width: '72px',
                          height: '28px',
                          overflow: 'visible',
                        }}
                      >
                        <SigImgWithFallback url={url} name={doc.name} height={20} />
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
           className="inline-flex items-center justify-center w-auto overflow-hidden flex-shrink-0"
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
          选择医生签名
          {multiple && <span className="text-blue-500 ml-1">（可多选）</span>}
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
          {doctors.map((doctor) => {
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
                    {doctor.department}
                  </div>
                </div>
                {url ? (
                <div className="w-16 h-6 flex items-center justify-center flex-shrink-0">
                  <SigImgWithFallback url={url} name={doctor.name} height={18} />
                </div>
                ) : (
                  <span className="text-xs text-slate-300 flex-shrink-0">
                    无签名
                  </span>
                )}
              </button>
            );
          })}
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
