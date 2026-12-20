type InvoiceProps = {
  patientName: string;
  cardNo: string;
  dateText: string;
};

const money = (value: number) => value.toFixed(2);

const upper = (value: number) => {
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const unit1 = ['', '拾', '佰', '仟'];
  const unit2 = ['', '万', '亿'];
  const intPart = Math.floor(value);
  const decPart = Math.round((value - intPart) * 100);
  let result = '';
  if (intPart === 0) {
    result = '零';
  } else {
    const groups: number[] = [];
    let rest = intPart;
    while (rest > 0) {
      groups.push(rest % 10000);
      rest = Math.floor(rest / 10000);
    }
    for (let gi = groups.length - 1; gi >= 0; gi -= 1) {
      const group = groups[gi];
      let groupText = '';
      for (let i = 3; i >= 0; i -= 1) {
        const digit = Math.floor(group / 10 ** i) % 10;
        if (digit === 0) {
          if (groupText && !groupText.endsWith('零')) groupText += '零';
        } else {
          groupText += digits[digit] + unit1[i];
        }
      }
      groupText = groupText.replace(/零+$/, '');
      if (groupText) result += groupText + unit2[gi];
      else if (result && !result.endsWith('零')) result += '零';
    }
    result = result.replace(/零+$/, '');
  }
  const jiao = Math.floor(decPart / 10);
  const fen = decPart % 10;
  return `${result}元${jiao ? `${digits[jiao]}角` : '零角'}${fen ? `${digits[fen]}分` : '零分'}`;
};

/** 财政监制章：红圈 + 环形文字 + 中间五角星 */
const SealMark = () => (
  <div style={{ position: 'absolute', right: 78, bottom: 46, width: 108, height: 108, borderRadius: '50%', border: '2px solid #c0392b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ position: 'absolute', inset: 6, borderRadius: '50%', border: '1px solid #c0392b' }} />
    <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c0392b', fontSize: 10, letterSpacing: 1 }}>
      <span style={{ position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)' }}>奶蛙市财政局</span>
      <span style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)' }}>票据监制章</span>
      <span style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%) rotate(-90deg)', whiteSpace: 'nowrap' }}>财政票据</span>
      <span style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%) rotate(90deg)', whiteSpace: 'nowrap' }}>监制</span>
      <span style={{ fontSize: 26, lineHeight: 1 }}>★</span>
    </div>
  </div>
);

/** 发票专用章：红色圆章 */
const InvoiceSeal = () => (
  <div style={{ position: 'absolute', right: 90, bottom: 62, width: 112, height: 112, borderRadius: '50%', border: '2.5px solid #c0392b', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#c0392b', background: 'rgba(255,255,255,0.55)' }}>
    <div style={{ fontSize: 9.5, letterSpacing: 0.5 }}>奶龙国奶蛙市第一人民医院</div>
    <div style={{ fontSize: 9, marginTop: 2 }}>发票专用章</div>
    <div style={{ fontSize: 8, marginTop: 2 }}>91431000MA4PXXXX0X</div>
  </div>
);

export function MedicalInvoice({ patientName, cardNo, dateText }: InvoiceProps) {
  const rows = [
    { name: '门诊诊察费', spec: '普通门诊', qty: 1, price: 50, amount: 50 },
    { name: '心理测评（量表）', spec: 'SCL-90', qty: 1, price: 60, amount: 60 },
    { name: '检验费', spec: '血常规', qty: 1, price: 25, amount: 25 },
    { name: '西药费', spec: '草酸艾司西酞普兰片', qty: 2, price: 32.5, amount: 65 },
  ];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  return (
    <div style={{ width: '100%', background: '#fff', color: '#1a1a1a', fontFamily: '"SimSun","Songti SC",serif', padding: '18px 20px 26px', border: '1px solid #d8d8d8' }}>
      <div style={{ textAlign: 'center', fontSize: 20, fontWeight: 700, letterSpacing: 4 }}>医疗收费票据</div>
      <div style={{ textAlign: 'center', fontSize: 10.5, color: '#666', marginTop: 4, letterSpacing: 2 }}>MEDICAL CHARGES RECEIPT</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginTop: 10, borderBottom: '1px solid #333', paddingBottom: 6 }}>
        <span>票据代码：湘财票 2026 001</span>
        <span>票据号码：0012874653</span>
        <span>开票日期：{dateText}</span>
      </div>
      <div style={{ display: 'flex', fontSize: 12.5, padding: '8px 0', borderBottom: '1px solid #333' }}>
        <span style={{ width: '50%' }}>交款人：{patientName}</span>
        <span style={{ width: '50%' }}>就诊卡号：{cardNo}</span>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginTop: 6 }}>
        <thead>
          <tr style={{ background: '#f6f6f6' }}>
            <th style={{ border: '1px solid #999', padding: '6px 4px', width: 120 }}>项目名称</th>
            <th style={{ border: '1px solid #999', padding: '6px 4px' }}>规格/说明</th>
            <th style={{ border: '1px solid #999', padding: '6px 4px', width: 52 }}>数量</th>
            <th style={{ border: '1px solid #999', padding: '6px 4px', width: 70 }}>单价</th>
            <th style={{ border: '1px solid #999', padding: '6px 4px', width: 78 }}>金额（元）</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'center' }}>{row.name}</td>
              <td style={{ border: '1px solid #999', padding: '7px 6px' }}>{row.spec}</td>
              <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'center' }}>{row.qty}</td>
              <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'right' }}>{money(row.price)}</td>
              <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'right' }}>{money(row.amount)}</td>
            </tr>
          ))}
          <tr>
            <td style={{ border: '1px solid #999', padding: '8px 4px', textAlign: 'center' }} colSpan={4}>合计（小写）</td>
            <td style={{ border: '1px solid #999', padding: '8px 4px', textAlign: 'right', fontWeight: 700 }}>¥{money(total)}</td>
          </tr>
        </tbody>
      </table>
      <div style={{ fontSize: 12.5, marginTop: 8, paddingBottom: 6, borderBottom: '1px solid #333' }}>
        合计（大写）：{upper(total)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginTop: 8, lineHeight: 1.9 }}>
        <span>收款单位：奶龙国奶蛙市第一人民医院</span>
        <span>收款人：收费处01</span>
        <span>开票人：李珊</span>
      </div>
      <div style={{ position: 'relative', height: 96 }}>
        <SealMark />
      </div>
      <div style={{ fontSize: 10, color: '#666', lineHeight: 1.8 }}>说明：本票据为财政票据，可用于医保报销与单位报销；如有疑问请到收费窗口办理。</div>
    </div>
  );
}

export function VatInvoice({ patientName, cardNo, dateText }: InvoiceProps) {
  const amount = 200;
  const rate = 0;
  const tax = 0;
  const total = amount + tax;
  return (
    <div style={{ width: '100%', background: '#fff', color: '#1a1a1a', fontFamily: '"SimSun","Songti SC",serif', padding: '16px 20px 26px', border: '1px solid #d8d8d8' }}>
      <div style={{ textAlign: 'center', fontSize: 21, fontWeight: 700, letterSpacing: 6, color: '#1a1a1a' }}>奶蛙市增值税普通发票</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginTop: 8, borderTop: '1px solid #c0392b', borderBottom: '1px solid #c0392b', padding: '4px 0', color: '#8a3a33' }}>
        <span>发票代码：043002100311</span>
        <span>发票号码：18873062</span>
        <span>开票日期：{dateText}</span>
        <span>校验码：0731 8621 4470 9932</span>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, marginTop: 6 }}>
        <tbody>
          <tr>
            <td style={{ border: '1px solid #999', padding: '6px 8px', width: 74, background: '#faf7f7' }}>购买方</td>
            <td style={{ border: '1px solid #999', padding: '6px 8px' }} colSpan={3}>名称：{patientName}　　纳税人识别号：—　　地址电话：—　　开户行及账号：—</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #999', padding: '6px 8px', background: '#faf7f7' }}>销售方</td>
            <td style={{ border: '1px solid #999', padding: '6px 8px' }} colSpan={3}>名称：奶龙国奶蛙市第一人民医院　　纳税人识别号：91431000MA4PXXXX0X</td>
          </tr>
          <tr style={{ background: '#f6f6f6', textAlign: 'center' }}>
            <td style={{ border: '1px solid #999', padding: '6px 4px' }}>货物或应税劳务、服务名称</td>
            <td style={{ border: '1px solid #999', padding: '6px 4px', width: 76 }}>规格型号</td>
            <td style={{ border: '1px solid #999', padding: '6px 4px', width: 56 }}>数量</td>
            <td style={{ border: '1px solid #999', padding: '6px 4px', width: 86 }}>金额</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #999', padding: '7px 6px' }}>医疗服务*住院费（{cardNo}）</td>
            <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'center' }}>—</td>
            <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'center' }}>1</td>
            <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'right' }}>{money(amount)}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #999', padding: '7px 6px', background: '#faf7f7' }}>合计</td>
            <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'center' }}>—</td>
            <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'center' }}>—</td>
            <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'right' }}>¥{money(amount)}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #999', padding: '7px 6px', height: 42, verticalAlign: 'top' }} colSpan={2}>
              价税合计（大写）：{upper(total)}
            </td>
            <td style={{ border: '1px solid #999', padding: '7px 4px', textAlign: 'center' }} colSpan={2}>
              税率 {rate}%　税额 ¥{money(tax)}　合计 ¥{money(total)}
            </td>
          </tr>
        </tbody>
      </table>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginTop: 8, lineHeight: 1.9 }}>
        <span>收款人：收费处01</span>
        <span>复核：黄昕柔</span>
        <span>开票人：李珊</span>
        <span>销售方（章）：</span>
      </div>
      <div style={{ position: 'relative', height: 104 }}>
        <InvoiceSeal />
      </div>
      <div style={{ fontSize: 10, color: '#666', lineHeight: 1.8 }}>本发票为电子发票，可在国家税务总局全国增值税发票查验平台核验。</div>
    </div>
  );
}
