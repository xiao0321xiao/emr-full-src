import { useEffect, useRef, useState } from 'react';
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

/** 票据监制椭圆章：外粗内细双圈 + 上弧「财政票据监制」+ 中间横排「奶蛙市」+ 下弧「财政部监制」，整章正放不倾斜 */
const MonitorSeal = ({ style }: { style?: React.CSSProperties }) => (
  <svg
    width={164}
    height={88}
    viewBox="0 0 164 88"
    style={{ position: 'absolute', ...style }}
    aria-hidden
  >
    <defs>
      <path id="fiscal-seal-arc-top" d="M 16,44 A 66,24 0 0 1 148,44" fill="none" />
      <path id="fiscal-seal-arc-bottom" d="M 16,44 A 66,33 0 0 0 148,44" fill="none" />
    </defs>
    <ellipse cx="82" cy="44" rx="79" ry="42.5" fill="none" stroke="#c8161d" strokeWidth="3.2" />
    <ellipse cx="82" cy="44" rx="75" ry="38.5" fill="none" stroke="#c8161d" strokeWidth="2.8" />
    <text
      fill="#c8161d"
      fontSize="9.6"
      letterSpacing="2.6"
      fontWeight="600"
      fontFamily='"SimHei","Microsoft YaHei",sans-serif'
    >
      <textPath href="#fiscal-seal-arc-top" startOffset="50%" textAnchor="middle">
        财政票据监制
      </textPath>
    </text>
    <text
      x="82"
      y="53"
      textAnchor="middle"
      fill="#c8161d"
      fontSize="15"
      letterSpacing="2"
      fontWeight="700"
      fontFamily='"SimHei","Microsoft YaHei",sans-serif'
    >
      奶蛙市
    </text>
    <text
      fill="#c8161d"
      fontSize="9.6"
      letterSpacing="2.6"
      fontWeight="600"
      fontFamily='"SimHei","Microsoft YaHei",sans-serif'
    >
      <textPath href="#fiscal-seal-arc-bottom" startOffset="50%" textAnchor="middle">
        财政部监制
      </textPath>
    </text>
  </svg>
);

const SERIF = '"SimSun","Songti SC","STSong",serif';
const GOLD = '#c9a87c';
const LINE = `1px solid ${GOLD}`;
const INK = '#3f3a33';
const BROWN = '#6b4a24';
const TITLE_INK = '#8d3a1e';

/** 设计稿宽度：按此宽度排版后整体缩放到容器宽度，保证与真实票据等比一致 */
const DESIGN_W = 900;

export function MedicalInvoice({ invoice, patientName, payerIdMasked, verifyUrl, patientGender }: InvoiceProps) {
  const rows = invoice.items.length
    ? invoice.items
    : [{ name: '门诊收费', spec: '门诊费用', qty: 1, unit: '次', price: invoice.amount, amount: invoice.amount }];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const half = Math.ceil(rows.length / 2);
  const left = rows.slice(0, half);
  const right = rows.slice(half);
  const bodyRows = Math.max(left.length, right.length, 1);

  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const apply = () => {
      const width = host.clientWidth;
      if (width > 0) setScale(width / DESIGN_W);
    };
    apply();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(apply);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  /* 票面印刷的查验地址：指向本站专门的电子票据查验页（带票据号码），不是站内首页 */
  const verifyLink = (() => {
    try {
      const no = invoice.no ? `?no=${encodeURIComponent(invoice.no)}` : '';
      return `${new URL('.', document.baseURI).origin}${(() => {
        let p = new URL('.', document.baseURI).pathname.replace(/\/$/, '');
        if (/\/patient$/.test(p)) p = p.replace(/\/patient$/, '');
        return p;
      })()}/invoice-verify${no}`;
    } catch {
      return verifyUrl;
    }
  })();

  const cell = (extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '4px 9px',
    fontSize: 15,
    lineHeight: 1.5,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    ...extra,
  });
  const lastCell = (extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '4px 9px',
    fontSize: 15,
    lineHeight: 1.5,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    ...extra,
  });
  const infoLine: React.CSSProperties = { fontSize: 15.5, lineHeight: 1.95, color: '#3b352d', whiteSpace: 'nowrap' };
  const subCell: React.CSSProperties = {
    padding: '5px 9px',
    fontSize: 14,
    lineHeight: 1.5,
    color: '#3b352d',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  };
  const subCellLast: React.CSSProperties = { ...subCell, borderRight: 'none' };

  return (
    <div ref={hostRef} style={{ width: '100%', overflow: 'hidden', background: '#ffffff' }}>
      <div
        style={{
          zoom: scale,
          width: DESIGN_W,
          position: 'relative',
          background: '#ffffff',
          padding: '18px 26px 20px',
          color: INK,
          fontFamily: SERIF,
          boxSizing: 'border-box',
        }}
      >
        {/* 抬头 + 监制章 + 二维码：二维码右上，票面信息压到表格线上方 */}
        <div style={{ position: 'relative', height: 196 }}>
          <div
            style={{
              textAlign: 'center',
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 3,
              color: TITLE_INK,
              fontFamily: SERIF,
              paddingTop: 8,
              lineHeight: 1.25,
            }}
          >
            奶蛙市医疗门诊收费票据（电子）
          </div>
          <MonitorSeal style={{ left: 372, top: -4, zIndex: 2 }} />
          {/* 二维码按实际渲染尺寸栅格化，贴右上角，大小与参考票据一致 */}
          <div style={{ position: 'absolute', right: 10, top: 50, width: 120, height: 120, background: '#ffffff' }}>
            <QRCodeSVG
              /* 二维码只放「查验页 + 票据号码」的短地址：之前把整张票的明细都编码进去，
                 字符数过多导致二维码过密、打印后扫不出来 */
              value={verifyLink || verifyUrl}
              size={120}
              level="M"
              marginSize={2}
              bgColor="#ffffff"
              fgColor="#111111"
              style={{ width: 120, height: 120, display: 'block' }}
            />
          </div>

          {/* 票面基础信息：压到表格线上方，左右两栏，右侧给二维码留位 */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 4, display: 'flex', gap: 10, paddingRight: 142 }}>
            <div style={{ flex: '1 1 0', minWidth: 0 }}>
              <div style={{ ...infoLine, overflow: 'hidden', textOverflow: 'ellipsis' }}>票据代码：{invoice.code}</div>
              <div style={{ ...infoLine, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                交款人统一社会信用代码：{payerIdMasked || '—'}
              </div>
              <div style={infoLine}>交款人：{patientName || '—'}</div>
            </div>
            <div style={{ flex: '0 0 226px' }}>
              <div style={infoLine}>票据号码：{invoice.no}</div>
              <div style={infoLine}>校验码：{invoice.checkCode}</div>
              <div style={infoLine}>开票日期：{invoice.date}</div>
            </div>
          </div>
        </div>

        {/* 收费明细 */}
        <div style={{ marginTop: 0, border: LINE }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed' }}>
            <colgroup>
              <col style={{ width: '20%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '8%' }} />
            </colgroup>
            <thead>
              <tr>
                <td style={cell({ textAlign: 'center', color: BROWN, height: 36, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>项目名称</td>
                <td style={cell({ textAlign: 'center', color: BROWN, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>数量/单位</td>
                <td style={cell({ textAlign: 'center', color: BROWN, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>金额（元）</td>
                <td style={cell({ textAlign: 'center', color: BROWN, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>备注</td>
                <td style={cell({ textAlign: 'center', color: BROWN, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>项目名称</td>
                <td style={cell({ textAlign: 'center', color: BROWN, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>数量/单位</td>
                <td style={cell({ textAlign: 'center', color: BROWN, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>金额（元）</td>
                <td style={lastCell({ textAlign: 'center', color: BROWN, fontSize: 13.5, whiteSpace: 'normal', borderBottom: LINE })}>备注</td>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: bodyRows }).map((_, idx) => {
                const l = left[idx];
                const r = right[idx];
                return (
                  <tr key={idx}>
                    <td style={cell({ height: 28, paddingLeft: 12 })}>{l ? l.spec || l.name : ''}</td>
                    <td style={cell({ textAlign: 'center' })}>{l ? `${l.qty}/${l.unit}` : ''}</td>
                    <td style={cell({ textAlign: 'right' })}>{l ? money(l.amount) : ''}</td>
                    <td style={cell({ fontSize: 11, color: '#6b6257' })}>{l && l.spec ? l.name : ''}</td>
                    <td style={cell({ paddingLeft: 12 })}>{r ? r.spec || r.name : ''}</td>
                    <td style={cell({ textAlign: 'center' })}>{r ? `${r.qty}/${r.unit}` : ''}</td>
                    <td style={cell({ textAlign: 'right' })}>{r ? money(r.amount) : ''}</td>
                    <td style={lastCell({ fontSize: 11, color: '#6b6257' })}>{r && r.spec ? r.name : ''}</td>
                  </tr>
                );
              })}
              <tr>
                <td style={{ height: Math.max(40, 170 - bodyRows * 28) }} colSpan={4} />
                <td style={{ height: Math.max(40, 170 - bodyRows * 28) }} colSpan={4} />
              </tr>
            </tbody>
          </table>
        </div>

        {/* 金额合计 */}
        <div style={{ border: LINE, borderTop: 'none' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed' }}>
            <colgroup>
              <col style={{ width: '64%' }} />
              <col style={{ width: '36%' }} />
            </colgroup>
            <tbody>
              <tr>
                <td style={{ padding: '7px 12px', fontSize: 15.5, color: '#3b352d' }}>
                  金额合计（大写）
                  <span style={{ fontSize: 18.5, fontWeight: 700, letterSpacing: 1.2, marginLeft: 8, color: '#3b352d' }}>
                    {upper(total)}
                  </span>
                </td>
                <td style={{ padding: '7px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <span style={{ fontSize: 15.5, color: '#3b352d' }}>（小写）</span>
                  <span style={{ fontSize: 21, fontWeight: 700, marginLeft: 6 }}>¥{money(total)}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 其他信息 */}
        <div style={{ border: LINE, borderTop: 'none' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed' }}>
            <colgroup>
              <col style={{ width: 34 }} />
              {Array.from({ length: 12 }).map((_, i) => (
                <col key={i} style={{ width: '8.22%' }} />
              ))}
            </colgroup>
            <tbody>
              <tr>
                <td
                  rowSpan={4}
                  style={{
                    writingMode: 'vertical-rl',
                    textAlign: 'center',
                    fontSize: 12,
                    letterSpacing: 2,
                    color: BROWN,
                    padding: '4px 0',
                  }}
                >
                  其他信息
                </td>
                <td style={subCell} colSpan={5}>
                  业务流水号：{invoice.serial}
                </td>
                <td style={subCell} colSpan={4}>
                  门诊号：{invoice.clinicNo}
                </td>
                <td style={subCellLast} colSpan={3}>
                  就诊日期：{invoice.date}
                </td>
              </tr>
              <tr>
                <td style={subCell} colSpan={3}>
                  医疗机构类型：综合医院
                </td>
                <td style={subCell} colSpan={3}>
                  医保类型：全自费
                </td>
                <td style={subCell} colSpan={3}>
                  医保编号：
                </td>
                <td style={subCellLast} colSpan={3}>
                  性别：{patientGender || '—'}
                </td>
              </tr>
              <tr>
                <td style={subCell} colSpan={3}>
                  医保统筹基金支付：0.00
                </td>
                <td style={subCell} colSpan={3}>
                  其他支付：0.00
                </td>
                <td style={subCell} colSpan={3}>
                  个人账户支付：0.00
                </td>
                <td style={subCellLast} colSpan={3}>
                  个人现金支付：{money(total)}
                </td>
              </tr>
              <tr>
                <td style={subCell} colSpan={3}>
                  个人自付：0.00
                </td>
                <td style={subCell} colSpan={3}>
                  个人自费：0.00
                </td>
                <td style={subCellLast} colSpan={6}>
                  备注：
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 落款：字段名用框线金色，填写内容用黑色；整体左移，由收费专用章压住左侧 */}
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 8, fontSize: 15.5, color: '#000' }}>
          <span style={{ flex: '1 1 0', paddingLeft: 60, textAlign: 'left' }}>
            <span style={{ display: 'inline-block', position: 'relative', left: -78, whiteSpace: 'nowrap' }}>
              <span style={{ color: GOLD, marginRight: 10 }}>收款单位（章）：</span>
              <span style={{ color: '#000' }}>奶龙国奶蛙市第一人民医院</span>
            </span>
          </span>
          <span style={{ flex: '0 0 190px' }}>
            <span style={{ color: GOLD }}>复核人：</span>
            <span style={{ color: '#000' }}>微信</span>
          </span>
          <span style={{ flex: '0 0 170px' }}>
            <span style={{ color: GOLD }}>收款人：</span>
            <span style={{ color: '#000' }}>{invoice.payee}</span>
          </span>
        </div>
        <div style={{ marginTop: 9, fontSize: 12, lineHeight: 1.7, color: '#4b463f' }}>
          扫描右上角二维码或登录 {verifyLink} 查验票据真伪并核实电子票据实时状态，票据为真且实时状态与此打印件相同方可作为报销凭证。
        </div>

        {/* 门诊收费专用章 */}
        <img
          src={invoiceChargeSeal}
          alt=""
          style={{
            position: 'absolute',
            left: 0,
            bottom: 20,
            width: 112,
            height: 112,
            objectFit: 'contain',
            mixBlendMode: 'multiply',
            transform: 'rotate(-4deg)',
            opacity: 0.86,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
}

export type { PortalInvoice };
