import React, { useState, useEffect, useMemo } from 'react';
import { useDoctors } from '@client/src/hooks/useDoctors';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Input } from '@client/src/components/ui/input';
import { Search, PenLine, RotateCcw } from 'lucide-react';
import { Image } from '@client/src/components/ui/image';
import type { Doctor } from '@client/src/data/doctors';
import { getDoctorSignature } from '@client/src/utils/doctor-signature';

interface DoctorSignatureProps {
  doctorName?: string;
  showImage?: boolean;
  label?: string;
  onSelect?: (doctor: Doctor) => void;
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
}

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

const SIGNATURE_SIZE_MAP = {
  xs: { minWidth: '60px', minHeight: '22px' },
  sm: { minWidth: '80px', minHeight: '28px' },
  md: { minWidth: '120px', minHeight: '36px' },
  lg: { minWidth: '160px', minHeight: '44px' },
} as const;

export const DoctorSignature: React.FC<DoctorSignatureProps> = ({
  doctorName,
  showImage = false,
  label = '医师签名',
  onSelect,
  editable = false,
  buttonMode = false,
  className = '',
  currentUserName,
  onRevoke,
  size = 'md',
}) => {
  const sigStyle = SIGNATURE_SIZE_MAP[size];
  const sigMinWidth = sigStyle.minWidth;
  const sigMinHeight = sigStyle.minHeight;
  const { doctors } = useDoctors();
  const [open, setOpen] = useState(false);
  const [isSigned, setIsSigned] = useState(showImage || Boolean(doctorName));
  const [searchKeyword, setSearchKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');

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

  // 默认医生为乐可（系统内置默认医师）
  // 登录绑定模式下，显示名始终为当前登录用户
  const displayName = isLoginBound
    ? currentUserName!
    : doctorName || '乐可';
  const selectedDoctor = doctors.find((d) => d.name === displayName);
  const hasSignatureImg =
    displayName === '乐可' || (selectedDoctor?.hasSignature ?? false);

  // 决定是否展示签名
  const showSignature = editable ? isSigned : showImage;



  const handleRevoke = () => {
    setIsSigned(false);
    onRevoke?.();
  };

  const handleDirectSign = () => {
    if (!currentUserName) return;
    setIsSigned(true);
    if (boundDoctor) {
      onSelect?.(boundDoctor);
    }
  };

  const signatureUrl = getDoctorSignature(displayName, selectedDoctor?.id);

  // 过滤医生列表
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
    // 最多渲染 100 条
    return results.slice(0, 100);
  }, [doctors, debouncedKeyword]);

  const handleSelectDoctor = (doc: Doctor) => {
    setIsSigned(true);
    onSelect?.(doc);
    setOpen(false);
    setSearchKeyword('');
  };

  // 签名显示内容（图片或文字签名）
  const SignatureContent = ({
    name,
    withImage,
  }: {
    name: string;
    withImage: boolean;
  }) => {
    const url = withImage ? getDoctorSignature(name) : undefined;
    if (url) {
      return (
        <span className="w-full h-full flex items-center justify-center overflow-visible">
          <Image
            src={url}
            alt={`${name}签名`}
            className="max-w-full max-h-full w-auto h-auto opacity-85 object-contain"
            style={{ backgroundColor: 'transparent' }}
          />
        </span>
      );
    }
    // 无签名图片时，显示文字签名（粗体 + 手写风格）
    return (
      <span
        className="font-bold text-slate-800 text-base"
        style={{ fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive' }}
      >
        {name}
      </span>
    );
  };

  // 展示态：标签 + 下划线占位 + 签名内容
  const signatureDisplay = (
    <span
      className={`text-sm text-slate-700 inline-flex items-center gap-2 ${
        editable ? 'cursor-pointer hover:text-blue-600' : ''
      } ${className}`}
    >
       {label}：
        <span
          className="inline-flex items-center justify-center border-b border-slate-400 w-auto pb-0.5 overflow-visible"
          style={{ minWidth: sigMinWidth, minHeight: sigMinHeight }}
        >
         {showSignature ? (
           <SignatureContent name={displayName} withImage={hasSignatureImg} />
         ) : (
           <span className="text-slate-300 text-xs">{FULL_WIDTH_SPACES}</span>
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
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {showSignature ? (
          <>
             <span
               className="inline-flex items-center justify-center border-b border-slate-400 w-auto pb-0.5 overflow-visible"
               style={{ minWidth: sigMinWidth, minHeight: sigMinHeight }}
             >
               <SignatureContent name={displayName} withImage={hasSignatureImg} />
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
              className="inline-flex items-center gap-2 text-sm text-slate-700 hover:text-blue-600"
              aria-label={`更换签名医生，当前为${displayName}`}
            >
                <span
                  className="inline-flex items-center justify-center border-b border-slate-400 w-auto pb-0.5 overflow-visible"
                  style={{ minWidth: sigMinWidth, minHeight: sigMinHeight }}
                >
                 <SignatureContent name={displayName} withImage={hasSignatureImg} />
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
        <PopoverContent className="w-72 p-3 max-h-80 flex flex-col" align="end">
          <div className="text-xs text-slate-500 mb-2 font-medium flex-shrink-0">选择签名医生</div>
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
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => handleSelectDoctor(doc)}
                    className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors ${
                      displayName === doc.name ? 'bg-blue-50' : ''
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
                      <Image
                        src={url}
                        alt={`${doc.name}签名`}
                        className="h-5 w-14 object-contain opacity-80 flex-shrink-0"
                        style={{ backgroundColor: 'transparent' }}
                      />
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
        </PopoverContent>
      </Popover>
    );
  }

  // 登录绑定模式（editable 形态）：点击文字直接签名/撤销，不弹选择框
  if (isLoginBound) {
    return (
      <span
        className={`text-sm text-slate-700 inline-flex items-center gap-2 ${className}`}
      >
         {label}：
          <span
            className="inline-flex items-center justify-center border-b border-slate-400 w-auto pb-0.5 overflow-visible"
            style={{ minWidth: sigMinWidth, minHeight: sigMinHeight }}
          >
           {showSignature ? (
             <SignatureContent name={displayName} withImage={hasSignatureImg} />
           ) : (
             <span className="text-slate-300 text-xs">{FULL_WIDTH_SPACES}</span>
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
      <PopoverContent className="w-64 p-2 max-h-80 flex flex-col" align="start">
        <div className="text-xs text-slate-500 mb-2 px-1 flex-shrink-0">选择医生签名</div>
        <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 min-h-0">
          {doctors.map((doctor) => {
            const url = getDoctorSignature(doctor.name, doctor.id);
            return (
              <button
                key={doctor.id}
                type="button"
                onClick={() => {
                  setIsSigned(true);
                  onSelect?.(doctor as unknown as Doctor);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-2 py-2 rounded-md text-sm text-left hover:bg-blue-50 transition-colors ${
                  displayName === doctor.name ? 'bg-blue-50' : ''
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
                <Image
                  src={url}
                  alt={`${doctor.name}签名`}
                  className="h-6 w-16 object-contain opacity-80 flex-shrink-0"
                  style={{ backgroundColor: 'transparent' }}
                />
                ) : (
                  <span className="text-xs text-slate-300 flex-shrink-0">
                    无签名
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {isSigned && (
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

export default DoctorSignature;
