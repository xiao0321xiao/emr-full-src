import { useState, useEffect } from 'react';

export interface DoctorProfile {
  name: string;
  department: string;
  title: string;
}

const STORAGE_KEY = 'doctor_profile';

const DEFAULT_PROFILE: DoctorProfile = {
  name: '',
  department: '',
  title: '医师',
};

export function useDoctorProfile() {
  const [profile, setProfile] = useState<DoctorProfile>(() => {
    if (typeof window === 'undefined') return DEFAULT_PROFILE;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_PROFILE, ...parsed };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  const updateProfile = (updates: Partial<DoctorProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const isProfileSet = profile.name.trim().length > 0;

  return { profile, updateProfile, isProfileSet };
}
