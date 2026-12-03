import { useEffect, useMemo, useState } from 'react';
import { formatAge } from '@shared/utils/age';
import { getPatientNoLabel } from '@client/src/utils/patient-info';
import PageLoader from '@client/src/components/PageLoader';
import { logger } from '@lark-apaas/client-toolkit/logger';
import * as api from '@client/src/api';
import { extractWardNumber } from '@client/src/data/beds';
import type { HisBed, HisDepartment, HisInpatient } from '@shared/api.interface';

const nursingGradeBadge: Record<string, { label: string; className: string }> = {
  特级: { label: '特级护理', className: 'bg-purple-100 text-purple-700 border border-purple-200' },
  一级: { label: '一级护理', className: 'bg-red-100 text-red-700 border border-red-200' },
  二级: { label: '二级护理', className: 'bg-yellow-100 text-yellow-700 border border-yellow-200' },
  三级: { label: '三级护理', className: 'bg-green-100 text-green-700 border border-green-200' },
};

function getNursingGradeInfo(grade?: string) {
  if (!grade) return null;
  // match first 2 chars or exact
  for (const key of Object.keys(nursingGradeBadge)) {
    if (grade.includes(key)) return nursingGradeBadge[key];
  }
  return {
    label: grade,
    className: 'bg-slate-100 text-slate-700 border border-slate-200',
  };
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr.slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function BedBoardPage() {
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [deptId, setDeptId] = useState('');
  const [beds, setBeds] = useState<HisBed[]>([]);
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await api.his.listDepartments('clinical');
        if (mounted) {
          setDepartments(list);
          // 优先默认首个临床科室，避免落到药剂科/医技等无床位科室
          const firstClinical = list.find((d) => d.deptType === 'clinical') || list[0];
          if (firstClinical) setDeptId(firstClinical.id);
        }
      } catch (error) {
        logger.error('获取科室列表失败', error);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!deptId) return;
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        const [bedList, ipRes] = await Promise.all([
          api.his.listBeds({ deptId, pageSize: 500 }).then(r => r.items),
          api.his.listInpatients({ page: 1, pageSize: 200, deptId, status: 'admitted' }),
        ]);
        if (mounted) {
          setBeds(bedList);
          setInpatients(ipRes.items);
        }
      } catch (error) {
        logger.error('获取床位数据失败', error);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [deptId]);

  // map inpatient by bedId
  const inpatientByBedId = useMemo(() => {
    const map = new Map<string, HisInpatient>();
    for (const ip of inpatients) {
      if (ip.bedId) map.set(ip.bedId, ip);
    }
    return map;
  }, [inpatients]);

  // group beds by ward
  const bedsByWard = useMemo(() => {
    const groups = new Map<string, HisBed[]>();
    for (const bed of beds) {
      const ward = bed.ward || '未分配病房';
      if (!groups.has(ward)) groups.set(ward, []);
      groups.get(ward)!.push(bed);
    }
    // sort each group by bedNo
    for (const [, list] of groups) {
      list.sort((a, b) => a.bedNo.localeCompare(b.bedNo, undefined, { numeric: true }));
    }
    return Array.from(groups.entries()).sort((a, b) => extractWardNumber(a[0]) - extractWardNumber(b[0]));
  }, [beds]);

  const occupiedCount = beds.filter((b) => b.status === 'occupied').length;
  const emptyCount = beds.filter((b) => b.status === 'empty').length;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a8a]">床位一览</h1>
            <p className="text-slate-500 mt-1">护士工作站 · 病房床位状态总览</p>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="bg-white rounded-lg shadow-sm px-4 py-2 text-center">
              <div className="text-xs text-slate-500">总床位</div>
              <div className="text-xl font-bold text-[#1e3a8a]">{beds.length}</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm px-4 py-2 text-center">
              <div className="text-xs text-slate-500">已占用</div>
              <div className="text-xl font-bold text-emerald-600">{occupiedCount}</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm px-4 py-2 text-center">
              <div className="text-xs text-slate-500">空床</div>
              <div className="text-xl font-bold text-slate-400">{emptyCount}</div>
            </div>
          </div>
        </div>

        {/* 科室切换 */}
        <div className="bg-white rounded-lg shadow-sm p-3 mb-4 flex items-center gap-4">
          <span className="text-sm text-slate-600 font-medium">选择科室：</span>
          <div className="flex flex-wrap gap-2">
            {departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => setDeptId(dept.id)}
                className={`px-4 py-1.5 text-sm rounded-md transition-colors ${
                  deptId === dept.id
                    ? 'bg-[#3182ce] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {dept.name}
              </button>
            ))}
          </div>
          {departments.length === 0 && (
            <span className="text-sm text-slate-400">暂无科室数据</span>
          )}
        </div>

        {/* 床位卡片 */}
        {loading && (
          <div className="bg-white rounded-lg shadow-sm">
            <PageLoader />
          </div>
        )}

        {!loading && bedsByWard.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center text-slate-400">
            暂无床位数据
          </div>
        )}

        {!loading &&
          bedsByWard.map(([ward, wardBeds]) => (
            <div key={ward} className="mb-6">
              <h2 className="text-base font-bold text-slate-700 mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-[#3182ce] rounded-sm"></span>
                {ward}
                <span className="text-xs font-normal text-slate-400">
                  ({wardBeds.filter((b) => b.status === 'occupied').length}/{wardBeds.length})
                </span>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {wardBeds.map((bed) => {
                  const ip = inpatientByBedId.get(bed.id);
                  const isOccupied = bed.status === 'occupied';
                  const gradeInfo = getNursingGradeInfo(ip?.nursingGrade);

                  return (
                    <div
                      key={bed.id}
                      className={`bg-white rounded-lg border transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-default ${
                        isOccupied ? 'border-slate-200' : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      {/* 顶部：床号 + 护理级别 */}
                      <div className="flex justify-between items-center px-3 py-2 border-b border-slate-100">
                        <span
                          className={`text-xl font-bold ${
                            isOccupied ? 'text-[#1e3a8a]' : 'text-slate-400'
                          }`}
                        >
                          {bed.bedNo}床
                        </span>
                        {isOccupied && gradeInfo && (
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${gradeInfo.className}`}
                          >
                            {gradeInfo.label}
                          </span>
                        )}
                        {!isOccupied && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-500">
                            {bed.status === 'cleaning'
                              ? '清洁中'
                              : bed.status === 'maintenance'
                                ? '维护中'
                                : '空床'}
                          </span>
                        )}
                      </div>

                      {/* 中部 & 下部 */}
                      {isOccupied && ip ? (
                        <div className="p-3 space-y-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-bold text-slate-800">
                              {ip.patientName}
                            </span>
                            <span className="text-xs text-slate-500">
                              {ip.gender || '-'} · {formatAge(ip.age)}
                            </span>
                          </div>
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>{getPatientNoLabel(ip.inpatientNo || '')}：{ip.inpatientNo}</span>
                          </div>
                          <div className="text-xs text-slate-500">
                            入科：{formatDate(ip.admissionDate)}
                          </div>
                          <div className="pt-2 border-t border-slate-100">
                            <div className="text-xs text-slate-400 mb-1">主要诊断</div>
                            <div
                              className="text-sm text-slate-700 truncate"
                              title={ip.diagnosis || ''}
                            >
                              {ip.diagnosis || '—'}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 flex items-center justify-center">
                          <span className="text-slate-400 text-sm">空床</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
