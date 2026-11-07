import { useState, useEffect } from 'react';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';

const CAMPUS_KEY = 'hospital_display_campus';

export const CAMPUS_OPTIONS = [
  { id: '', name: '不显示院区' },
  { id: 'main', name: '中心院区' },
  { id: 'east', name: '东院' },
  { id: 'west', name: '西院' },
  { id: 'south', name: '南院' },
  { id: 'north', name: '北院区' },
];

const BASE_NAME = HOSPITAL_CN_NAME;
const BASE_EN_NAME = HOSPITAL_EN_NAME;

export function getHospitalName(campusId?: string): string {
  if (!campusId) return BASE_NAME;
  const campus = CAMPUS_OPTIONS.find((c) => c.id === campusId);
  if (!campus || !campus.id) return BASE_NAME;
  return `${BASE_NAME}${campus.name}`;
}

export function getHospitalEnName(campusId?: string): string {
  if (!campusId) return BASE_EN_NAME;
  const campus = CAMPUS_OPTIONS.find((c) => c.id === campusId);
  if (!campus || !campus.id) return BASE_EN_NAME;
  const enMap: Record<string, string> = {
    main: 'MAIN CAMPUS',
    east: 'EAST CAMPUS',
    west: 'WEST CAMPUS',
    south: 'SOUTH CAMPUS',
    north: 'NORTH CAMPUS',
  };
  return `${BASE_EN_NAME} ${enMap[campus.id] || ''}`.trim();
}

export function getCampusName(campusId: string): string {
  return CAMPUS_OPTIONS.find((c) => c.id === campusId)?.name || '';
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
