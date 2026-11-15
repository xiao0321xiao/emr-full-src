import { getSignatureByName, hasRealSignature } from '@client/src/utils/signature-utils';
import { DocumentPrintHeader, HEADER_WIDTH_PX } from '@client/src/components/print/DocumentPrintHeader';
import { formatCnDateTime } from '@client/src/utils/format-cn-datetime';
import { Image } from '@client/src/components/ui/image';

interface DiagnosisItem {
  key: string;
  name: string;
  code: string;
}

interface SurgeryRecordPrintData {
  id: string;
  patient: string;
  depts: string[];
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  scrubNurse: string;
  circulatingNurse: string;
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
  circulatingNurseSign: string;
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
    width: `${HEADER_WIDTH_PX}px`,
    margin: '0 auto',
    boxSizing: 'border-box',
    color: '#000',
    fontFamily: FONT,
    fontSize: 14,
    lineHeight: 1.8,
    WebkitPrintColorAdjust: 'exact',
    printColorAdjust: 'exact',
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
    ? data.preDiagnosis.map((d) => d.name).join('、')
    : '无';

  const postDx = data.postDiagnosis && data.postDiagnosis.length > 0
    ? data.postDiagnosis.map((d) => d.name).join('、')
    : '无';

  const surgeonName = data.surgeonSign || data.surgeon;
  const surgeonHasSig = surgeonName && hasRealSignature(surgeonName, 'doctor');
  const surgeonSigSrc = surgeonHasSig ? getSignatureByName(surgeonName, 'doctor') : '';
  const anesthetistName = data.anesthetistSign || data.anesthetist;
  const anesthetistHasSig = anesthetistName && hasRealSignature(anesthetistName, 'anesthesia');
  const anesthetistSigSrc = anesthetistHasSig ? getSignatureByName(anesthetistName, 'anesthesia') : '';
  const scrubNurseName = data.scrubNurseSign || data.scrubNurse;
  const scrubNurseHasSig = scrubNurseName && hasRealSignature(scrubNurseName, 'nurse');
  const scrubNurseSigSrc = scrubNurseHasSig ? getSignatureByName(scrubNurseName, 'nurse') : '';
  const circulatingNurseName = data.circulatingNurseSign || data.circulatingNurse;
  const circulatingNurseHasSig = circulatingNurseName && hasRealSignature(circulatingNurseName, 'nurse');
  const circulatingNurseSigSrc = circulatingNurseHasSig ? getSignatureByName(circulatingNurseName, 'nurse') : '';

  const signItems = [
    { label: '主刀医生签名', name: surgeonName, sigSrc: surgeonSigSrc, hasSig: surgeonHasSig },
    { label: '麻醉医师签名', name: anesthetistName, sigSrc: anesthetistSigSrc, hasSig: anesthetistHasSig },
    { label: '洗手护士签名', name: scrubNurseName, sigSrc: scrubNurseSigSrc, hasSig: scrubNurseHasSig },
    { label: '巡回护士签名', name: circulatingNurseName, sigSrc: circulatingNurseSigSrc, hasSig: circulatingNurseHasSig },
  ];

  return (
    <div style={pageStyle}>
      <DocumentPrintHeader
        title="手术记录"
        titleEn="SURGICAL RECORD"
        nameRowScale={0.8}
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

      {/* 签名区 - 横排三列布局 */}
      {/* 签名区 - 四列横排布局 */}
      <div
        style={{
          marginTop: 40,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          width: '100%',
        }}
        className="no-break-inside"
      >
        {signItems.map((item: { label: string; name: string; sigSrc: string; hasSig: boolean }, idx: number) => (
          <div
            key={idx}
            style={{
              flex: '1 1 0',
              minWidth: 0,
              padding: '0 8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              overflow: 'visible',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: '"SimSun", "宋体", serif',
                fontSize: 13,
                color: '#000',
                fontWeight: 'normal',
                textAlign: 'left',
                lineHeight: '1.4',
              }}
            >
              <span>{item.label}：{item.name || ''}</span>
            </div>
            <div
              style={{
                width: '100%',
                height: 40,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'flex-start',
                overflow: 'visible',
                borderBottom: item.hasSig ? 'none' : '1px solid #000',
              }}
            >
              {item.sigSrc ? (
                <Image
                  src={item.sigSrc}
                  alt={`${item.name || item.label}签名`}
                  loading="eager"
                  style={{
                    height: '38px',
                    width: 'auto',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    display: 'block',
                    backgroundColor: 'transparent',
                    marginBottom: 2,
                  }}
                />
              ) : item.name ? (
                <span
                  style={{
                    fontFamily: '"KaiTi", "楷体", "STKaiti", serif',
                    fontSize: 18,
                    color: '#000',
                    lineHeight: '1.2',
                    paddingBottom: 2,
                  }}
                >
                  {item.name}
                </span>
              ) : (
                <span style={{ fontSize: 11, color: '#a0aec0', paddingBottom: 2 }}>（签名）</span>
              )}
            </div>
            <div
              style={{
                width: '100%',
                whiteSpace: 'nowrap',
                fontSize: 10.5,
                textAlign: 'right',
                overflow: 'visible',
                fontFamily: '"SimSun", "宋体", serif',
                color: '#000',
                letterSpacing: 0,
                marginTop: 4,
                lineHeight: '1.4',
              }}
            >
              日期：{data.date ? formatCnDateTime(data.date) : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SurgeryRecordPrint;
