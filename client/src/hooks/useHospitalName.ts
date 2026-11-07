import { useState, useEffect } from 'react';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';

const CAMPUS_KEY = 'hospital_display_campus';

export const CAMPUS_OPTIONS = [
  { id: '', name: '不显示院区' },
];

const BASE_NAME = HOSPITAL_CN_NAME;
const BASE_EN_NAME = HOSPITAL_EN_NAME;

export function getHospitalName(): string {
  return BASE_NAME;
}

export function getHospitalEnName(): string {
  return BASE_EN_NAME;
}

export function getCampusName(): string {
  return '';
}

export function getStoredCampusId(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(CAMPUS_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredCampusId(campusId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CAMPUS_KEY, campusId);
  } catch {
    // ignore
  }
}

export function useHospitalName() {
  const [campusId, setCampusIdState] = useState<string>(() => getStoredCampusId());

  useEffect(() => {
    setStoredCampusId(campusId);
  }, [campusId]);

  const setCampusId = (id: string) => {
    setCampusIdState(id);
  };

  return {
    campusId,
    campusName: getCampusName(campusId),
    hospitalName: getHospitalName(campusId),
    hospitalEnName: getHospitalEnName(campusId),
    setCampusId,
    campusOptions: CAMPUS_OPTIONS,
  };
}
