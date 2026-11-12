import { useRef, useState, useLayoutEffect, useMemo } from 'react';
import { Image } from '@client/src/components/ui/image';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

export interface PrintHeaderProps {
  /** 是否显示院徽，默认 true */
  showEmblem?: boolean;
  hospitalName?: string;
  /** 英文院名（推荐用 hospitalEnName，两者等价，hospitalEnName 优先） */
  hospitalEnName?: string;
  /** @deprecated 请使用 hospitalEnName */
  hospitalEn?: string;
  /** 文书二级标题，如"手 术 记 录" */
  title?: string;
  emblemSize?: number;
  cnFontSize?: number;
  enFontSize?: number;
  titleFontSize?: number;
  cnLetterSpacing?: string;
  enLetterSpacing?: string;
  showDivider?: boolean;
  dividerWidth?: string;
  titleLetterSpacing?: string;
  rightContent?: React.ReactNode;
  subtitleContent?: React.ReactNode;
  /** 患者信息栏内容，显示在横线下方 */
  info?: React.ReactNode;
  cnFontFamily?: string;
  enFontFamily?: string;
  titleFontFamily?: string;
  className?: string;
  titleMarginBottom?: number;
  titleMarginTop?: number;
  hospitalBlockWidth?: number;
  cnEnGap?: number;
}

const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
const DEFAULT_HOSPITAL_EN_NAME = DEFAULT_HOSPITAL_EN;
const DEFAULT_CN_FONT = 'SimHei, "微软雅黑", "黑体", sans-serif';
const DEFAULT_EN_FONT = "'Palatino', 'Palatino Linotype', 'Book Antiqua', Georgia, serif";
const DEFAULT_TITLE_FONT = 'SimHei, "微软雅黑", "黑体", sans-serif';

export function PrintDocumentHeader({
  showEmblem = true,
  hospitalName = DEFAULT_HOSPITAL_NAME,
  hospitalEnName,
  hospitalEn,
  title,
  emblemSize = 67,
  cnFontSize = 24,
  enFontSize = 13,
  titleFontSize = 22,
  cnLetterSpacing = '3px',
  enLetterSpacing = '1px',
  showDivider = true,
  dividerWidth = '2px',
  titleLetterSpacing = '0.15em',
  rightContent,
  subtitleContent,
  cnFontFamily = DEFAULT_CN_FONT,
  enFontFamily = DEFAULT_EN_FONT,
  titleFontFamily = DEFAULT_TITLE_FONT,
  className = '',
  titleMarginBottom = 6,
  titleMarginTop = 3,
  hospitalBlockWidth,
  cnEnGap = 2,
  info,
}: PrintHeaderProps) {
  // hospitalEnName 优先，hospitalEn 作为向后兼容别名
  const resolvedHospitalEn = hospitalEnName ?? hospitalEn ?? DEFAULT_HOSPITAL_EN_NAME;

  const resolvedBlockWidth = hospitalBlockWidth ?? cnFontSize * 9 + 24;
  const cnHeight = Math.round(cnFontSize * 1.25);
  const enHeight = Math.round(enFontSize * 1.4);

  const cnRef = useRef<HTMLDivElement>(null);
  const enRef = useRef<HTMLDivElement>(null);
  const [adjustedCnLetterSpacing, setAdjustedCnLetterSpacing] = useState<string | null>(null);

  // 把传入的 cnLetterSpacing（可能是 px/em 字符串）转为 px 数值
  const baseCnSpacingPx = useMemo(() => {
    const s = cnLetterSpacing?.trim() || '0';
    if (s.endsWith('px')) return parseFloat(s);
    if (s.endsWith('em')) return parseFloat(s) * cnFontSize;
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }, [cnLetterSpacing, cnFontSize]);

  useLayoutEffect(() => {
    const measure = () => {
      const cnEl = cnRef.current;
      const enEl = enRef.current;
      const cnWidth = cnEl?.offsetWidth || 0;
      const enWidth = enEl?.offsetWidth || 0;
      if (cnWidth === 0 || enWidth === 0) return;
      const cnCharCount = hospitalName.length;
      if (cnCharCount <= 1) return;
      const gaps = cnCharCount - 1;
      // 从 DOM 读取当前实际 letterSpacing（px），作为计算基准
      const computedLs = cnEl ? parseFloat(getComputedStyle(cnEl).letterSpacing) : baseCnSpacingPx;
      const currentLs = isNaN(computedLs) ? baseCnSpacingPx : computedLs;
      const extraSpacing = (enWidth - cnWidth) / gaps;
      const totalSpacing = currentLs + extraSpacing;
      setAdjustedCnLetterSpacing(`${totalSpacing}px`);
    };

    measure();

    // 字体加载完成后重测
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        measure();
      }).catch(() => { /* ignore */ });
    }
  }, [hospitalName, resolvedHospitalEn, cnFontSize, enFontSize, cnLetterSpacing, enLetterSpacing, cnFontFamily, enFontFamily, baseCnSpacingPx]);

  const cnFontStyle: React.CSSProperties = {
    fontFamily: cnFontFamily,
    fontSize: cnFontSize,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: adjustedCnLetterSpacing ?? cnLetterSpacing,
    lineHeight: 1.25,
    textAlign: 'justify',
    textAlignLast: 'justify',
    width: 'auto',
    display: 'inline-block',
    height: cnHeight,
    whiteSpace: 'nowrap',
    overflow: 'visible',
    flexShrink: 0,
  };

  const enFontStyle: React.CSSProperties = {
    fontFamily: enFontFamily,
    fontSize: enFontSize,
    fontWeight: 500,
    color: '#000',
    fontStyle: 'italic',
    letterSpacing: enLetterSpacing,
    wordSpacing: 'normal',
    lineHeight: 1.25,
    marginTop: cnEnGap,
    display: 'inline-block',
    height: enHeight,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  };

  return (
    <div className={className} style={{ position: 'relative', marginBottom: 12 }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          width: '100%',
        }}
      >
        {showEmblem && (
          <Image
            src={nailongEmblem}
            alt="院徽"
            placeholder="empty"
            className="!bg-transparent"
            style={{
              width: 44,
              height: 44,
              maxWidth: 44,
              maxHeight: 44,
              minWidth: 44,
              minHeight: 44,
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
              display: 'block',
              backgroundColor: 'transparent',
            }}
          />
        )}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div ref={cnRef} style={cnFontStyle}>
            {hospitalName}
          </div>
          <div ref={enRef} style={enFontStyle}>
            {resolvedHospitalEn}
          </div>
        </div>
        {rightContent && (
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 13,
              color: '#333',
              textAlign: 'right',
            }}
          >
            {rightContent}
          </div>
        )}
      </div>

      {/* 标题在横线上方 */}
      {title && (
        <div
          style={{
            fontSize: titleFontSize,
            fontWeight: 'bold',
            textAlign: 'center',
            letterSpacing: titleLetterSpacing,
            fontFamily: titleFontFamily,
            color: '#000',
            marginTop: titleMarginTop,
            marginBottom: titleMarginBottom,
            lineHeight: 1.3,
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </div>
      )}

      {subtitleContent}

      {showDivider && (
        <div
          style={{
            borderBottom: `${dividerWidth} solid #000`,
            marginBottom: 12,
          }}
        />
      )}

      {/* 患者信息栏 */}
      {info && (
        <div
          style={{
            width: '100%',
            padding: '0 2px',
            boxSizing: 'border-box',
            marginBottom: 12,
            overflow: 'hidden',
          }}
        >
          {info}
        </div>
      )}
    </div>
  );
}

export default PrintDocumentHeader;
