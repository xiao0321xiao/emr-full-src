type InvoiceItem = { name: string; spec: string; qty: number; price: number; amount: number };

type InvoiceProps = {
  patientName: string;
  cardNo: string;
  dateText: string;
  invoiceNo?: string;
  payee?: string;
  amount?: number;
  items?: InvoiceItem[];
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

const LINE = '1px solid #cdbba6';
const RED = '#c0272d';

/** 财政部监制章：红色椭圆章压在票据标题上 */
const MonitorSeal = ({ style }: { style?: React.CSSProperties }) => (
  <div
    style={{
      position: 'absolute',
      width: 86,
      height: 48,
      borderRadius: '50%',
      border: `1.5px solid ${RED}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: RED,
      opacity: 0.8,
      transform: 'rotate(-6deg)',
      ...style,
    }}
  >
    <div style={{ position: 'absolute', inset: 3, borderRadius: '50%', border: `0.7px solid ${RED}`, opacity: 0.7 }} />
    <div style={{ fontSize: 8, letterSpacing: 0.4, lineHeight: 1.3, textAlign: 'center' }}>
      财政部
      <br />
      监制
    </div>
  </div>
);

/** 收费专用章：红色圆章，环形单位名 + 门诊收费 / 收费专用章 */
const ChargeSeal = ({ style, id }: { style?: React.CSSProperties; id: string }) => {
  const arcId = `charge-arc-${id}`;
  return (
    <svg width={98} height={98} viewBox="0 0 100 100" style={{ position: 'absolute', opacity: 0.72, transform: 'rotate(-8deg)', ...style }}>
      <defs>
        <path id={arcId} d="M 50,50 m -39,0 a 39,39 0 1,1 78,0" fill="none" />
      </defs>
      <circle cx="50" cy="50" r="48" fill="none" stroke={RED} strokeWidth="2.2" />
      <text fill={RED} fontSize="5.8" letterSpacing="0" fontFamily='"SimHei","Microsoft YaHei",sans-serif'>
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">奶龙国奶蛙市第一人民医院</textPath>
      </text>
      <text x="50" y="53" textAnchor="middle" fill={RED} fontSize="8.6" letterSpacing="0.5" fontFamily='"SimHei","Microsoft YaHei",sans-serif'>
        门诊收费
      </text>
      <text x="50" y="65" textAnchor="middle" fill={RED} fontSize="8.6" letterSpacing="0.3" fontFamily='"SimHei","Microsoft YaHei",sans-serif'>
        收费专用章
      </text>
    </svg>
  );
};

/** 二维码（固定点阵） */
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
        width: 52,
        height: 52,
        display: 'grid',
        gridTemplateColumns: 'repeat(21, 1fr)',
        gridTemplateRows: 'repeat(21, 1fr)',
        background: '#fff',
        padding: 1,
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

const defaultItems: InvoiceItem[] = [
  { name: '西药费', spec: '丙戊酸镁缓释片', qty: 96, price: 0, amount: 127.58 },
  { name: '西药费', spec: '盐酸舍曲林片', qty: 60, price: 0, amount: 202 },
  { name: '西药费', spec: '多烯磷脂酰胆碱胶囊', qty: 72, price: 0, amount: 92.88 },
  { name: '西药费', spec: '碳酸锂缓释片', qty: 100, price: 0, amount: 58.6 },
  { name: '西药费', spec: '双环醇片', qty: 54, price: 0, amount: 170.4 },
];

export function MedicalInvoice({ patientName, dateText, invoiceNo, payee, items }: InvoiceProps) {
  const rows = items && items.length ? items : defaultItems;
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const no = invoiceNo || '0350610629';
  const half = Math.ceil(rows.length / 2);
  const left = rows.slice(0, half);
  const right = rows.slice(half);
  const cell = (extra?: React.CSSProperties): React.CSSProperties => ({
    borderRight: LINE,
    padding: '3px 4px',
    fontSize: 9,
    lineHeight: 1.6,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    ...extra,
  });
  const lastCell = (extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '3px 4px',
    fontSize: 9,
    lineHeight: 1.6,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    ...extra,
  });
  return (
    <div style={{ width: '100%', background: '#fff', color: '#231f20', fontFamily: '"SimSun","Songti SC",serif', border: LINE, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'relative', padding: '12px 10px 10px' }}>
        <div style={{ textAlign: 'center', fontSize: 14, letterSpacing: 0.2, color: '#3b3a39', fontFamily: '"SimHei","Microsoft YaHei",sans-serif' }}>
          奶蛙市医疗门诊收费票据（电子）
          <MonitorSeal style={{ left: '50%', top: -9, marginLeft: -39 }} />
        </div>
        <div style={{ position: 'absolute', right: 8, top: 6 }}>
          <QrCode />
        </div>
        <div style={{ display: 'flex', gap: 2, marginTop: 9, paddingRight: 58 }}>
          <div style={{ flex: '1 1 58%', minWidth: 0, fontSize: 8.8, lineHeight: 1.95 }}>
            <div>票据代码：43060126</div>
            <div>交款人统一社会信用代码：431024201*****0111</div>
            <div>交款人：{patientName || '—'}</div>
          </div>
          <div style={{ flex: '0 0 42%', fontSize: 8.8, lineHeight: 1.95 }}>
            <div>票据号码：{no}</div>
            <div>校验码：259e8f</div>
            <div>开票日期：{dateText}</div>
          </div>
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <colgroup>
          <col style={{ width: '22%' }} />
          <col style={{ width: '11%' }} />
          <col style={{ width: '12%' }} />
          <col style={{ width: '5%' }} />
          <col style={{ width: '22%' }} />
          <col style={{ width: '11%' }} />
          <col style={{ width: '12%' }} />
          <col style={{ width: '5%' }} />
        </colgroup>
        <thead>
          <tr style={{ borderTop: LINE, borderBottom: LINE }}>
            <td style={{ ...cell() }}>项目名称</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px' }) }}>数量/单位</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px' }) }}>金额（元）</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 7.6, padding: '3px 0' }) }}>备注</td>
            <td style={{ ...cell() }}>项目名称</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px' }) }}>数量/单位</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px' }) }}>金额（元）</td>
            <td style={lastCell({ textAlign: 'center', fontSize: 7.6, padding: '3px 0' })}>备注</td>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.max(left.length, right.length) }).map((_, idx) => {
            const l = left[idx];
            const r = right[idx];
            const unitOf = (item?: InvoiceItem) => {
              if (!item) return '';
              const unit = item.spec.includes('胶囊') ? '粒' : '片';
              return `${item.qty}/${unit}`;
            };
            return (
              <tr key={idx} style={{ borderBottom: LINE }}>
                <td style={cell()}>{l ? l.spec || l.name : ''}</td>
                <td style={{ ...cell(), textAlign: 'center' }}>{unitOf(l)}</td>
                <td style={{ ...cell(), textAlign: 'right' }}>{l ? money(l.amount) : ''}</td>
                <td style={cell({ padding: '3px 1px' })} />
                <td style={cell()}>{r ? r.spec || r.name : ''}</td>
                <td style={{ ...cell(), textAlign: 'center' }}>{unitOf(r)}</td>
                <td style={{ ...cell(), textAlign: 'right' }}>{r ? money(r.amount) : ''}</td>
                <td style={lastCell({ padding: '3px 1px' })} />
              </tr>
            );
          })}
        </tbody>
      </table>

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', borderTop: LINE }}>
        <colgroup>
          {Array.from({ length: 12 }).map((_, i) => (
            <col key={i} style={{ width: '8.3333%' }} />
          ))}
        </colgroup>
        <tbody>
          <tr style={{ borderBottom: LINE }}>
            <td style={{ ...cell({ fontSize: 8, padding: '3px 2px' }), borderRight: LINE }} colSpan={7}>
              金额合计（大写）{upper(total)}
            </td>
            <td style={{ ...lastCell({ fontSize: 8.6 }), textAlign: 'right' }} colSpan={5}>
              （小写） ¥ {money(total)}
            </td>
          </tr>
          <tr style={{ borderBottom: LINE }}>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={5}>业务流水号：OP288579332026121608</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={4}>门诊号：0021434202</td>
            <td style={lastCell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>就诊日期：{dateText.replace(/年|月/g, '-').replace('日', '')}</td>
          </tr>
          <tr style={{ borderBottom: LINE }}>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={4}>医疗机构类型：综合医院</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>医保类型：全自费</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={2}>医保编号：</td>
            <td style={lastCell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>性别：男</td>
          </tr>
          <tr style={{ borderBottom: LINE }}>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>医保统筹基金支付：0.00</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>其他支付：0.00</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>个人账户支付：0.00</td>
            <td style={lastCell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>个人现金支付：{money(total)}</td>
          </tr>
          <tr style={{ borderBottom: LINE }}>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>个人自付：0.00</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>个人自费：0.00</td>
            <td style={lastCell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={6}>备注：</td>
          </tr>
        </tbody>
      </table>

      <div style={{ padding: '8px 10px 10px', fontSize: 9, color: '#3b3a39', minHeight: 92 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>医疗机构：奶龙国奶蛙市第一人民医院</span>
          <span>复核人：微信</span>
          <span>收款人：{payee || 'WX'}</span>
        </div>
        <div style={{ marginTop: 8, fontSize: 7.4, color: '#5c5852', lineHeight: 1.65 }}>
          扫描右上角二维码或登录 https://dzpj.czt.hunan.gov.cn 查验票据真伪并核实电子票据实时状态，票据为真且实时状态与此打印件相同方可作为报销凭证。
        </div>
      </div>

      <ChargeSeal id="medical" style={{ left: 2, bottom: 8 }} />
    </div>
  );
}

export type { InvoiceItem };
