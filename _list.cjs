const fs = require('fs');
const s = fs.readFileSync('D:/EMR/奶龙国第一人民医院-心理测评助手/client/src/data/consent-book-split.json', 'utf8');
const re = /"id": "(\d+)",\s*"docName": "([^"]+)"/g;
let m;
while ((m = re.exec(s))) console.log(m[1] + ' ' + m[2]);
