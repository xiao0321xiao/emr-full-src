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
        marginBottom: 6,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          marginBottom: 4,
        }}>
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
          <div style={{ minWidth: 340, width: '100%' }}>
            <div style={{
              fontSize: 22,
              fontWeight: 'bold',
              letterSpacing: '2px',
              marginBottom: 4,
              fontFamily: 'SimHei, "黑体", sans-serif',
              textAlign: 'justify',
              textAlignLast: 'justify',
              width: '100%',
              display: 'block',
            }}>奶龙国第一人民医院</div>
            <div style={{
              fontSize: 11,
              color: '#666',
              letterSpacing: '1.5px',
              fontFamily: "'Palatino', 'Palatino Linotype', Georgia, 'Times New Roman', serif",
              fontStyle: 'italic',
              textAlign: 'justify',
              textAlignLast: 'justify',
              paddingLeft: '2px',
              width: '100%',
              display: 'block',
            }}>THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG</div>
          </div>
        </div>
        <div style={{
          fontSize: 20,
          fontWeight: 'bold',
          letterSpacing: '0.15em',
          fontFamily: 'SimHei, "微软雅黑", "黑体", sans-serif',
          color: '#000',
          marginTop: 6,
        }}>手术记录</div>
      </div>

      {/* 基本信息网格 */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        rowGap: '2px',
        columnGap: '0',
        margin: '12px 0',
        fontSize: 14,
      }}>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          记录编号：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 80, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.id}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          状态：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 50, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{statusText}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          患者姓名：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 60, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.patient || '—'}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          手术科室：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 80, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{(data.depts && data.depts.length > 0) ? data.depts.join('、') : '—'}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000', width: '100%' }}>
          手术名称：<span style={{ borderBottom: '1px solid #94a3b8', flex: 1, display: 'inline-block', textAlign: 'left', wordBreak: 'break-all' }}>
            {data.surgeries && data.surgeries.length > 0 ? (
              data.surgeries.map((s: string, i: number) => (
                <span key={i} style={{ display: 'inline-block', lineHeight: 1.6 }}>
                  {i > 0 ? '、' : ''}{s}
                </span>
              ))
            ) : '—'}
          </span>
        </span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          麻醉方式：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 60, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.anesthesiaType || '—'}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          主刀医生：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 60, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.surgeon || '—'}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          麻醉医师：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 60, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.anesthetist || '—'}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          手术间：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 40, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.room || '—'}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          手术日期：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 80, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.date || '—'}</span>
        </span>
        <span style={{ flexShrink: 0 }}>　</span>
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'baseline', color: '#000' }}>
          手术时长：<span style={{ borderBottom: '1px solid #94a3b8', minWidth: 60, display: 'inline-block', textAlign: 'center', wordBreak: 'break-all' }}>{data.duration || '—'}</span>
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
        <div style={{
          border: '1px solid #ddd',
          padding: 12,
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
        <div style={{
          border: '1px solid #ddd',
          padding: 12,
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
        <div style={{
          border: '1px solid #ddd',
          padding: 12,
          minHeight: 80,
          whiteSpace: 'pre-wrap',
          background: '#fafafa',
          lineHeight: 1.8,
          color: '#000',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0 }}>主刀医生签名：</span>
            {surgeonSigSrc && (
              <Image
                src={surgeonSigSrc}
                alt="主刀医生签名"
                style={{
                  maxHeight: 36,
                  height: 36,
                  width: 'auto',
                  objectFit: 'contain',
                  flexShrink: 0,
                  marginLeft: '20px',
                }}
              />
            )}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0 }}>麻醉医师签名：</span>
            {anesthetistSigSrc && (
              <Image
                src={anesthetistSigSrc}
                alt="麻醉医师签名"
                style={{
                  maxHeight: 36,
                  height: 36,
                  width: 'auto',
                  objectFit: 'contain',
                  flexShrink: 0,
                  marginLeft: '20px',
                }}
              />
            )}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0 }}>巡回护士签名：</span>
            {nurseSigSrc && (
              <Image
                src={nurseSigSrc}
                alt="巡回护士签名"
                style={{
                  maxHeight: 36,
                  height: 36,
                  width: 'auto',
                  objectFit: 'contain',
                  flexShrink: 0,
                  marginLeft: '20px',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurgeryRecordPrint;
