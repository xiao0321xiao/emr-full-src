import React from 'react';
import { Image } from '@client/src/components/ui/image';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

export interface DispenseFormDrugItem {
  name: string;
  spec: string;
  quantity: number;
  unit: string;
  usage: string;
}

export interface DispenseFormData {
  patientName: string;
  patientNo: string;
  gender?: string;
  age?: string;
  department: string;
  doctor?: string;
  prescriptionNo: string;
  dispenseDate: string;
  dispenseType: 'outpatient' | 'inpatient';
  drugs: DispenseFormDrugItem[];
  pharmacistName: string;
  stamped?: boolean;
}

interface DispenseFormPrintProps {
  data: DispenseFormData;
  className?: string;
  embedded?: boolean;
  stamped?: boolean;
}

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const DispenseFormPrint: React.FC<DispenseFormPrintProps> = ({
  data,
  className = '',
  embedded = false,
  stamped = false,
}) => {
  const FONT = '"SimSun", "宋体", serif';
  const FONT_SIZE = 14;
  const LINE_HEIGHT = 1.6;

  const outerStyle: React.CSSProperties = embedded
    ? {
        width: '100%',
        minHeight: '100%',
        background: '#fff',
        color: '#000',
        boxSizing: 'border-box',
        position: 'relative',
      }
    : {
        width: '210mm',
        minHeight: '297mm',
        padding: '15mm 18mm',
        background: '#fff',
        color: '#000',
        margin: '0 auto',
        boxSizing: 'border-box',
        position: 'relative',
      };

  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: FONT_SIZE,
    fontFamily: FONT,
    lineHeight: LINE_HEIGHT,
    color: '#000',
  };

  const infoCellStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 10px',
    fontSize: FONT_SIZE,
    verticalAlign: 'middle',
  };

  const labelCellStyle: React.CSSProperties = {
    ...infoCellStyle,
    width: '14%',
    textAlign: 'center',
    fontWeight: 'bold',
    background: '#f5f5f5',
    whiteSpace: 'nowrap',
  };

  const valueCellStyle: React.CSSProperties = {
    ...infoCellStyle,
    textAlign: 'left',
  };

  const drugThStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 8px',
    textAlign: 'center',
    fontWeight: 'bold',
    background: '#f0f0f0',
    fontSize: FONT_SIZE,
    whiteSpace: 'nowrap',
  };

  const drugTdStyle: React.CSSProperties = {
    border: '1px solid #000',
    padding: '6px 8px',
    fontSize: FONT_SIZE,
    verticalAlign: 'middle',
  };

  const title = data.dispenseType === 'inpatient' ? '住院发药核对单' : '门诊发药单';
  const get = (v: string | number | undefined): string => {
    if (v === undefined || v === null || v === '') return '—';
    return String(v);
  };

  return (
    <div className={className} style={{ fontFamily: FONT }}>
      <div style={outerStyle}>
        {/* 院章（右上角）—— 5cm 直径，不被裁切 */}
        {stamped && (
          <Image
            src={stampImg}
            alt="医院业务专用章"
            style={{
              position: 'absolute',
              right: '20mm',
              top: '16mm',
              width: '50mm',
              height: '50mm',
              zIndex: 0,
              opacity: 0.9,
              pointerEvents: 'none',
              objectFit: 'contain',
            }}
          />
        )}

        {/* 医院名称 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '4px',
            marginBottom: 4,
          }}
          className="no-break-inside"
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
                lineHeight: 1.4,
                textAlign: 'justify',
                textAlignLast: 'justify',
                marginTop: 3,
                width: '100%',
                display: 'block',
              }}
            >
              THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
            </div>
          </div>
        </div>

        {/* 标题 */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'SimHei, "黑体", sans-serif',
            fontSize: 20,
            fontWeight: 'bold',
            color: '#000',
            letterSpacing: '0.15em',
            lineHeight: 1.5,
            marginTop: 8,
            marginBottom: 4,
          }}
          className="no-break-inside"
        >
          {title}
        </div>

        {/* 顶部粗黑横线 */}
        <div style={{ borderBottom: '3px solid #000', marginTop: 2, marginBottom: 12 }} className="no-break-inside" />

        {/* 患者信息表格 */}
        <table style={tableStyle} className="no-break-inside">
          <tbody>
            <tr>
              <td style={labelCellStyle}>姓名</td>
              <td style={valueCellStyle}>{get(data.patientName)}</td>
              <td style={labelCellStyle}>病历号</td>
              <td style={valueCellStyle}>{get(data.patientNo)}</td>
              <td style={labelCellStyle}>性别</td>
              <td style={valueCellStyle}>{get(data.gender)}</td>
              <td style={labelCellStyle}>年龄</td>
              <td style={valueCellStyle}>{data.age ? `${data.age}岁` : '—'}</td>
            </tr>
            <tr>
              <td style={labelCellStyle}>科室</td>
              <td style={valueCellStyle}>{get(data.department)}</td>
              <td style={labelCellStyle}>开方医生</td>
              <td style={valueCellStyle}>{get(data.doctor)}</td>
              <td style={labelCellStyle}>处方号</td>
              <td style={valueCellStyle}>{get(data.prescriptionNo)}</td>
              <td style={labelCellStyle}>发药日期</td>
              <td style={valueCellStyle}>{formatDate(data.dispenseDate)}</td>
            </tr>
          </tbody>
        </table>

        {/* 药品明细标题 */}
        <div
          style={{
            marginTop: 14,
            marginBottom: 6,
            fontSize: FONT_SIZE,
            fontWeight: 'bold',
            fontFamily: FONT,
            color: '#000',
          }}
          className="no-break-inside"
        >
          药品明细
        </div>

        {/* 药品明细表格 */}
        <table style={tableStyle} className="no-break-inside">
          <thead>
            <tr>
              <th style={{ ...drugThStyle, width: '8%' }}>序号</th>
              <th style={{ ...drugThStyle, width: '28%' }}>药品名称</th>
              <th style={{ ...drugThStyle, width: '18%' }}>规格</th>
              <th style={{ ...drugThStyle, width: '10%' }}>数量</th>
              <th style={{ ...drugThStyle, width: '8%' }}>单位</th>
              <th style={{ ...drugThStyle, width: '28%' }}>用法</th>
            </tr>
          </thead>
          <tbody>
            {data.drugs.length === 0 && (
              <tr>
                <td colSpan={6} style={{ ...drugTdStyle, textAlign: 'center', color: '#999' }}>
                  暂无药品
                </td>
              </tr>
            )}
            {data.drugs.map((drug, index) => (
              <tr key={`${drug.name}-${index}`}>
                <td style={{ ...drugTdStyle, textAlign: 'center' }}>{index + 1}</td>
                <td style={drugTdStyle}>{get(drug.name)}</td>
                <td style={drugTdStyle}>{get(drug.spec)}</td>
                <td style={{ ...drugTdStyle, textAlign: 'center' }}>{drug.quantity}</td>
                <td style={{ ...drugTdStyle, textAlign: 'center' }}>{get(drug.unit)}</td>
                <td style={drugTdStyle}>{get(drug.usage)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 签名区（底部） */}
        <div
          style={{
            marginTop: 60,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 24,
            fontFamily: FONT,
            fontSize: FONT_SIZE,
            color: '#000',
          }}
          className="no-break-inside"
        >
          {/* 左侧：患者签名 */}
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div
              style={{
                borderBottom: '1px solid #000',
                height: 44,
                position: 'relative',
              }}
            />
            <div style={{ marginTop: 6, fontSize: 13, fontWeight: 500, color: '#000' }}>患者签名</div>
          </div>

          {/* 中间：核对人 */}
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div
              style={{
                borderBottom: '1px solid #000',
                height: 44,
                position: 'relative',
              }}
            />
            <div style={{ marginTop: 6, fontSize: 13, fontWeight: 500, color: '#000' }}>核对人</div>
          </div>

          {/* 右侧：发药药师（电子签名） */}
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div
              style={{
                height: 44,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
              }}
            >
              <span
                style={{
                  fontFamily: '"Ma Shan Zheng", "KaiTi", "楷体", cursive',
                  fontSize: 24,
                  color: '#000',
                  whiteSpace: 'nowrap',
                }}
              >
                {data.pharmacistName || ''}
              </span>
            </div>
            <div style={{ marginTop: 6, fontSize: 13, fontWeight: 500, color: '#000' }}>发药药师（电子签名）</div>
          </div>
        </div>

        {/* 底部横线 */}
        <div style={{ borderBottom: '1px solid #999', marginTop: 30 }} className="no-break-inside" />
        <div
          style={{
            marginTop: 6,
            textAlign: 'center',
            fontSize: 11,
            color: '#666',
            fontFamily: FONT,
          }}
          className="no-break-inside"
        >
          本单一式两份，药房留存一份，患者保存一份
        </div>
      </div>
    </div>
  );
};

export default DispenseFormPrint;
