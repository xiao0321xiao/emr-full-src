import { logger } from '@lark-apaas/client-toolkit/logger';
import * as hisApi from '@client/src/api/his';
import * as clinicApi from '@client/src/api/clinic';
import type { PatientSearchItem } from '@shared/api.interface';
import type { Patient } from '@client/src/data/patients';
import { searchSamplePatients } from '@client/src/data/patients';

export interface PatientInfo {
  id: string;
  name: string;
  gender: string;
  age: string;
  type: 'inpatient' | 'outpatient';
  // 住院
  inpatientNo?: string;
  department?: string;
  ward?: string;
  bedNo?: string;
  admissionDate?: string;
  // 门诊
  outpatientNo?: string;
  clinicDept?: string;
  visitDate?: string;
  // 通用
  idCardNo?: string;
  diagnosis?: string;
  status?: string;
  phone?: string;
}

// 防抖搜索
let searchTimer: ReturnType<typeof setTimeout> | null = null;

function hisItemToPatientInfo(item: PatientSearchItem): PatientInfo {
  const isInpatient =
    item.patientType === 'inpatient' ||
    item.patientType === '住院' ||
    !!item.inpatientNo;
  return {
    id: item.id,
    name: item.name,
    gender: item.gender || '-',
    age: item.age ? `${item.age} 岁` : '-',
    type: isInpatient ? 'inpatient' : 'outpatient',
    inpatientNo: item.inpatientNo,
    outpatientNo: item.outpatientNo,
    department: item.department,
    ward: undefined,
    bedNo: undefined,
    admissionDate: undefined,
    clinicDept: undefined,
    visitDate: undefined,
    diagnosis: item.diagnosis,
    status: item.status,
    idCardNo: item.idCard,
    phone: item.phone,
  };
}

function localPatientToInfo(p: Patient): PatientInfo {
  const isInpatient =
    p.patientType === 'inpatient' ||
    p.patientType === '住院' ||
    !!p.inpatientNo;
  return {
    id: p.id,
    name: p.name,
    gender: p.gender || '-',
    age: p.age ? `${p.age} 岁` : '-',
    type: isInpatient ? 'inpatient' : 'outpatient',
    inpatientNo: p.inpatientNo,
    outpatientNo: p.outpatientNo,
    department: p.department,
    ward: p.ward,
    bedNo: p.bedNo,
    admissionDate: p.admissionDate,
    diagnosis: p.diagnosis,
    status: p.status,
    idCardNo: p.idCard,
    phone: p.phone,
  };
}

export const patientService = {
  /**
   * 统一患者搜索
   * 优先调用 HIS 全局患者搜索接口，失败则回退到本地 localStorage 数据
   */
  async search(
    keyword: string,
    type?: 'inpatient' | 'outpatient',
  ): Promise<PatientInfo[]> {
    const kw = keyword.trim();
    const results: PatientInfo[] = [];

    // 优先尝试 HIS 全局搜索（支持按 patientType 过滤）
    try {
      const patientTypeParam = type === 'inpatient'
        ? 'inpatient'
        : type === 'outpatient'
          ? 'outpatient'
          : undefined;
      const res = await hisApi.searchPatients({
        keyword: kw,
        patientType: patientTypeParam,
        page: 1,
        pageSize: 50,
      });
      if (res.items && res.items.length > 0) {
        res.items.forEach((item: PatientSearchItem) => {
          results.push(hisItemToPatientInfo(item));
        });
        return results;
      }
    } catch (err) {
      logger.warn('HIS 全局患者搜索失败，尝试门诊接口兜底', err);
    }

    // 兜底：并行搜门诊 + 本地 sample
    const promises: Promise<Patient[]>[] = [];

    if (!type || type === 'outpatient') {
      promises.push(
        clinicApi.searchPatients({ keyword: kw, page: 1, pageSize: 30 }).catch(
          () => [] as Patient[],
        ),
      );
    }

    // 本地 sample 数据兜底（localStorage 中的病历记录里提取的患者）
    const localSample = searchSamplePatients(kw);
    if (type === 'inpatient') {
      promises.push(
        Promise.resolve(
          localSample.filter((p) => p.patientType === '住院' || !!p.inpatientNo),
        ),
      );
    } else if (type === 'outpatient') {
      promises.push(
        Promise.resolve(
          localSample.filter((p) => p.patientType === '门诊' || !!p.outpatientNo),
        ),
      );
    } else {
      promises.push(Promise.resolve(localSample));
    }

    try {
      const allResults = await Promise.all(promises);
      const seen = new Set<string>();
      allResults.forEach((list) => {
        list.forEach((p) => {
          if (seen.has(p.id)) return;
          seen.add(p.id);
          results.push(localPatientToInfo(p));
        });
      });
    } catch (err) {
      logger.warn('患者搜索兜底失败', err);
    }

    return results;
  },

  /**
   * 防抖搜索（300ms）
   */
  searchDebounced(
    keyword: string,
    type?: 'inpatient' | 'outpatient',
  ): Promise<PatientInfo[]> {
    return new Promise((resolve) => {
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        this.search(keyword, type).then(resolve);
      }, 300);
    });
  },
};
