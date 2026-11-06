import { useRef, forwardRef, useImperativeHandle } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { PrintDocumentHeader } from '@client/src/components/print/PrintDocumentHeader';

export interface ExamRequestData {
  id: string;
  requestType:
    | 'lab'
    | 'radiology'
    | 'ultrasound'
    | 'ecg'
    | 'endoscopy'
    | 'pathology';
  patientName: string;
  gender?: string;
  age?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  patientNo?: string;
  examItem: string;
  examCategory?: string;
  clinicalIndication?: string;
  orderingDoctor?: string;
  status?: string;
  createdAt?: string;
  requestNo?: string;
}

interface ExamRequestPrintProps {
  request: ExamRequestData;
  hospitalName?: string;
}

const REQUEST_TYPE_NAMES: Record<string, string> = {
  lab: '检验科检查申请单',
  radiology: '放射科检查申请单',
  ultrasound: '超声科检查申请单',
  ecg: '心电图检查申请单',
  endoscopy: '内镜室检查申请单',
  pathology: '病理科检查申请单',
};

const STATUS_LABELS: Record<string, string> = {
  pending: '待检',
  sampling: '采样中',
  processing: '检验中',
  paid: '已缴费',
  resulted: '已报告',
  cancelled: '已取消',
};

const getPatientNoLabel = (patientNo?: string): string => {
  if (!patientNo) return '病案号';
  if (patientNo.startsWith('MZ')) return '门诊号';
  if (patientNo.startsWith('ZY')) return '住院号';
  return '病案号';
};

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
};

export interface ExamRequestPrintHandle {
  handlePrint: () => void;
  handleExportImage: () => Promise<void>;
}

export const ExamRequestPrint = forwardRef<
  ExamRequestPrintHandle,
  ExamRequestPrintProps
>(({ request, hospitalName = '奶龙国第一人民医院' }, ref) => {
  const printRef = useRef<HTMLDivElement>(null);

  const requestTypeName =
    REQUEST_TYPE_NAMES[request.requestType] || '检查申请单';
  const patientNoLabel = getPatientNoLabel(request.patientNo);
  const statusLabel = request.status
    ? STATUS_LABELS[request.status] || request.status
    : '';

  useImperativeHandle(ref, () => ({
    handlePrint: () => {
      const printWin = window.open(
        '',
        '_blank',
        'width=800,height=1100',
      );
      if (!printWin) {
        logger.warn('打印窗口被浏览器拦截');
        window.print();
        return;
      }

      const contentEl = printRef.current;
      if (!contentEl) return;

      const htmlContent = buildPrintHtml(
        hospitalName,
        requestTypeName,
        contentEl.innerHTML,
      );

      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
    },

    handleExportImage: async () => {
      const contentEl = printRef.current;
      if (!contentEl) return;

      try {
        const { toPng } = await import('html-to-image');
        const dataUrl = await toPng(contentEl, {
          backgroundColor: '#ffffff',
          pixelRatio: 2,
        });
        const link = document.createElement('a');
        link.download = `${requestTypeName}-${request.patientName || request.id.slice(0, 8)}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        logger.error('导出图片失败', err);
        throw err;
      }
    },
  }));

  return (
    <div
      ref={printRef}
      className="exam-request-print"
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: '20mm 18mm',
        boxSizing: 'border-box',
        background: '#ffffff',
        color: '#000',
        fontFamily:
          '"SimSun", "Songti SC", "Noto Serif CJK SC", serif',
        fontSize: '14px',
        lineHeight: 1.7,
      }}
    >
      <PrintDocumentHeader
        hospitalName={hospitalName}
        title={requestTypeName}
        cnFontSize={24}
        enFontSize={13}
        cnLetterSpacing="2px"
        enLetterSpacing="0.5px"
        titleFontSize={20}
        titleLetterSpacing="0.15em"
        hospitalBlockWidth={420}
        showDivider={true}
        dividerWidth="2px"
        titleMarginBottom={16}
        subtitleContent={
          <div style={{ marginBottom: '16px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12.5,
                fontFamily: '"SimSun", "宋体", serif',
                color: '#000',
                whiteSpace: 'nowrap',
              }}
            >
              <div>
                申请单号：
                <span style={{ fontFamily: 'monospace' }}>
                  {request.requestNo || request.id.slice(0, 12)}
                </span>
              </div>
              {statusLabel && (
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 10px',
                    fontSize: '12px',
                    border: '1px solid #666',
                    borderRadius: '4px',
                    color: '#333',
                    backgroundColor: '#f7fafc',
                    fontWeight: 'normal',
                  }}
                >
                  {statusLabel}
                </span>
              )}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 10.5,
                fontFamily: "'Palatino', 'Book Antiqua', Georgia, serif",
                fontStyle: 'italic',
                color: '#000',
                marginTop: 2,
                whiteSpace: 'nowrap',
              }}
            >
              <div>
                Request No.:{' '}
                <span style={{ fontFamily: 'monospace', fontStyle: 'normal' }}>
                  {request.requestNo || request.id.slice(0, 12)}
                </span>
              </div>
              {statusLabel && (
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 10px',
                    fontSize: '10.5px',
                    border: '1px solid #666',
                    borderRadius: '4px',
                    color: '#333',
                    backgroundColor: '#f7fafc',
                    fontWeight: 'normal',
                  }}
                >
                  {request.status === 'pending' ? 'PENDING' : request.status === 'paid' ? 'PAID' : request.status === 'resulted' ? 'RESULTED' : request.status === 'cancelled' ? 'CANCELLED' : statusLabel.toUpperCase()}
                </span>
              )}
            </div>
          </div>
        }
      />

      {/* 患者信息表格 */}
      <table className="print-table" style={{ marginBottom: '16px' }}>
        <colgroup>
          <col style={{ width: '9%' }} />
          <col style={{ width: '24%' }} />
          <col style={{ width: '9%' }} />
          <col style={{ width: '14%' }} />
          <col style={{ width: '9%' }} />
          <col style={{ width: '35%' }} />
        </colgroup>
        <tbody>
          <tr>
            <th style={{ width: '9%', backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              姓名
            </th>
            <td style={{ width: '24%', whiteSpace: 'nowrap' }}>
              {request.patientName || '—'}
            </td>
            <th style={{ width: '9%', backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              性别
            </th>
            <td style={{ width: '14%', whiteSpace: 'nowrap' }}>
              {request.gender || '—'}
            </td>
            <th style={{ width: '9%', backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              年龄
            </th>
            <td style={{ width: '35%', whiteSpace: 'nowrap' }}>
              {request.age || '—'}
            </td>
          </tr>
          <tr>
            <th style={{ backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              科室
            </th>
            <td style={{ whiteSpace: 'nowrap' }}>{request.department || '—'}</td>
            <th style={{ backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              病区
            </th>
            <td style={{ whiteSpace: 'nowrap' }}>{request.ward || '—'}</td>
            <th style={{ backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              床号
            </th>
            <td style={{ whiteSpace: 'nowrap' }}>{request.bedNo || '—'}</td>
          </tr>
          <tr>
            <th style={{ backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              {patientNoLabel}
            </th>
            <td style={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }} colSpan={2}>
              {request.patientNo || '—'}
            </td>
            <th style={{ backgroundColor: '#f7fafc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              申请时间
            </th>
            <td colSpan={2} style={{ whiteSpace: 'nowrap' }}>
              {request.createdAt
                ? formatDate(request.createdAt)
                : '—'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* 临床诊断 */}
      <div style={{ marginBottom: '16px', color: '#000' }}>
        <div
          style={{
            fontWeight: 'bold',
            marginBottom: '6px',
            fontSize: '14px',
            color: '#000',
          }}
        >
          临床诊断：
        </div>
        <div
          className="print-input"
          style={{
            minHeight: '48px',
            backgroundColor: '#fff',
            whiteSpace: 'pre-wrap',
            color: '#000',
          }}
        >
          {request.clinicalIndication || '—'}
        </div>
      </div>

      {/* 检查项目表格 */}
      <div style={{ marginBottom: '16px', color: '#000' }}>
        <div
          style={{
            fontWeight: 'bold',
            marginBottom: '6px',
            fontSize: '14px',
            color: '#000',
          }}
        >
          检查项目：
        </div>
        <table className="print-table">
          <colgroup>
            <col style={{ width: '8%' }} />
            <col style={{ width: '44%' }} />
            <col style={{ width: '28%' }} />
            <col style={{ width: '20%' }} />
          </colgroup>
          <thead>
            <tr style={{ backgroundColor: '#f7fafc' }}>
              <th style={{ textAlign: 'left', width: '8%', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                序号
              </th>
              <th style={{ textAlign: 'left', width: '44%', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                项目名称
              </th>
              <th style={{ textAlign: 'left', width: '28%', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                检查类别
              </th>
              <th style={{ textAlign: 'center', width: '20%', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                数量
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>1</td>
              <td style={{ whiteSpace: 'nowrap' }}>{request.examItem || '—'}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{request.examCategory || '—'}</td>
              <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>1次</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 申请信息 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '24px',
          fontSize: '14px',
          color: '#000',
        }}
      >
        <div>
          申请医生：
          <span style={{ fontWeight: 'bold', color: '#000' }}>
            {request.orderingDoctor || '—'}
          </span>
        </div>
        <div>
          申请科室：
          <span style={{ fontWeight: 'bold', color: '#000' }}>
            {request.department || '—'}
          </span>
        </div>
      </div>

      {/* 底部备注 */}
      <div
        style={{
          marginTop: '32px',
          padding: '10px 12px',
          border: '1px dashed #999',
          fontSize: '12px',
          color: '#555',
          lineHeight: 1.8,
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
          备注 / 注意事项：
        </div>
        <div>1. 本申请单经医生签字后生效。</div>
        <div>2. 请患者携带申请单前往相应检查科室登记。</div>
        <div>3. 检查前请仔细阅读各检查项目的注意事项说明。</div>
        <div>4. 如有疑问请咨询开单医生或检查科室。</div>
      </div>
    </div>
  );
});

ExamRequestPrint.displayName = 'ExamRequestPrint';

function buildPrintHtml(
  hospitalName: string,
  title: string,
  bodyHtml: string,
): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: "SimSun", "Songti SC", "Noto Serif CJK SC", serif;
      font-size: 14px;
      line-height: 1.7;
      color: #1a202c;
      background: #fff;
    }
    .exam-request-print {
      width: 210mm;
      min-height: 297mm;
      padding: 20mm 18mm;
      box-sizing: border-box;
      background: #fff;
    }
    .print-input {
      border: 1px solid #1a202c;
      background: transparent;
      box-shadow: none;
      outline: none;
      color: #1a202c;
      padding: 6px 8px;
      font-size: 10.5pt;
      line-height: 1.5;
      border-radius: 0;
      box-sizing: border-box;
      width: 100%;
      vertical-align: middle;
      resize: none;
    }
    .print-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 10.5pt;
      line-height: 1.5;
      color: #1a202c;
    }
    .print-table th,
    .print-table td {
      border: 1px solid #1a202c;
      padding: 6px 8px;
      vertical-align: middle;
      text-align: left;
      word-break: break-word;
    }
    .print-table th {
      font-weight: normal;
      background: transparent;
      text-align: right;
      white-space: nowrap;
      padding-right: 8px;
    }
    .print-table th.label-cell {
      width: 80px;
      text-align: right;
    }
    .print-label {
      white-space: nowrap;
      font-weight: normal;
      color: #1a202c;
      text-align: right;
      vertical-align: middle;
      padding-right: 4px;
      flex-shrink: 0;
    }
    .print-label-row {
      display: flex;
      align-items: baseline;
      gap: 4px;
      flex-wrap: nowrap;
    }
    .print-value {
      flex: 1;
      min-width: 0;
      border-bottom: 1px solid #94a3b8;
      line-height: 1.5;
      word-break: break-word;
      text-align: left;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .no-print { display: none !important; }
      .print-table th,
      .print-table td {
        border-width: 0.5pt !important;
      }
    }
  </style>
</head>
<body>
  ${bodyHtml}
<script>
(function() {
  function doPrint() {
    try { window.focus(); window.print(); } catch(e) {}
  }
  if (document.readyState === 'complete') {
    setTimeout(doPrint, 150);
  } else {
    window.addEventListener('load', function() { setTimeout(doPrint, 150); });
  }
})();
<\/script>
</body>
</html>`;
}

export default ExamRequestPrint;
