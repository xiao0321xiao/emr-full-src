import type { ClinicRecord } from '@shared/api.interface';

export interface LekeOutpatientHtmlOptions {
  showPrintScript?: boolean;
  showSeal?: boolean;
}

export function buildLekeOutpatientHtml(
  _record: ClinicRecord,
  _options: LekeOutpatientHtmlOptions = {},
): string {
  return '<!DOCTYPE html><html><body>门诊病历模板加载中...</body></html>';
}

export default buildLekeOutpatientHtml;
