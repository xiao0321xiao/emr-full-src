import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Stethoscope,
  Eye,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { GENERAL_DIAGNOSES } from '@client/src/data/general-diagnoses';
import type { GeneralDiagnosis } from '@client/src/data/general-diagnoses';
import { getDiagnosisIcd11, getAllRecords } from '@client/src/data/clinic';
import type { ClinicRecord } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface DiagnosisRecord {
  id: string;
  diagnosis: string;
  icdCode: string;
  icd11: string;
  count: number;
  records: {
    id: string;
    recordNo?: string;
    patientName: string;
    gender: string;
    age: string;
    department: string;
    visitDate: string;
    emrType: string;
  }[];
}

function clinicRecordHasDiagnosis(rec: ClinicRecord, diagName: string): boolean {
  const lower = diagName.toLowerCase();
  if (rec.diagnoses && Array.isArray(rec.diagnoses)) {
    for (const d of rec.diagnoses as { displayName?: string; diseaseKey?: string; customName?: string }[]) {
      const name = (d.displayName || d.diseaseKey || d.customName || '').toLowerCase();
      if (name.includes(lower)) return true;
    }
  }
  return false;
}

function diagnosisToRecord(diag: GeneralDiagnosis, allRecords: ClinicRecord[]): DiagnosisRecord {
  const matched = allRecords.filter((r) => clinicRecordHasDiagnosis(r, diag.name));
  return {
    id: diag.key,
    diagnosis: diag.name,
    icdCode: diag.icd10 || '',
    icd11: diag.icd11 || getDiagnosisIcd11(diag.key) || '',
    count: matched.length,
    records: matched.map((r) => ({
      id: r.id,
      recordNo: r.recordNo,
      patientName: r.patientName || '未知',
      gender: r.gender || '',
      age: r.age || '',
      department: r.departments?.[0] || r.department || '',
      visitDate: r.visitDate || r.createdAt?.slice?.(0, 10) || '',
      emrType: '门诊病历',
    })),
  };
}

export default function EmrSearchDiagnosisPage() {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DiagnosisRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredOptions: GeneralDiagnosis[] = (() => {
    const kw: string = keyword.trim().toLowerCase();
    if (!kw) return [];
    return GENERAL_DIAGNOSES.filter((d: GeneralDiagnosis) => {
      if (d.name.toLowerCase().includes(kw)) return true;
      if (d.icd10 && d.icd10.toLowerCase().includes(kw)) return true;
      if (d.aliases && d.aliases.some((a: string) => a.toLowerCase() === kw)) return true;
      return false;
    }).slice(0, 20);
  })();

  const doSearch = (kw: string) => {
    if (!kw.trim()) {
      toast.error('请输入诊断名称或ICD编码');
      return;
    }
    setHasSearched(true);
    setDropdownOpen(false);

    try {
      const allRecords = getAllRecords();
      const lower = kw.trim().toLowerCase();

      // 精确匹配
      let exactMatch: GeneralDiagnosis | undefined = GENERAL_DIAGNOSES.find(
        (d: GeneralDiagnosis) => d.name.toLowerCase() === lower
      );
      if (!exactMatch) {
        exactMatch = GENERAL_DIAGNOSES.find(
          (d: GeneralDiagnosis) =>
            d.name.toLowerCase().includes(lower) ||
            (d.icd10 && d.icd10.toLowerCase().includes(lower))
        );
      }

      if (exactMatch) {
        setResults([diagnosisToRecord(exactMatch, allRecords)]);
      } else {
        // 模糊匹配多个诊断
        const fuzzy = GENERAL_DIAGNOSES.filter(
          (d: GeneralDiagnosis) =>
            d.name.toLowerCase().includes(lower) ||
            (d.icd10 && d.icd10.toLowerCase().includes(lower))
        ).slice(0, 5);
        setResults(fuzzy.map((d) => diagnosisToRecord(d, allRecords)));
      }
    } catch (e) {
      logger.error('按诊断搜索病历失败', e);
      setResults([]);
      toast.error('搜索失败，请稍后重试');
    }
  };

  const handleSearch = () => doSearch(keyword);

  const handleSelectOption = (d: GeneralDiagnosis) => {
    setKeyword(d.name);
    setDropdownOpen(false);
    doSearch(d.name);
  };

  const hotDiagnoses: string[] = ['冠心病', '高血压', '糖尿病', '肺炎', '脑梗塞', '胃炎', '胆囊炎', '腰椎间盘突出'];

  const handleHotClick = (d: string) => {
    setKeyword(d);
    setTimeout(() => doSearch(d), 0);
  };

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
    if (keyword.trim() && filteredOptions.length > 0) {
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

  const handleViewRecord = (patientName: string) => {
    toast.info(`正在打开 ${patientName} 的病历`);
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
                          <span className="text-xs text-slate-400 font-mono">
                            ICD-10: {d.icd10 || '—'} / ICD-11: {d.icd11 || getDiagnosisIcd11(d.key) || '—'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 ml-5">{d.department}</div>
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
              <button
                key={d}
                type="button"
                onClick={() => handleHotClick(d)}
                className="px-2 py-0.5 text-xs text-slate-600 border border-slate-200 rounded hover:bg-teal-50 hover:border-teal-200 hover:text-teal-700 transition-colors"
              >
                {d}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {hasSearched && (
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-sm">
              搜索结果 <span className="text-slate-400 font-normal">（共 {results.reduce((s, r) => s + r.count, 0)} 份病历）</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {results.length > 0 && results.some((r) => r.count > 0) ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="text-left py-2.5 px-4 font-medium">患者姓名</th>
                    <th className="text-left py-2.5 px-4 font-medium">性别</th>
                    <th className="text-left py-2.5 px-4 font-medium">年龄</th>
                    <th className="text-left py-2.5 px-4 font-medium">科室</th>
                    <th className="text-left py-2.5 px-4 font-medium">诊断</th>
                    <th className="text-left py-2.5 px-4 font-medium">类型</th>
                    <th className="text-left py-2.5 px-4 font-medium">日期</th>
                    <th className="text-center py-2.5 px-4 font-medium w-20">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {results.flatMap((item) =>
                    item.records.map((rec) => (
                      <tr key={`${item.id}-${rec.id}`} className="border-b border-slate-100">
                        <td className="py-2.5 px-4 text-slate-800">{rec.patientName}</td>
                        <td className="py-2.5 px-4 text-slate-600">{rec.gender}</td>
                        <td className="py-2.5 px-4 text-slate-600">{rec.age}岁</td>
                        <td className="py-2.5 px-4 text-slate-600">{rec.department}</td>
                        <td className="py-2.5 px-4 text-slate-600">
                          <span className="text-teal-700">{item.diagnosis}</span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 text-xs">{rec.emrType}</td>
                        <td className="py-2.5 px-4 text-slate-500 text-xs flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {rec.visitDate}
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleViewRecord(rec.patientName)}
                            className="h-7 px-2 text-xs text-blue-600"
                          >
                            <Eye className="w-3.5 h-3.5 mr-0.5" />查看
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <div className="py-16 text-center">
                <Stethoscope className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-slate-400 text-sm">未找到匹配诊断的病历记录</p>
                <p className="text-slate-300 text-xs mt-1">请尝试其他诊断关键词</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
