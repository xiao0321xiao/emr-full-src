import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

export interface PrintHeaderProps {
  hospitalName?: string;
  hospitalEn?: string;
  title: string;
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
const DEFAULT_HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";
const DEFAULT_CN_FONT = 'SimHei, "微软雅黑", "黑体", sans-serif';
const DEFAULT_EN_FONT = '"Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", "Lucida Calligraphy", "Edwardian Script ITC", cursive';
const DEFAULT_TITLE_FONT = 'SimHei, "微软雅黑", "黑体", sans-serif';

export function PrintDocumentHeader({
  hospitalName = DEFAULT_HOSPITAL_NAME,
  hospitalEn = DEFAULT_HOSPITAL_EN,
  title,
  emblemSize = 67,
  cnFontSize = 24,
  enFontSize = 13,
  titleFontSize = 22,
  cnLetterSpacing = '3px',
  enLetterSpacing = '1.5px',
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
  cnEnGap = 1,
}: PrintHeaderProps) {
  const resolvedBlockWidth = hospitalBlockWidth ?? cnFontSize * 9 + 24;

  return (
    <div className={className} style={{ position: 'relative', marginBottom: 12 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          width: '100%',
        }}
      >
        <Image
          src={nailongEmblem}
          alt="院徽"
          placeholder="empty"
          className="!bg-transparent"
          style={{
            width: emblemSize,
            height: emblemSize,
            borderRadius: '50%',
            objectFit: 'cover',
            flexShrink: 0,
            display: 'block',
            backgroundColor: 'transparent',
          }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            justifyContent: 'center',
            width: resolvedBlockWidth,
            minWidth: resolvedBlockWidth,
          }}
        >
          <div
            style={{
              fontFamily: cnFontFamily,
              fontSize: cnFontSize,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: cnLetterSpacing,
              lineHeight: 1.25,
              textAlign: 'justify',
              textAlignLast: 'justify',
              width: '100%',
              display: 'block',
              height: cnFontSize * 1.25,
            }}
          >
            {hospitalName}
          </div>
          <div
            style={{
              fontFamily: enFontFamily,
              fontSize: enFontSize,
              fontWeight: 600,
              color: '#000',
              fontStyle: 'italic',
              letterSpacing: enLetterSpacing,
              wordSpacing: '0.18em',
              lineHeight: 1.25,
              marginTop: cnEnGap,
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-word',
              width: '100%',
              display: 'block',
              height: enFontSize * 1.4,
              whiteSpace: 'nowrap',
            }}
          >
            {hospitalEn}
          </div>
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
        }}
      >
        {title}
      </div>

      {subtitleContent}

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
}

export default PrintDocumentHeader;
