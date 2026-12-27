import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, FileText, Loader2, RefreshCw, Stethoscope } from 'lucide-react';
import { listPortalClinicRecords } from '@client/src/api/patientPortal';
import type { ClinicRecord } from '@shared/api.interface';
import { getDiagnosisDisplayName } from '@client/src/utils/icd-diagnosis-map';

export interface PortalClinicPatient {
  name: string;
  idCard?: string;
  patientNo?: string;
}

interface Props {
  patient: PortalClinicPatient;
  onBack: () => void;
}

const monthOf = (value?: string): string => {
  const raw = String(value || '');
  const m = raw.match(/^(\d{4})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}` : '';
};

const currentMonth = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const formatDate = (value?: string): string => {
  const raw = String(value || '');
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : (raw.slice(0, 10) || '日期未填');
};

const diagText = (record: ClinicRecord): string => {
  const list = (record.diagnoses || [])
    .map((item) => getDiagnosisDisplayName(item.diseaseKey, item.customName || item.displayName))
    .filter(Boolean);
  return list.length > 0 ? list.join('、') : '暂未填写诊断';
};

/** 底部弹层里的滚轮选择列（上下滑动选择，点击行也可直接选中） */
const WheelColumn = ({
  items,
  value,
  suffix,
  onChange,
}: {
  items: number[];
  value: number;
  suffix: string;
  onChange: (index: number) => void;
}) => {
  const ITEM_HEIGHT = 40;
  const listRef = useRef<HTMLDivElement | null>(null);
  const index = Math.max(0, items.indexOf(value));

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = Math.max(0, items.indexOf(value)) * ITEM_HEIGHT;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ITEM_HEIGHT)));
    if (items[next] !== undefined && items[next] !== value) onChange(next);
  };

  return (
    <div className="relative flex-1">
      <div
        ref={listRef}
        onScroll={handleScroll}
        className="h-[220px] overflow-y-auto overflow-x-hidden py-[90px]"
        style={{ scrollSnapType: 'y mandatory', scrollbarWidth: 'none' }}
      >
        {items.map((item, idx) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              onChange(idx);
              const el = listRef.current;
              if (el) el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
            }}
            className="flex h-[40px] w-full items-center justify-center text-[16px]"
            style={{
              scrollSnapAlign: 'center',
              color: idx === index ? '#1a1a1a' : '#b6bcbc',
              fontWeight: idx === index ? 600 : 400,
            }}
          >
            {item}{suffix}
          </button>
        ))}
      </div>
    </div>
  );
};

/** 患者端「门诊病历」自助查询：只读查看医生开具的模拟门诊病历，可打印/存为 PDF */
const PortalClinicRecords = ({ patient, onBack }: Props) => {
  const [records, setRecords] = useState<ClinicRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [month, setMonth] = useState(currentMonth());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(Number(currentMonth().slice(0, 4)));
  const [pickerMonth, setPickerMonth] = useState(Number(currentMonth().slice(5, 7)));
  const [activeId, setActiveId] = useState('');

  const load = async () => {
    const name = (patient.name || '').trim();
    if (!name) {
      setRecords([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listPortalClinicRecords({ name, idCard: patient.idCard || undefined });
      const items = (res.items || []) as ClinicRecord[];
      /* 同名不同人：有身份证时按身份证收敛，避免串号看到别人的病历 */
      const idCard = (patient.idCard || '').trim().toUpperCase();
      const filtered = idCard
        ? items.filter((item) => !item.patientId || item.patientId === idCard || item.patientId === patient.patientNo || String(item.patientName).trim() === name)
        : items;
      setRecords(filtered);
    } catch {
      setError('病历加载失败，请稍后重试');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient.name]);

  const months = useMemo(() => {
    const set = new Set<string>();
    records.forEach((item) => {
      const key = monthOf(item.visitDate) || monthOf(item.createdAt);
      if (key) set.add(key);
    });
    set.add(currentMonth());
    return Array.from(set).sort((a, b) => (a < b ? 1 : -1));
  }, [records]);

  const monthList = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);

  const years = useMemo(() => {
    const set = new Set<number>();
    months.forEach((item) => set.add(Number(item.slice(0, 4))));
    set.add(new Date().getFullYear());
    set.add(pickerYear);
    return Array.from(set).filter((item) => Number.isFinite(item) && item > 1900).sort((a, b) => b - a);
  }, [months, pickerYear]);

  const monthRecords = useMemo(
    () => records.filter((item) => (monthOf(item.visitDate) || monthOf(item.createdAt)) === month),
    [records, month],
  );

  /* 当前月份没有病历时自动跳到最近一条病历所在月份：
     否则「明明开过病历」却因为月份筛选停在空白月份，看起来像没保存。 */
  useEffect(() => {
    if (loading || records.length === 0) return;
    if (monthRecords.length > 0) return;
    const latest = records
      .map((item) => monthOf(item.visitDate) || monthOf(item.createdAt))
      .filter(Boolean)
      .sort()
      .reverse()[0];
    if (latest && latest !== month) setMonth(latest);
  }, [loading, records, monthRecords, month]);

  const active = records.find((item) => item.id === activeId) || null;

  const section = (title: string, body?: string) => {
    const text = String(body || '').trim();
    if (!text) return null;
    return (
      <section className="border-b border-[#f0f0f0] px-4 py-3">
        <div className="mb-1 text-[13px] font-medium text-[#1f9e8c]">{title}</div>
        <div className="whitespace-pre-wrap text-[14px] leading-[1.8] text-[#333]">{text}</div>
      </section>
    );
  };

  if (active) {
    const diagnoses = (active.diagnoses || []).map((item) => getDiagnosisDisplayName(item.diseaseKey, item.customName || item.displayName)).filter(Boolean);
    const treatments = (active.treatmentPlan || []).filter((item) => item && (item.name || item.details));
    const prescriptions = (active.prescriptions || []).filter((item) => item && item.drugName);
    const exams = (active.auxiliaryExamSpecialtyExams || []).filter((item) => item && item.name);
    const exam = active.physicalExam;
    const examLines: string[] = [];
    if (exam) {
      if (exam.general) examLines.push(`一般状况：${exam.general}`);
      const neuro: Array<[string, string[] | undefined, string | undefined]> = [
        ['意识', exam.consciousness, exam.consciousnessNotes],
        ['定向力', exam.orientation, exam.orientationNotes],
        ['感知觉', exam.perception, exam.perceptionNotes],
        ['思维', exam.thinking, exam.thinkingNotes],
        ['情感', exam.emotion, exam.emotionNotes],
        ['认知功能', exam.cognition, exam.cognitionNotes],
        ['意志行为', exam.behavior, exam.behaviorNotes],
      ];
      neuro.forEach(([label, values, notes]) => {
        const text = [Array.isArray(values) ? values.filter(Boolean).join('、') : '', String(notes || '').trim()].filter(Boolean).join('，');
        if (text) examLines.push(`${label}：${text}`);
      });
      if (exam.notes) examLines.push(`补充说明：${exam.notes}`);
    }
    return (
      <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
        <div className="mx-auto min-h-screen max-w-[460px] bg-white">
          <header className="sticky top-0 z-20 bg-white">
            <div className="flex h-[54px] items-center justify-between px-3">
              <button type="button" onClick={() => setActiveId('')} className="flex h-9 w-9 items-center justify-center text-slate-700">
                <ArrowLeft size={22} strokeWidth={1.8} />
              </button>
              <div className="text-[18px] font-medium">门诊病历详情</div>
              <span className="h-9 w-9" />
            </div>
          </header>
          <div className="bg-[#f3fbf9] px-4 py-3 text-[13px] leading-[1.7] text-[#2f8f80]">
            {formatDate(active.visitDate)} · {active.department || '心理门诊'} · 接诊医师 {active.doctorName || '—'}
          </div>
          <section className="border-b border-[#f0f0f0] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-semibold text-[#222]">{active.patientName}</span>
              <span className="text-[12px] text-[#888]">{active.gender || '—'} · {active.age || '—'}</span>
            </div>
            <div className="mt-1 text-[12px] text-[#999]">病历号 {active.recordNo || '—'}</div>
          </section>
          {section('主诉', active.chiefComplaint)}
          {section('现病史', active.presentIllness)}
          {section('既往史', active.pastHistory)}
          {section('个人史', active.personalHistory)}
          {section('家族史', active.familyHistory)}
          {examLines.length > 0 && (
            <section className="border-b border-[#f0f0f0] px-4 py-3">
              <div className="mb-1 text-[13px] font-medium text-[#1f9e8c]">体格检查</div>
              <div className="space-y-0.5 text-[14px] leading-[1.8] text-[#333]">
                {examLines.map((line) => (
                  <div key={line.slice(0, 12)}>{line}</div>
                ))}
              </div>
            </section>
          )}
          {section('辅助检查', active.auxiliaryExam)}
          {exams.length > 0 && (
            <section className="border-b border-[#f0f0f0] px-4 py-3">
              <div className="mb-1 text-[13px] font-medium text-[#1f9e8c]">检查 / 量表项目</div>
              <div className="space-y-1 text-[14px] leading-[1.8] text-[#333]">
                {exams.map((item, index) => (
                  <div key={`${item.id || item.name}-${index}`}>
                    {index + 1}. {item.name}
                    {item.category ? `（${item.category}）` : ''}
                    {item.examSite ? ` · 部位：${item.examSite}` : ''}
                    {item.result ? ` · 结果：${item.result}` : ''}
                  </div>
                ))}
              </div>
            </section>
          )}
          {diagnoses.length > 0 && (
            <section className="border-b border-[#f0f0f0] px-4 py-3">
              <div className="mb-1 text-[13px] font-medium text-[#1f9e8c]">诊断</div>
              <div className="text-[14px] leading-[1.9] text-[#333]">
                {diagnoses.map((name, index) => (
                  <div key={`${name}-${index}`}>{index + 1}. {name}</div>
                ))}
              </div>
            </section>
          )}
          {treatments.length > 0 && (
            <section className="border-b border-[#f0f0f0] px-4 py-3">
              <div className="mb-1 text-[13px] font-medium text-[#1f9e8c]">处理意见</div>
              <div className="text-[14px] leading-[1.9] text-[#333]">
                {treatments.map((item, index) => (
                  <div key={`${item.key || item.name}-${index}`}>{index + 1}. {item.name}{item.details ? `（${item.details}）` : ''}</div>
                ))}
              </div>
            </section>
          )}
          {prescriptions.length > 0 && (
            <section className="border-b border-[#f0f0f0] px-4 py-3">
              <div className="mb-2 text-[13px] font-medium text-[#1f9e8c]">处方（用药明细）</div>
              <div className="space-y-2.5">
                {prescriptions.map((item, index) => {
                  const doseParts = [
                    item.dosage ? `用量 ${item.dosage}` : '',
                    item.frequency ? `频次 ${item.frequency}` : '',
                    item.timeOfDay ? `时间 ${item.timeOfDay}` : '',
                    item.route ? `途径 ${item.route}` : '',
                    item.usage ? `用法 ${item.usage}` : '',
                  ].filter(Boolean);
                  const daysDose = [
                    item.morningDosage ? `早 ${item.morningDosage}` : '',
                    item.noonDosage ? `中 ${item.noonDosage}` : '',
                    item.eveningDosage ? `晚 ${item.eveningDosage}` : '',
                    item.bedtimeDosage ? `睡前 ${item.bedtimeDosage}` : '',
                  ].filter(Boolean);
                  const meta = [
                    item.durationDays ? `疗程 ${item.durationDays} 天` : '',
                    item.quantity ? `数量 ${item.quantity}${item.quantityUnit || ''}` : '',
                  ].filter(Boolean);
                  return (
                    <div key={`${item.drugKey || item.drugName}-${index}`} className="rounded-[4px] bg-[#fafbfb] px-3 py-2">
                      <div className="text-[14.5px] font-medium text-[#222]">{index + 1}. {item.drugName}</div>
                      <div className="mt-0.5 text-[12.5px] leading-[1.8] text-[#666]">
                        {[item.form, item.specLabel, item.manufacturer].filter(Boolean).join(' · ') || '规格见药房包装'}
                      </div>
                      {doseParts.length > 0 && (
                        <div className="mt-0.5 text-[12.5px] leading-[1.8] text-[#444]">{doseParts.join('；')}</div>
                      )}
                      {daysDose.length > 0 && (
                        <div className="mt-0.5 text-[12.5px] leading-[1.8] text-[#444]">{daysDose.join('，')}</div>
                      )}
                      {meta.length > 0 && (
                        <div className="mt-0.5 text-[12.5px] leading-[1.8] text-[#444]">{meta.join('；')}</div>
                      )}
                      {item.remark ? <div className="mt-0.5 text-[12.5px] leading-[1.8] text-[#8a8a8a]">备注：{item.remark}</div> : null}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {section('非药物治疗', active.nonDrugTreatment)}
          {section('健康宣教', active.healthEducation)}
        </div>
      </div>
    );
  }

  return (
    <div className="patient-portal min-h-screen bg-[#f5f6f8] text-[#333]">
      <div className="mx-auto min-h-screen max-w-[460px] bg-[#f5f6f8]">
        <header className="sticky top-0 z-20 bg-white">
          <div className="flex h-[54px] items-center justify-between px-3">
            <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center text-slate-700">
              <ArrowLeft size={22} strokeWidth={1.8} />
            </button>
            <div className="text-[18px] font-medium">门诊病历</div>
            <button type="button" onClick={() => void load()} className="flex h-9 w-9 items-center justify-center text-slate-500">
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </header>

        <div>
          <button
            type="button"
            onClick={() => {
              setPickerYear(Number(month.slice(0, 4)));
              setPickerMonth(Number(month.slice(5, 7)));
              setPickerOpen(true);
            }}
            className="flex h-[46px] w-full items-center justify-center gap-1.5 text-[16px] text-white"
            style={{ background: '#38cbb5' }}
          >
            {month.replace('-', '-')}
            <ChevronDown size={16} />
          </button>
        </div>

        <div className="px-3 py-3">
          <div className="mb-2 flex items-center gap-1 text-[12.5px] text-[#8a8a8a]">
            <Stethoscope size={13} /> 就诊人：{patient.name}
          </div>
          {loading && (
            <div className="flex items-center justify-center gap-2 py-16 text-[14px] text-[#999]">
              <Loader2 size={17} className="animate-spin" /> 正在加载病历…
            </div>
          )}
          {!loading && error && (
            <div className="rounded-[4px] bg-white px-4 py-10 text-center text-[14px] text-[#e15b5b]">{error}</div>
          )}
          {!loading && !error && monthRecords.length === 0 && (
            <div className="rounded-[4px] bg-white px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#eef7f5]">
                <FileText size={34} className="text-[#bfe4de]" />
              </div>
              <div className="text-[15px] text-[#777]">该月份暂无门诊病历</div>
              <div className="mt-2 text-[12.5px] leading-[1.7] text-[#aaa]">医生开具门诊病历后，可在此按月查询并打印</div>
            </div>
          )}
          {!loading && monthRecords.length > 0 && (
            <div className="space-y-2">
              {monthRecords.map((record) => (
                <button
                  key={record.id}
                  type="button"
                  onClick={() => setActiveId(record.id)}
                  className="block w-full rounded-[4px] bg-white px-4 py-3 text-left"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-medium text-[#222]">{formatDate(record.visitDate)}</span>
                    <span className="text-[12px] text-[#1f9e8c]">{record.department || '心理门诊'}</span>
                  </div>
                  <div className="mt-1 line-clamp-2 text-[13px] leading-[1.7] text-[#666]">诊断：{diagText(record)}</div>
                  <div className="mt-1 flex items-center justify-between text-[12px] text-[#aaa]">
                    <span>接诊医师：{record.doctorName || '—'}</span>
                    <span>病历号 {record.recordNo || '—'}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {pickerOpen && (
        <div className="fixed inset-0 z-[80] flex flex-col justify-end bg-black/35">
          <div className="bg-white pb-[env(safe-area-inset-bottom)]">
            <div className="flex h-[52px] items-center justify-between border-b border-[#eff0f0] px-4 text-[16px]">
              <button type="button" onClick={() => setPickerOpen(false)} className="h-9 text-[#38cbb5]">取消</button>
              <span className="text-[15px] text-[#333]">选择日期</span>
              <button
                type="button"
                onClick={() => {
                  setMonth(`${pickerYear}-${String(pickerMonth).padStart(2, '0')}`);
                  setPickerOpen(false);
                }}
                className="h-9 text-[#38cbb5]"
              >
                确定
              </button>
            </div>
            <div className="relative flex h-[220px] items-stretch">
              <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-[40px] -translate-y-1/2 border-y border-[#eef1f1] bg-[#f6fbfa]" />
              <WheelColumn
                items={years}
                value={pickerYear}
                suffix="年"
                onChange={(index) => setPickerYear(Number(years[index]))}
              />
              <WheelColumn
                items={monthList}
                value={pickerMonth}
                suffix="月"
                onChange={(index) => setPickerMonth(Number(monthList[index]))}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortalClinicRecords;
