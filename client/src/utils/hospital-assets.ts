/* 院内静态图（院名横幅、院徽、横线、公章）统一从这里取。

应用部署在子路径 /app/app_17g2wq2fxk3/ 下，任何写死成 /hospital-header.png 的
根路径都会被打到域名根而 404 —— 线上“所有文书表头不显示”就是这个原因。
打包器会把这里 import 的图片输出成 CDN 绝对地址，子路径部署也不会错。 */
import HOSPITAL_HEADER_SRC from '@client/src/assets/hospital/hospital-header.png';
import EMBLEM_SRC from '@client/src/assets/hospital/emblem.png';
import DOC_RULE_SRC from '@client/src/assets/hospital/doc-rule.png';
import HOSPITAL_STAMP_SRC from '@client/src/assets/hospital/hospital-stamp.png';

export { HOSPITAL_HEADER_SRC, EMBLEM_SRC, DOC_RULE_SRC, HOSPITAL_STAMP_SRC };

/* 已经存进数据库 / 本地 json 的旧文书正文里还有 /hospital-header.png、
   http://127.0.0.1:5080/doc-rule.png 这类老地址，渲染和打印前统一换成打包资源。
   只替换带前导 / 的老写法，不会误改已经换成 CDN 绝对地址的新内容。 */
const REPLACEMENTS: Array<[RegExp, string]> = [
  [/(?:https?:\/\/[^"'\s)]+)?\/hospital-header\.png/gi, HOSPITAL_HEADER_SRC],
  [/(?:https?:\/\/[^"'\s)]+)?\/emblem\.png/gi, EMBLEM_SRC],
  [/(?:https?:\/\/[^"'\s)]+)?\/doc-rule\.png/gi, DOC_RULE_SRC],
  [/(?:https?:\/\/[^"'\s)]+)?\/hospital-stamp\.png/gi, HOSPITAL_STAMP_SRC],
];

export function normalizeHospitalAssetUrls(html: string): string {
  if (!html || typeof html !== 'string') return html;
  if (!/hospital-header\.png|emblem\.png|doc-rule\.png|hospital-stamp\.png/i.test(html)) {
    return html;
  }
  let out = html;
  for (const [pattern, src] of REPLACEMENTS) {
    out = out.replace(pattern, src);
  }
  return out;
}
