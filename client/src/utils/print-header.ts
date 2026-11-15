import {
  buildDocumentHeaderHtml,
  DOCUMENT_HEADER_CSS,
} from '@client/src/components/print/DocumentPrintHeader';

export interface BuildPrintHeaderOptions {
  emblemUrl: string;
  hospitalName?: string;
  hospitalEn?: string;
  title: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  emblemSize?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  cnFontSize?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  enFontSize?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  titleFontSize?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  cnLetterSpacing?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  enLetterSpacing?: string;
  showDivider?: boolean;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  dividerWidth?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  titleLetterSpacing?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  rightContentHtml?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  subtitleHtml?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  cnFontFamily?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  enFontFamily?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  titleFontFamily?: string;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  hospitalBlockWidth?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  nameBlockWidthRatio?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  contentWidth?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  titleMarginBottom?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  titleMarginTop?: number;
  /** @deprecated 已由统一 DocumentPrintHeader 接管，传入无效 */
  cnEnGap?: number;
}

export const DEFAULT_HOSPITAL_NAME = '奶龙国第一人民医院';
export const DEFAULT_HOSPITAL_EN = "NAILONGGUO FIRST PEOPLE'S HOSPITAL";

export const PRINT_HEADER_CSS = DOCUMENT_HEADER_CSS;

export const EMR_HEADER_CSS = DOCUMENT_HEADER_CSS + `
.doc-print-header .doc-hospital-name-cn { font-size: 24pt; }
.doc-print-header .doc-hospital-name-en { font-size: 11pt; }
.doc-print-header .doc-record-title { font-size: 16pt; }
.doc-print-header.with-divider::after { height: 2px; }
`;

export function buildPrintHeaderHtml(opts: BuildPrintHeaderOptions): string {
  const {
    emblemUrl,
    hospitalName = DEFAULT_HOSPITAL_NAME,
    hospitalEn = DEFAULT_HOSPITAL_EN,
    title,
    showDivider = true,
  } = opts;

  return buildDocumentHeaderHtml({
    emblemUrl,
    hospitalName,
    hospitalEnName: hospitalEn,
    title,
    showDivider,
  });
}

export default buildPrintHeaderHtml;
