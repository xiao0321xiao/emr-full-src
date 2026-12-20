type InvoiceProps = {
  patientName: string;
  cardNo: string;
  dateText: string;
  invoiceNo?: string;
  payee?: string;
  amount?: number;
  items?: { name: string; spec: string; qty: number; price: number; amount: number }[];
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

/** 财政票据监制章：红色椭圆章 + 环形文字 + 中间五角星 */
const SealMark = ({ style }: { style?: React.CSSProperties }) => (
  <div
    style={{
      position: 'absolute',
      width: 96,
      height: 68,
      borderRadius: '50%',
      border: '1.6px solid #d13b32',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#d13b32',
      opacity: 0.9,
      transform: 'rotate(-8deg)',
      ...style,
    }}
  >
    <div style={{ position: 'absolute', inset: 3, borderRadius: '50%', border: '0.8px solid #d13b32' }} />
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.15 }}>
      <span style={{ fontSize: 7.5, letterSpacing: 0.6 }}>奶蛙市财政局</span>
      <span style={{ fontSize: 13, lineHeight: 1 }}>★</span>
      <span style={{ fontSize: 7.5, letterSpacing: 0.6 }}>票据监制章</span>
    </div>
  </div>
);

/** 收款单位财务专用章：红色圆章 */
const InvoiceSeal = ({ style }: { style?: React.CSSProperties }) => (
  <div
    style={{
      position: 'absolute',
      width: 84,
      height: 84,
      borderRadius: '50%',
      border: '2px solid #d13b32',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#d13b32',
      background: 'rgba(255,255,255,0.35)',
      opacity: 0.92,
      ...style,
    }}
  >
    <div style={{ fontSize: 6.6, letterSpacing: 0.2, textAlign: 'center', lineHeight: 1.2 }}>
      奶龙国奶蛙市
      <br />
      第一人民医院
    </div>
    <div style={{ fontSize: 13, lineHeight: 1, margin: '1px 0' }}>★</div>
    <div style={{ fontSize: 7 }}>收费专用章</div>
  </div>
);

/** 左上角二维码（固定点阵，避免随机抖动） */
const QrCode = () => {
  const cells: boolean[] = [];
  let seed = 20261216;
  for (let i = 0; i < 441; i += 1) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    cells.push(seed % 100 > 47);
  }
  const isFinder = (r: number, c: number) => {
    const inBox = (r0: number, c0: number) => r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7;
    return inBox(0, 0) || inBox(0, 14) || inBox(14, 0);
  };
  return (
    <div
      style={{
        width: 54,
        height: 54,
        display: 'grid',
        gridTemplateColumns: 'repeat(21, 1fr)',
        gridTemplateRows: 'repeat(21, 1fr)',
        background: '#fff',
        border: '1px solid #ddd',
        padding: 2,
      }}
    >
      {cells.map((on, i) => {
        const r = Math.floor(i / 21);
        const c = i % 21;
        let filled = on;
        if (isFinder(r, c)) {
          const r0 = r < 7 ? 0 : r >= 14 ? 14 : 7;
          const c0 = c < 7 ? 0 : c >= 14 ? 14 : 7;
          const dr = r - r0;
          const dc = c - c0;
          filled = dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
        }
        return <div key={i} style={{ background: filled ? '#111' : '#fff' }} />;
      })}
    </div>
  );
};

export function MedicalInvoice({ patientName, cardNo, dateText, invoiceNo, payee, items }: InvoiceProps) {
  const rows =
    items && items.length
      ? items
      : [
          { name: '门诊诊察费', spec: '普通门诊', qty: 1, price: 50, amount: 50 },
          { name: '心理测评（量表）', spec: 'SCL-90', qty: 1, price: 60, amount: 60 },
          { name: '检验费', spec: '血常规', qty: 1, price: 25, amount: 25 },
          { name: '西药费', spec: '草酸艾司西酞普兰片', qty: 2, price: 32.5, amount: 65 },
        ];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const no = invoiceNo || '00350610629';
  const width = { width: '100%' };
  return (
    <div
      style={{
        width: '100%',
        background: '#fff',
        color: '#1a1a1a',
        fontFamily: '"SimSun","Songti SC",serif',
        padding: '10px 12px 10px',
        border: '1px solid #e2c9c6',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <QrCode />
        <div style={{ flex: 1, textAlign: 'center', position: 'relative', paddingTop: 2 }}>
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 1, color: '#c0392b', fontFamily: '"SimHei","Microsoft YaHei",sans-serif' }}>
            湖南省医疗门诊收费票据（电子）
          </div>
          <div style={{ fontSize: 8.5, color: '#c0392b', letterSpacing: 3, marginTop: 2 }}>湖南省财政厅监制</div>
          <div style={{ position: 'absolute', right: -4, top: -2 }}>
            <SealMark style={{ width: 76, height: 54 }} />
          </div>
        </div>
        <div style={{ width: 54, textAlign: 'right', fontSize: 7.5, color: '#8a8a8a', lineHeight: 1.5, paddingTop: 2 }}>
          票据代码
          <br />
          43060226
        </div>
      </div>

      <div style={{ marginTop: 6, borderTop: '1px solid #c0392b', paddingTop: 4, fontSize: 10.5, lineHeight: 1.7 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>交款人：{patientName || '—'}</span>
          <span>票据号码：{no}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>交款人统一社会信用代码：—</span>
          <span>开票日期：{dateText}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>就诊卡号：{cardNo || '—'}</span>
          <span>业务流水号：{no.slice(-8)}</span>
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, marginTop: 4 }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid #c0392b', padding: '3px 2px', fontWeight: 400 }}>项目名称</th>
            <th style={{ border: '1px solid #c0392b', padding: '3px 2px', fontWeight: 400 }}>规格</th>
            <th style={{ border: '1px solid #c0392b', padding: '3px 2px', fontWeight: 400, width: 30 }}>数量</th>
            <th style={{ border: '1px solid #c0392b', padding: '3px 2px', fontWeight: 400, width: 42 }}>单价</th>
            <th style={{ border: '1px solid #c0392b', padding: '3px 2px', fontWeight: 400, width: 52 }}>金额</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={`${row.name}-${idx}`}>
              <td style={{ border: '1px solid #c0392b', padding: '3px 3px' }}>{row.name}</td>
              <td style={{ border: '1px solid #c0392b', padding: '3px 3px' }}>{row.spec}</td>
              <td style={{ border: '1px solid #c0392b', padding: '3px 2px', textAlign: 'center' }}>{row.qty}</td>
              <td style={{ border: '1px solid #c0392b', padding: '3px 2px', textAlign: 'right' }}>{money(row.price)}</td>
              <td style={{ border: '1px solid #c0392b', padding: '3px 2px', textAlign: 'right' }}>{money(row.amount)}</td>
            </tr>
          ))}
          <tr>
            <td style={{ border: '1px solid #c0392b', padding: '3px 3px', fontSize: 9.5 }} colSpan={2}>
              合计（大写）：{upper(total)}
            </td>
            <td style={{ border: '1px solid #c0392b', padding: '3px 2px', textAlign: 'center' }} colSpan={2}>
              小写
            </td>
            <td style={{ border: '1px solid #c0392b', padding: '3px 2px', textAlign: 'right', fontWeight: 700 }}>¥{money(total)}</td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: 5, fontSize: 9.5, lineHeight: 1.75, color: '#333' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>医保统筹基金支付：0.00</span>
          <span>个人账户支付：0.00</span>
          <span>个人现金支付：{money(total)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>其他支付：0.00</span>
          <span>减免金额：0.00</span>
          <span>应缴金额：{money(total)}</span>
        </div>
      </div>

      <div style={{ marginTop: 4, fontSize: 9, color: '#333', lineHeight: 1.7, position: 'relative' }}>
        <div>收款单位：奶龙国奶蛙市第一人民医院</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>收款人：{payee || '微信'}</span>
          <span>复核人：黄昕柔</span>
          <span>开票人：李珊</span>
        </div>
        <div style={{ marginTop: 2, color: '#8a8a8a', fontSize: 8.5 }}>
          注：本票据为财政电子票据，可在湖南省财政电子票据查验平台核验真伪，报销以原件为准。
        </div>
      </div>
      <div style={{ position: 'absolute', right: 8, bottom: 6 }}>
        <InvoiceSeal style={{ position: 'relative', right: 'auto', bottom: 'auto', opacity: 0.85 }} />
      </div>
      <div style={{ height: 34 }} />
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
      <div style={{ textAlign: 'center', fontSize: 21, fontWeight: 700, letterSpacing: 6 }}>奶蛙市增值税普通发票</div>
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
        <InvoiceSeal style={{ right: 4, bottom: 4, width: 100, height: 100 }} />
      </div>
      <div style={{ fontSize: 10, color: '#666', lineHeight: 1.8 }}>本发票为电子发票，可在国家税务总局全国增值税发票查验平台核验。</div>
    </div>
  );
}
