import { useRef, forwardRef, useImperativeHandle } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Image } from '@client/src/components/ui/image';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';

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

      let hasPrinted = false;

      const tryPrint = (): void => {
        if (printWin.closed) return;
        if (hasPrinted) return;
        try {
          if (
            !printWin.document.body ||
            printWin.document.body.innerHTML.length < 50
          ) {
            return;
          }
        } catch (_e) {
          return;
        }
        hasPrinted = true;
        try {
          printWin.focus();
          printWin.print();
        } catch (e) {
          logger.warn('打印窗口打印失败', e);
        }
      };

      const closeAfterPrint = (): void => {
        if (hasPrinted) return;
        hasPrinted = true;
        try {
          printWin.close();
        } catch (_e) {
          // ignore
        }
      };

      printWin.addEventListener('afterprint', closeAfterPrint);

      printWin.onload = () => {
        // 等待图片加载
        const imgs = printWin.document.querySelectorAll('img');
        let pending = imgs.length;
        if (pending === 0) {
          tryPrint();
          return;
        }
        let settled = false;
        const checkDone = (): void => {
          if (settled) return;
          pending -= 1;
          if (pending <= 0) {
            settled = true;
            tryPrint();
          }
        };
        imgs.forEach((img: HTMLImageElement) => {
          if (img.complete && img.naturalWidth !== 0) {
            checkDone();
          } else if (img.complete) {
            checkDone();
          } else {
            img.onload = checkDone;
            img.onerror = checkDone;
          }
        });

        // 3秒兜底
        setTimeout(() => {
          if (!hasPrinted) tryPrint();
        }, 3000);
      };

      // 5秒全局兜底
      setTimeout(() => {
        if (!printWin.closed && !hasPrinted) {
          tryPrint();
        }
      }, 5000);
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
        color: '#1a202c',
        fontFamily:
          '"SimSun", "Songti SC", "Noto Serif CJK SC", serif',
        fontSize: '14px',
        lineHeight: 1.7,
      }}
    >
      {/* 医院名称 */}
      <div
        style={{
          textAlign: 'center',
          marginBottom: '4px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Image
            src={nailongEmblem}
            alt="院徽"
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              objectFit: 'cover',
            }}
          />
          <div style={{ textAlign: 'left' }}>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                letterSpacing: '4px',
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
              }}
            >
              {hospitalName}
            </div>
            <div
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: '11px',
                fontWeight: 'normal',
                color: '#555',
                letterSpacing: '0.2em',
                lineHeight: 1.4,
                marginTop: 4,
                whiteSpace: 'nowrap',
              }}
            >
              NAILONG FIRST PEOPLE&apos;S HOSPITAL
            </div>
          </div>
        </div>
      </div>

      {/* 申请单类型 */}
      <div
        style={{
          textAlign: 'center',
          fontSize: '18px',
          fontWeight: 'bold',
          letterSpacing: '2px',
          marginBottom: '16px',
          paddingBottom: '8px',
          borderBottom: '2px solid #1a202c',
        }}
      >
        {requestTypeName}
      </div>

      {/* 申请单号 + 状态 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          fontSize: '13px',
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

      {/* 患者信息表格 */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginBottom: '16px',
          fontSize: '14px',
        }}
      >
        <tbody>
          <tr>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                width: '12%',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              姓名
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                width: '21%',
              }}
            >
              {request.patientName || '—'}
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                width: '12%',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              性别
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                width: '15%',
              }}
            >
              {request.gender || '—'}
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                width: '12%',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              年龄
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                width: '28%',
              }}
            >
              {request.age || '—'}
            </td>
          </tr>
          <tr>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              科室
            </td>
            <td
              style={{ border: '1px solid #333', padding: '6px 10px' }}
            >
              {request.department || '—'}
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              病区
            </td>
            <td
              style={{ border: '1px solid #333', padding: '6px 10px' }}
            >
              {request.ward || '—'}
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              床号
            </td>
            <td
              style={{ border: '1px solid #333', padding: '6px 10px' }}
            >
              {request.bedNo || '—'}
            </td>
          </tr>
          <tr>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              {patientNoLabel}
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                fontFamily: 'monospace',
              }}
              colSpan={2}
            >
              {request.patientNo || '—'}
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
                backgroundColor: '#f7fafc',
                fontWeight: 'bold',
              }}
            >
              申请时间
            </td>
            <td
              style={{
                border: '1px solid #333',
                padding: '6px 10px',
              }}
              colSpan={2}
            >
              {request.createdAt
                ? formatDate(request.createdAt)
                : '—'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* 临床诊断 */}
      <div style={{ marginBottom: '16px' }}>
        <div
          style={{
            fontWeight: 'bold',
            marginBottom: '6px',
            fontSize: '14px',
          }}
        >
          临床诊断：
        </div>
        <div
          style={{
            border: '1px solid #333',
            padding: '8px 12px',
            minHeight: '48px',
            backgroundColor: '#fff',
            whiteSpace: 'pre-wrap',
          }}
        >
          {request.clinicalIndication || '—'}
        </div>
      </div>

      {/* 检查项目表格 */}
      <div style={{ marginBottom: '16px' }}>
        <div
          style={{
            fontWeight: 'bold',
            marginBottom: '6px',
            fontSize: '14px',
          }}
        >
          检查项目：
        </div>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#f7fafc' }}>
              <th
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                  textAlign: 'left',
                  width: '8%',
                  fontWeight: 'bold',
                }}
              >
                序号
              </th>
              <th
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                  textAlign: 'left',
                  width: '42%',
                  fontWeight: 'bold',
                }}
              >
                项目名称
              </th>
              <th
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                  textAlign: 'left',
                  width: '30%',
                  fontWeight: 'bold',
                }}
              >
                检查类别
              </th>
              <th
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                  textAlign: 'center',
                  width: '20%',
                  fontWeight: 'bold',
                }}
              >
                数量
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                  textAlign: 'center',
                }}
              >
                1
              </td>
              <td
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                }}
              >
                {request.examItem || '—'}
              </td>
              <td
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                }}
              >
                {request.examCategory || '—'}
              </td>
              <td
                style={{
                  border: '1px solid #333',
                  padding: '6px 10px',
                  textAlign: 'center',
                }}
              >
                1次
              </td>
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
        }}
      >
        <div>
          申请医生：
          <span style={{ fontWeight: 'bold' }}>
            {request.orderingDoctor || '—'}
          </span>
        </div>
        <div>
          申请科室：
          <span style={{ fontWeight: 'bold' }}>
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
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;
}

export default ExamRequestPrint;
