import React, { useState, useRef, useEffect } from 'react';
import { useDoctors } from '@client/src/hooks/useDoctors';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import yuekeSign from '@client/src/assets/doctor-signatures/yueke.png';
import { Image } from '@client/src/components/ui/image';

interface DoctorSignatureProps {
  doctorName?: string;
  showImage?: boolean;
  label?: string;
  onSelect?: (doctorName: string) => void;
  editable?: boolean;
}

const FULL_WIDTH_SPACES = '\u3000\u3000\u3000\u3000\u3000';

export const DoctorSignature: React.FC<DoctorSignatureProps> = ({
  doctorName,
  showImage = false,
  label = '医师签名',
  onSelect,
  editable = false,
}) => {
  const { doctors } = useDoctors();
  const [open, setOpen] = useState(false);

  // 默认医生为乐可
  const displayName = doctorName || '乐可';
  const hasSignature = doctors.find(
    (d) => d.name === displayName && d.hasSignature,
  );
  const showSignatureImage = showImage && (displayName === '乐可' || hasSignature !== undefined);

  // 获取签名图片 URL
  const getSignatureUrl = (name: string): string | undefined => {
    if (name === '乐可') return yuekeSign;
    const doc = doctors.find((d) => d.name === name && d.hasSignature);
    if (doc) {
      // 其他有签名的医生先用乐可签名图占位
      return yuekeSign;
    }
    return undefined;
  };

  const signatureUrl = getSignatureUrl(displayName);

  const handleSelect = (name: string) => {
    onSelect?.(name);
    setOpen(false);
  };

  const signatureDisplay = (
    <span
      className={`text-sm text-slate-700 inline-flex items-center gap-2 ${
        editable ? 'cursor-pointer hover:text-blue-600' : ''
      }`}
    >
      {label}：{FULL_WIDTH_SPACES}
      {showSignatureImage && signatureUrl && (
        <Image
          src={signatureUrl}
          alt={`${displayName}签名`}
          className="h-9 opacity-85"
          style={{ transform: 'rotate(-6deg)' }}
        />
      )}
    </span>
  );

  if (!editable) {
    return signatureDisplay;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <span className="inline-flex">{signatureDisplay}</span>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="start">
        <div className="text-xs text-slate-500 mb-2 px-1">选择医生签名</div>
        <div className="max-h-60 overflow-y-auto space-y-1">
          {doctors.map((doctor) => {
            const url = getSignatureUrl(doctor.name);
            return (
              <button
                key={doctor.id}
                type="button"
                onClick={() => handleSelect(doctor.name)}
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
                    style={{ transform: 'rotate(-4deg)' }}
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
      </PopoverContent>
    </Popover>
  );
};
