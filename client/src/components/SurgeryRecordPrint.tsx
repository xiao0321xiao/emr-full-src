import { getSignatureByName } from '@client/src/utils/signature-utils';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { Image } from '@client/src/components/ui/image';
import { lookupIcd11ByName, formatDiagnosisDualCode } from '@client/src/data/icd-search';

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
  const anesthetistSigSrc = data.anesthetistSign ? getSignatureByName(data.anesthetistSign, 'doctor') : '';
  const nurseSigSrc = data.scrubNurseSign ? getSignatureByName(data.scrubNurseSign, 'nurse') : '';

  return (
    <div style={pageStyle}>
      {/* 页眉 */}
      <div style={{
        textAlign: 'center',
        marginBottom: 16,
        borderBottom: '2px solid #000',
        paddingBottom: 12,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          marginBottom: 4,
        }}>
          <Image
            src={nailongEmblem}
            alt="院徽"
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
          <div style={{ textAlign: 'left' }}>
            <div style={{
              fontSize: 22,
              fontWeight: 'bold',
              letterSpacing: 4,
              marginBottom: 4,
              whiteSpace: 'nowrap',
            }}>奶龙国第一人民医院</div>
            <div style={{
              fontSize: 11,
              color: '#666',
              letterSpacing: '0.22em',
              whiteSpace: 'nowrap',
              fontFamily: 'Georgia, "Times New Roman", serif',
            }}>THE FIRST PEOPLE'S HOSPITAL OF NAILONG</div>
          </div>
        </div>
        <div style={{
          fontSize: 18,
          fontWeight: 'bold',
          letterSpacing: '0.4em',
          paddingLeft: '0.4em',
          marginTop: 6,
          whiteSpace: 'nowrap',
        }}>手 术 记 录</div>
        <div style={{
          fontSize: 11,
          color: '#666',
          letterSpacing: 3,
          marginTop: 2,
          fontFamily: 'Georgia, "Times New Roman", serif',
        }}>SURGICAL RECORD</div>
      </div>

      {/* 基本信息网格 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '8px 20px',
        margin: '12px 0',
      }}>
        <div><span style={{ fontWeight: 'bold' }}>记录编号：</span>{data.id}</div>
        <div><span style={{ fontWeight: 'bold' }}>状态：</span>{statusText}</div>
        <div><span style={{ fontWeight: 'bold' }}>患者姓名：</span>{data.patient || '—'}</div>
        <div><span style={{ fontWeight: 'bold' }}>手术科室：</span>{(data.depts && data.depts.length > 0) ? data.depts.join('、') : '—'}</div>
        <div style={{ gridColumn: 'span 2 / span 2' }}>
          <span style={{ fontWeight: 'bold', verticalAlign: 'top' }}>手术名称：</span>
          <span style={{ display: 'inline-block', verticalAlign: 'top' }}>
            {data.surgeries && data.surgeries.length > 0 ? (
              data.surgeries.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 4, lineHeight: 1.6 }}>
                  <span style={{ flexShrink: 0, minWidth: 20, textAlign: 'right' }}>{i + 1}.</span>
                  <span style={{ flex: 1 }}>{s}</span>
                </div>
              ))
            ) : '—'}
          </span>
        </div>
        <div><span style={{ fontWeight: 'bold' }}>麻醉方式：</span>{data.anesthesiaType || '—'}</div>
        <div><span style={{ fontWeight: 'bold' }}>主刀医生：</span>{data.surgeon || '—'}</div>
        <div><span style={{ fontWeight: 'bold' }}>麻醉医师：</span>{data.anesthetist || '—'}</div>
        <div><span style={{ fontWeight: 'bold' }}>手术间：</span>{data.room || '—'}</div>
        <div><span style={{ fontWeight: 'bold' }}>手术日期：</span>{data.date || '—'}</div>
        <div><span style={{ fontWeight: 'bold' }}>手术时长：</span>{data.duration || '—'}</div>
      </div>

      {/* 术前诊断 */}
      <div style={{ marginTop: 12 }}>
        <div style={{
          fontWeight: 'bold',
          fontSize: 15,
          margin: '12px 0 6px',
          borderBottom: '1px solid #ccc',
          paddingBottom: 4,
        }}>术前诊断</div>
        <div style={{
          border: '1px solid #ddd',
          padding: 12,
          minHeight: 80,
          whiteSpace: 'pre-wrap',
          background: '#fafafa',
          lineHeight: 1.8,
        }}>{preDx}</div>
      </div>

      {/* 术后诊断 */}
      <div style={{ marginTop: 12 }}>
        <div style={{
          fontWeight: 'bold',
          fontSize: 15,
          margin: '12px 0 6px',
          borderBottom: '1px solid #ccc',
          paddingBottom: 4,
        }}>术后诊断</div>
        <div style={{
          border: '1px solid #ddd',
          padding: 12,
          minHeight: 80,
          whiteSpace: 'pre-wrap',
          background: '#fafafa',
          lineHeight: 1.8,
        }}>{postDx}</div>
      </div>

      {/* 手术过程 */}
      <div style={{ marginTop: 12 }}>
        <div style={{
          fontWeight: 'bold',
          fontSize: 15,
          margin: '12px 0 6px',
          borderBottom: '1px solid #ccc',
          paddingBottom: 4,
        }}>手术过程</div>
        <div style={{
          border: '1px solid #ddd',
          padding: 12,
          minHeight: 80,
          whiteSpace: 'pre-wrap',
          background: '#fafafa',
          lineHeight: 1.8,
        }}>{data.process || '—'}</div>
      </div>

      {/* 签名区 */}
      <div style={{
        marginTop: 30,
        display: 'flex',
        justifyContent: 'space-between',
        gap: 20,
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0 }}>主刀医生签名：</span>
            <span style={{
              flex: 1,
              borderBottom: '1px solid #000',
              display: 'inline-block',
              minHeight: 36,
              position: 'relative',
            }}>
              {surgeonSigSrc && (
                <Image
                  src={surgeonSigSrc}
                  alt="主刀医生签名"
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    left: 0,
                    maxWidth: '100%',
                    maxHeight: 36,
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    opacity: 0.85,
                  }}
                />
              )}
            </span>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0 }}>麻醉医师签名：</span>
            <span style={{
              flex: 1,
              borderBottom: '1px solid #000',
              display: 'inline-block',
              minHeight: 36,
              position: 'relative',
            }}>
              {anesthetistSigSrc && (
                <Image
                  src={anesthetistSigSrc}
                  alt="麻醉医师签名"
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    left: 0,
                    maxWidth: '100%',
                    maxHeight: 36,
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    opacity: 0.85,
                  }}
                />
              )}
            </span>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0 }}>巡回护士签名：</span>
            <span style={{
              flex: 1,
              borderBottom: '1px solid #000',
              display: 'inline-block',
              minHeight: 36,
              position: 'relative',
            }}>
              {nurseSigSrc && (
                <Image
                  src={nurseSigSrc}
                  alt="巡回护士签名"
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    left: 0,
                    maxWidth: '100%',
                    maxHeight: 36,
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    opacity: 0.85,
                  }}
                />
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurgeryRecordPrint;
