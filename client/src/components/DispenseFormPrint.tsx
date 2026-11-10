import React from 'react';
import { Image } from '@client/src/components/ui/image';
import stampImg from '@client/src/assets/hospital-stamp.gif';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';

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
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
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
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      };

  const labelCellStyle: React.CSSProperties = {
    width: '14%',
    textAlign: 'center',
    fontWeight: 'bold',
    background: '#fff',
    color: '#000',
    whiteSpace: 'nowrap',
  };

  const valueCellStyle: React.CSSProperties = {
    textAlign: 'left',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    lineHeight: 1.5,
    backgroundColor: '#fff',
    color: '#000',
    padding: '4px 6px',
  };

  const drugThStyle: React.CSSProperties = {
    textAlign: 'center',
    fontWeight: 'bold',
    background: '#fff',
    color: '#000',
    whiteSpace: 'nowrap',
  };

  const drugTdStyle: React.CSSProperties = {
    verticalAlign: 'middle',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    lineHeight: 1.5,
    backgroundColor: '#fff',
    color: '#000',
    padding: '4px 6px',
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

        <PrintDocumentHeader
          title={title}
          cnFontSize={24}
          enFontSize={13}
          cnLetterSpacing="3px"
          enLetterSpacing="0.5px"
          titleFontSize={20}
          titleLetterSpacing="0.15em"
          hospitalBlockWidth={420}
          showDivider={true}
          dividerWidth="3px"
          titleMarginBottom={4}
        />

        {/* 患者信息表格 */}
        <table className="print-table no-break-inside" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <th style={labelCellStyle}>姓名</th>
              <td style={valueCellStyle}>{get(data.patientName)}</td>
              <th style={labelCellStyle}>病历号</th>
              <td style={valueCellStyle}>{get(data.patientNo)}</td>
              <th style={labelCellStyle}>性别</th>
              <td style={valueCellStyle}>{get(data.gender)}</td>
              <th style={labelCellStyle}>年龄</th>
              <td style={valueCellStyle}>{data.age ? `${data.age}岁` : '—'}</td>
            </tr>
            <tr>
              <th style={labelCellStyle}>科室</th>
              <td style={valueCellStyle}>{get(data.department)}</td>
              <th style={labelCellStyle}>开方医生</th>
              <td style={valueCellStyle}>{get(data.doctor)}</td>
              <th style={labelCellStyle}>处方号</th>
              <td style={valueCellStyle}>{get(data.prescriptionNo)}</td>
              <th style={labelCellStyle}>发药日期</th>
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
        <table className="print-table no-break-inside" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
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
                <td colSpan={6} style={{ textAlign: 'center', color: '#999' }}>
                  暂无药品
                </td>
              </tr>
            )}
            {data.drugs.map((drug, index) => (
              <tr key={`${drug.name}-${index}`}>
                <td style={{ ...drugTdStyle, textAlign: 'center' }}>{index + 1}</td>
                <td>{get(drug.name)}</td>
                <td>{get(drug.spec)}</td>
                <td style={{ ...drugTdStyle, textAlign: 'center' }}>{drug.quantity}</td>
                <td style={{ ...drugTdStyle, textAlign: 'center' }}>{get(drug.unit)}</td>
                <td>{get(drug.usage)}</td>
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
