import { QRCodeSVG } from 'qrcode.react';
import invoiceChargeSeal from '@client/src/assets/patient-portal/invoice-charge-seal.png';
import type { PortalInvoice } from './invoice-builder';

type InvoiceProps = {
  invoice: PortalInvoice;
  /** 交款人姓名 */
  patientName?: string;
  /** 交款人身份证号（脱敏后展示） */
  payerIdMasked?: string;
  /** 票据查验地址（本系统自建查验路由） */
  verifyUrl: string;
  /** 就诊人性别 */
  patientGender?: string;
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

const LINE = '1px solid #c2a377';
const RED = '#c8272c';
const INK = '#2f2b28';

/** 票据监制椭圆章：外圈双线椭圆 + 弧排「奶蛙市医疗门诊收费票据监制」+ 居中「财政部监制」 */
const MonitorSeal = ({ style }: { style?: React.CSSProperties }) => (
  <svg
    width={116}
    height={68}
    viewBox="0 0 116 68"
    style={{ position: 'absolute', opacity: 0.9, ...style }}
  >
    <defs>
      <path id="invoice-monitor-arc" d="M 13,44 A 45,28 0 0 1 103,44" fill="none" />
    </defs>
    <ellipse cx="58" cy="34" rx="55" ry="32" fill="none" stroke={RED} strokeWidth="1.6" />
    <ellipse cx="58" cy="34" rx="51.4" ry="28.6" fill="none" stroke={RED} strokeWidth="0.7" opacity="0.9" />
    <text
      fill={RED}
      fontSize="8.4"
      letterSpacing="0.7"
      fontFamily='"SimHei","Microsoft YaHei",sans-serif'
    >
      <textPath href="#invoice-monitor-arc" startOffset="50%" textAnchor="middle">
        奶蛙市医疗门诊收费票据监制
      </textPath>
    </text>
    <text
      x="58"
      y="40"
      textAnchor="middle"
      fill={RED}
      fontSize="8.6"
      letterSpacing="1.6"
      fontFamily='"SimHei","Microsoft YaHei",sans-serif'
    >
      财政部监制
    </text>
  </svg>
);

export function MedicalInvoice({ invoice, patientName, payerIdMasked, verifyUrl, patientGender }: InvoiceProps) {
  const rows = invoice.items.length ? invoice.items : [{ name: '门诊收费', spec: '门诊费用', qty: 1, unit: '次', price: invoice.amount, amount: invoice.amount }];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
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
  const verifyHost = (() => {
    try {
      return window.location.host;
    } catch {
      return '';
    }
  })();
  return (
    <div style={{ width: '100%', background: '#fff', color: INK, fontFamily: '"SimSun","Songti SC",serif', border: LINE, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'relative', padding: '14px 10px 10px' }}>
        <div
          style={{
            textAlign: 'center',
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: 3,
            color: '#8d3a1e',
            fontFamily: '"SimSun","Songti SC",serif',
            position: 'relative',
          }}
        >
          <span style={{ position: 'relative', zIndex: 2 }}>奶蛙市医疗门诊收费票据（电子）</span>
          <MonitorSeal style={{ left: '50%', top: -15, marginLeft: 6, zIndex: 1, transform: 'rotate(-6deg) scale(0.92)' }} />
        </div>
        <div style={{ display: 'flex', gap: 3, marginTop: 8 }}>
          <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'hidden', fontSize: 8.8, lineHeight: 1.95 }}>
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>票据代码：{invoice.code}</div>
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>交款人统一社会信用代码：{payerIdMasked || '—'}</div>
            <div>交款人：{patientName || '—'}</div>
          </div>
          <div style={{ flex: '0 0 122px', minWidth: 0, fontSize: 8.8, lineHeight: 1.95 }}>
            <div style={{ whiteSpace: 'nowrap' }}>票据号码：{invoice.no}</div>
            <div>校验码：{invoice.checkCode}</div>
            <div>开票日期：{invoice.date}</div>
          </div>
          <div style={{ flex: '0 0 62px', background: '#fff', padding: 1, alignSelf: 'flex-start' }}>
            <QRCodeSVG value={verifyUrl} size={60} level="M" bgColor="#ffffff" fgColor="#111111" />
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
          <tr style={{ borderTop: LINE, borderBottom: LINE, background: '#faf6ee' }}>
            <td style={{ ...cell({ textAlign: 'center', color: '#6a4a22' }) }}>项目名称</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px', color: '#6a4a22' }) }}>数量/单位</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px', color: '#6a4a22' }) }}>金额（元）</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 7.6, padding: '3px 0', color: '#6a4a22' }) }}>备注</td>
            <td style={{ ...cell({ textAlign: 'center', color: '#6a4a22' }) }}>项目名称</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px', color: '#6a4a22' }) }}>数量/单位</td>
            <td style={{ ...cell({ textAlign: 'center', fontSize: 8, padding: '3px 1px', color: '#6a4a22' }) }}>金额（元）</td>
            <td style={lastCell({ textAlign: 'center', fontSize: 7.6, padding: '3px 0', color: '#6a4a22' })}>备注</td>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.max(left.length, right.length) }).map((_, idx) => {
            const l = left[idx];
            const r = right[idx];
            const specOf = (item?: typeof rows[number]) => {
              if (!item) return '';
              return item.spec || item.name;
            };
            return (
              <tr key={idx}>
                <td style={cell()}>{specOf(l)}</td>
                <td style={{ ...cell(), textAlign: 'center' }}>{l ? `${l.qty}/${l.unit}` : ''}</td>
                <td style={{ ...cell(), textAlign: 'right' }}>{l ? money(l.amount) : ''}</td>
                <td style={cell({ padding: '3px 1px' })} />
                <td style={cell()}>{specOf(r)}</td>
                <td style={{ ...cell(), textAlign: 'center' }}>{r ? `${r.qty}/${r.unit}` : ''}</td>
                <td style={{ ...cell(), textAlign: 'right' }}>{r ? money(r.amount) : ''}</td>
                <td style={lastCell({ padding: '3px 1px' })} />
              </tr>
            );
          })}
          <tr>
            <td style={{ ...cell({ height: 104 }) }} colSpan={4} />
            <td style={{ ...lastCell({ height: 104 }) }} colSpan={4} />
          </tr>
        </tbody>
      </table>

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', borderTop: LINE }}>
        <colgroup>
          <col style={{ width: '58%' }} />
          <col style={{ width: '42%' }} />
        </colgroup>
        <tbody>
          <tr style={{ borderBottom: LINE }}>
            <td style={{ ...cell({ fontSize: 8.2, padding: '3px 4px' }), borderRight: LINE }}>金额合计（大写）{upper(total)}</td>
            <td style={lastCell({ fontSize: 8.8, padding: '3px 6px', textAlign: 'right' })}>（小写） ¥{money(total)}</td>
          </tr>
        </tbody>
      </table>

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <colgroup>
          <col style={{ width: '2.6%' }} />
          {Array.from({ length: 12 }).map((_, i) => (
            <col key={i} style={{ width: '8.1166%' }} />
          ))}
        </colgroup>
        <tbody>
          <tr style={{ borderBottom: LINE }}>
            <td
              rowSpan={4}
              style={{
                borderRight: LINE,
                writingMode: 'vertical-rl',
                textAlign: 'center',
                fontSize: 7.2,
                letterSpacing: 1,
                color: '#6a4a22',
                padding: '2px 0',
              }}
            >
              其他信息
            </td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={5}>业务流水号：{invoice.serial}</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={4}>门诊号：{invoice.clinicNo}</td>
            <td style={lastCell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>就诊日期：{invoice.date}</td>
          </tr>
          <tr style={{ borderBottom: LINE }}>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={4}>医疗机构类型：综合医院</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>医保类型：全自费</td>
            <td style={cell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={2}>医保编号：</td>
            <td style={lastCell({ fontSize: 8.2, padding: '3px 3px' })} colSpan={3}>性别：{patientGender || '—'}</td>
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

      <div style={{ padding: '8px 10px 10px', fontSize: 9, color: '#3b3a39', minHeight: 96, position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>医疗机构：奶龙国奶蛙市第一人民医院</span>
          <span>复核人：微信</span>
          <span>收款人：{invoice.payee}</span>
        </div>
        <div style={{ marginTop: 8, fontSize: 7.4, color: '#5c5852', lineHeight: 1.65 }}>
          扫描右上角二维码或登录 {verifyHost}
          {' '}查验票据真伪并核实电子票据实时状态，票据为真且实时状态与此打印件相同方可作为报销凭证。
        </div>
      </div>

      {/* 门诊收费专用章：直接用医院提供的电子章图片，multiply 混合让白底融进票据 */}
      <img
        src={invoiceChargeSeal}
        alt=""
        style={{
          position: 'absolute',
          left: 2,
          bottom: 30,
          width: 78,
          height: 78,
          objectFit: 'contain',
          mixBlendMode: 'multiply',
          transform: 'rotate(-3deg)',
          opacity: 0.92,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}

export type { PortalInvoice };
