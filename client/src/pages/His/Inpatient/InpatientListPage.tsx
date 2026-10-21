import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  BedDouble,
  UserRound,
  CalendarDays,
  Eye,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Badge } from '@client/src/components/ui/badge';
import * as api from '@client/src/api';
import type { HisInpatient, HisDepartment } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

export default function InpatientListPage() {
  const navigate = useNavigate();
  const [inpatients, setInpatients] = useState<HisInpatient[]>([]);
  const [departments, setDepartments] = useState<HisDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const [patientName, setPatientName] = useState('');
  const [deptId, setDeptId] = useState('');
  const [status, setStatus] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const result = await api.his.listInpatients({
        page,
        pageSize,
        patientName: patientName || undefined,
        deptId: deptId || undefined,
        status: status || undefined,
      });
      setInpatients(result.items);
      setTotal(result.total);
    } catch (e: unknown) {
      logger.error('加载住院患者失败', e);
      toast.error('加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadDepts = async () => {
      try {
        const depts = await api.his.listDepartments('clinical');
        setDepartments(depts);
      } catch (e: unknown) {
        logger.error('加载科室失败', e);
      }
    };
    loadDepts();
  }, []);

  useEffect(() => {
    loadData();
  }, [page, deptId, status]);

  const handleSearch = () => {
    setPage(1);
    loadData();
  };

  const handleReset = () => {
    setPatientName('');
    setDeptId('');
    setStatus('');
    setPage(1);
  };

  const getStatusBadge = (s: string) => {
    const map: Record<string, { label: string; className: string }> = {
      admitted: { label: '在院', className: 'bg-green-100 text-green-700' },
      discharged: { label: '已出院', className: 'bg-slate-100 text-slate-700' },
      transferred: { label: '转科中', className: 'bg-amber-100 text-amber-700' },
    };
    const info = map[s] ?? { label: s, className: 'bg-slate-100 text-slate-700' };
    return <Badge className={info.className}>{info.label}</Badge>;
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">在院患者</h1>
          <p className="text-sm text-slate-500 mt-1">查看所有住院患者信息，共 {total} 人</p>
        </div>
        <Button onClick={() => navigate('/his/inpatient/admission')}>
          <UserRound className="w-4 h-4 mr-2" />
          入院登记
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-slate-600 mb-1 block">患者姓名</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="输入姓名搜索"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            <div className="w-48">
              <label className="text-sm text-slate-600 mb-1 block">科室</label>
              <Select value={deptId} onValueChange={setDeptId}>
                <SelectTrigger>
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部科室</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <label className="text-sm text-slate-600 mb-1 block">状态</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="admitted">在院</SelectItem>
                  <SelectItem value="discharged">已出院</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              患者列表
            </CardTitle>
            <Badge className="bg-blue-50 text-blue-600">共 {total} 条</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <div className="text-center py-12 text-slate-400">加载中...</div>
          ) : inpatients.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <BedDouble className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无住院患者</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="text-left py-3 px-3 font-medium">住院号</th>
                    <th className="text-left py-3 px-3 font-medium">姓名</th>
                    <th className="text-left py-3 px-3 font-medium">性别</th>
                    <th className="text-left py-3 px-3 font-medium">年龄</th>
                    <th className="text-left py-3 px-3 font-medium">科室</th>
                    <th className="text-left py-3 px-3 font-medium">床号</th>
                    <th className="text-left py-3 px-3 font-medium">诊断</th>
                    <th className="text-left py-3 px-3 font-medium">入院日期</th>
                    <th className="text-left py-3 px-3 font-medium">状态</th>
                    <th className="text-right py-3 px-3 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {inpatients.map((ip) => (
                    <tr
                      key={ip.id}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-3 font-mono text-blue-600">{ip.inpatientNo}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">{ip.patientName}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {ip.gender === 'male' ? '男' : ip.gender === 'female' ? '女' : '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{ip.age}岁</td>
                      <td className="py-3 px-3 text-slate-600">{ip.currentDeptName}</td>
                      <td className="py-3 px-3 text-slate-600">{ip.bedNo}</td>
                      <td className="py-3 px-3 text-slate-600 max-w-[160px] truncate">
                        {ip.diagnosis || '-'}
                      </td>
                      <td className="py-3 px-3 text-slate-600 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {ip.admissionDate?.toString().slice(0, 10) || '-'}
                      </td>
                      <td className="py-3 px-3">{getStatusBadge(ip.status)}</td>
                      <td className="py-3 px-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/his/doctor/orders?inpatientId=${ip.id}`)}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          查看
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">
                第 {page} / {totalPages} 页，共 {total} 条
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  上一页
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
