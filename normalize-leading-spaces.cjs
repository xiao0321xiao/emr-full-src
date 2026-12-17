/* 统一首行缩进：行首连续的全角/半角空格超过 2 个的一律收敛为 2 个全角空格
   （1013 签名区靠大量全角空格定位，排除在外） */
const fs = require('fs');
const SPLIT = 'D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json';
const j = JSON.parse(fs.readFileSync(SPLIT, 'utf8'));
const keys = ['1003', '1008', '1010', '1012', '1014', '1016'];
for (const k of keys) {
  let h = String(j[k]);
  const before = h;
  h = h.replace(/(\n|>)((?:\u3000| ){3,})/g, '$1\u3000\u3000');
  /* 半角空格混在行首也归一到全角两格 */
  h = h.replace(/(\n|>)\u3000? {3,}/g, '$1\u3000\u3000');
  if (h !== before) console.log(k + ' 行首空格已收敛');
  j[k] = h;
}
fs.writeFileSync(SPLIT, JSON.stringify(j, null, 2), 'utf8');
console.log('done');
