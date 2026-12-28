/* 检查报告单（A4）：医生在门诊工作台「回填检查报告」发出的报告，
   患者端与医生端都按医院正式报告单版式显示、打印、导出 PDF。
   版式口径：院徽院名横幅居中、标题居中，正文二级标题左对齐，表格细黑线。 */
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import { HOSPITAL_HEADER_SRC } from '@client/src/utils/hospital-assets';
import { openPrintWindow } from '@client/src/utils/print-window';

export interface ExamReportData {
  item?: string;
  findings?: string;
  conclusion?: string;
  doctor?: string;
  reviewer?: string;
  date?: string;
  patientName?: string;
  patientNo?: string;
  gender?: string;
  age?: string;
  dept?: string;
}

const esc = (v?: string) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** 多行文本：保留换行，空值给一条空白横线 */
const lines = (v?: string, minRows = 1) => {
  const text = String(v ?? '').replace(/\r\n/g, '\n').trim();
  if (!text) return Array.from({ length: minRows }, () => '<div class="blank-line">&nbsp;</div>').join('');
  return text
    .split('\n')
    .map((line) => `<div class="text-line">${esc(line) || '&nbsp;'}</div>`)
    .join('');
};

const SHEET_CSS = `
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; padding: 0; background: #fff; font-family: SimSun, "宋体", "Microsoft YaHei", "微软雅黑", sans-serif; color: #000; }
  .sheet { width: 180mm; margin: 0 auto; padding: 0; font-size: 15px; line-height: 1.9; }
  .sheet-head { text-align: center; }
  .sheet-head img { display: block; width: 100%; max-width: 540px; height: auto; margin: 0 auto 4px; }
  .sheet-title { text-align: center; font-family: SimHei, "微软雅黑", "黑体", sans-serif; font-size: 22px; font-weight: bold; letter-spacing: 2px; margin: 4px 0 8px; }
  .sheet-rule { border-bottom: 2px solid #000; margin-bottom: 10px; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  td, th { border: 1px solid #000; padding: 5px 8px; font-size: 15px; line-height: 1.8; vertical-align: middle; word-break: break-word; }
  td.lbl { width: 16%; color: #000; background: #fff; text-align: center; }
  td.val { width: 34%; }
  .block-title { margin: 10px 0 0; font-size: 15px; font-weight: bold; line-height: 1.9; text-align: left; }
  .block { border: 1px solid #000; padding: 6px 10px; min-height: 40px; }
  .block.findings { min-height: 210px; }
  .block.conclusion { min-height: 90px; }
  .text-line { min-height: 26px; line-height: 1.9; white-space: pre-wrap; }
  .blank-line { min-height: 26px; border-bottom: 1px solid #c9d2dc; }
  .sign-row { margin-top: 14px; display: flex; justify-content: flex-end; gap: 48px; font-size: 15px; }
  .sign-row span { white-space: nowrap; }
  .foot-note { margin-top: 10px; font-size: 12.5px; color: #444; line-height: 1.7; }
  @media print {
    @page { size: A4; margin: 15mm; }
    .sheet { width: auto; }
    .block.findings { min-height: 210px; }
  }
`;

function examReportBodyHtml(data: ExamReportData): string {
  const date = data.date || '';
  return `
    <div class="sheet-head">
      <img src="${HOSPITAL_HEADER_SRC}" alt="医院院徽与院名" />
      <div class="sheet-title">检 查 报 告 单</div>
      <div class="sheet-rule"></div>
    </div>
    <table>
      <tr>
        <td class="lbl">姓　名</td><td class="val">${esc(data.patientName) || '&nbsp;'}</td>
        <td class="lbl">性　别</td><td class="val">${esc(data.gender) || '&nbsp;'}</td>
        <td class="lbl">年　龄</td><td class="val">${esc(data.age) || '&nbsp;'}</td>
      </tr>
      <tr>
        <td class="lbl">就诊号</td><td class="val">${esc(data.patientNo) || '&nbsp;'}</td>
        <td class="lbl">科　室</td><td class="val">${esc(data.dept) || '&nbsp;'}</td>
        <td class="lbl">报告日期</td><td class="val">${esc(date) || '&nbsp;'}</td>
      </tr>
      <tr>
        <td class="lbl">检查项目</td><td class="val" colspan="5">${esc(data.item) || '&nbsp;'}</td>
      </tr>
    </table>
    <div class="block-title">检查所见：</div>
    <div class="block findings">${lines(data.findings, 6)}</div>
    <div class="block-title">检查结论：</div>
    <div class="block conclusion">${lines(data.conclusion, 3)}</div>
    <div class="sign-row">
      <span>报告医师：${esc(data.doctor) || '　　　　'}</span>
      <span>审核医师：${esc(data.reviewer) || '　　　　'}</span>
      <span>报告日期：${esc(date) || '　　　　'}</span>
    </div>
    <div class="foot-note">本报告仅对本次检查负责，仅供临床参考；如有疑问请携带本报告到院复查。</div>
  `;
}

/** 在新窗口打印 / 导出 PDF */
export function printExamReport(data: ExamReportData): void {
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${SHEET_CSS}</style></head>
    <body><div class="sheet">${examReportBodyHtml(data)}</div></body></html>`;
  openPrintWindow(html, `检查报告单${data.patientName ? `-${data.patientName}` : ''}`, { pageSize: 'A4', pageMargin: '15mm' });
}

/** A4 报告单正文（用于页面内预览） */
export function ExamReportSheet({ data }: { data: ExamReportData }) {
  return (
    <div
      className="exam-report-sheet"
      style={{ background: '#fff', width: '100%', maxWidth: 760, margin: '0 auto' }}
      /* 版面与打印窗口共用一份 HTML，做到“预览什么就打印什么” */
      dangerouslySetInnerHTML={{ __html: `<style>${SHEET_CSS.replace(/@media print[\s\S]*?}$/, '')}</style><div class="sheet" style="width:100%">${examReportBodyHtml(data)}</div>` }}
    />
  );
}

/** 报告单弹层：预览 + 打印 / 导出 PDF */
export function ExamReportDialog({
  open,
  data,
  onClose,
}: {
  open: boolean;
  data: ExamReportData | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !data || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/45 p-3"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="flex max-h-[94vh] w-full max-w-[820px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="检查报告单"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2.5">
          <span className="text-[15px] font-semibold text-slate-800">检查报告单</span>
          <span className="text-[12px] text-slate-400">{data.item || ''}</span>
          <button type="button" onClick={onClose} className="ml-auto rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="关闭">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-auto bg-[#f5f7fa] px-3 py-3">
          <div className="mx-auto bg-white p-6 shadow-sm" style={{ maxWidth: 760 }}>
            <ExamReportSheet data={data} />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-4 py-2.5">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-200 px-3 py-1.5 text-[13px] text-slate-600 hover:bg-slate-50">
            关闭
          </button>
          <button
            type="button"
            onClick={() => printExamReport(data)}
            className="flex items-center gap-1.5 rounded-md bg-teal-600 px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-teal-700"
          >
            <Printer size={15} />
            打印 / 导出 PDF
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default ExamReportSheet;
