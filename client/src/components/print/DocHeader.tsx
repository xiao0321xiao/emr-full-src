import React, { useEffect, useRef } from 'react';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import {
  HOSPITAL_CN_NAME,
  HOSPITAL_EN_NAME,
  HEADER_CN_FONT_SIZE,
  HEADER_EN_FONT_SIZE,
  HEADER_TITLE_FONT_SIZE,
  HEADER_TITLE_EN_FONT_SIZE,
  EMBLEM_SIZE_RATIO,
  HEADER_EN_MAX_LETTER_SPACING_EM,
  HEADER_CN_LETTER_SPACING,
} from '@client/src/utils/hospital-constants';
import { fitEnTitleWidth } from '@client/src/utils/title-fit';

export interface DocHeaderProps {
  /** 文书主标题（中文） */
  title: string;
  /** 文书主标题（英文），可选 */
  titleEn?: string;
  /** 是否显示分隔线 */
  showDivider?: boolean;
  /** 分隔线粗细，默认 1px */
  dividerWidth?: string;
  /** 主标题行右端内容（单号、类型等） */
  titleRight?: React.ReactNode;
  /** 院徽地址，默认内置院徽 */
  emblemUrl?: string;
  /** 中文院名，默认全局常量 */
  hospitalName?: string;
  /** 英文院名，默认全局常量 */
  hospitalEn?: string;
}

const CN_FONT_SIZE = HEADER_CN_FONT_SIZE;
const EN_FONT_SIZE = HEADER_EN_FONT_SIZE;
const TITLE_FONT_SIZE = HEADER_TITLE_FONT_SIZE;
const TITLE_EN_FONT_SIZE = HEADER_TITLE_EN_FONT_SIZE;
const EMBLEM_SIZE = Math.round(HEADER_CN_FONT_SIZE * EMBLEM_SIZE_RATIO);
const CN_LETTER_SPACING = HEADER_CN_LETTER_SPACING;
const TITLE_LETTER_SPACING = '0.3em';
const EMBLEM_MARGIN_TOP = 16;

export const DocHeader: React.FC<DocHeaderProps> = ({
  title,
  titleEn,
  showDivider = false,
  dividerWidth = '1px',
  titleRight,
  emblemUrl,
  hospitalName = HOSPITAL_CN_NAME,
  hospitalEn = HOSPITAL_EN_NAME,
}) => {
  const cnRef = useRef<HTMLDivElement>(null);
  const enRef = useRef<HTMLDivElement>(null);
  const titleCnRef = useRef<HTMLDivElement>(null);
  const titleEnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cnRef.current && enRef.current) {
      fitEnTitleWidth(cnRef.current, enRef.current, {
        maxLsEm: HEADER_EN_MAX_LETTER_SPACING_EM,
        align: 'left',
      });
    }
  }, [hospitalName, hospitalEn]);

  useEffect(() => {
    if (titleCnRef.current && titleEnRef.current) {
      fitEnTitleWidth(titleCnRef.current, titleEnRef.current, {
        maxLsEm: HEADER_EN_MAX_LETTER_SPACING_EM,
        align: 'center',
      });
    }
  }, [title, titleEn]);

  const emblemSrc = emblemUrl || nailongEmblem;

  return (
    <div className="doc-header" style={{ position: 'relative', marginBottom: 14 }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          gap: 12,
        }}
      >
        <Image
          src={emblemSrc as string}
          alt="院徽"
          width={EMBLEM_SIZE}
          height={EMBLEM_SIZE}
          style={{
            width: EMBLEM_SIZE,
            height: EMBLEM_SIZE,
            borderRadius: '50%',
            objectFit: 'cover',
            flexShrink: 0,
            marginTop: EMBLEM_MARGIN_TOP,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <div
            ref={cnRef}
            style={{
              fontSize: CN_FONT_SIZE,
              fontWeight: 'bold',
              fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
              letterSpacing: CN_LETTER_SPACING,
              lineHeight: 1.2,
              color: '#1a202c',
              whiteSpace: 'nowrap',
              fontStyle: 'normal',
            }}
          >
            {hospitalName}
          </div>
          <div
            ref={enRef}
            style={{
              fontSize: EN_FONT_SIZE,
              fontFamily: "'Times New Roman', Times, serif",
              color: '#000',
              marginTop: 2,
              whiteSpace: 'nowrap',
              fontStyle: 'normal',
              textTransform: 'uppercase',
              lineHeight: 1.25,
              transformOrigin: 'left center',
            }}
          >
            {hospitalEn}
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', width: '100%', marginTop: 6 }}>
        <div
          ref={titleCnRef}
          style={{
            fontSize: TITLE_FONT_SIZE,
            fontWeight: 'bold',
            textAlign: 'center',
            letterSpacing: TITLE_LETTER_SPACING,
            fontFamily: '"SimHei", "微软雅黑", "黑体", sans-serif',
            color: '#000',
            lineHeight: 1.3,
            marginBottom: titleEn ? 2 : 8,
            whiteSpace: 'nowrap',
            fontStyle: 'normal',
          }}
        >
          {title}
        </div>
        {titleRight && (
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 13,
              color: '#333',
              textAlign: 'right',
              whiteSpace: 'nowrap',
              fontFamily: "'SimSun', '宋体', serif",
            }}
          >
            {titleRight}
          </div>
        )}
      </div>

      {titleEn && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div
            ref={titleEnRef}
            style={{
              fontSize: TITLE_EN_FONT_SIZE,
              fontWeight: 'normal',
              fontStyle: 'normal',
              fontFamily: "'Times New Roman', Times, serif",
              color: '#000',
              lineHeight: 1.3,
              whiteSpace: 'nowrap',
              marginBottom: 8,
              textTransform: 'uppercase',
              transformOrigin: 'center top',
            }}
          >
            {titleEn}
          </div>
        </div>
      )}

      {showDivider && (
        <div
          style={{
            borderBottom: `${dividerWidth} solid #000`,
            marginBottom: 12,
          }}
        />
      )}
    </div>
  );
};

export default DocHeader;
