import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Search,
  User,
  FileText,
  Eye,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';
import { listClinicRecords } from '@client/src/api/his/clinic-records';
import { getAllRecords, getDiagnosisWithIcdDisplay } from '@client/src/data/clinic';
import type { ClinicRecord } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  findGenderMismatchDiagnoses,
} from '@client/src/utils/diagnosis-gender-check';

interface PatientRecord {
  id: string;
  name: string;
  gender: string;
  age: string | number;
  mrn: string;
  department: string;
  diagnosis: string;
  emrType: string;
  visitDate: string;
  status: string;
  /** 性别不符的诊断列表，用于展示提醒标记 */
  genderMismatchDiagnoses: string[];
}

/**
 * 将病历记录（后端 ClinicRecord 或本地 localStorage 记录）转换为列表展示格式
 * 兼容 shared/api.interface.ts 的 ClinicRecord 和 clinic.ts 中的本地 ClinicRecord
 */
function clinicRecordToPatientRecord(
  record: ClinicRecord | { id: string; recordNo?: string; patientName: string; gender?: string; age?: string; department?: string; visitDate?: string; diagnoses?: unknown[]; diagnosis?: string; createdAt?: number | string },
  patientGender: string = '',
): PatientRecord {
  const diagnosesArr = record.diagnoses && Array.isArray(record.diagnoses)
    ? record.diagnoses
    : [];
  const diagnosisText = diagnosesArr.length > 0
    ? diagnosesArr
        .map((d) => getDiagnosisWithIcdDisplay(d as { diseaseKey: string; customName?: string; customIcd10?: string; isSuspected?: boolean }))
        .join('、')
    : ((record as { diagnosis?: string }).diagnosis || '');
  const gender = record.gender || patientGender || '';
  const mismatch = findGenderMismatchDiagnoses(diagnosisText, gender);
  const createdAt = typeof record.createdAt === 'number'
    ? new Date(record.createdAt).toISOString().slice(0, 10)
    : (record.createdAt || '').slice(0, 10);
  return {
    id: record.id,
    name: record.patientName,
    gender: record.gender || patientGender || '',
    age: record.age ?? '',
    mrn: record.recordNo || record.id,
    department: record.department || '',
    diagnosis: diagnosisText,
    emrType: '门诊病历',
    visitDate: record.visitDate ? record.visitDate.slice(0, 10) : createdAt,
    status: '已完成',
    genderMismatchDiagnoses: mismatch,
  };
}

/**
 * 搜索某患者的真实门诊病历（优先后端，本地 localStorage 兜底）
 * 注意：已移除假数据生成逻辑，不再自动生成演示病历。
 */
async function searchPatientEmrRecords(patient: Patient): Promise<PatientRecord[]> {
  const results: PatientRecord[] = [];
  const seen = new Set<string>();

  // 1. 从后端接口搜索该患者姓名相关的病历
  try {
    const res = await listClinicRecords({
      page: 1,
      pageSize: 50,
      keyword: patient.name,
    });
    const items = (res as { items?: ClinicRecord[] }).items || [];
    for (const item of items) {
      if (item.patientName === patient.name && !seen.has(item.id)) {
        seen.add(item.id);
        results.push(clinicRecordToPatientRecord(item, patient.gender));
      }
    }
  } catch (err) {
    logger.debug('后端查询患者病历失败，使用本地数据', err);
  }

  // 2. 从本地 localStorage 中补充（用户在前端 EMR/门诊书写的病历）
  try {
    const allLocal = getAllRecords();
    for (const rec of allLocal) {
      if (rec.patientName === patient.name && !seen.has(rec.id)) {
        seen.add(rec.id);
        results.push(clinicRecordToPatientRecord(
          rec as unknown as { id: string; recordNo?: string; patientName: string; gender?: string; age?: string; department?: string; visitDate?: string; diagnoses?: unknown[]; createdAt?: number },
          patient.gender,
        ));
      }
    }
  } catch (err) {
    logger.debug('读取本地病历失败', err);
  }

  // 按日期倒序
  results.sort((a, b) => b.visitDate.localeCompare(a.visitDate));
  return results;
}

export default function EmrSearchPatientPage() {
  const [patientId, setPatientId] = useState('');
  const [results, setResults] = useState<PatientRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const handleView = (record: PatientRecord) => {
    toast.info(`正在打开 ${record.name} 的病历`);
  };

  const handleSelectPatient = async (patient: Patient) => {
    setPatientId(patient.id);
    setSelectedPatient(patient);
    setHasSearched(true);
    setRecordsLoading(true);
    try {
      const recs = await searchPatientEmrRecords(patient);
      setResults(recs);
    } catch (e) {
      logger.error('加载患者病历失败', e);
      setResults([]);
      toast.error('加载病历记录失败');
    } finally {
      setRecordsLoading(false);
    }
  };

  // 清空选择时重置结果
  useEffect(() => {
    if (!patientId) {
      setSelectedPatient(null);
      setResults([]);
      setHasSearched(false);
    }
  }, [patientId]);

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
          <CardTitle className="text-base">选择患者</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-xl">
            <PatientSelect
              patientType="all"
              value={patientId}
              onChange={(p: Patient) => handleSelectPatient(p)}
              placeholder="搜索患者姓名/住院号/门诊号..."
              width="100%"
            />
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
                    <SelectTrigger className="w-28 h-9 text-xs"><SelectValue /></SelectTrigger>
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
            {recordsLoading ? (
              <div className="py-16 text-center">
                <div className="animate-spin w-6 h-6 border-2 border-slate-200 border-t-blue-600 rounded-full mx-auto mb-3"></div>
                <p className="text-slate-400 text-sm">正在加载病历记录...</p>
              </div>
            ) : results.length > 0 ? (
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
                      <td className="py-2.5 px-4 text-slate-600 align-top">
                        <div className="flex flex-col gap-1">
                          <span
                            className="text-sm line-clamp-2 leading-relaxed"
                            title={record.diagnosis}
                          >
                            {record.diagnosis || <span className="text-slate-300">—</span>}
                          </span>
                          {record.genderMismatchDiagnoses.length > 0 && (
                            <Badge
                              variant="outline"
                              className="w-fit text-xs text-amber-700 border-amber-300 bg-amber-50"
                              title={`诊断性别不符：${record.genderMismatchDiagnoses.join('、')}`}
                            >
                              <AlertCircle className="w-3 h-3 mr-1" />
                              诊断性别不符
                            </Badge>
                          )}
                        </div>
                      </td>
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
