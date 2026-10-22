import { useState } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Stethoscope,
  FileText,
  Eye,
  User,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { PATIENT_LIST } from '@client/src/data/patients';

interface DiagnosisRecord {
  id: string;
  diagnosis: string;
  icdCode: string;
  count: number;
  patients: {
    id: string;
    name: string;
    gender: string;
    age: number;
    department: string;
    visitDate: string;
    emrType: string;
  }[];
}

const MOCK_DATA: DiagnosisRecord[] = [
  {
    id: '1',
    diagnosis: '冠心病',
    icdCode: 'I25.900',
    count: 28,
    patients: [
      { id: PATIENT_LIST[0].id, name: PATIENT_LIST[0].name, gender: PATIENT_LIST[0].gender, age: PATIENT_LIST[0].age, department: PATIENT_LIST[0].department, visitDate: PATIENT_LIST[0].admissionDate || '2024-01-10', emrType: PATIENT_LIST[0].patientType },
      { id: 'p2', name: '李国强', gender: '男', age: 58, department: '心内科', visitDate: '2024-01-08', emrType: '门诊' },
      { id: 'p3', name: '张建华', gender: '男', age: 65, department: '心内科', visitDate: '2024-01-05', emrType: '住院' },
    ],
  },
  {
    id: '2',
    diagnosis: '2型糖尿病',
    icdCode: 'E11.900',
    count: 35,
    patients: [
      { id: PATIENT_LIST[2].id, name: PATIENT_LIST[2].name, gender: PATIENT_LIST[2].gender, age: PATIENT_LIST[2].age, department: PATIENT_LIST[2].department, visitDate: PATIENT_LIST[2].admissionDate || '2024-01-12', emrType: PATIENT_LIST[2].patientType },
      { id: PATIENT_LIST[21].id, name: PATIENT_LIST[21].name, gender: PATIENT_LIST[21].gender, age: PATIENT_LIST[21].age, department: PATIENT_LIST[21].department, visitDate: '2024-01-05', emrType: PATIENT_LIST[21].patientType },
    ],
  },
  {
    id: '3',
    diagnosis: '高血压病',
    icdCode: 'I10.x00',
    count: 52,
    patients: [
      { id: PATIENT_LIST[10].id, name: PATIENT_LIST[10].name, gender: PATIENT_LIST[10].gender, age: PATIENT_LIST[10].age, department: PATIENT_LIST[10].department, visitDate: '2024-01-15', emrType: PATIENT_LIST[10].patientType },
      { id: PATIENT_LIST[0].id, name: PATIENT_LIST[0].name, gender: PATIENT_LIST[0].gender, age: PATIENT_LIST[0].age, department: PATIENT_LIST[0].department, visitDate: PATIENT_LIST[0].admissionDate || '2024-01-10', emrType: PATIENT_LIST[0].patientType },
    ],
  },
  {
    id: '4',
    diagnosis: '肺部感染',
    icdCode: 'J18.900',
    count: 19,
    patients: [
      { id: 'p8', name: '李秀英', gender: '女', age: 68, department: '呼吸内科', visitDate: '2024-01-15', emrType: '住院' },
    ],
  },
];

export default function EmrSearchDiagnosisPage() {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DiagnosisRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleSearch = () => {
    if (!keyword.trim()) {
      toast.error('请输入诊断名称或ICD编码');
      return;
    }
    setHasSearched(true);
    const filtered = MOCK_DATA.filter(
      (d) => d.diagnosis.includes(keyword) || d.icdCode.toLowerCase().includes(keyword.toLowerCase())
    );
    setResults(filtered);
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const hotDiagnoses = ['冠心病', '高血压', '糖尿病', '肺炎', '脑梗塞', '胃炎', '胆囊炎', '腰椎间盘突出'];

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
            <div className="flex-1">
              <label className="text-sm text-slate-600 mb-1 block">诊断名称 / ICD编码</label>
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="输入诊断名称或ICD-10编码..."
              />
            </div>
            <Button variant="default" onClick={handleSearch}>
              <Search className="w-4 h-4 mr-1" />
              搜索
            </Button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400">热门诊断：</span>
            {hotDiagnoses.map((d) => (
              <Badge
                key={d}
                variant="outline"
                className="cursor-pointer hover:bg-teal-50 hover:border-teal-200 text-xs"
                onClick={() => {
                  setKeyword(d);
                }}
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
              搜索结果 <span className="text-slate-400 font-normal">（{results.length} 个诊断，共 {results.reduce((s, r) => s + r.count, 0)} 份病历）</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {results.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {results.map((item) => (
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
                            {item.patients.map((p) => (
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
