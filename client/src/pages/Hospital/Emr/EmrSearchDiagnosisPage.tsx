import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Stethoscope,
  Eye,
  User,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { GENERAL_DIAGNOSES } from '@client/src/data/general-diagnoses';
import type { GeneralDiagnosis } from '@client/src/data/general-diagnoses';
import { PATIENT_LIST } from '@client/src/data/patients';

interface DiagnosisPatient {
  id: string;
  name: string;
  gender: string;
  age: number;
  department: string;
  visitDate: string;
  emrType: string;
}

interface DiagnosisRecord {
  id: string;
  diagnosis: string;
  icdCode: string;
  count: number;
  patients: DiagnosisPatient[];
}

const EMR_TYPES: string[] = ['门诊病历', '入院记录', '病程记录', '出院小结', '急诊病历', '会诊记录'];

// 常见姓名池
const COMMON_SURNAMES: string[] = ['王', '李', '张', '刘', '陈', '杨', '黄', '赵', '周', '吴', '徐', '孙', '马', '朱', '胡'];
const COMMON_GIVEN_NAMES_MALE: string[] = ['伟', '强', '磊', '洋', '勇', '军', '杰', '涛', '明', '超', '刚', '健', '峰', '辉', '鹏'];
const COMMON_GIVEN_NAMES_FEMALE: string[] = ['芳', '娜', '敏', '静', '丽', '娟', '艳', '慧', '玲', '红', '燕', '英', '华', '霞', '梅'];

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function generateName(seed: number, gender: string): string {
  const surnameIdx: number = seed % COMMON_SURNAMES.length;
  const givenPool: string[] = gender === '女' ? COMMON_GIVEN_NAMES_FEMALE : COMMON_GIVEN_NAMES_MALE;
  const givenIdx1: number = Math.floor(seed / COMMON_SURNAMES.length) % givenPool.length;
  const givenIdx2: number = Math.floor(seed / (COMMON_SURNAMES.length * givenPool.length)) % givenPool.length;
  if (seed % 2 === 0) {
    return COMMON_SURNAMES[surnameIdx] + givenPool[givenIdx1];
  }
  return COMMON_SURNAMES[surnameIdx] + givenPool[givenIdx1] + givenPool[givenIdx2];
}

const COMMON_DEPTS: string[] = ['心内科', '呼吸内科', '神经内科', '消化内科', '内分泌科', '普外科', '骨科', '妇产科', '儿科', '急诊科'];

// 根据诊断生成患者列表（5-15条）
function generatePatientsForDiagnosis(diag: GeneralDiagnosis): DiagnosisPatient[] {
  const seed: number = hashStr(diag.key);
  const count: number = 5 + (seed % 11); // 5-15条
  const patients: DiagnosisPatient[] = [];

  // 优先从 PATIENT_LIST 匹配（按诊断名模糊匹配）
  const matched = PATIENT_LIST.filter((p) =>
    p.diagnosis.includes(diag.name) || diag.name.includes(p.diagnosis.replace(/ .*/, ''))
  );
  for (let i = 0; i < Math.min(matched.length, count); i++) {
    const p = matched[i];
    patients.push({
      id: `diag-patient-${i}`,
      name: p.name,
      gender: p.gender,
      age: p.age,
      department: p.department,
      visitDate: `2024-10-${String(((i * 4 + 3) % 28) + 1).padStart(2, '0')}`,
      emrType: EMR_TYPES[i % EMR_TYPES.length],
    });
  }

  // 不足的用确定性数据补充
  for (let i = patients.length; i < count; i++) {
    const pSeed: number = seed + i * 47;
    const gender: string = pSeed % 2 === 0 ? '男' : '女';
    const age: number = (pSeed % 65) + 15; // 15-79岁
    const name: string = generateName(pSeed, gender);
    const deptIdx: number = pSeed % COMMON_DEPTS.length;
    patients.push({
      id: `diag-patient-${i}`,
      name,
      gender,
      age,
      department: COMMON_DEPTS[deptIdx],
      visitDate: `2024-10-${String(((i * 4 + 7) % 28) + 1).padStart(2, '0')}`,
      emrType: EMR_TYPES[i % EMR_TYPES.length],
    });
  }

  return patients;
}

// 将 GENERAL_DIAGNOSES 条目转为 DiagnosisRecord
function diagnosisToRecord(diag: GeneralDiagnosis): DiagnosisRecord {
  const patients: DiagnosisPatient[] = generatePatientsForDiagnosis(diag);
  return {
    id: diag.key,
    diagnosis: diag.name,
    icdCode: diag.icd10 || '',
    count: patients.length,
    patients,
  };
}

export default function EmrSearchDiagnosisPage() {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DiagnosisRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 计算下拉列表的过滤结果
  const filteredOptions: GeneralDiagnosis[] = (() => {
    const kw: string = keyword.trim().toLowerCase();
    if (!kw) return [];
    return GENERAL_DIAGNOSES.filter((d: GeneralDiagnosis) => {
      if (d.name.toLowerCase().includes(kw)) return true;
      if (d.icd10 && d.icd10.toLowerCase().includes(kw)) return true;
      if (d.aliases && d.aliases.some((a: string) => a.toLowerCase().includes(kw))) return true;
      return false;
    }).slice(0, 20);
  })();

  const handleSearch = () => {
    if (!keyword.trim()) {
      toast.error('请输入诊断名称或ICD编码');
      return;
    }
    setHasSearched(true);
    setDropdownOpen(false);
    // 精确匹配优先，否则按名称模糊匹配
    const kw: string = keyword.trim().toLowerCase();
    let exactMatch: GeneralDiagnosis | undefined = GENERAL_DIAGNOSES.find(
      (d: GeneralDiagnosis) => d.name.toLowerCase() === kw
    );
    if (!exactMatch) {
      exactMatch = GENERAL_DIAGNOSES.find(
        (d: GeneralDiagnosis) =>
          d.name.toLowerCase().includes(kw) ||
          (d.icd10 && d.icd10.toLowerCase().includes(kw)) ||
          (d.aliases && d.aliases.some((a: string) => a.toLowerCase() === kw))
      );
    }
    if (exactMatch) {
      setResults([diagnosisToRecord(exactMatch)]);
      setExpandedId(exactMatch.key);
    } else {
      // 模糊匹配多个
      const fuzzy: GeneralDiagnosis[] = GENERAL_DIAGNOSES.filter(
        (d: GeneralDiagnosis) =>
          d.name.toLowerCase().includes(kw) ||
          (d.icd10 && d.icd10.toLowerCase().includes(kw)) ||
          (d.aliases && d.aliases.some((a: string) => a.toLowerCase().includes(kw)))
      ).slice(0, 5);
      setResults(fuzzy.map(diagnosisToRecord));
      if (fuzzy.length > 0) setExpandedId(fuzzy[0].key);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const hotDiagnoses: string[] = ['冠心病', '高血压', '糖尿病', '肺炎', '脑梗塞', '胃炎', '胆囊炎', '腰椎间盘突出'];

  const handleHotClick = (d: string) => {
    setKeyword(d);
    // 延迟一帧等状态更新后搜索
    setTimeout(() => {
      setHasSearched(true);
      setDropdownOpen(false);
      const kw: string = d.toLowerCase();
      const match: GeneralDiagnosis | undefined = GENERAL_DIAGNOSES.find(
        (g: GeneralDiagnosis) =>
          g.name.toLowerCase().includes(kw) ||
          (g.aliases && g.aliases.some((a: string) => a.toLowerCase() === kw))
      );
      if (match) {
        setResults([diagnosisToRecord(match)]);
        setExpandedId(match.key);
      }
    }, 0);
  };

  const handleSelectOption = (diag: GeneralDiagnosis) => {
    setKeyword(diag.name);
    setDropdownOpen(false);
    setHasSearched(true);
    setResults([diagnosisToRecord(diag)]);
    setExpandedId(diag.key);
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
    if (keyword.trim()) {
      setDropdownOpen(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val: string = e.target.value;
    setKeyword(val);
    setHighlightIndex(-1);
    if (val.trim()) {
      setDropdownOpen(true);
    } else {
      setDropdownOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen || filteredOptions.length === 0) {
      if (e.key === 'Enter') handleSearch();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((prev) => (prev + 1) % filteredOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((prev) => (prev <= 0 ? filteredOptions.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightIndex >= 0 && highlightIndex < filteredOptions.length) {
        handleSelectOption(filteredOptions[highlightIndex]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
          <Stethoscope className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">按诊断查病历</h2>
          <p className="text-sm text-slate-500">通过诊断名称或ICD编码检索相关病历</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">搜索诊断</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative" ref={containerRef}>
              <label className="text-sm text-slate-600 mb-1 block">诊断名称 / ICD编码</label>
              <Input
                ref={inputRef}
                value={keyword}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                onKeyDown={handleKeyDown}
                placeholder="输入诊断名称或ICD-10编码..."
                autoComplete="off"
              />
              {/* 下拉列表 */}
              {dropdownOpen && filteredOptions.length > 0 && (
                <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-64 overflow-y-auto">
                  {filteredOptions.map((d: GeneralDiagnosis, idx: number) => (
                    <div
                      key={d.key}
                      className={`px-3 py-2 cursor-pointer flex items-center justify-between ${
                        idx === highlightIndex ? 'bg-teal-50' : 'hover:bg-slate-50'
                      }`}
                      onMouseEnter={() => setHighlightIndex(idx)}
                      onClick={() => handleSelectOption(d)}
                    >
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <Stethoscope className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                          <span className="text-sm text-slate-800">{d.name}</span>
                          <span className="text-xs text-slate-400 font-mono">{d.icd10 || '-'}</span>
                        </div>
                        <div className="text-xs text-slate-400 ml-5.5">{d.department}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {dropdownOpen && keyword.trim() && filteredOptions.length === 0 && (
                <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg">
                  <div className="px-3 py-2 text-sm text-slate-400 text-center">未找到匹配的诊断</div>
                </div>
              )}
            </div>
            <Button variant="default" onClick={handleSearch}>
              <Search className="w-4 h-4 mr-1" />
              搜索
            </Button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400">热门诊断：</span>
            {hotDiagnoses.map((d: string) => (
              <Badge
                key={d}
                variant="outline"
                className="cursor-pointer hover:bg-teal-50 hover:border-teal-200 text-xs"
                onClick={() => handleHotClick(d)}
              >
                {d}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {hasSearched && (
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-sm">
              搜索结果 <span className="text-slate-400 font-normal">（{results.length} 个诊断，共 {results.reduce((s: number, r: DiagnosisRecord) => s + r.count, 0)} 份病历）</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {results.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {results.map((item: DiagnosisRecord) => (
                  <div key={item.id}>
                    <div
                      className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 cursor-pointer"
                      onClick={() => toggleExpand(item.id)}
                    >
                      <div className="flex items-center gap-3">
                        <ChevronRight
                          className={`w-4 h-4 text-slate-400 transition-transform ${
                            expandedId === item.id ? 'rotate-90' : ''
                          }`}
                        />
                        <Stethoscope className="w-4 h-4 text-teal-500" />
                        <div>
                          <span className="font-medium text-slate-800">{item.diagnosis}</span>
                          <span className="text-xs text-slate-400 ml-2 font-mono">{item.icdCode}</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-teal-50 text-teal-600 border-0">
                        {item.count} 份病历
                      </Badge>
                    </div>
                    {expandedId === item.id && (
                      <div className="bg-slate-50 px-4 py-2">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="text-slate-500">
                              <th className="text-left py-2 font-normal">患者</th>
                              <th className="text-left py-2 font-normal">性别</th>
                              <th className="text-left py-2 font-normal">年龄</th>
                              <th className="text-left py-2 font-normal">科室</th>
                              <th className="text-left py-2 font-normal">类型</th>
                              <th className="text-left py-2 font-normal">日期</th>
                              <th className="text-center py-2 font-normal">操作</th>
                            </tr>
                          </thead>
                          <tbody>
                            {item.patients.map((p: DiagnosisPatient) => (
                              <tr key={p.id} className="border-t border-slate-100">
                                <td className="py-2">
                                  <div className="flex items-center gap-1.5">
                                    <User className="w-3 h-3 text-slate-400" />
                                    <span className="text-slate-700">{p.name}</span>
                                  </div>
                                </td>
                                <td className="py-2 text-slate-600">{p.gender}</td>
                                <td className="py-2 text-slate-600">{p.age}岁</td>
                                <td className="py-2 text-slate-600">{p.department}</td>
                                <td className="py-2">
                                  <Badge variant="outline" className="bg-white text-xs border-0">
                                    {p.emrType}
                                  </Badge>
                                </td>
                                <td className="py-2 text-slate-500 flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {p.visitDate}
                                </td>
                                <td className="py-2 text-center">
                                  <Button size="sm" variant="ghost" className="h-6 px-2 text-xs text-blue-600">
                                    <Eye className="w-3 h-3 mr-0.5" />查看
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center">
                <Stethoscope className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-slate-400 text-sm">未找到匹配的诊断</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
