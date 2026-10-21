import { useEffect, useState } from 'react';
import * as api from '@client/src/api';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisInpatient, HisProgressNote } from '@shared/api.interface';
import { useDoctorProfile } from '@client/src/hooks/useDoctorProfile';

const NOTE_TYPES = [
  { value: 'first_progress', label: '首次病程记录', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'daily', label: '日常病程记录', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  { value: 'senior_rounding', label: '上级医师查房记录', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { value: 'pre_shift', label: '交班前记录', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { value: 'pre_discharge', label: '出院前记录', color: 'bg-green-100 text-green-700 border-green-200' },
  { value: 'surgical', label: '手术记录', color: 'bg-red-100 text-red-700 border-red-200' },
  { value: 'anesthesia', label: '麻醉记录', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  { value: 'consultation', label: '会诊记录', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
] as const;

function getNoteTypeInfo(type: string) {
  return NOTE_TYPES.find((t) => t.value === type) || NOTE_TYPES[1];
}

export default function ProgressPage() {
  const { profile } = useDoctorProfile();
  const [patients, setPatients] = useState<HisInpatient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<HisInpatient | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notes, setNotes] = useState<HisProgressNote[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // 表单状态
  const [noteType, setNoteType] = useState<string>('daily');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [doctorName, setDoctorName] = useState(profile.name);

  // 加载患者列表
  useEffect(() => {
    let cancelled = false;
    async function loadPatients() {
      try {
        const res = await api.his.listInpatients({
          page: 1,
          pageSize: 50,
          status: 'admitted',
        });
        if (cancelled) return;
        setPatients(res.items);
        if (res.items.length > 0) {
          setSelectedPatient(res.items[0]);
        }
      } catch (err) {
        logger.error('加载患者列表失败', err);
      } finally {
        if (!cancelled) setPatientsLoading(false);
      }
    }
    loadPatients();
    return () => {
      cancelled = true;
    };
  }, []);

  // 加载病程记录
  useEffect(() => {
    if (!selectedPatient) return;
    let cancelled = false;
    async function loadNotes() {
      setNotesLoading(true);
      try {
        const data = await api.his.listProgressNotes(selectedPatient.id);
        if (!cancelled) {
          // 按时间倒序
          const sorted = [...data].sort(
            (a, b) => new Date(b.noteTime).getTime() - new Date(a.noteTime).getTime()
          );
          setNotes(sorted);
        }
      } catch (err) {
        logger.error('加载病程记录失败', err);
      } finally {
        if (!cancelled) setNotesLoading(false);
      }
    }
    loadNotes();
    return () => {
      cancelled = true;
    };
  }, [selectedPatient]);

  const handleSubmit = async () => {
    if (!selectedPatient) return;
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      await api.his.createProgressNote({
        inpatientId: selectedPatient.id,
        noteType: noteType as HisProgressNote['noteType'],
        title: title.trim(),
        content: content.trim(),
        doctorName: doctorName.trim() || undefined,
        noteTime: new Date().toISOString(),
      });
      // 刷新
      const data = await api.his.listProgressNotes(selectedPatient.id);
      const sorted = [...data].sort(
        (a, b) => new Date(b.noteTime).getTime() - new Date(a.noteTime).getTime()
      );
      setNotes(sorted);
      // 重置
      setTitle('');
      setContent('');
    } catch (err) {
      logger.error('新增病程记录失败', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (patientsLoading) {
    return <div className="p-6 text-slate-500">加载中...</div>;
  }

  return (
    <div className="flex gap-4 p-4 h-[calc(100vh-120px)] min-h-[600px]">
      {/* 左侧患者列表 */}
      <div className="w-64 flex-shrink-0 bg-white rounded-lg shadow-sm overflow-hidden flex flex-col">
        <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm">
          在院患者
        </div>
        <div className="flex-1 overflow-y-auto">
          {patients.length === 0 && (
            <div className="p-4 text-sm text-slate-500 text-center">暂无在院患者</div>
          )}
          {patients.map((patient) => {
            const isSelected = selectedPatient?.id === patient.id;
            return (
              <div
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`px-4 py-3 border-b border-slate-100 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-50 border-l-4 border-l-[#3182ce] pl-3'
                    : 'border-l-4 border-l-transparent hover:bg-slate-50'
                }`}
              >
                <div className="font-medium text-slate-800 text-sm">{patient.patientName}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {patient.currentDeptName || '—'} · {patient.bedNo ? `${patient.bedNo}床` : '未分床'}
                </div>
                {patient.diagnosis && (
                  <div className="text-xs text-slate-400 mt-1 truncate">{patient.diagnosis}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧病程记录区 */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {selectedPatient ? (
          <>
            {/* 病程记录列表卡片 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">
              <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm">
                病程记录 - {selectedPatient.patientName} ({selectedPatient.bedNo || '未分床'})
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {notesLoading ? (
                  <div className="text-slate-500 text-center py-8">加载中...</div>
                ) : notes.length === 0 ? (
                  <div className="text-slate-400 text-center py-8 text-sm">暂无病程记录</div>
                ) : (
                  notes.map((note) => {
                    const typeInfo = getNoteTypeInfo(note.noteType);
                    const displayTime = note.noteTime
                      ? note.noteTime.slice(0, 16).replace('T', ' ')
                      : '';
                    return (
                      <div
                        key={note.id}
                        className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-block px-2 py-0.5 text-xs rounded border font-medium ${typeInfo.color}`}
                            >
                              {typeInfo.label}
                            </span>
                            <span className="text-xs text-slate-500">{displayTime}</span>
                            {note.doctorName && (
                              <span className="text-xs text-slate-500">
                                医师：{note.doctorName}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="mt-2 font-medium text-slate-800 text-sm">{note.title}</div>
                        <div className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-3 whitespace-pre-wrap">
                          {note.content}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 新增记录表单卡片 */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-slate-700 text-white font-bold text-sm">
                新增病程记录
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* 记录类型 */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      记录类型 <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={noteType}
                      onChange={(e) => setNoteType(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                    >
                      {NOTE_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 医师签名 */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      医师签名
                    </label>
                    <input
                      type="text"
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      placeholder="请输入医师姓名"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                    />
                  </div>
                </div>

                {/* 记录标题 */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    记录标题 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="请输入记录标题"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce]"
                  />
                </div>

                {/* 记录内容 */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    记录内容 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="请详细记录病程内容..."
                    rows={6}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#3182ce]/40 focus:border-[#3182ce] resize-y leading-relaxed"
                  />
                </div>

                {/* 提交按钮 */}
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={handleSubmit}
                    disabled={submitting || !title.trim() || !content.trim()}
                    className="px-6 py-2 bg-[#3182ce] hover:bg-[#2c72b0] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md transition-colors"
                  >
                    {submitting ? '提交中...' : '保存记录'}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-400">
            请选择患者
          </div>
        )}
      </div>
    </div>
  );
}
