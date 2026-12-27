/**
 * 地址 → 邮政编码 推断表。
 * 病案首页/入院记录填写家庭住址后自动带出邮编，避免手填。
 * 只做粗粒度匹配：先按最长的关键字命中（省/市/县名），命中不到返回空串，允许人工改写。
 */
interface ZipEntry {
  keyword: string;
  code: string;
}

const ENTRIES: ZipEntry[] = [
  // 湖南省（本院常用）
  { keyword: '郴州', code: '423000' },
  { keyword: '北湖', code: '423000' },
  { keyword: '苏仙', code: '423000' },
  { keyword: '资兴', code: '423400' },
  { keyword: '桂阳', code: '424400' },
  { keyword: '宜章', code: '424200' },
  { keyword: '永兴', code: '423300' },
  { keyword: '嘉禾', code: '424500' },
  { keyword: '临武', code: '424300' },
  { keyword: '汝城', code: '424100' },
  { keyword: '桂东', code: '423500' },
  { keyword: '安仁', code: '423600' },
  { keyword: '长沙', code: '410000' },
  { keyword: '株洲', code: '412000' },
  { keyword: '湘潭', code: '411100' },
  { keyword: '衡阳', code: '421000' },
  { keyword: '邵阳', code: '422000' },
  { keyword: '岳阳', code: '414000' },
  { keyword: '常德', code: '415000' },
  { keyword: '张家界', code: '427000' },
  { keyword: '益阳', code: '413000' },
  { keyword: '永州', code: '425000' },
  { keyword: '怀化', code: '418000' },
  { keyword: '娄底', code: '417000' },
  { keyword: '湘西', code: '416000' },
  // 直辖市
  { keyword: '北京', code: '100000' },
  { keyword: '上海', code: '200000' },
  { keyword: '天津', code: '300000' },
  { keyword: '重庆', code: '400000' },
  // 省会及主要城市
  { keyword: '广州', code: '510000' },
  { keyword: '深圳', code: '518000' },
  { keyword: '珠海', code: '519000' },
  { keyword: '东莞', code: '523000' },
  { keyword: '佛山', code: '528000' },
  { keyword: '中山', code: '528400' },
  { keyword: '惠州', code: '516000' },
  { keyword: '汕头', code: '515000' },
  { keyword: '韶关', code: '512000' },
  { keyword: '清远', code: '511500' },
  { keyword: '湛江', code: '524000' },
  { keyword: '茂名', code: '525000' },
  { keyword: '肇庆', code: '526000' },
  { keyword: '江门', code: '529000' },
  { keyword: '梅州', code: '514000' },
  { keyword: '汕尾', code: '516600' },
  { keyword: '河源', code: '517000' },
  { keyword: '阳江', code: '529500' },
  { keyword: '揭阳', code: '522000' },
  { keyword: '潮州', code: '521000' },
  { keyword: '杭州', code: '310000' },
  { keyword: '宁波', code: '315000' },
  { keyword: '温州', code: '325000' },
  { keyword: '南京', code: '210000' },
  { keyword: '苏州', code: '215000' },
  { keyword: '无锡', code: '214000' },
  { keyword: '武汉', code: '430000' },
  { keyword: '宜昌', code: '443000' },
  { keyword: '成都', code: '610000' },
  { keyword: '西安', code: '710000' },
  { keyword: '郑州', code: '450000' },
  { keyword: '济南', code: '250000' },
  { keyword: '青岛', code: '266000' },
  { keyword: '沈阳', code: '110000' },
  { keyword: '大连', code: '116000' },
  { keyword: '哈尔滨', code: '150000' },
  { keyword: '长春', code: '130000' },
  { keyword: '石家庄', code: '050000' },
  { keyword: '太原', code: '030000' },
  { keyword: '合肥', code: '230000' },
  { keyword: '福州', code: '350000' },
  { keyword: '厦门', code: '361000' },
  { keyword: '南昌', code: '330000' },
  { keyword: '南宁', code: '530000' },
  { keyword: '桂林', code: '541000' },
  { keyword: '海口', code: '570000' },
  { keyword: '贵阳', code: '550000' },
  { keyword: '昆明', code: '650000' },
  { keyword: '兰州', code: '730000' },
  { keyword: '西宁', code: '810000' },
  { keyword: '银川', code: '750000' },
  { keyword: '乌鲁木齐', code: '830000' },
  { keyword: '呼和浩特', code: '010000' },
  { keyword: '拉萨', code: '850000' },
  { keyword: '香港', code: '999077' },
  { keyword: '澳门', code: '999078' },
  { keyword: '台湾', code: '710000' },
  // 省（兜底）
  { keyword: '湖南', code: '410000' },
  { keyword: '广东', code: '510000' },
  { keyword: '浙江', code: '310000' },
  { keyword: '江苏', code: '210000' },
  { keyword: '湖北', code: '430000' },
  { keyword: '四川', code: '610000' },
  { keyword: '河南', code: '450000' },
  { keyword: '山东', code: '250000' },
  { keyword: '辽宁', code: '110000' },
  { keyword: '黑龙江', code: '150000' },
  { keyword: '吉林', code: '130000' },
  { keyword: '河北', code: '050000' },
  { keyword: '山西', code: '030000' },
  { keyword: '安徽', code: '230000' },
  { keyword: '福建', code: '350000' },
  { keyword: '江西', code: '330000' },
  { keyword: '广西', code: '530000' },
  { keyword: '海南', code: '570000' },
  { keyword: '贵州', code: '550000' },
  { keyword: '云南', code: '650000' },
  { keyword: '甘肃', code: '730000' },
  { keyword: '青海', code: '810000' },
  { keyword: '宁夏', code: '750000' },
  { keyword: '新疆', code: '830000' },
  { keyword: '内蒙古', code: '010000' },
  { keyword: '西藏', code: '850000' },
];

const SORTED = ENTRIES.slice().sort((a, b) => b.keyword.length - a.keyword.length);

/** 按地址文本推断邮政编码，命中不到返回空串。 */
export function lookupPostcode(address: string): string {
  const text = String(address || '').trim();
  if (!text) return '';
  for (const item of SORTED) {
    if (text.indexOf(item.keyword) >= 0) return item.code;
  }
  return '';
}

export default lookupPostcode;
