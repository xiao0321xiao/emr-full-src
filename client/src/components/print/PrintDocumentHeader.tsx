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
  /** 院名字块占内容区宽度比例，默认 0.8。传入 hospitalBlockWidth 时按旧逻辑适配（保留兼容） */
  nameBlockWidthRatio?: number;
  /** @deprecated 已废弃，使用 nameBlockWidthRatio 替代。保留兼容。 */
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
  emblemSize = 48,
  cnFontSize = 24,
  enFontSize = 13,
  titleFontSize = 22,
  cnLetterSpacing = '0px',
  enLetterSpacing = '0px',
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
  nameBlockWidthRatio,
  cnEnGap = 2,
  hospitalBlockWidth,
  info,
}: PrintHeaderProps) {
  const resolvedHospitalEn = hospitalEnName ?? hospitalEn ?? DEFAULT_HOSPITAL_EN_NAME;

  const cnHeight = Math.round(cnFontSize * 1.25);
  const enHeight = Math.round(enFontSize * 1.4);

  const targetWidthMode = useMemo(() => {
    if (nameBlockWidthRatio !== undefined) return { type: 'ratio' as const, value: nameBlockWidthRatio };
    if (hospitalBlockWidth !== undefined) return { type: 'fixed' as const, value: hospitalBlockWidth };
    return { type: 'ratio' as const, value: 0.8 };
  }, [nameBlockWidthRatio, hospitalBlockWidth]);

  const containerRef = useRef<HTMLDivElement>(null);
  const cnRef = useRef<HTMLDivElement>(null);
  const enRef = useRef<HTMLDivElement>(null);
  const [adjustedCnLetterSpacing, setAdjustedCnLetterSpacing] = useState<string | null>(null);
  const [adjustedEnLetterSpacing, setAdjustedEnLetterSpacing] = useState<string | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const containerEl = containerRef.current;
      const cnEl = cnRef.current;
      const enEl = enRef.current;
      if (!containerEl || !cnEl || !enEl) return;

      const contentWidth = containerEl.offsetWidth;
      if (contentWidth === 0) return;

      const targetWidth = targetWidthMode.type === 'fixed'
        ? targetWidthMode.value
        : contentWidth * targetWidthMode.value;
      if (targetWidth <= 0) return;

      // 先临时清零 letter-spacing，测量不加字距时的原生宽度
      const originalCnLs = cnEl.style.letterSpacing;
      const originalEnLs = enEl.style.letterSpacing;
      cnEl.style.letterSpacing = '0px';
      enEl.style.letterSpacing = '0px';

      const cnCharCount = hospitalName.length;
      const enCharCount = resolvedHospitalEn.length;

      requestAnimationFrame(() => {
        const cnWidth0 = cnEl.offsetWidth;
        const enWidth0 = enEl.offsetWidth;

        // 计算目标 letter-spacing
        // 总宽度 = 原生宽度 + letterSpacing * (字符数 - 1)
        // letterSpacing = (targetWidth - 原生宽度) / (字符数 - 1)
        const cnGaps = Math.max(1, cnCharCount - 1);
        const enGaps = Math.max(1, enCharCount - 1);

        const cnLs = (targetWidth - cnWidth0) / cnGaps;
        const enLs = (targetWidth - enWidth0) / enGaps;

        setAdjustedCnLetterSpacing(`${cnLs}px`);
        setAdjustedEnLetterSpacing(`${enLs}px`);

        // 还原（state 更新后会重新渲染应用新值）
        cnEl.style.letterSpacing = originalCnLs || '';
        enEl.style.letterSpacing = originalEnLs || '';
      });
    };

    measure();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      resizeObserver = new ResizeObserver(() => measure());
      resizeObserver.observe(containerRef.current);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        measure();
      }).catch(() => { /* ignore */ });
    }

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [hospitalName, resolvedHospitalEn, cnFontSize, enFontSize, cnFontFamily, enFontFamily, targetWidthMode, hospitalBlockWidth]);

  const cnFontStyle: React.CSSProperties = {
    fontFamily: cnFontFamily,
    fontSize: cnFontSize,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: adjustedCnLetterSpacing ?? cnLetterSpacing,
    lineHeight: 1.25,
    textAlign: 'justify',
    textAlignLast: 'justify',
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
    letterSpacing: adjustedEnLetterSpacing ?? enLetterSpacing,
    wordSpacing: 'normal',
    lineHeight: 1.25,
    marginTop: cnEnGap,
    display: 'inline-block',
    height: enHeight,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  };

  return (
    <div ref={containerRef} className={className} style={{ position: 'relative', marginBottom: 12, width: '100%' }}>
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
              width: emblemSize,
              height: emblemSize,
              maxWidth: emblemSize,
              maxHeight: emblemSize,
              minWidth: emblemSize,
              minHeight: emblemSize,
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
