import React from 'react';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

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

  const outerStyle: React.CSSProperties = {
    width: '210mm',
    minHeight: '297mm',
    padding: '15mm 18mm',
    background: '#fff',
    color: '#000',
    margin: '0 auto',
    boxSizing: 'border-box',
    position: 'relative',
    fontFamily: FONT,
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
    width: '12%',
    textAlign: 'center',
    fontWeight: 'normal',
    background: '#f5f5f5',
    whiteSpace: 'nowrap',
  };

  const valueStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'left',
  };

  const thStyle: React.CSSProperties = {
    ...cellStyle,
    textAlign: 'center',
    fontWeight: 'bold',
    background: '#f0f0f0',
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
      <div style={outerStyle}>
        {/* 医院名称 */}
        <div style={{ textAlign: 'center', marginBottom: 4 }} className="no-break-inside">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
            }}
          >
            <Image
              src={nailongEmblem}
              alt="院徽"
              style={{
                width: 67,
                height: 67,
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <div style={{ width: 420 }}>
              <div
                style={{
                  fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#000',
                  letterSpacing: '3px',
                  lineHeight: 1.3,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  display: 'block',
                }}
              >
                奶龙国第一人民医院
              </div>
              <div
                style={{
                  fontFamily: '"Palatino Linotype", Palatino, "Apple Garamond", "ITC Zapf Chancery", "URW Chancery L", "Brush Script MT", "Lucida Calligraphy", "Edwardian Script ITC", cursive',
                  fontSize: 13,
                  fontWeight: 600,
                  fontStyle: 'italic',
                  color: '#000',
                  letterSpacing: '0.5px',
                  lineHeight: 1.3,
                  marginTop: 4,
                  textAlign: 'justify',
                  textAlignLast: 'justify',
                  width: '100%',
                  display: 'block',
                }}
              >
                THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
              </div>
            </div>
          </div>
        </div>

        {/* 标题 + 单号 */}
        <div className="no-break-inside">
          <div
            style={{
              textAlign: 'center',
              fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
              fontSize: 20,
              fontWeight: 'bold',
              color: '#000',
              letterSpacing: '0.15em',
              lineHeight: 1.5,
              marginTop: 8,
              marginBottom: 2,
            }}
          >
            手术费用清单
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: '#000',
              padding: '0 4px',
              marginBottom: 6,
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
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 2, marginBottom: 10 }} className="no-break-inside" />

        {/* 患者信息表格 */}
        <table style={tableStyle}>
          <tbody>
            <tr className="no-break-inside">
              <td style={labelStyle}>姓名</td>
              <td style={valueStyle}>{data.patient || DASH}</td>
              <td style={labelStyle}>性别</td>
              <td style={valueStyle}>{data.gender || DASH}</td>
              <td style={labelStyle}>年龄</td>
              <td style={valueStyle}>{data.age || DASH}岁</td>
              <td style={labelStyle}>科室</td>
              <td style={valueStyle}>{data.dept || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>床号</td>
              <td style={valueStyle}>{data.bedNo || DASH}</td>
              <td style={labelStyle}>住院号</td>
              <td style={valueStyle}>{data.patientNo || DASH}</td>
              <td style={labelStyle}>手术日期</td>
              <td style={valueStyle} colSpan={3}>{formatDate(data.surgeryDate)}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>手术名称</td>
              <td style={{ ...valueStyle, minHeight: 32 }} colSpan={5}>
                {data.surgeryName || DASH}
              </td>
              <td style={labelStyle}>手术级别</td>
              <td style={valueStyle}>{data.surgeryLevel || DASH}</td>
            </tr>
            <tr className="no-break-inside">
              <td style={labelStyle}>麻醉方式</td>
              <td style={valueStyle} colSpan={7}>{data.anesthesiaType || DASH}</td>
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
          <thead>
            <tr className="no-break-inside">
              <th style={{ ...thStyle, width: '6%' }}>序号</th>
              <th style={{ ...thStyle, width: '12%' }}>费用类别</th>
              <th style={{ ...thStyle, width: '28%' }}>项目名称</th>
              <th style={{ ...thStyle, width: '14%' }}>规格/单位</th>
              <th style={{ ...thStyle, width: '10%' }}>数量</th>
              <th style={{ ...thStyle, width: '14%' }}>金额(元)</th>
            </tr>
          </thead>
          <tbody>
            {data.items && data.items.length > 0 ? (
              data.items.map((item, idx) => (
                <tr key={item.id} className="no-break-inside">
                  <td style={{ ...cellStyle, textAlign: 'center' }}>{idx + 1}</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>{item.category}</td>
                  <td style={cellStyle}>{item.name}</td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>
                    {item.spec ? `${item.spec} / ` : ''}{item.unit}
                  </td>
                  <td style={{ ...cellStyle, textAlign: 'center' }}>{item.qty}</td>
                  <td style={{ ...cellStyle, textAlign: 'right' }}>{item.amount.toFixed(2)}</td>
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
              <td colSpan={5} style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold' }}>
                合计（人民币大写）
              </td>
              <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold' }}>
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
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span
                style={{
                  whiteSpace: 'nowrap',
                  fontFamily: FONT,
                  fontSize: FONT_SIZE,
                  color: '#000',
                  fontWeight: 500,
                  flexShrink: 0,
                }}
              >
                收费员签名：
              </span>
              {cashierSigSrc ? (
                <Image
                  src={cashierSigSrc}
                  alt="收费员签名"
                  style={{
                    maxHeight: '32px',
                    height: '32px',
                    width: 'auto',
                    objectFit: 'contain',
                    backgroundColor: 'transparent',
                    display: 'block',
                    flexShrink: 0,
                    marginLeft: '20px',
                  }}
                />
              ) : data.cashier ? (
                <span
                  style={{
                    fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                    fontSize: 22,
                    color: '#000',
                    whiteSpace: 'nowrap',
                    marginLeft: '20px',
                  }}
                >
                  {data.cashier}
                </span>
              ) : null}
            </div>
            <div style={{ fontSize: 11, color: '#000', fontWeight: 400 }}>
              收费日期：{formatDate(data.createdAt)}
            </div>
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
