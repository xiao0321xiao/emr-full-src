import { useState, useEffect } from 'react';
import { listUsers } from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';

function hisUserToDoctor(user: HisUser): Doctor {
  const dept = user.department || '未分配';
  const depts = user.department ? [user.department] : ['未分配'];
  const deptIds = user.departmentId ? [user.departmentId] : undefined;
  return {
    id: user.id,
    name: user.realName,
    department: dept,
    departments: depts,
    deptId: user.departmentId,
    deptIds,
    title: user.title || '医师',
    level: user.level,
    hasSignature: !!user.signatureUrl,
    signatureData: user.signatureUrl,
  };
}

export function useDoctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDoctors = async () => {
    try {
      setLoading(true);
      const res = await listUsers({ role: 'doctor' });
      const users: HisUser[] = res.items || [];
      const active = users.filter((u: HisUser) => u.isActive);
      setDoctors(active.map(hisUserToDoctor));
    } catch {
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const addDoctor = (doctor: Omit<Doctor, 'id'>) => {
    const newDoctor: Doctor = {
      ...doctor,
      id: `custom_${Date.now()}`,
    };
    setDoctors((prev) => [...prev, newDoctor]);
    return newDoctor;
  };

  const removeDoctor = (id: string) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  };

  const updateDoctor = (id: string, updates: Partial<Doctor>) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates } : d))
    );
  };

  const defaultDoctor = doctors.find((d) => d.hasSignature) || doctors[0];

  return {
    doctors,
    loading,
    addDoctor,
    removeDoctor,
    updateDoctor,
    defaultDoctor,
    refresh: loadDoctors,
  };
}
