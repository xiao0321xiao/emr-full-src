import { useState, useEffect, useCallback, useRef } from 'react';
import {
  searchPatients as searchHisPatients,
  listDepartments,
  listUsers,
} from '@client/src/api/his';
import type { Patient } from '@client/src/data/patients';
import type { PatientSearchItem } from '@shared/api.interface';
import type { Doctor } from '@client/src/data/doctors';
import { EXTRA_DEPARTMENTS, mergeWithExtraDepts } from '@client/src/data/departments-extra';
import { DRUG_LIST, type DrugItem } from '@client/src/data/drug-database';
import { EXAM_ITEMS, type ExamItem } from '@client/src/data/exam-items';
import { ICD9_SURGERY_LIST, type Icd9SurgeryItem } from '@client/src/data/surgery-icd9cm3';
import { ICD10_PCS_LIST, type Icd10PcsItem } from '@client/src/data/surgery-icd10pcs';
import { CHARGE_ITEMS_FULL, type ChargeItem as FullChargeItem } from '@client/src/data/charge-items-full';
import { EXAM_ITEMS_FULL } from '@client/src/data/exam-items-full';
import type { ExamItem as FullExamItem } from '@client/src/data/exam-item';
import type { HisUser, HisDepartment } from '@shared/api.interface';

const DEFAULT_PAGE_SIZE = 50;

// ========== 全局字典缓存（5 分钟 TTL + 在途请求去重）==========
const CACHE_TTL = 5 * 60 * 1000;

// 科室列表缓存
let _deptCache: HisDepartment[] | null = null;
let _deptPromise: Promise<HisDepartment[]> | null = null;
let _deptExpiry = 0;

function fetchDepartmentsCached(): Promise<HisDepartment[]> {
  const now = Date.now();
  if (_deptCache && now < _deptExpiry && _deptPromise) return _deptPromise;
  if (_deptPromise && now < _deptExpiry) return _deptPromise;
  _deptPromise = listDepartments()
    .then((data) => {
      _deptCache = data;
      _deptExpiry = Date.now() + CACHE_TTL;
      return data;
    })
    .catch((err) => {
      _deptPromise = null;
      _deptCache = null;
      throw err;
    });
  return _deptPromise;
}

// 医生列表缓存
let _doctorCache: Doctor[] | null = null;
let _doctorPromise: Promise<Doctor[]> | null = null;
let _doctorExpiry = 0;

function hisUserToDoctorCache(user: HisUser): Doctor {
  const dept = user.department || '未分配';
  const depts = user.department ? [user.department] : ['未分配'];
  const deptIds = user.departmentId ? [user.departmentId] : undefined;
  const isAllDepts = user.realName === '乐可';
  return {
    id: user.id,
    name: user.realName,
    empNo: user.employeeNo,
    department: dept,
    departments: depts,
    deptId: user.departmentId,
    deptIds,
    title: user.title || '医师',
    level: user.level,
    hasSignature: !!user.signatureUrl,
    signatureData: user.signatureUrl,
    isDirector: isAllDepts || undefined,
    isAllDepartments: isAllDepts || undefined,
  };
}

function fetchDoctorsCached(): Promise<Doctor[]> {
  const now = Date.now();
  if (_doctorCache && now < _doctorExpiry && _doctorPromise) return _doctorPromise;
  if (_doctorPromise && now < _doctorExpiry) return _doctorPromise;
  _doctorPromise = listUsers({ role: 'doctor' })
    .then((res) => {
      const users: HisUser[] = res.items || [];
      const active = users.filter((u: HisUser) => u.isActive);
      _doctorCache = active.map(hisUserToDoctorCache);
      _doctorExpiry = Date.now() + CACHE_TTL;
      return _doctorCache;
    })
    .catch((err) => {
      _doctorPromise = null;
      _doctorCache = null;
      throw err;
    });
  return _doctorPromise;
}

/** 将后端 PatientSearchItem 适配为前端 Patient 类型 */
function searchItemToPatient(item: PatientSearchItem): Patient {
  return {
    id: item.id,
    patientNo: item.patientNo,
    inpatientNo: item.inpatientNo,
    outpatientNo: item.outpatientNo,
    name: item.name,
    gender: item.gender || '',
    age: item.age || '',
    phone: item.phone || '',
    idCard: item.idCard || '',
    address: item.address || '',
    department: '',
    diagnosis: '',
    patientType: item.patientType || '',
    status: item.status,
  };
}

// ========== 患者搜索 ==========

export function usePatientSearch() {
  const [loading, setLoading] = useState(false);

  const search = useCallback(
    async (keyword: string): Promise<Patient[]> => {
      const kw = keyword.trim();
      if (!kw) return [];
      setLoading(true);
      try {
        const res = await searchHisPatients({ keyword: kw, pageSize: 20 });
        const hisPatients: Patient[] = (res.items || []).map(searchItemToPatient);
        return hisPatients;
      } catch {
        return [];
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    search,
  };
}

// ========== 医生搜索 ==========

export function useDoctorSearch() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const loadedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    // 有缓存立即同步，减少 loading 闪烁
    if (_doctorCache && !loadedRef.current) {
      setDoctors(_doctorCache);
      setLoading(false);
      loadedRef.current = true;
      // 过期则后台静默刷新
      if (Date.now() >= _doctorExpiry) {
        fetchDoctorsCached()
          .then((fresh) => {
            if (cancelled) return;
            setDoctors(fresh);
          })
          .catch(() => {});
      }
      return () => { cancelled = true; };
    }
    const load = async () => {
      try {
        const hisDoctors = await fetchDoctorsCached();
        if (cancelled) return;
        setDoctors(hisDoctors);
        loadedRef.current = true;
      } catch {
        if (!cancelled) setDoctors([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const search = useCallback(
    (keyword: string, deptId?: string): Doctor[] => {
      const kw = keyword.trim().toLowerCase();
      return doctors.filter((d: Doctor) => {
        const matchKw =
          !kw ||
          d.name.toLowerCase().includes(kw) ||
          (d.empNo && d.empNo.includes(kw)) ||
          d.department.toLowerCase().includes(kw);
        const matchDept =
          !deptId ||
          d.isAllDepartments ||
          d.deptId === deptId ||
          (d.deptIds && d.deptIds.includes(deptId));
        return matchKw && matchDept;
      });
    },
    [doctors],
  );

  return { doctors, loading, search };
}

// ========== 科室搜索 ==========

export function useDepartmentSearch() {
  const [departments, setDepartments] = useState<HisDepartment[]>(EXTRA_DEPARTMENTS);
  const [loading, setLoading] = useState(true);
  const loadedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    if (_deptCache && !loadedRef.current) {
      setDepartments(mergeWithExtraDepts(_deptCache));
      setLoading(false);
      loadedRef.current = true;
      if (Date.now() >= _deptExpiry) {
        fetchDepartmentsCached()
          .then((fresh) => {
            if (cancelled) return;
            setDepartments(mergeWithExtraDepts(fresh));
          })
          .catch(() => {});
      }
      return () => { cancelled = true; };
    }
    const load = async () => {
      try {
        const depts = await fetchDepartmentsCached();
        if (cancelled) return;
        const merged = mergeWithExtraDepts(depts);
        setDepartments(merged);
        loadedRef.current = true;
      } catch {
        if (!cancelled) setDepartments(EXTRA_DEPARTMENTS);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const list = useCallback((): HisDepartment[] => departments, [departments]);

  const search = useCallback(
    (keyword: string): HisDepartment[] => {
      const kw = keyword.trim().toLowerCase();
      if (!kw) return departments;
      return departments.filter(
        (d: HisDepartment) =>
          d.name.toLowerCase().includes(kw) ||
          d.code.toLowerCase().includes(kw),
      );
    },
    [departments],
  );

  return { departments, loading, list, search };
}

// ========== 药品搜索 ==========

export function useDrugSearch() {
  const search = useCallback(
    (keyword: string, type?: string): DrugItem[] => {
      const kw = keyword.trim().toLowerCase();
      return DRUG_LIST.filter((drug: DrugItem) => {
        const matchKw =
          !kw ||
          drug.genericName.toLowerCase().includes(kw) ||
          drug.brandName.toLowerCase().includes(kw) ||
          drug.spec.toLowerCase().includes(kw);
        // type 参数预留，当前无分类字段则忽略
        return matchKw;
      });
    },
    [],
  );

  return { search, drugList: DRUG_LIST };
}

// ========== 检查项目搜索 ==========

export function useExamItemSearch() {
  const search = useCallback(
    (keyword: string, category?: string): ExamItem[] => {
      const kw = keyword.trim().toLowerCase();
      return EXAM_ITEMS.filter((item: ExamItem) => {
        const matchKw =
          !kw ||
          item.name.toLowerCase().includes(kw) ||
          item.code.toLowerCase().includes(kw) ||
          (item.aliases || []).some((alias: string) =>
            alias.toLowerCase().includes(kw),
          );
        const matchCat = !category || item.category === category;
        return matchKw && matchCat;
      });
    },
    [],
  );

  return { search, examItems: EXAM_ITEMS };
}

// ========== 全量手术搜索（ICD-9-CM-3，分页） ==========

export function useSurgerySearch() {
  const search = useCallback(
    (keyword: string, page = 1, pageSize = DEFAULT_PAGE_SIZE): { items: Icd9SurgeryItem[]; total: number; hasMore: boolean } => {
      const kw = keyword.trim().toLowerCase();
      let results: Icd9SurgeryItem[];
      if (!kw) {
        results = ICD9_SURGERY_LIST;
      } else {
        results = ICD9_SURGERY_LIST.filter((item: Icd9SurgeryItem) => {
          if (item.name.toLowerCase().includes(kw)) return true;
          if (item.code.toLowerCase().includes(kw)) return true;
          if (item.chapter.toLowerCase().includes(kw)) return true;
          if (item.system.toLowerCase().includes(kw)) return true;
          if (item.aliases?.some((a: string) => a.toLowerCase().includes(kw))) return true;
          return false;
        });
      }
      const total = results.length;
      const start = (page - 1) * pageSize;
      const items = results.slice(start, start + pageSize);
      return { items, total, hasMore: start + pageSize < total };
    },
    [],
  );

  const getById = useCallback((id: string): Icd9SurgeryItem | undefined => {
    return ICD9_SURGERY_LIST.find((s) => s.id === id);
  }, []);

  return { search, getById, total: ICD9_SURGERY_LIST.length };
}

// ========== ICD-10-PCS 搜索（分页） ==========

export function useIcd10PcsSearch() {
  const search = useCallback(
    (keyword: string, page = 1, pageSize = DEFAULT_PAGE_SIZE): { items: Icd10PcsItem[]; total: number; hasMore: boolean } => {
      const kw = keyword.trim().toLowerCase();
      let results: Icd10PcsItem[];
      if (!kw) {
        results = ICD10_PCS_LIST;
      } else {
        results = ICD10_PCS_LIST.filter((item: Icd10PcsItem) => {
          if (item.name.toLowerCase().includes(kw)) return true;
          if (item.code.toLowerCase().includes(kw)) return true;
          if (item.section.toLowerCase().includes(kw)) return true;
          if (item.system.toLowerCase().includes(kw)) return true;
          return false;
        });
      }
      const total = results.length;
      const start = (page - 1) * pageSize;
      const items = results.slice(start, start + pageSize);
      return { items, total, hasMore: start + pageSize < total };
    },
    [],
  );

  return { search, total: ICD10_PCS_LIST.length };
}

// ========== 全量收费项目搜索（分页） ==========

export function useChargeItemSearch() {
  const search = useCallback(
    (keyword: string, category?: string, page = 1, pageSize = DEFAULT_PAGE_SIZE): { items: FullChargeItem[]; total: number; hasMore: boolean } => {
      const kw = keyword.trim().toLowerCase();
      let results: FullChargeItem[] = CHARGE_ITEMS_FULL;
      if (category && category !== '全部') {
        results = results.filter((item) => item.category === category);
      }
      if (kw) {
        results = results.filter((item: FullChargeItem) => {
          if (item.name.toLowerCase().includes(kw)) return true;
          if (item.code.toLowerCase().includes(kw)) return true;
          if (item.category.toLowerCase().includes(kw)) return true;
          return false;
        });
      }
      const total = results.length;
      const start = (page - 1) * pageSize;
      const items = results.slice(start, start + pageSize);
      return { items, total, hasMore: start + pageSize < total };
    },
    [],
  );

  return { search, total: CHARGE_ITEMS_FULL.length };
}

// ========== 全量检查检验搜索（分页） ==========

export function useFullExamItemSearch() {
  const search = useCallback(
    (keyword: string, category?: string, page = 1, pageSize = DEFAULT_PAGE_SIZE): { items: FullExamItem[]; total: number; hasMore: boolean } => {
      const kw = keyword.trim().toLowerCase();
      let results: FullExamItem[] = EXAM_ITEMS_FULL;
      if (category && category !== '全部') {
        results = results.filter((item) => item.category === category);
      }
      if (kw) {
        results = results.filter((item: ExamItem) => {
          if (item.name.toLowerCase().includes(kw)) return true;
          if (item.code.toLowerCase().includes(kw)) return true;
          if (item.category.toLowerCase().includes(kw)) return true;
          return false;
        });
      }
      const total = results.length;
      const start = (page - 1) * pageSize;
      const items = results.slice(start, start + pageSize);
      return { items, total, hasMore: start + pageSize < total };
    },
    [],
  );

  return { search, total: EXAM_ITEMS_FULL.length };
}
