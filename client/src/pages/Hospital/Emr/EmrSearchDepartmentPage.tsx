import React, { useState, useMemo } from 'react';
import { formatAge } from '@shared/utils/age';
import { toast } from 'sonner';
import {
  Search,
  Building2,
  Eye,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { getAllRecords } from '@client/src/data/clinic';
import type { ClinicRecord } from '@client/src/data/clinic';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface DeptRecord {
  department: string;
  count: number;
  records: {
    id: string;
    recordNo?: string;
    patientName: string;
    gender: string;
    age: string;
    doctor: string;
    diagnosis: string;
    visitDate: string;
    emrType: string;
  }[];
}

function buildDeptRecords(allRecords: ClinicRecord[], keyword: string): DeptRecord[] {
  const map = new Map<string, DeptRecord>();

  for (const rec of allRecords) {
    const dept = rec.departments?.[0] || rec.department || '未分类';
    const kw = keyword.trim().toLowerCase();
    if (kw && !dept.toLowerCase().includes(kw)) continue;

    const diagnosis = rec.diagnoses?.[0]?.customName
      || rec.diagnoses?.[0]?.diseaseKey
      || '';

    if (!map.has(dept)) {
      map.set(dept, { department: dept, count: 0, records: [] });
    }
    const entry = map.get(dept)!;
    entry.count += 1;
    entry.records.push({
      id: rec.id,
      recordNo: rec.recordNo,
      patientName: rec.patientName || '未知',
      gender: rec.gender || '',
      age: rec.age || '',
      doctor: rec.doctorName || '',
      diagnosis,
      visitDate: rec.visitDate || new Date(rec.createdAt).toISOString().slice(0, 10) || '',
      emrType: '门诊病历',
    });
  }

  const result = Array.from(map.values());
  result.sort((a, b) => b.count - a.count);
  return result;
}

export default function EmrSearchDepartmentPage() {
  const [keyword, setKeyword] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);

  const results = useMemo(() => {
    if (!hasSearched) return [];
    try {
      const allRecords = getAllRecords();
      return buildDeptRecords(allRecords, keyword);
    } catch (e) {
      logger.error('按科室搜索失败', e);
      return [];
    }
  }, [hasSearched, keyword]);

  const handleSearch = () => {
    setHasSearched(true);
    setSelectedDept(null);
  };

  const handleView = (dept: string) => {
    setSelectedDept(dept === selectedDept ? null : dept);
  };

  const handleViewRecord = (name: string) => {
    toast.info(`正在打开 ${name} 的病历`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">按科室查病历</h2>
          <p className="text-sm text-slate-500">按科室分类浏览和检索病历记录</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">选择科室</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="text-sm text-slate-600 mb-1 block">搜索科室</label>
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="输入科室名称..."
              />
            </div>
            <Button variant="default" onClick={handleSearch}>
              <Search className="w-4 h-4 mr-1" />
              搜索
            </Button>
          </div>
        </CardContent>
      </Card>

      {hasSearched && (
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-sm">
              科室列表 <span className="text-slate-400 font-normal">（{results.length} 个科室，共 {results.reduce((s, r) => s + r.count, 0)} 份病历）</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {results.length === 0 ? (
              <div className="py-16 text-center">
                <Building2 className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-slate-400 text-sm">未找到匹配的科室或暂无病历记录</p>
                <p className="text-slate-300 text-xs mt-1">请尝试其他科室名称</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="text-left py-2.5 px-4 font-medium w-12"></th>
                    <th className="text-left py-2.5 px-4 font-medium">科室名称</th>
                    <th className="text-left py-2.5 px-4 font-medium w-24">病历数量</th>
                    <th className="text-center py-2.5 px-4 font-medium w-24">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((dept) => (
                    <React.Fragment key={dept.department}>
                      <tr
                        className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                        onClick={() => handleView(dept.department)}
                      >
                        <td className="py-2.5 px-4 text-slate-400">
                          <Building2 className="w-4 h-4" />
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-800">{dept.department}</td>
                        <td className="py-2.5 px-4 text-slate-600">{dept.count} 份</td>
                        <td className="py-2.5 px-4 text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs text-indigo-600"
                            onClick={(e) => { e.stopPropagation(); handleView(dept.department); }}
                          >
                            {selectedDept === dept.department ? '收起' : '展开'}
                          </Button>
                        </td>
                      </tr>
                      {selectedDept === dept.department && (
                        <tr className="bg-slate-50">
                          <td colSpan={4} className="py-0 px-0">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="text-slate-500">
                                  <th className="text-left py-2 px-4 pl-10 font-normal">患者</th>
                                  <th className="text-left py-2 px-4 font-normal">性别</th>
                                  <th className="text-left py-2 px-4 font-normal">年龄</th>
                                  <th className="text-left py-2 px-4 font-normal">医生</th>
                                  <th className="text-left py-2 px-4 font-normal">诊断</th>
                                  <th className="text-left py-2 px-4 font-normal">类型</th>
                                  <th className="text-left py-2 px-4 font-normal">日期</th>
                                  <th className="text-center py-2 px-4 font-normal w-20">操作</th>
                                </tr>
                              </thead>
                              <tbody>
                                {dept.records.map((r) => (
                                  <tr key={r.id} className="border-t border-slate-100">
                                    <td className="py-2 px-4 pl-10 text-slate-700">{r.patientName}</td>
                                    <td className="py-2 px-4 text-slate-600">{r.gender}</td>
                                    <td className="py-2 px-4 text-slate-600">{formatAge(r.age)}</td>
                                    <td className="py-2 px-4 text-slate-600">{r.doctor}</td>
                                    <td className="py-2 px-4 text-slate-600">{r.diagnosis}</td>
                                    <td className="py-2 px-4 text-slate-500">{r.emrType}</td>
                                    <td className="py-2 px-4 text-slate-500 flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {r.visitDate}
                                    </td>
                                    <td className="py-2 px-4 text-center">
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-6 px-2 text-xs text-blue-600"
                                        onClick={(e) => { e.stopPropagation(); handleViewRecord(r.patientName); }}
                                      >
                                        <Eye className="w-3 h-3 mr-0.5" />查看
                                      </Button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
