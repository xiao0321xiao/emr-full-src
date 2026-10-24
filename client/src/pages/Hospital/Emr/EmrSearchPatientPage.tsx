import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  Search,
  User,
  FileText,
  Eye,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import type { Patient } from '@client/src/data/patients';
import * as api from '@client/src/api/his';
import type { PatientSearchItem } from '@shared/api.interface';
import { GENERAL_DIAGNOSES } from '@client/src/data/general-diagnoses';
import type { GeneralDiagnosis } from '@client/src/data/general-diagnoses';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface PatientRecord {
  id: string;
  name: string;
  gender: string;
  age: number;
  mrn: string;
  department: string;
  diagnosis: string;
  emrType: string;
  visitDate: string;
  status: string;
}

const EMR_TYPES: string[] = ['门诊病历', '入院记录', '病程记录', '出院小结', '急诊病历', '会诊记录', '手术记录', '转诊记录'];
const DIAGNOSES_POOL: GeneralDiagnosis[] = GENERAL_DIAGNOSES.slice(0, 80);

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

// 为某患者生成 3-10 条历史病历记录
function generatePatientEmrRecords(patient: Patient): PatientRecord[] {
  const seed: number = hashStr(patient.id + patient.name);
  const count: number = 3 + (seed % 8); // 3-10条
  const records: PatientRecord[] = [];
  const ageNum: number = typeof patient.age === 'number' ? patient.age : Number(patient.age) || 0;

  // 第一条用患者已有诊断（最新记录）
  records.push({
    id: `${patient.id}-emr-0`,
    name: patient.name,
    gender: patient.gender,
    age: ageNum,
    mrn: patient.patientNo,
    department: patient.department,
    diagnosis: patient.diagnosis,
    emrType: patient.patientType === '住院' ? '入院记录' : '门诊病历',
    visitDate: patient.admissionDate || '2024-10-15',
    status: patient.patientType === '住院' ? '在院' : '已完成',
  });

  // 第二条：近期复诊/随访记录
  if (count >= 2) {
    records.push({
      id: `${patient.id}-emr-followup`,
      name: patient.name,
      gender: patient.gender,
      age: ageNum,
      mrn: patient.patientNo,
      department: patient.department,
      diagnosis: patient.diagnosis + '（复诊）',
      emrType: '门诊病历',
      visitDate: '2024-10-05',
      status: '已完成',
    });
  }

  // 剩余的生成历史记录
  const startIdx: number = records.length;
  for (let i = startIdx; i < count; i++) {
    const rSeed: number = seed + i * 29;
    const diagIdx: number = rSeed % DIAGNOSES_POOL.length;
    const month: number = 1 + ((i * 2 + rSeed % 5) % 9); // 1-9月（往更早的时间推）
    const day: number = ((i * 7 + rSeed % 10) % 27) + 1;
    const isInpatient: boolean = rSeed % 3 === 0;
    records.push({
      id: `${patient.id}-emr-${i}`,
      name: patient.name,
      gender: patient.gender,
      age: Math.max(1, ageNum - Math.floor(i / 2)), // 每两条减1岁
      mrn: patient.patientNo,
      department: patient.department,
      diagnosis: DIAGNOSES_POOL[diagIdx].name,
      emrType: EMR_TYPES[i % EMR_TYPES.length],
      visitDate: `2024-0${month}-${String(day).padStart(2, '0')}`,
      status: isInpatient ? '已出院' : '已完成',
    });
  }

  // 按日期倒序排列
  records.sort((a, b) => b.visitDate.localeCompare(a.visitDate));

  return records;
}

// 将后端搜索结果适配为 Patient 类型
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

// 按搜索类型从后端搜索患者
async function searchPatientsApi(
  kw: string,
  searchType: string,
): Promise<Patient[]> {
  const lowerKw = kw.trim();
  if (!lowerKw) return [];
  try {
    // 后端搜索是全文匹配，用关键词直接搜索后，前端再按类型过滤
    const res = await api.searchPatients({ keyword: lowerKw, pageSize: 50 });
    const all = (res.items || []).map(searchItemToPatient);
    // 按 searchType 二次过滤
    return all.filter((p: Patient) => {
      switch (searchType) {
        case 'name':
          return p.name.toLowerCase().includes(lowerKw.toLowerCase());
        case 'mrn':
          return (p.inpatientNo || '').toLowerCase().includes(lowerKw.toLowerCase()) ||
            p.patientNo.toLowerCase().includes(lowerKw.toLowerCase());
        case 'outpatientNo':
          return (p.outpatientNo || '').toLowerCase().includes(lowerKw.toLowerCase()) ||
            p.patientNo.toLowerCase().includes(lowerKw.toLowerCase());
        case 'idCard':
          return (p.idCard || '').toLowerCase().includes(lowerKw.toLowerCase());
        default:
          return false;
      }
    }).slice(0, 10);
  } catch (err) {
    logger.error('搜索患者失败', err);
    return [];
  }
}

export default function EmrSearchPatientPage() {
  const [keyword, setKeyword] = useState('');
  const [searchType, setSearchType] = useState('name');
  const [results, setResults] = useState<PatientRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 防抖异步搜索
  const triggerSearch = useCallback((kw: string, type: string) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    const trimmed = kw.trim();
    if (!trimmed) {
      setFilteredPatients([]);
      return;
    }
    setSearchLoading(true);
    searchTimerRef.current = setTimeout(async () => {
      const patients = await searchPatientsApi(trimmed, type);
      setFilteredPatients(patients);
      setSearchLoading(false);
    }, 250);
  }, []);

  const handleSearch = async () => {
    if (!keyword.trim()) {
      toast.error('请输入搜索关键词');
      return;
    }
    setDropdownOpen(false);
    setSearchLoading(true);
    try {
      const patients: Patient[] = await searchPatientsApi(keyword, searchType);
      if (patients.length > 0) {
        // 取第一个匹配的患者，显示其所有病历
        const patient: Patient = patients[0];
        setSelectedPatient(patient);
        setResults(generatePatientEmrRecords(patient));
        setHasSearched(true);
      } else {
        setSelectedPatient(null);
        setResults([]);
        setHasSearched(true);
      }
    } finally {
      setSearchLoading(false);
    }
  };

  const handleView = (record: PatientRecord) => {
    toast.info(`正在打开 ${record.name} 的病历`);
  };

  const handleSelectPatient = (patient: Patient) => {
    setKeyword(patient.name);
    setDropdownOpen(false);
    setSelectedPatient(patient);
    setResults(generatePatientEmrRecords(patient));
    setHasSearched(true);
  };

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputFocus = () => {
    if (keyword.trim() && filteredPatients.length > 0) {
      setDropdownOpen(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val: string = e.target.value;
    setKeyword(val);
    setHighlightIndex(-1);
    const trimmed = val.trim();
    if (trimmed) {
      setDropdownOpen(true);
      triggerSearch(val, searchType);
    } else {
      setDropdownOpen(false);
      setFilteredPatients([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen || filteredPatients.length === 0) {
      if (e.key === 'Enter') handleSearch();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((prev) => (prev + 1) % filteredPatients.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((prev) => (prev <= 0 ? filteredPatients.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightIndex >= 0 && highlightIndex < filteredPatients.length) {
        handleSelectPatient(filteredPatients[highlightIndex]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  const getPlaceholder = (): string => {
    switch (searchType) {
      case 'name': return '请输入患者姓名...';
      case 'mrn': return '请输入住院号...';
      case 'outpatientNo': return '请输入门诊号...';
      case 'idCard': return '请输入身份证号...';
      default: return '请输入搜索关键词...';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Search className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">按患者查病历</h2>
          <p className="text-sm text-slate-500">通过患者姓名、住院号、门诊号等检索病历</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">搜索条件</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <div className="w-32">
              <label className="text-sm text-slate-600 mb-1 block">搜索类型</label>
              <Select value={searchType} onValueChange={setSearchType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">患者姓名</SelectItem>
                  <SelectItem value="mrn">住院号</SelectItem>
                  <SelectItem value="outpatientNo">门诊号</SelectItem>
                  <SelectItem value="idCard">身份证号</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 relative" ref={containerRef}>
              <label className="text-sm text-slate-600 mb-1 block">关键词</label>
              <Input
                ref={inputRef}
                value={keyword}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                onKeyDown={handleKeyDown}
                placeholder={getPlaceholder()}
                autoComplete="off"
              />
              {/* 下拉列表 */}
              {dropdownOpen && filteredPatients.length > 0 && (
                <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-64 overflow-y-auto">
                  {filteredPatients.map((p: Patient, idx: number) => (
                    <div
                      key={p.id}
                      className={`px-3 py-2 cursor-pointer ${
                        idx === highlightIndex ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                      onMouseEnter={() => setHighlightIndex(idx)}
                      onClick={() => handleSelectPatient(p)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-3.5 h-3.5 text-blue-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-800">
                              {p.name}
                              <span className="text-xs text-slate-400 ml-2 font-normal">
                                {p.gender} / {p.age}岁
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 font-mono">
                              病案号：{p.patientNo}
                            </div>
                            <div className="text-xs text-slate-400">
                              {p.department} · {p.patientType}
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-slate-50 text-slate-500 border-0 text-xs">
                          {p.patientType}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {dropdownOpen && keyword.trim() && filteredPatients.length === 0 && (
                <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg">
                  <div className="px-3 py-2 text-sm text-slate-400 text-center">未找到匹配的患者</div>
                </div>
              )}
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
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">
                {selectedPatient ? (
                  <span>
                    {selectedPatient.name} 的病历记录
                    <span className="text-slate-400 font-normal ml-2">（共 {results.length} 条）</span>
                  </span>
                ) : (
                  <span>搜索结果 <span className="text-slate-400 font-normal">（{results.length} 条）</span></span>
                )}
              </CardTitle>
              <div className="flex gap-2">
                <Select defaultValue="all">
                  <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    <SelectItem value="inpatient">住院病历</SelectItem>
                    <SelectItem value="outpatient">门诊病历</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {results.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600">
                    <th className="text-left py-2.5 px-4 font-medium">姓名</th>
                    <th className="text-left py-2.5 px-4 font-medium">性别</th>
                    <th className="text-left py-2.5 px-4 font-medium">年龄</th>
                    <th className="text-left py-2.5 px-4 font-medium">病案号</th>
                    <th className="text-left py-2.5 px-4 font-medium w-24">科室</th>
                    <th className="text-left py-2.5 px-4 font-medium">诊断</th>
                    <th className="text-left py-2.5 px-4 font-medium w-24">病历类型</th>
                    <th className="text-left py-2.5 px-4 font-medium w-28">就诊日期</th>
                    <th className="text-center py-2.5 px-4 font-medium w-20">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((record: PatientRecord) => (
                    <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-3.5 h-3.5 text-blue-600" />
                          </div>
                          <span className="font-medium text-slate-800">{record.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{record.gender}</td>
                      <td className="py-2.5 px-4 text-slate-600">{record.age}岁</td>
                      <td className="py-2.5 px-4 text-slate-600 font-mono text-xs">{record.mrn}</td>
                      <td className="py-2.5 px-4 text-slate-600">{record.department}</td>
                      <td className="py-2.5 px-4 text-slate-600">{record.diagnosis}</td>
                      <td className="py-2.5 px-4">
                        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-0 text-xs">
                          {record.emrType}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-4 text-slate-500 text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {record.visitDate}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center justify-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleView(record)}
                            className="h-7 px-2 text-xs text-blue-600"
                          >
                            <Eye className="w-3.5 h-3.5 mr-0.5" />查看
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-16 text-center">
                <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-slate-400 text-sm">未找到匹配的病历记录</p>
                <p className="text-slate-300 text-xs mt-1">请尝试其他关键词</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
