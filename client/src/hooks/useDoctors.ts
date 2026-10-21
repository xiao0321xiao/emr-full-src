import { useState, useEffect } from 'react';
import { DEFAULT_DOCTORS, type Doctor } from '@client/src/data/doctors';

const STORAGE_KEY = 'his_doctors_list';

export function useDoctors() {
  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_DOCTORS;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Doctor[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_DOCTORS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doctors));
    } catch {
      // ignore
    }
  }, [doctors]);

  const addDoctor = (doctor: Omit<Doctor, 'id'>) => {
    const newDoctor: Doctor = {
      ...doctor,
      id: Date.now().toString(),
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
    addDoctor,
    removeDoctor,
    updateDoctor,
    defaultDoctor,
  };
}
