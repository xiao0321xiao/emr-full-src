/* 院内静态图（院名横幅、院徽、横线、公章）统一从这里取。

应用部署在子路径 /app/app_17g2wq2fxk3/ 下，任何写死成 /hospital-header.png 的
根路径都会被打到域名根而 404 —— 线上“所有文书表头不显示”就是这个原因。

这里改用 base64 data URI 内联，原因有三：
1. 子路径部署下绝对路径必然 404；
2. 打包后的 CDN 绝对地址在 canvas-editor 的绘图里受跨域限制，图片加载不到就是
   空白/棋盘格，编辑区照样看不到表头；
3. 文书正文里已经存进数据库的老地址不会自动变，data URI 不依赖网络，最稳。 */
import {
  HOSPITAL_HEADER_DATA_URI,
  EMBLEM_DATA_URI,
  DOC_RULE_DATA_URI,
  HOSPITAL_STAMP_DATA_URI,
} from '@client/src/utils/hospital-assets-data';

export const HOSPITAL_HEADER_SRC = HOSPITAL_HEADER_DATA_URI;
export const EMBLEM_SRC = EMBLEM_DATA_URI;
export const DOC_RULE_SRC = DOC_RULE_DATA_URI;
export const HOSPITAL_STAMP_SRC = HOSPITAL_STAMP_DATA_URI;

/* 已经存进数据库 / 本地 json 的旧文书正文里还有 /hospital-header.png、
   http://127.0.0.1:5080/doc-rule.png 这类老地址，渲染和打印前统一换成内联图。
   只替换带前导 / 的老写法，不会误改已经换好的 data URI。 */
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
