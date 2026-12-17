import { useEffect, useState } from 'react';
import { Spinner } from '@client/src/components/ui/spinner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import * as api from '@client/src/api';
import type { HisInpatient, HisVitalSign } from '@shared/api.interface';
import { NurseSelect } from '@client/src/components/selectors';
import type { NurseItem } from '@client/src/components/selectors';

function formatDateTimeLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function VitalPage() {
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [vitalSigns, setVitalSigns] = useState<HisVitalSign[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // form
  const [recordDateTime, setRecordDateTime] = useState(formatDateTimeLocal(new Date()));
  const [temperature, setTemperature] = useState('');
  const [pulse, setPulse] = useState('');
  const [respiration, setRespiration] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [oxygenSaturation, setOxygenSaturation] = useState('');
  const [intake, setIntake] = useState('');
  const [output, setOutput] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [painScore, setPainScore] = useState('');
  const [selectedNurse, setSelectedNurse] = useState<NurseItem | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.his.listInpatients({
          page: 1,
          pageSize: 200,
          status: 'admitted',
        });
        if (mounted) {
          setInpatients(res.items);
          if (res.items.length > 0) setSelectedId(res.items[0].id);
        }
      } catch (error) {
        logger.error('获取在院患者列表失败', error);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const list = await api.his.listVitalSigns(selectedId, today);
        // sort by time desc
        const sorted = [...list].sort((a, b) => {
          const ta = `${a.recordDate} ${a.recordTime}`;
          const tb = `${b.recordDate} ${b.recordTime}`;
          return tb.localeCompare(ta);
        });
        if (mounted) setVitalSigns(sorted);
      } catch (error) {
        logger.error('获取三测记录失败', error);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [selectedId]);

  const resetForm = () => {
    setRecordDateTime(formatDateTimeLocal(new Date()));
    setTemperature('');
    setPulse('');
    setRespiration('');
    setSystolic('');
    setDiastolic('');
    setOxygenSaturation('');
    setIntake('');
    setOutput('');
    setHeight('');
    setWeight('');
    setPainScore('');
    setSelectedNurse(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSubmitting(true);
    try {
      const [datePart, timePart] = recordDateTime.split('T');
      const data = {
        inpatientId: selectedId,
        recordDate: datePart,
        recordTime: timePart + ':00',
        temperature: temperature ? Number(temperature) : undefined,
        pulse: pulse ? Number(pulse) : undefined,
        respiration: respiration ? Number(respiration) : undefined,
        bloodPressureSystolic: systolic ? Number(systolic) : undefined,
        bloodPressureDiastolic: diastolic ? Number(diastolic) : undefined,
        height: height ? Number(height) : undefined,
        weight: weight ? Number(weight) : undefined,
        painScore: painScore ? Number(painScore) : undefined,
        nurseName: selectedNurse?.name || undefined,
      };
      // 将血氧、入量、出量存入 remark 作为结构化补充
      const extraFields: string[] = [];
      if (oxygenSaturation) extraFields.push(`血氧饱和度：${oxygenSaturation}%`);
      if (intake) extraFields.push(`入量：${intake}ml`);
      if (output) extraFields.push(`出量：${output}ml`);
      if (extraFields.length > 0) {
        (data as Record<string, unknown>).remark = extraFields.join('；');
      }
      await api.his.createVitalSign(data);
      resetForm();
      // refresh
      const today = new Date().toISOString().slice(0, 10);
      const list = await api.his.listVitalSigns(selectedId, today);
      const sorted = [...list].sort((a, b) => {
        const ta = `${a.recordDate} ${a.recordTime}`;
        const tb = `${b.recordDate} ${b.recordTime}`;
        return tb.localeCompare(ta);
      });
      setVitalSigns(sorted);
      toast.success('生命体征录入成功');
    } catch (error) {
      logger.error('录入三测单失败', error);
      toast.error('录入失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl md:text-2xl font-bold text-[#1e3a8a]">三测单</h1>
          <p className="text-slate-500 mt-1 text-sm">护士工作站 · 生命体征记录</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          {/* 左侧患者列表 */}
          <div className="w-full md:w-60 md:flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-3">
              <h3 className="text-sm font-bold text-slate-700 mb-3 px-2">在院患者</h3>
              <div className="space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto">
                {inpatients.length === 0 && (
                  <div className="text-center text-slate-400 text-sm py-4">暂无患者</div>
                )}
                {inpatients.map((ip) => (
                  <button
                    key={ip.id}
                    onClick={() => setSelectedId(ip.id)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors border-l-4 ${
                      selectedId === ip.id
                        ? 'bg-blue-50 border-[#3182ce] text-[#1e3a8a] font-medium'
                        : 'border-transparent hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span>{ip.patientName}</span>
                      <span className="text-xs text-slate-500">{ip.bedNo || '—'}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 右侧 */}
          <div className="flex-1 space-y-4">
            {/* 三测记录列表 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-700">
                  {selectedId
                    ? `${inpatients.find((ip) => ip.id === selectedId)?.patientName || ''} · 当日三测记录`
                    : '当日三测记录'}
                </h3>
                <span className="text-xs text-slate-400">
                  共 {vitalSigns.length} 条
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">时间</th>
                      <th className="px-3 py-2 text-left font-medium">体温(℃)</th>
                      <th className="px-3 py-2 text-left font-medium">脉搏</th>
                      <th className="px-3 py-2 text-left font-medium">呼吸</th>
                      <th className="px-3 py-2 text-left font-medium">收缩压</th>
                      <th className="px-3 py-2 text-left font-medium">舒张压</th>
                       <th className="px-3 py-2 text-left font-medium">血氧(%)</th>
                       <th className="px-3 py-2 text-left font-medium">入量(ml)</th>
                       <th className="px-3 py-2 text-left font-medium">出量(ml)</th>
                       <th className="px-3 py-2 text-left font-medium">体重(kg)</th>
                       <th className="px-3 py-2 text-left font-medium">疼痛评分</th>
                       <th className="px-3 py-2 text-left font-medium">录入护士</th>
                     </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan={10} className="px-3 py-6 text-center text-slate-400">
                          <div className="flex items-center justify-center gap-2">
                            <Spinner className="w-4 h-4" />
                            加载中...
                          </div>
                        </td>
                      </tr>
                    )}
                    {!loading && vitalSigns.length === 0 && (
                      <tr>
                         <td colSpan={12} className="px-3 py-6 text-center text-slate-400">
                           暂无记录
                         </td>
                       </tr>
                    )}
                      {!loading &&
                        vitalSigns.map((vs, idx) => {
                          // 解析 remark 中的血氧/入量/出量
                          const remarkStr = vs.remark || '';
                          const o2Match = remarkStr.match(/血氧饱和度：([\d.]+)%/);
                          const intakeMatch = remarkStr.match(/入量：([\d.]+)ml/);
                          const outputMatch = remarkStr.match(/出量：([\d.]+)ml/);
                          return (
                            <tr
                              key={vs.id}
                              className={`border-t border-slate-100 hover:bg-blue-50/50 ${
                                idx % 2 === 1 ? 'bg-slate-50/30' : ''
                              }`}
                            >
                              <td className="px-3 py-2 text-slate-700">
                                {vs.recordDate} {vs.recordTime}
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {vs.temperature ?? '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">{vs.pulse ?? '-'}</td>
                              <td className="px-3 py-2 text-slate-700">
                                {vs.respiration ?? '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {vs.bloodPressureSystolic ?? '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {vs.bloodPressureDiastolic ?? '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {o2Match ? o2Match[1] : '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {intakeMatch ? intakeMatch[1] : '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {outputMatch ? outputMatch[1] : '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">{vs.weight ?? '-'}</td>
                              <td className="px-3 py-2 text-slate-700">
                                {vs.painScore ?? '-'}
                              </td>
                              <td className="px-3 py-2 text-slate-700">
                                {vs.nurseName ?? '-'}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                </table>
              </div>
            </div>

            {/* 录入表单 */}
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h3 className="font-bold text-slate-700 mb-4">三测录入</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">测量时间</label>
                  <input
                    type="datetime-local"
                    value={recordDateTime}
                    onChange={(e) => setRecordDateTime(e.target.value)}
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                    required
                  />
                </div>
                 <div>
                   <label className="block text-sm text-slate-600 mb-1">录入护士</label>
                   <NurseSelect
                     value={selectedNurse?.id || ''}
                     onChange={setSelectedNurse}
                     placeholder="选择录入护士"
                     allowCreate
                   />
                 </div>
                 <div>
                   <label className="block text-sm text-slate-600 mb-1">血氧饱和度(%)</label>
                   <input
                     type="number"
                     min="0"
                     max="100"
                     value={oxygenSaturation}
                     onChange={(e) => setOxygenSaturation(e.target.value)}
                     placeholder="98"
                     className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                   />
                 </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">体温(℃)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    placeholder="36.5"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">脉搏(次/分)</label>
                  <input
                    type="number"
                    value={pulse}
                    onChange={(e) => setPulse(e.target.value)}
                    placeholder="72"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">呼吸(次/分)</label>
                  <input
                    type="number"
                    value={respiration}
                    onChange={(e) => setRespiration(e.target.value)}
                    placeholder="18"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">收缩压(mmHg)</label>
                  <input
                    type="number"
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    placeholder="120"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">舒张压(mmHg)</label>
                  <input
                    type="number"
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    placeholder="80"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                  />
                </div>
                <div>
                   <label className="block text-sm text-slate-600 mb-1">疼痛评分(0-10)</label>
                   <input
                     type="number"
                     min="0"
                     max="10"
                     value={painScore}
                     onChange={(e) => setPainScore(e.target.value)}
                     placeholder="0"
                     className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                   />
                 </div>
                 <div>
                   <label className="block text-sm text-slate-600 mb-1">入量(ml)</label>
                   <input
                     type="number"
                     value={intake}
                     onChange={(e) => setIntake(e.target.value)}
                     placeholder="500"
                     className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                   />
                 </div>
                 <div>
                   <label className="block text-sm text-slate-600 mb-1">出量(ml)</label>
                   <input
                     type="number"
                     value={output}
                     onChange={(e) => setOutput(e.target.value)}
                     placeholder="300"
                     className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                   />
                 </div>
                 <div>
                  <label className="block text-sm text-slate-600 mb-1">体重(kg) - 可选</label>
                  <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="65"
                    className="w-full border border-slate-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce] focus:border-transparent"
                  />
                </div>
                <div className="col-span-1 sm:col-span-2 lg:col-span-3 flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={submitting || !selectedId}
                    className="px-6 py-2 text-sm bg-[#3182ce] text-white rounded-md hover:bg-[#2c5282] transition-colors disabled:opacity-50"
                  >
                    {submitting ? '提交中...' : '提交录入'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
