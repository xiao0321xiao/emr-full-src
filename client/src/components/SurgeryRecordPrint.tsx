import { getSignatureByName } from '@client/src/utils/signature-utils';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';
import { lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';
import { Image } from '@client/src/components/ui/image';


interface DiagnosisItem {
  key: string;
  name: string;
  code: string;
}

export interface SurgeryRecordPrintData {
  id: string;
  patient: string;
  depts: string[];
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  room: string;
  date: string;
  duration: string;
  status: string;
  anesthesiaType: string;
  process: string;
  preDiagnosis: DiagnosisItem[];
  postDiagnosis: DiagnosisItem[];
  surgeonSign: string;
  anesthetistSign: string;
  scrubNurseSign: string;
}

interface SurgeryRecordPrintProps {
  data: SurgeryRecordPrintData;
  embedded?: boolean;
}

export const SurgeryRecordPrint: React.FC<SurgeryRecordPrintProps> = ({
  data,
  embedded = false,
}) => {
  const FONT = '"SimSun", "宋体", serif';

  const pageStyle: React.CSSProperties = {
    width: '210mm',
    minHeight: '297mm',
    padding: embedded ? 0 : '15mm 15mm 12mm 15mm',
    boxSizing: 'border-box',
    background: '#fff',
    color: '#000',
    fontFamily: FONT,
    fontSize: 14,
    lineHeight: 1.8,
  };

  const statusText = (() => {
    switch (data.status) {
      case 'completed': return '已完成';
      case 'ongoing': return '进行中';
      case 'scheduled': return '已排程';
      case 'draft': return '草稿';
      default: return data.status || '—';
    }
  })();

  const preDx = data.preDiagnosis && data.preDiagnosis.length > 0
    ? data.preDiagnosis.map((d) =>
        formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name)),
      ).join('、')
    : '无';

  const postDx = data.postDiagnosis && data.postDiagnosis.length > 0
    ? data.postDiagnosis.map((d) =>
        formatDiagnosisDualCode(d.name, d.code, lookupIcd11ByName(d.name)),
      ).join('、')
    : '无';

  const surgeonSigSrc = data.surgeonSign ? getSignatureByName(data.surgeonSign, 'doctor') : '';
  const anesthetistSigSrc = data.anesthetistSign ? getSignatureByName(data.anesthetistSign, 'anesthesia') : '';

  return (
    <div style={pageStyle}>
      <PrintDocumentHeader
        title="手术记录"
        cnFontSize={22}
        cnLetterSpacing="2px"
        enFontSize={11}
        enLetterSpacing="2.8px"
        titleFontSize={20}
        titleLetterSpacing="0.15em"
        showDivider={true}
        hospitalBlockWidth={340}
        className="no-break-inside"
      />

      {/* 基本信息栏 - 单行紧凑布局 */}
      <div style={{
        display: 'flex',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        margin: '8px 0 10px',
        fontSize: 12.5,
        gap: 4,
        color: '#000',
      }}>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">记录编号：</span><span className="print-value" style={{ minWidth: 70, textAlign: 'center', fontSize: 12 }}>{data.id}</span>
        </span>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">状态：</span><span className="print-value" style={{ minWidth: 40, textAlign: 'center', fontSize: 12 }}>{statusText}</span>
        </span>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">患者：</span><span className="print-value" style={{ minWidth: 50, textAlign: 'center', fontSize: 12 }}>{data.patient || '—'}</span>
        </span>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">科室：</span><span className="print-value" style={{ minWidth: 70, textAlign: 'center', fontSize: 12 }}>{(data.depts && data.depts.length > 0) ? data.depts.join('、') : '—'}</span>
        </span>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">麻醉：</span><span className="print-value" style={{ minWidth: 60, textAlign: 'center', fontSize: 12 }}>{data.anesthesiaType || '—'}</span>
        </span>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">主刀：</span><span className="print-value" style={{ minWidth: 45, textAlign: 'center', fontSize: 12 }}>{data.surgeon || '—'}</span>
        </span>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">日期：</span><span className="print-value" style={{ minWidth: 75, textAlign: 'center', fontSize: 12 }}>{data.date || '—'}</span>
        </span>
        <span className="print-label-row" style={{ flexShrink: 0 }}>
          <span className="print-label">时长：</span><span className="print-value" style={{ minWidth: 40, textAlign: 'center', fontSize: 12 }}>{data.duration || '—'}</span>
        </span>
      </div>
      {/* 手术名称单独一行 */}
      <div className="print-label-row" style={{
        fontSize: 12.5,
        marginBottom: 6,
        color: '#000',
      }}>
        <span className="print-label">手术名称：</span>
        <span className="print-value" style={{ textAlign: 'left', wordBreak: 'break-all', fontSize: 12 }}>
          {data.surgeries && data.surgeries.length > 0 ? (
            data.surgeries.map((s: string, i: number) => (
              <span key={i} style={{ display: 'inline' }}>
                {i > 0 ? '、' : ''}{s}
              </span>
            ))
          ) : '—'}
        </span>
      </div>

      {/* 术前诊断 */}
      <div style={{ marginTop: 12 }}>
        <div style={{
          fontWeight: 'bold',
          fontSize: 15,
          margin: '12px 0 6px',
          color: '#000',
        }}>术前诊断</div>
        <div className="print-input" style={{
          minHeight: 80,
          whiteSpace: 'pre-wrap',
          background: '#fafafa',
          lineHeight: 1.8,
          color: '#000',
        }}>{preDx}</div>
      </div>

      {/* 术后诊断 */}
      <div style={{ marginTop: 12 }}>
        <div style={{
          fontWeight: 'bold',
          fontSize: 15,
          margin: '12px 0 6px',
          color: '#000',
        }}>术后诊断</div>
        <div className="print-input" style={{
          minHeight: 80,
          whiteSpace: 'pre-wrap',
          background: '#fafafa',
          lineHeight: 1.8,
          color: '#000',
        }}>{postDx}</div>
      </div>

      {/* 手术过程 */}
      <div style={{ marginTop: 12 }}>
        <div style={{
          fontWeight: 'bold',
          fontSize: 15,
          margin: '12px 0 6px',
          color: '#000',
        }}>手术过程</div>
        <div className="print-input" style={{
          minHeight: 80,
          whiteSpace: 'pre-wrap',
          background: '#fafafa',
          lineHeight: 1.8,
          color: '#000',
        }}>{data.process || '—'}</div>
      </div>

      {/* 签名区 - 三等分布局 */}
      <div style={{
        marginTop: 30,
        display: 'flex',
        gap: 24,
      }} className="no-break-inside">
        {/* 第1格：术者签名 */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }} className="no-break-inside">
          <div style={{ display: 'flex', alignItems: 'flex-end', minHeight: 44, gap: 6 }}>
            <span style={{
              flexShrink: 0,
              width: '6em',
              minWidth: '6em',
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-character',
              fontSize: 14,
              color: '#000',
              fontFamily: FONT,
              whiteSpace: 'nowrap',
              paddingBottom: 2,
              lineHeight: 1.5,
            }}>
              术者签名：
            </span>
            <div style={{
              flex: 1,
              minWidth: 0,
              borderBottom: '1px solid #000',
              minHeight: 40,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: 2,
              gap: 6,
            }}>
              {data.surgeon && (
                <span style={{
                  fontFamily: FONT,
                  fontSize: 14,
                  color: '#000',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}>
                  {data.surgeon}
                </span>
              )}
              {surgeonSigSrc ? (
                <>
                  <Image
                    src={surgeonSigSrc}
                    alt="术者签名"
                    style={{
                      height: 36,
                      width: 'auto',
                      maxWidth: 140,
                      objectFit: 'contain',
                      flexShrink: 0,
                      opacity: 0.9,
                      display: 'block',
                      background: 'transparent',
                    }}
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.style.display = 'none';
                      const fb = img.nextElementSibling as HTMLElement | null;
                      if (fb) fb.style.display = 'inline-block';
                    }}
                  />
                  <span
                    style={{
                      display: 'none',
                      fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                      fontSize: 26,
                      color: '#000',
                      lineHeight: 1.1,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {data.surgeon}
                  </span>
                </>
              ) : (
                data.surgeon && (
                  <span
                    style={{
                      fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                      fontSize: 26,
                      color: '#000',
                      lineHeight: 1.1,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {data.surgeon}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        {/* 第2格：麻醉医师签名 */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }} className="no-break-inside">
          <div style={{ display: 'flex', alignItems: 'flex-end', minHeight: 44, gap: 6 }}>
            <span style={{
              flexShrink: 0,
              width: '6em',
              minWidth: '6em',
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-character',
              fontSize: 14,
              color: '#000',
              fontFamily: FONT,
              whiteSpace: 'nowrap',
              paddingBottom: 2,
              lineHeight: 1.5,
            }}>
              麻醉医师签名：
            </span>
            <div style={{
              flex: 1,
              minWidth: 0,
              borderBottom: '1px solid #000',
              minHeight: 40,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: 2,
              gap: 6,
            }}>
              {data.anesthetist && (
                <span style={{
                  fontFamily: FONT,
                  fontSize: 14,
                  color: '#000',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}>
                  {data.anesthetist}
                </span>
              )}
              {anesthetistSigSrc ? (
                <>
                  <Image
                    src={anesthetistSigSrc}
                    alt="麻醉医师签名"
                    style={{
                      height: 36,
                      width: 'auto',
                      maxWidth: 140,
                      objectFit: 'contain',
                      flexShrink: 0,
                      opacity: 0.9,
                      display: 'block',
                      background: 'transparent',
                    }}
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.style.display = 'none';
                      const fb = img.nextElementSibling as HTMLElement | null;
                      if (fb) fb.style.display = 'inline-block';
                    }}
                  />
                  <span
                    style={{
                      display: 'none',
                      fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                      fontSize: 26,
                      color: '#000',
                      lineHeight: 1.1,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {data.anesthetist}
                  </span>
                </>
              ) : (
                data.anesthetist && (
                  <span
                    style={{
                      fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                      fontSize: 26,
                      color: '#000',
                      lineHeight: 1.1,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {data.anesthetist}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        {/* 第3格：记录日期 */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }} className="no-break-inside">
          <div style={{ display: 'flex', alignItems: 'flex-end', minHeight: 44, gap: 6 }}>
            <span style={{
              flexShrink: 0,
              width: '6em',
              minWidth: '6em',
              textAlign: 'justify',
              textAlignLast: 'justify',
              textJustify: 'inter-character',
              fontSize: 14,
              color: '#000',
              fontFamily: FONT,
              whiteSpace: 'nowrap',
              paddingBottom: 2,
              lineHeight: 1.5,
            }}>
              日　　期：
            </span>
            <div style={{
              flex: 1,
              minWidth: 0,
              borderBottom: '1px solid #000',
              minHeight: 40,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: 2,
            }}>
              <span style={{
                fontFamily: FONT,
                fontSize: 14,
                color: '#000',
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
              }}>
                {data.date || ''}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurgeryRecordPrint;
