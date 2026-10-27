import { useEffect, useState, useCallback } from 'react';
import type { Doctor } from '@client/src/data/doctors';

// ========== 类型定义 ==========

export interface ScheduleItem {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorTitle: string;
  dept: string;
  date: string; // YYYY-MM-DD
  period: '上午' | '下午' | '全天';
  total: number;
  booked: number;
  fee: number;
  status: '可预约' | '停诊';
  createdAt: string;
}

export interface AppointmentRecord {
  id: string;
  scheduleId: string;
  patientName: string;
  patientPhone: string;
  patientIdCard?: string;
  dept: string;
  doctorName: string;
  doctorTitle?: string;
  date: string;
  period: string;
  fee: number;
  channel: string;
  status: '待就诊' | '已就诊' | '已取消' | '爽约';
  createdAt: string;
  cancelTime?: string;
  noShowTime?: string;
}

// ========== localStorage Key ==========

const SCHEDULES_KEY = 'his_appointment_schedules';
const APPOINTMENTS_KEY = 'his_appointment_records';

// ========== 排班存储 ==========

export function loadSchedules(): ScheduleItem[] {
  try {
    const raw = localStorage.getItem(SCHEDULES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSchedules(list: ScheduleItem[]): void {
  localStorage.setItem(SCHEDULES_KEY, JSON.stringify(list));
}

export function useSchedules() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>(() => loadSchedules());

  useEffect(() => {
    try {
      saveSchedules(schedules);
    } catch {
      // localStorage 写入失败（配额超限/隐私模式等），静默降级，不阻塞渲染
    }
  }, [schedules]);

  const addSchedule = useCallback((item: Omit<ScheduleItem, 'id' | 'booked' | 'status' | 'createdAt'>) => {
    const newItem: ScheduleItem = {
      ...item,
      id: `SCH_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      booked: 0,
      status: '可预约',
      createdAt: new Date().toISOString(),
    };
    setSchedules((prev) => [...prev, newItem]);
    return newItem;
  }, []);

  const updateSchedule = useCallback((id: string, patch: Partial<ScheduleItem>) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }, []);

  const cancelSchedule = useCallback((id: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: '停诊' as const } : s))
    );
  }, []);

  const resumeSchedule = useCallback((id: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: '可预约' as const } : s))
    );
  }, []);

  const deleteSchedule = useCallback((id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const exportCsv = useCallback(() => {
    const headers = ['日期', '科室', '医生', '职称', '时段', '总号源', '已预约', '剩余', '挂号费', '状态'];
    const rows = schedules.map((s) => [
      s.date,
      s.dept,
      s.doctorName,
      s.doctorTitle,
      s.period,
      s.total,
      s.booked,
      Math.max(0, s.total - s.booked),
      s.fee,
      s.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `排班表_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [schedules]);

  return {
    schedules,
    setSchedules,
    addSchedule,
    updateSchedule,
    cancelSchedule,
    resumeSchedule,
    deleteSchedule,
    exportCsv,
  };
}

// ========== 预约记录存储 ==========

export function loadAppointments(): AppointmentRecord[] {
  try {
    const raw = localStorage.getItem(APPOINTMENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAppointments(list: AppointmentRecord[]): void {
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(list));
}

export function useAppointments() {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() => loadAppointments());

  useEffect(() => {
    try {
      saveAppointments(appointments);
    } catch {
      // localStorage 写入失败（配额超限/隐私模式等），静默降级，不阻塞渲染
    }
  }, [appointments]);

  const addAppointment = useCallback((item: Omit<AppointmentRecord, 'id' | 'status' | 'createdAt'>) => {
    const newItem: AppointmentRecord = {
      ...item,
      id: `APT_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      status: '待就诊',
      createdAt: new Date().toISOString(),
    };
    setAppointments((prev) => [...prev, newItem]);
    return newItem;
  }, []);

  const cancelAppointment = useCallback((id: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: '已取消' as const, cancelTime: new Date().toISOString() }
          : a
      )
    );
  }, []);

  const markNoShow = useCallback((id: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: '爽约' as const, noShowTime: new Date().toISOString() }
          : a
      )
    );
  }, []);

  const markVisited = useCallback((id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: '已就诊' as const } : a))
    );
  }, []);

  return {
    appointments,
    setAppointments,
    addAppointment,
    cancelAppointment,
    markNoShow,
    markVisited,
  };
}

// ========== 默认排班生成 ==========

const WEEKDAY_MAP: Record<string, number> = {
  '周一': 0, '周二': 1, '周三': 2, '周四': 3, '周五': 4, '周六': 5, '周日': 6,
};

function getTitleFeeAndTotal(title: string): { fee: number; total: number } {
  if (title.includes('主任') && !title.includes('副主任')) return { fee: 50, total: 20 };
  if (title.includes('副主任')) return { fee: 30, total: 25 };
  if (title.includes('主治')) return { fee: 15, total: 30 };
  if (title.includes('住院')) return { fee: 10, total: 35 };
  // 默认按主治医师
  return { fee: 15, total: 30 };
}

/**
 * 解析 clinicHours 字符串，返回周几索引 + 时段的组合列表
 * 支持格式：
 *   "周一、周三、周五 上午" → [{dayIdx:0,period:'上午'},{dayIdx:2,...},...]
 *   "周二、周四 全天" → [{dayIdx:1,period:'全天'},...]
 *   "周一至周五 下午" → [{dayIdx:0,period:'下午'},...,{dayIdx:4,...}]
 */
function parseClinicHours(clinicHours: string): Array<{ dayIdx: number; period: '上午' | '下午' | '全天' }> {
  if (!clinicHours) return [];
  const result: Array<{ dayIdx: number; period: '上午' | '下午' | '全天' }> = [];

  // 提取时段（最后一个空格后的部分）
  const lastSpaceIdx = clinicHours.lastIndexOf(' ');
  if (lastSpaceIdx === -1) return [];
  const periodPart = clinicHours.slice(lastSpaceIdx + 1).trim();
  const daysPart = clinicHours.slice(0, lastSpaceIdx).trim();

  const period = (periodPart === '上午' || periodPart === '下午' || periodPart === '全天')
    ? periodPart as '上午' | '下午' | '全天'
    : '上午';

  // 匹配 "A至B" 格式
  const rangeMatch = daysPart.match(/([周一二三四五六日]{2})至([周一二三四五六日]{2})/);
  if (rangeMatch) {
    const start = WEEKDAY_MAP[rangeMatch[1]];
    const end = WEEKDAY_MAP[rangeMatch[2]];
    if (start !== undefined && end !== undefined && start <= end) {
      for (let i = start; i <= end; i++) {
        result.push({ dayIdx: i, period });
      }
      return result;
    }
  }

  // 匹配 "A、B、C" 格式
  const dayNames = daysPart.split(/[、,，\s]+/).filter(Boolean);
  for (const name of dayNames) {
    const idx = WEEKDAY_MAP[name];
    if (idx !== undefined) {
      result.push({ dayIdx: idx, period });
    }
  }
  return result;
}

export function generateDefaultSchedules(doctors: Doctor[]): ScheduleItem[] {
  const weekDates = getWeekDates(0); // 本周
  const schedules: ScheduleItem[] = [];
  const now = new Date().toISOString();

  for (const doctor of doctors) {
    const { fee, total } = getTitleFeeAndTotal(doctor.title);
    let slots = parseClinicHours(doctor.clinicHours || '');

    // 解析失败时的默认：周一三五上午
    if (slots.length === 0) {
      slots = [
        { dayIdx: 0, period: '上午' as const },
        { dayIdx: 2, period: '上午' as const },
        { dayIdx: 4, period: '上午' as const },
      ];
    }

    for (const slot of slots) {
      // 全天拆成上午 + 下午两条
      if (slot.period === '全天') {
        for (const p of ['上午', '下午'] as const) {
          schedules.push({
            id: `SCH_AUTO_${doctor.id}_${slot.dayIdx}_${p}`,
            doctorId: doctor.id,
            doctorName: doctor.name,
            doctorTitle: doctor.title,
            dept: doctor.department,
            date: weekDates[slot.dayIdx],
            period: p,
            total,
            booked: 0,
            fee,
            status: '可预约',
            createdAt: now,
          });
        }
      } else {
        schedules.push({
          id: `SCH_AUTO_${doctor.id}_${slot.dayIdx}_${slot.period}`,
          doctorId: doctor.id,
          doctorName: doctor.name,
          doctorTitle: doctor.title,
          dept: doctor.department,
          date: weekDates[slot.dayIdx],
          period: slot.period,
          total,
          booked: 0,
          fee,
          status: '可预约',
          createdAt: now,
        });
      }
    }
  }

  return schedules;
}

// ========== 日期工具 ==========

export function getWeekDates(offsetWeeks: number = 0): string[] {
  const dates: string[] = [];
  const now = new Date();
  const day = now.getDay(); // 0=周日
  const diff = now.getDate() - day + (day === 0 ? -6 : 1) + offsetWeeks * 7; // 周一
  const monday = new Date(now.getFullYear(), now.getMonth(), diff);
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

export function isInWeek(dateStr: string, offsetWeeks: number): boolean {
  const weekDates = getWeekDates(offsetWeeks);
  return dateStr >= weekDates[0] && dateStr <= weekDates[6];
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`;
}
