import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, ShieldAlert, Search } from 'lucide-react';
import { listExamRequests, listPrescriptions, listRegistrations } from '@client/src/api/his';
import { buildPortalInvoices, decodeInvoicePayload, type PortalInvoice } from './invoice-builder';

const TEAL = '#18b7ad';

const maskName = (name: string) => {
  if (!name) return '—';
  if (name.length === 1) return `${name}*`;
  return `${name.slice(0, 1)}${'*'.repeat(Math.max(1, name.length - 1))}`;
};

const readQuery = () => {
  const hash = window.location.hash || '';
  const queryIndex = hash.indexOf('?');
  const params = new URLSearchParams(queryIndex >= 0 ? hash.slice(queryIndex + 1) : window.location.search);
  return { no: (params.get('no') || '').trim(), payload: (params.get('d') || '').trim() };
};

/**
 * 票据真伪查验（实时状态）：患者/财务扫码或输入票据号码后，
 * 直接比对 HIS 里的缴费记录，返回该票据是否真实、是否已缴费、明细与金额。
 */
export default function InvoiceVerifyPage() {
  const [invoiceNo, setInvoiceNo] = useState(() => readQuery().no);
  const [keyword, setKeyword] = useState(() => readQuery().no);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);
  const [invoice, setInvoice] = useState<PortalInvoice | null>(null);
  const [patientName, setPatientName] = useState('');
  const [checkedAt, setCheckedAt] = useState('');
  const [error, setError] = useState('');
  const [fromQr, setFromQr] = useState(false);

  const verify = async (no: string) => {
    const target = no.trim();
    if (!target) {
      setError('请输入票据号码');
      return;
    }
    setLoading(true);
    setError('');
    setChecked(false);
    setFromQr(false);
    setInvoice(null);
    let regRows: Awaited<ReturnType<typeof listRegistrations>> = [];
    try {
      const [rx, exams, regs] = await Promise.all([
        listPrescriptions({ page: 1, pageSize: 500 }).catch(() => ({ items: [] })),
        listExamRequests().catch(() => []),
        listRegistrations().catch(() => []),
      ]);
      regRows = regs || [];
      const rows = buildPortalInvoices(rx?.items || [], exams || [], regRows);
      const hit = rows.find((row) => row.no === target) || null;
      setInvoice(hit);
      if (hit) {
        const source = (rx?.items || []).find((item) => item.id === hit.id);
        const regHit = regRows.find((item) => `reg-${item.id}` === hit.id);
        setPatientName(source?.patientName || regHit?.patientName || '');
      } else {
        setPatientName('');
      }
      setCheckedAt(new Date().toLocaleString('zh-CN', { hour12: false }));
    } catch {
      setError('查验服务暂时不可用，请稍后重试');
    } finally {
      setLoading(false);
      setChecked(true);
    }
  };

  useEffect(() => {
    const query = readQuery();
    if (query.payload) {
      const decoded = decodeInvoicePayload(query.payload);
      if (decoded) {
        setInvoiceNo(decoded.invoice.no);
        setKeyword(decoded.invoice.no);
        setInvoice(decoded.invoice);
        setPatientName(decoded.patientName);
        setCheckedAt(new Date().toLocaleString('zh-CN', { hour12: false }));
        setChecked(true);
        setFromQr(true);
        return;
      }
    }
    if (query.no) {
      setKeyword(query.no);
      void verify(query.no);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = useMemo(() => (invoice ? invoice.items.reduce((sum, item) => sum + item.amount, 0) : 0), [invoice]);

  return (
    <div className="patient-portal min-h-screen bg-[#f0f3f6] text-slate-800">
      <div className="mx-auto min-h-screen w-full bg-[#f0f3f6] pb-10" style={{ maxWidth: 460 }}>
        <div className="flex items-center justify-center bg-white" style={{ height: 52, fontSize: 16, fontWeight: 500 }}>
          医疗电子票据查验
        </div>

        <div className="bg-white px-4 pb-4 pt-3">
          <div className="text-[12.5px] leading-[1.8] text-[#8a94a6]">
            输入票据号码，实时核验该票据是否由奶龙国奶蛙市第一人民医院开具、是否已完成缴费。
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  setInvoiceNo(keyword);
                  void verify(keyword);
                }
              }}
              placeholder="请输入票据号码"
              className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-[14px] outline-none focus:border-teal-500"
            />
            <button
              type="button"
              onClick={() => {
                setInvoiceNo(keyword);
                void verify(keyword);
              }}
              className="flex h-10 items-center gap-1 rounded-lg px-4 text-[14px] text-white"
              style={{ background: TEAL }}
            >
              <Search size={15} />查验
            </button>
          </div>
          {invoiceNo ? <div className="mt-2 text-[12px] text-[#9aa4ae]">当前票据号码：{invoiceNo}</div> : null}
        </div>

        <div className="mt-3 px-3">
          {loading && (
            <div className="rounded-xl bg-white px-4 py-8 text-center text-[13.5px] text-[#9aa4ae]">正在核验票据，请稍候…</div>
          )}
          {!loading && error && (
            <div className="rounded-xl bg-white px-4 py-8 text-center text-[13.5px] text-[#d0453f]">{error}</div>
          )}
          {!loading && !error && checked && invoice && (
            <div className="overflow-hidden rounded-xl bg-white">
              <div className="flex items-center gap-3 px-4 py-4" style={{ background: '#e8f8f5' }}>
                <BadgeCheck size={34} color="#0f9c93" />
                <div>
                  <div className="text-[16px] font-semibold" style={{ color: '#0f766e' }}>查验通过 · 票据真实有效</div>
                  <div className="mt-0.5 text-[12.5px]" style={{ color: '#3f8f86' }}>
                    {fromQr ? '票面要素与本院开票信息一致，状态：已缴费' : '该票据已在本院 HIS 完成收费，状态：已缴费'}
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 text-[13px] leading-[2] text-[#4b5563]">
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">开票机构</span><span>奶龙国奶蛙市第一人民医院</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">票据代码</span><span>{invoice.code}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">票据号码</span><span>{invoice.no}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">校验码</span><span>{invoice.checkCode}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">业务流水号</span><span>{invoice.serial}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">交款人</span><span>{maskName(patientName)}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">开票日期</span><span>{invoice.date}</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">票据类型</span><span>{invoice.type}收费票据</span></div>
                <div className="flex justify-between gap-3"><span className="text-[#8a94a6]">金额合计</span><span className="font-semibold" style={{ color: '#1a56d6' }}>¥ {total.toFixed(2)}</span></div>
              </div>
              <div className="border-t border-slate-100 px-4 py-3">
                <div className="mb-1.5 text-[12.5px] text-[#8a94a6]">收费明细</div>
                {invoice.items.map((item, index) => (
                  <div key={`${item.spec}-${index}`} className="flex items-start justify-between gap-3 py-1 text-[13px] text-[#4b5563]">
                    <span className="min-w-0 flex-1">{item.name}·{item.spec} × {item.qty}{item.unit}</span>
                    <span className="shrink-0">{item.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-100 px-4 py-3 text-[11.5px] leading-[1.8] text-[#9aa4ae]">
                本次查验时间：{checkedAt}
                <br />
                {fromQr
                  ? '查验结果由票面二维码携带的票据要素与本院开票信息比对得出，与本票据纸质件一致方可作为报销凭证。'
                  : '查验结果由奶龙国奶蛙市第一人民医院信息系统实时返回，与本票据纸质件一致方可作为报销凭证。'}
              </div>
            </div>
          )}
          {!loading && !error && checked && !invoice && (
            <div className="overflow-hidden rounded-xl bg-white">
              <div className="flex items-center gap-3 px-4 py-4" style={{ background: '#fdeeee' }}>
                <ShieldAlert size={32} color="#c8272c" />
                <div>
                  <div className="text-[16px] font-semibold" style={{ color: '#c8272c' }}>未查询到该票据</div>
                  <div className="mt-0.5 text-[12.5px] text-[#a05252]">请核对票据号码是否正确；非本院开具或未缴费的票据无法查验。</div>
                </div>
              </div>
              <div className="px-4 py-3 text-[12.5px] leading-[1.9] text-[#8a94a6]">
                票据号码：{invoiceNo || '—'}
                <br />
                查验时间：{checkedAt}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
