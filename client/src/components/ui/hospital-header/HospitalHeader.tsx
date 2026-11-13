import { type ReactNode } from 'react';
import { Image } from '@client/src/components/ui/image';
import './hospital-header.css';

export interface HospitalHeaderProps {
  hospital: {
    name: string;
    enName?: string;
    emblem?: string;
  };
  title: string;
  titleEn?: string;
  showDivider?: boolean;
  /** 院名整体（院徽+院名字块）占内容区宽度比例，默认 0.8 */
  nameBlockWidthRatio?: number;
  className?: string;
  children?: ReactNode;
}

export function HospitalHeader({
  hospital,
  title,
  titleEn,
  showDivider = true,
  nameBlockWidthRatio = 0.8,
  className = '',
  children,
}: HospitalHeaderProps): ReactNode {
  const containerClass = 'hospital-header ' + className;

  return (
    <div className={containerClass} data-hospital-header>
      <div className="hospital-header-top">
        <div
          className="hospital-header-emblem-block"
          style={{ width: `${nameBlockWidthRatio * 100}%` }}
        >
          {hospital.emblem && (
            <Image
              src={hospital.emblem}
              alt="医院院徽"
              className="hospital-header-emblem"
            />
          )}
          <div className="hospital-header-names">
            <div className="hospital-header-name-cn">{hospital.name}</div>
            {hospital.enName && (
              <div className="hospital-header-name-en">{hospital.enName}</div>
            )}
          </div>
        </div>
      </div>
      <div className="hospital-header-title-block">
        <div className="hospital-header-title-cn">{title}</div>
        {titleEn && (
          <div className="hospital-header-title-en">{titleEn}</div>
        )}
      </div>
      {showDivider && <div className="hospital-header-divider" />}
      {children}
    </div>
  );
}

export default HospitalHeader;
