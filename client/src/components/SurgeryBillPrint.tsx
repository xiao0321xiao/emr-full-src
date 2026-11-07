import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';

import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { PrintSignatureColumn } from '@client/src/components/print/PrintSignatureColumn';
import '@client/src/components/a4-stacking.css';

export interface BillDetailItem {
  id: string;
  category: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  price: number;
  amount: number;
}

export interface SurgeryBillData {
  id: string;
  billNo: string;
  patient: string;
  gender: string;
  age: number | string;
  dept: string;
  bedNo: string;
  patientNo: string;
  surgeryName: string;
  surgeryDate: string;
  surgeryLevel: string;
  anesthesiaType: string;
  ward?: string;
  admissionDate?: string;
  items: BillDetailItem[];
  total: number;
  status: 'pending' | 'paid';
  cashier?: string;
  createdAt: string;
}

interface SurgeryBillPrintProps {
  data: SurgeryBillData;
  embedded?: boolean;
  className?: string;
}

const DASH = '—';

// 数字转人民币大写
const numToChinese = (num: number): string => {
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const unitsInt = ['', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿'];
  if (!num || num === 0) return '零元整';
  const rounded = Math.round(num * 100) / 100;
  const intPart = Math.floor(rounded);
  const decPart = Math.round((rounded - intPart) * 100);
  let intStr = '';
  if (intPart === 0) {
    intStr = '零';
  } else {
    const intChars = String(intPart).split('');
    const len = intChars.length;
    let zeroFlag = false;
    for (let i = 0; i < len; i += 1) {
      const d = Number(intChars[i]);
      const pos = len - 1 - i;
      if (d === 0) {
        zeroFlag = true;
        if (pos === 4) intStr += '万';
        if (pos === 8) intStr += '亿';
      } else {
        if (zeroFlag) {
          intStr += '零';
          zeroFlag = false;
        }
        intStr += digits[d] + unitsInt[pos];
      }
    }
    intStr = intStr.replace(/零+/g, '零');
    intStr = intStr.replace(/零万/g, '万');
    intStr = intStr.replace(/零亿/g, '亿');
    intStr = intStr.replace(/亿万/g, '亿');
    if (intStr.endsWith('零')) intStr = intStr.slice(0, -1);
  }
  let result = `${intStr}元`;
  if (decPart === 0) {
    result += '整';
  } else {
    const jiao = Math.floor(decPart / 10);
    const fen = decPart % 10;
    if (jiao > 0) result += `${digits[jiao]}角`;
    else if (intPart > 0) result += '零';
    if (fen > 0) result += `${digits[fen]}分`;
  }
  return result;
};

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// 简易 SVG 二维码生成（伪二维码图案）
const QrCodeSvg: React.FC<{ size?: number; content: string }> = ({ size = 120, content }) => {
  // 用 content 字符串生成伪随机的 21x21 矩阵
  const gridSize = 21;
  const cells: boolean[] = [];
  // 简单哈希函数
  let hash = 0;
  for (let i = 0; i < content.length; i += 1) {
    hash = ((hash << 5) - hash) + content.charCodeAt(i);
    hash |= 0;
  }
  for (let i = 0; i < gridSize * gridSize; i += 1) {
    // 伪随机：根据 hash 和位置决定
    const v = Math.abs(((hash * (i + 1) * 31) % 100));
    cells.push(v > 45);
  }
  // 三个角定位方块（标准二维码特征）
  const setFinder = (row: number, col: number): void => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const idx = (row + r) * gridSize + (col + c);
        const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[idx] = isOuter || isInner;
      }
    }
  };
  setFinder(0, 0);
  setFinder(0, gridSize - 7);
  setFinder(gridSize - 7, 0);

  const cellSize = size / gridSize;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} xmlns="http://www.w3.org/2000/svg">
      <rect width={size} height={size} fill="#fff" />
      {cells.map((filled, i) => {
        if (!filled) return null;
        const r = Math.floor(i / gridSize);
        const c = i % gridSize;
        return (
          <rect
            key={i}
            x={c * cellSize}
            y={r * cellSize}
            width={cellSize}
            height={cellSize}
            fill="#000"
          />
        );
      })}
    </svg>
  );
};

const SurgeryBillPrint: React.FC<SurgeryBillPrintProps> = ({
  data,
  className = '',
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 12;
  const LINE_HEIGHT = 1.6;

  // 纸张容器样式由 a4-paper padding-consent 类提供（见 a4-stacking.css）
  // 此处仅保留内容级字号/行高覆盖（费用清单为 12px/1.6，比通用 a4-paper 紧凑）
  const paperContentStyle: React.CSSProperties = {
    fontSize: FONT_SIZE,
    lineHeight: LINE_HEIGHT,
    margin: '0 auto',
  };

  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: FONT_SIZE,
    fontFamily: FONT,
    lineHeight: LINE_HEIGHT,
    color: '#000',
  };

  const cellStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 8px',
    verticalAlign: 'middle',
    fontSize: FONT_SIZE,
  };

  const labelStyle: React.CSSProperties = {
    ...cellStyle,
    width: '9%',
    textAlign: 'center',
    fontWeight: 'normal',
    background: '#f5f5f5',
    whiteSpace: 'nowrap',
  };

  const valueStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'left',
    whiteSpace: 'nowrap',
  };

  const thStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'center',
    fontWeight: 'bold',
    background: '#f0f0f0',
    whiteSpace: 'nowrap',
  };

  const total = data.total ?? data.items?.reduce((s, it) => s + it.amount, 0) ?? 0;
  const totalChinese = numToChinese(total);
  const qrContent = `pay://surgery-bill/${data.id}?amount=${total.toFixed(2)}`;
  const cashierSigSrc = data.cashier ? getSignatureByName(data.cashier, 'doctor') : '';

  const get = (v: string | number | undefined): string => {
    if (v === undefined || v === null || v === '') return DASH;
    return String(v);
  };

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div className="a4-paper padding-consent" style={paperContentStyle}>
        <PrintDocumentHeader
          title="手术费用清单"
          hospitalEnName="THE FIRST PEOPLE'S HOSPITAL OF NAILONG"
          cnFontSize={24}
          enFontSize={13}
          cnLetterSpacing="2px"
          enLetterSpacing="0.5px"
          titleFontSize={20}
          titleLetterSpacing="0.15em"
          hospitalBlockWidth={420}
          showDivider={true}
          dividerWidth="3px"
          titleMarginBottom={2}
        />

        {/* 单号与状态（横线下） */}
        <div style={{ padding: '0 4px', marginBottom: 10 }} className="no-break-inside">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12.5,
              fontFamily: FONT,
              color: '#000',
              whiteSpace: 'nowrap',
            }}
          >
            <span>单号：{data.billNo || data.id}</span>
            <span>
              状态：
              {data.status === 'paid' ? (
                <span style={{ color: '#38a169', fontWeight: 'bold' }}>已缴费</span>
              ) : (
                <span style={{ color: '#dd6b20', fontWeight: 'bold' }}>待缴费</span>
              )}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 10.5,
              fontFamily: "'Palatino', 'Book Antiqua', Georgia, serif",
              fontStyle: 'italic',
              color: '#000',
              marginTop: 2,
              whiteSpace: 'nowrap',
            }}
          >
            <span>Bill No.: {data.billNo || data.id}</span>
            <span>
              Status:{' '}
              {data.status === 'paid' ? (
                <span style={{ color: '#38a169', fontWeight: 'bold' }}>PAID</span>
              ) : (
                <span style={{ color: '#dd6b20', fontWeight: 'bold' }}>PENDING</span>
              )}
            </span>
          </div>
        </div>

        {/* 患者信息条（两行分散对齐） */}
        <div
          style={{
            marginBottom: 10,
            fontFamily: FONT,
            fontSize: FONT_SIZE,
            color: '#000',
            lineHeight: 1.8,
          }}
          className="no-break-inside"
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              marginBottom: 2,
              gap: 10,
            }}
          >
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>姓名：</b>{get(data.patient)}</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>性别：</b>{get(data.gender)}</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>年龄：</b>{get(data.age)}岁</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>科室：</b>{get(data.dept)}</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>病区：</b>{get(data.ward)}</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>床号：{get(data.bedNo)}</b></span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              gap: 10,
            }}
          >
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>住院号：</b>{get(data.patientNo)}</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>入院日期：</b>{formatDate(data.admissionDate) || DASH}</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>手术日期：</b>{formatDate(data.surgeryDate)}</span>
            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><b>手术级别：</b>{get(data.surgeryLevel)}</span>
          </div>
        </div>

        {/* 手术名称 & 麻醉方式 */}
        <table style={tableStyle}>
          <colgroup>
            <col style={{ width: '12%' }} />
            <col style={{ width: '70%' }} />
            <col style={{ width: '9%' }} />
            <col style={{ width: '9%' }} />
          </colgroup>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>手术名称</td>
              <td style={{ ...valueStyle, whiteSpace: 'normal', wordBreak: 'break-all' }}>
                {data.surgeryName || DASH}
              </td>
              <td style={labelStyle}>手术级别</td>
              <td style={valueStyle}>{get(data.surgeryLevel)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉方式</td>
              <td style={{ ...valueStyle, whiteSpace: 'normal', wordBreak: 'break-all' }} colSpan={3}>
                {data.anesthesiaType || DASH}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 费用明细标题 */}
        <div
          style={{
            fontFamily: FONT,
            fontSize: 14,
            fontWeight: 'bold',
            color: '#000',
            marginTop: 12,
            marginBottom: 6,
            paddingLeft: 6,
            borderLeft: '3px solid #000',
          }}
          className="no-break-inside"
        >
          费用明细
        </div>

        {/* 费用明细表 */}
        <table style={tableStyle}>
          <colgroup>
            <col style={{ width: '7%' }} />
            <col style={{ width: '12%' }} />
            <col style={{ width: '33%' }} />
            <col style={{ width: '18%' }} />
            <col style={{ width: '8%' }} />
            <col style={{ width: '22%' }} />
          </colgroup>
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thStyle, width: '7%', whiteSpace: 'nowrap', writingMode: 'horizontal-tb' }}>序号</th>
              <th style={{ ...thStyle, width: '12%' }}>费用类别</th>
              <th style={{ ...thStyle, width: '33%' }}>项目名称</th>
              <th style={{ ...thStyle, width: '18%' }}>规格/单位</th>
              <th style={{ ...thStyle, width: '8%' }}>数量</th>
              <th style={{ ...thStyle, width: '22%' }}>金额(元)</th>
            </tr>
          </thead>
          <tbody>
            {data.items && data.items.length > 0 ? (
              data.items.map((item, idx) => (
                <tr key={item.id} className="no-break-inside">
                  <td style={{ ...cellStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>{idx + 1}</td>
                  <td style={{ ...cellStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>{item.category}</td>
                  <td style={{ ...cellStyle, wordBreak: 'break-all', overflowWrap: 'break-word' }}>{item.name}</td>
                  <td style={{ ...cellStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>
                    {item.spec ? `${item.spec} / ` : ''}{item.unit}
                  </td>
                  <td style={{ ...cellStyle, textAlign: 'center', whiteSpace: 'nowrap' }}>{item.qty}</td>
                  <td style={{ ...cellStyle, textAlign: 'right', paddingRight: '12px', whiteSpace: 'nowrap' }}>{item.amount.toFixed(2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ ...cellStyle, textAlign: 'center', padding: '20px 0', color: '#999' }}>
                  暂无费用明细
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="no-break-inside">
              <td colSpan={5} style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold', paddingRight: '12px' }}>
                合计（人民币大写）
              </td>
              <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold', paddingRight: '12px' }}>
                ¥ {total.toFixed(2)}
              </td>
            </tr>
            <tr className="no-break-inside">
              <td colSpan={6} style={{ ...cellStyle, textAlign: 'left', fontWeight: 'bold', padding: '8px 10px' }}>
                大写金额：{totalChinese}
              </td>
            </tr>
          </tfoot>
        </table>

        {/* 底部区：签名 + 扫码缴费 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: 20,
            gap: 20,
          }}
          className="no-break-inside"
        >
          {/* 左侧：签名区 */}
          <div style={{ flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <PrintSignatureColumn
              signLabel="收费员"
              name={data.cashier || ''}
              sigSrc={cashierSigSrc || ''}
              dateValue={formatDate(data.createdAt)}
              dateLabel="收费日期"
              fontFamily={FONT}
              fontSize={FONT_SIZE}
            />
          </div>

          {/* 右侧：扫码缴费区 */}
          <div
            style={{
              width: 160,
              border: '1px solid #ccc',
              padding: '8px 10px',
              textAlign: 'center',
              background: '#fff',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 'bold', marginBottom: 4, color: '#000' }}>
              扫码缴费
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
              <QrCodeSvg size={110} content={qrContent} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 'bold', color: '#c53030', marginBottom: 2 }}>
              ¥ {total.toFixed(2)}
            </div>
            <div style={{ fontSize: 10, color: '#666', lineHeight: 1.4 }}>
              微信 / 支付宝扫码支付
            </div>
          </div>
        </div>

        {/* 医院收费专用章（右下角盖章效果）—— 5cm 直径 */}
        <div
          style={{
            position: 'absolute',
            right: '25mm',
            bottom: '40mm',
            width: '50mm',
            height: '50mm',
            borderRadius: '50%',
            border: '3px solid #c53030',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0.75,
            transform: 'rotate(-15deg)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
          className="stamp"
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                color: '#c53030',
                fontSize: '5mm',
                fontWeight: 'bold',
                lineHeight: 1.3,
                letterSpacing: '0.05em',
              }}
            >
              奶龙国第一
            </div>
            <div
              style={{
                color: '#c53030',
                fontSize: '5mm',
                fontWeight: 'bold',
                lineHeight: 1.3,
                letterSpacing: '0.05em',
              }}
            >
              人民医院
            </div>
            <div
              style={{
                color: '#c53030',
                fontSize: '4.5mm',
                fontWeight: 'bold',
                marginTop: '1mm',
                letterSpacing: '0.1em',
              }}
            >
              收费专用章
            </div>
          </div>
        </div>

        {/* 底部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 40 }} className="no-break-inside" />

      </div>
    </div>
  );
};

export default SurgeryBillPrint;
