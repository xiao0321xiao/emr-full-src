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
  /** 院名整体（院徽+院名字块）占内容区宽度比例，默认 0.8 */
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
  titleLetterSpacing = '0em',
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

  const targetWidthMode = useMemo(() => {
    if (nameBlockWidthRatio !== undefined) return { type: 'ratio' as const, value: nameBlockWidthRatio };
    if (hospitalBlockWidth !== undefined) return { type: 'fixed' as const, value: hospitalBlockWidth };
    return { type: 'ratio' as const, value: 0.8 };
  }, [nameBlockWidthRatio, hospitalBlockWidth]);

  const containerRef = useRef<HTMLDivElement>(null);
  const cnRef = useRef<HTMLDivElement>(null);
  const enRef = useRef<HTMLDivElement>(null);

  const [scaledCnFontSize, setScaledCnFontSize] = useState<number>(cnFontSize);
  const [scaledEnFontSize, setScaledEnFontSize] = useState<number>(enFontSize);

  useLayoutEffect(() => {
    const measure = () => {
      const containerEl = containerRef.current;
      const cnEl = cnRef.current;
      const enEl = enRef.current;
      if (!containerEl || !cnEl || !enEl) return;

      const contentWidth = containerEl.offsetWidth;
      if (contentWidth === 0) return;

      const totalTargetWidth = targetWidthMode.type === 'fixed'
        ? targetWidthMode.value + (showEmblem ? emblemSize + 8 : 0)
        : contentWidth * targetWidthMode.value;
      if (totalTargetWidth <= 0) return;

      const emblemAndGap = showEmblem ? emblemSize + 8 : 0;
      const nameBlockTarget = Math.max(100, totalTargetWidth - emblemAndGap);

      const originalCnLs = cnEl.style.letterSpacing;
      const originalEnLs = enEl.style.letterSpacing;
      const originalCnFs = cnEl.style.fontSize;
      const originalEnFs = enEl.style.fontSize;
      const originalCnDisplay = cnEl.style.display;
      const originalEnDisplay = enEl.style.display;
      const originalCnWidth = cnEl.style.width;
      const originalEnWidth = enEl.style.width;

      cnEl.style.letterSpacing = cnLetterSpacing;
      enEl.style.letterSpacing = enLetterSpacing;
      cnEl.style.fontSize = `${cnFontSize}px`;
      enEl.style.fontSize = `${enFontSize}px`;
      cnEl.style.display = 'inline-block';
      enEl.style.display = 'inline-block';
      cnEl.style.width = 'auto';
      enEl.style.width = 'auto';

      requestAnimationFrame(() => {
        const cnWidth0 = cnEl.offsetWidth;
        const enWidth0 = enEl.offsetWidth;

        // 仅在文本溢出目标宽度时缩小；文本欠宽时保持原始字号，绝不向上放大，避免表头瞬时放大跳变
        const cnScale = cnWidth0 > 0 ? Math.min(1, nameBlockTarget / cnWidth0) : 1;
        const newCnFontSize = Math.max(14, Math.min(cnFontSize, cnFontSize * cnScale));
        const roundedCnFontSize = Math.round(newCnFontSize * 10) / 10;

        const enScale = enWidth0 > 0 ? Math.min(1, nameBlockTarget / enWidth0) : 1;
        const newEnFontSize = Math.max(9, Math.min(enFontSize, enFontSize * enScale));
        const roundedEnFontSize = Math.round(newEnFontSize * 10) / 10;

        if (Math.abs(roundedCnFontSize - scaledCnFontSize) < 0.5 && Math.abs(roundedEnFontSize - scaledEnFontSize) < 0.5) {
          cnEl.style.letterSpacing = originalCnLs || '';
          enEl.style.letterSpacing = originalEnLs || '';
          cnEl.style.fontSize = originalCnFs || '';
          enEl.style.fontSize = originalEnFs || '';
          cnEl.style.display = originalCnDisplay || '';
          enEl.style.display = originalEnDisplay || '';
          cnEl.style.width = originalCnWidth || '';
          enEl.style.width = originalEnWidth || '';
          return;
        }

        setScaledCnFontSize(roundedCnFontSize);
        setScaledEnFontSize(roundedEnFontSize);

        cnEl.style.letterSpacing = originalCnLs || '';
        enEl.style.letterSpacing = originalEnLs || '';
        cnEl.style.fontSize = originalCnFs || '';
        enEl.style.fontSize = originalEnFs || '';
        cnEl.style.display = originalCnDisplay || '';
        enEl.style.display = originalEnDisplay || '';
        cnEl.style.width = originalCnWidth || '';
        enEl.style.width = originalEnWidth || '';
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
  }, [
    hospitalName, resolvedHospitalEn, cnFontSize, enFontSize,
    cnFontFamily, enFontFamily, cnLetterSpacing, enLetterSpacing,
    targetWidthMode, hospitalBlockWidth, showEmblem, emblemSize,
  ]);



  const cnHeight = Math.round(scaledCnFontSize * 1.25);
  const enHeight = Math.round(scaledEnFontSize * 1.4);

  const cnFontStyle: React.CSSProperties = {
    fontFamily: cnFontFamily,
    fontSize: scaledCnFontSize,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: cnLetterSpacing,
    lineHeight: 1.12,
    textAlign: 'center',
    display: 'block',
    height: 'auto',
    whiteSpace: 'nowrap',
    overflow: 'visible',
  };

  const enFontStyle: React.CSSProperties = {
    fontFamily: enFontFamily,
    fontSize: scaledEnFontSize,
    fontWeight: 500,
    color: '#000',
    fontStyle: 'italic',
    letterSpacing: enLetterSpacing,
    wordSpacing: 'normal',
    lineHeight: 1.12,
    marginTop: 0,
    display: 'block',
    height: 'auto',
    whiteSpace: 'nowrap',
    textAlign: 'center',
  };

  return (
    <div ref={containerRef} className={className} style={{ position: 'relative', marginBottom: 12, width: '100%' }}>
      <div
        style={{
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
          ref={(el) => {
            if (el) {
              (cnRef as React.MutableRefObject<HTMLDivElement | null>).current =
                el.querySelector<HTMLDivElement>('.print-header-cn');
              (enRef as React.MutableRefObject<HTMLDivElement | null>).current =
                el.querySelector<HTMLDivElement>('.print-header-en');
            }
          }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            minWidth: 0,
          }}
        >
          <div className="print-header-cn" ref={cnRef} style={cnFontStyle}>
            {hospitalName}
          </div>
          <div className="print-header-en" ref={enRef} style={enFontStyle}>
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
