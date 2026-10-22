import { useState, useEffect, useCallback } from 'react';
import {
  searchPatients as searchHisPatients,
  listDepartments,
  listUsers,
} from '@client/src/api/his';
import type { Patient } from '@client/src/data/patients';
import {
  getPatients,
  searchPatients as storeSearchPatients,
  addPatient as storeAddPatient,
  subscribe as storeSubscribe,
} from '@client/src/store/patientStore';
import { DEFAULT_DOCTORS, type Doctor } from '@client/src/data/doctors';
import { EXTRA_DEPARTMENTS, mergeWithExtraDepts } from '@client/src/data/departments-extra';
import { DRUG_LIST, type DrugItem } from '@client/src/data/drug-database';
import { EXAM_ITEMS, type ExamItem } from '@client/src/data/exam-items';
import type { HisUser, HisDepartment } from '@shared/api.interface';

// ========== 患者搜索 ==========

export function usePatientSearch() {
  const [localPatients, setLocalPatients] = useState<Patient[]>(() => getPatients());

  useEffect(() => {
    return storeSubscribe((ps) => setLocalPatients([...ps]));
  }, []);

  const search = useCallback(
    async (keyword: string): Promise<Patient[]> => {
      const kw = keyword.trim();
      // 1. 先查 HIS 后端
      try {
        const res = await searchHisPatients({ keyword: kw, pageSize: 20 });
        if (res.items && res.items.length > 0) {
          // 转换为 Patient 格式
          const hisPatients: Patient[] = res.items.map((item) => ({
            id: item.id,
            patientNo: item.patientNo,
            name: item.name,
            gender: (item.gender as '男' | '女' | '其他') || '男',
            age: Number(item.age) || 0,
            phone: item.phone || '',
            idCard: item.idCard || '',
            address: item.address || '',
            department: '',
            bedNo: '',
            patientType: (item.patientType as '门诊' | '住院') || '门诊',
            diagnosis: '',
          }));
          // 合并本地 store 中的患者（去重）
          const seenIds = new Set(hisPatients.map((p) => p.id));
          const localMatches = storeSearchPatients(kw).filter(
            (p) => !seenIds.has(p.id),
          );
          return [...hisPatients, ...localMatches];
        }
      } catch {
        // 后端失败使用本地兜底
      }

      // 2. 本地 PATIENT_LIST + store 兜底
      return storeSearchPatients(kw);
    },
    [],
  );

  const addPatient = useCallback((data: Partial<Patient> & { name: string }): Patient => {
    return storeAddPatient(data);
  }, []);

  return {
    patients: localPatients,
    search,
    addPatient,
  };
}

// ========== 医生搜索 ==========

function hisUserToDoctor(user: HisUser): Doctor {
  const dept = user.department || '未分配';
  const depts = user.department ? [user.department] : ['未分配'];
  const deptIds = user.departmentId ? [user.departmentId] : undefined;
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
  };
}

export function useDoctorSearch() {
  const [doctors, setDoctors] = useState<Doctor[]>(DEFAULT_DOCTORS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await listUsers({ role: 'doctor' });
        const users: HisUser[] = res.items || [];
        const active = users.filter((u: HisUser) => u.isActive);
        const hisDoctors = active.map(hisUserToDoctor);
        if (cancelled) return;

        // 合并 DEFAULT_DOCTORS + HIS 医生（按 name 去重）
        const seenNames = new Set(hisDoctors.map((d) => d.name));
        const extraLocal = DEFAULT_DOCTORS.filter((d) => !seenNames.has(d.name));
        setDoctors([...hisDoctors, ...extraLocal]);
      } catch {
        if (!cancelled) setDoctors(DEFAULT_DOCTORS);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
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

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const depts = await listDepartments();
        if (cancelled) return;
        const merged = mergeWithExtraDepts(depts);
        setDepartments(merged);
      } catch {
        if (!cancelled) setDepartments(EXTRA_DEPARTMENTS);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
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
          item.code.toLowerCase().includes(kw);
        const matchCat = !category || item.category === category;
        return matchKw && matchCat;
      });
    },
    [],
  );

  return { search, examItems: EXAM_ITEMS };
}
