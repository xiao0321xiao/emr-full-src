import React from 'react';

export interface PrintPatientInfoProps {
  /** 患者姓名字段 */
  name?: string;
  /** 性别 */
  gender?: string;
  /** 年龄 */
  age?: number | string;
  /** 科室 */
  dept?: string;
  /** 病区 */
  ward?: string;
  /** 床号 */
  bedNo?: string;
  /** 住院号 */
  inpatientNo?: string;
  /** 入院日期 */
  admissionDate?: string;
  /** 自定义字段，第一行显示 */
  extraFirstRow?: Array<{ label: string; value: string; en?: string }>;
  /** 自定义字段，第二行显示 */
  extraSecondRow?: Array<{ label: string; value: string; en?: string }>;
  /** 字体，默认宋体 */
  fontFamily?: string;
  /** 字号，默认 12.5px */
  fontSize?: number;
  /** 空值兜底显示，默认 "—" */
  emptyValue?: string;
  /** 是否显示英文行（中英文双行等长） */
  showEnglish?: boolean;
  /** 自定义英文字体 */
  enFontFamily?: string;
}

const formatAge = (age: number | string | undefined, empty: string): string => {
  if (age === undefined || age === null || age === '') return empty;
  const n = Number(age);
  if (!isNaN(n) && n > 0) return `${n}岁`;
  return String(age);
};

const formatDate = (dateStr: string | undefined, empty: string): string => {
  if (!dateStr) return empty;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatBedNo = (bed: string | undefined, empty: string): string => {
  if (!bed) return empty;
  if (/^\d+$/.test(bed)) return `${bed}床`;
  return bed;
};

export const PrintPatientInfo: React.FC<PrintPatientInfoProps> = ({
  name = '',
  gender = '',
  age = '',
  dept = '',
  ward = '',
  bedNo = '',
  inpatientNo = '',
  admissionDate = '',
  extraFirstRow = [],
  extraSecondRow = [],
  fontFamily = '"Songti SC", "SimSun", "宋体", "STSong", Georgia, serif',
  fontSize = 12.5,
  emptyValue = '—',
  showEnglish = true,
  enFontFamily = "'Palatino', 'Book Antiqua', Georgia, serif",
}) => {
  const enFontSize = Math.max(10, fontSize - 2);

  const firstRowItems = [
    { label: '姓名', en: 'Name', value: name || emptyValue },
    { label: '性别', en: 'Gender', value: gender || emptyValue },
    { label: '年龄', en: 'Age', value: formatAge(age, emptyValue) },
    { label: '科室', en: 'Dept.', value: dept || emptyValue },
    { label: '病区', en: 'Ward', value: ward || emptyValue },
    { label: '床号', en: 'Bed', value: formatBedNo(bedNo, emptyValue) },
    ...extraFirstRow,
  ];

  const secondRowItems = [
    { label: '住院号', en: 'Inpatient No.', value: inpatientNo || emptyValue },
    { label: '入院日期', en: 'Admission', value: formatDate(admissionDate, emptyValue) },
    ...extraSecondRow,
  ];

  const renderRow = (items: Array<{ label: string; value: string; en?: string }>) => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 2,
        width: '100%',
        gap: '8px',
      }}
    >
      {items.map((it, idx) => (
        <div
          key={idx}
          style={{
            flex: '1 1 0',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize,
              color: '#000',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'clip',
              lineHeight: 1.5,
            }}
          >
            <span style={{ fontWeight: 500 }}>{it.label}：</span>
            <span>{it.value}</span>
          </div>
          {showEnglish && it.en && (
            <div
              style={{
                fontFamily: enFontFamily,
                fontStyle: 'italic',
                fontSize: enFontSize,
                color: '#4a5568',
                letterSpacing: '0.2px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'clip',
                lineHeight: 1.4,
                marginTop: 1,
              }}
            >
              {it.en}: {it.value}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div
      style={{
        fontFamily,
        color: '#000',
        marginBottom: 6,
        width: '100%',
      }}
      className="no-break-inside"
    >
      {renderRow(firstRowItems)}
      {renderRow(secondRowItems)}
    </div>
  );
};

export default PrintPatientInfo;
