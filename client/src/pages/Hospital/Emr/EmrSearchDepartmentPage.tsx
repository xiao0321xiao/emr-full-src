import { useState } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Building2,
  FileText,
  Eye,
  User,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import { PATIENT_LIST } from '@client/src/data/patients';

interface DeptRecord {
  department: string;
  doctorCount: number;
  emrCount: number;
  inHospital: number;
  records: {
    id: string;
    name: string;
    gender: string;
    age: number;
    doctor: string;
    diagnosis: string;
    visitDate: string;
    emrType: string;
  }[];
}

const DEPT_DATA: DeptRecord[] = [
  {
    department: '心血管内科',
    doctorCount: 12,
    emrCount: 156,
    inHospital: 28,
    records: [
      { id: PATIENT_LIST[0].id, name: PATIENT_LIST[0].name, gender: PATIENT_LIST[0].gender, age: PATIENT_LIST[0].age, doctor: '乐可', diagnosis: PATIENT_LIST[0].diagnosis, visitDate: PATIENT_LIST[0].admissionDate || '2024-01-10', emrType: PATIENT_LIST[0].patientType },
      { id: '2', name: '李国强', gender: '男', age: 58, doctor: '张明华', diagnosis: '心力衰竭', visitDate: '2024-01-08', emrType: '门诊' },
      { id: '3', name: '陈奶奶', gender: '女', age: 72, doctor: '李医生', diagnosis: '高血压病3级', visitDate: '2024-01-15', emrType: '门诊' },
    ],
  },
  {
    department: '呼吸内科',
    doctorCount: 8,
    emrCount: 98,
    inHospital: 18,
    records: [
      { id: '4', name: '李秀英', gender: '女', age: 68, doctor: '赵医生', diagnosis: '肺部感染', visitDate: '2024-01-15', emrType: '住院' },
    ],
  },
  {
    department: '神经内科',
    doctorCount: 10,
    emrCount: 124,
    inHospital: 22,
    records: [
      { id: '5', name: '张志远', gender: '男', age: 65, doctor: '陈医生', diagnosis: '脑梗塞', visitDate: '2024-01-12', emrType: '住院' },
    ],
  },
  {
    department: '消化内科',
    doctorCount: 7,
    emrCount: 86,
    inHospital: 15,
    records: [],
  },
  {
    department: '内分泌科',
    doctorCount: 6,
    emrCount: 72,
    inHospital: 12,
    records: [],
  },
  {
    department: '内科',
    doctorCount: 15,
    emrCount: 210,
    inHospital: 35,
    records: [],
  },
  {
    department: '外科',
    doctorCount: 14,
    emrCount: 180,
    inHospital: 32,
    records: [],
  },
  {
    department: '骨科',
    doctorCount: 8,
    emrCount: 75,
    inHospital: 16,
    records: [],
  },
  {
    department: '妇产科',
    doctorCount: 10,
    emrCount: 132,
    inHospital: 25,
    records: [
      { id: '8', name: '孙丽华', gender: '女', age: 32, doctor: '李医生', diagnosis: '正常分娩', visitDate: '2024-01-16', emrType: '住院' },
    ],
  },
  {
    department: '儿科',
    doctorCount: 9,
    emrCount: 165,
    inHospital: 20,
    records: [],
  },
  {
    department: '精神科',
    doctorCount: 7,
    emrCount: 88,
    inHospital: 18,
    records: [],
  },
  {
    department: '全科医学科',
    doctorCount: 5,
    emrCount: 62,
    inHospital: 8,
    records: [],
  },
  {
    department: '眼科',
    doctorCount: 6,
    emrCount: 58,
    inHospital: 10,
    records: [],
  },
  {
    department: '耳鼻喉科',
    doctorCount: 5,
    emrCount: 52,
    inHospital: 9,
    records: [],
  },
  {
    department: '皮肤科',
    doctorCount: 4,
    emrCount: 45,
    inHospital: 5,
    records: [],
  },
  {
    department: '中医科',
    doctorCount: 8,
    emrCount: 95,
    inHospital: 14,
    records: [],
  },
  {
    department: '康复科',
    doctorCount: 6,
    emrCount: 48,
    inHospital: 16,
    records: [],
  },
  {
    department: '急诊科',
    doctorCount: 11,
    emrCount: 245,
    inHospital: 22,
    records: [],
  },
  {
    department: '重症医学科',
    doctorCount: 6,
    emrCount: 42,
    inHospital: 18,
    records: [
      { id: '9', name: '陈大海', gender: '男', age: 65, doctor: 'ICU医生', diagnosis: '急性心梗术后', visitDate: '2024-01-12', emrType: '住院' },
    ],
  },
  {
    department: '麻醉科',
    doctorCount: 7,
    emrCount: 35,
    inHospital: 0,
    records: [],
  },
  {
    department: '放射科',
    doctorCount: 8,
    emrCount: 320,
    inHospital: 0,
    records: [],
  },
  {
    department: '检验科',
    doctorCount: 10,
    emrCount: 450,
    inHospital: 0,
    records: [],
  },
  {
    department: '超声科',
    doctorCount: 6,
    emrCount: 180,
    inHospital: 0,
    records: [],
  },
  {
    department: '心电图室',
    doctorCount: 3,
    emrCount: 120,
    inHospital: 0,
    records: [],
  },
  {
    department: '内镜室',
    doctorCount: 4,
    emrCount: 65,
    inHospital: 0,
    records: [],
  },
  {
    department: '病理科',
    doctorCount: 5,
    emrCount: 78,
    inHospital: 0,
    records: [],
  },
  {
    department: '药剂科',
    doctorCount: 12,
    emrCount: 0,
    inHospital: 0,
    records: [],
  },
  {
    department: '营养科',
    doctorCount: 3,
    emrCount: 25,
    inHospital: 0,
    records: [],
  },
];

export default function EmrSearchDepartmentPage() {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<DeptRecord[]>(DEPT_DATA);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedDept, setSelectedDept] = useState<string | null>(null);

  const handleSearch = () => {
    setHasSearched(true);
    if (!keyword.trim()) {
      setResults(DEPT_DATA);
      return;
    }
    const filtered = DEPT_DATA.filter((d) => d.department.includes(keyword));
    setResults(filtered);
  };

  const handleView = (dept: string) => {
    setSelectedDept(dept === selectedDept ? null : dept);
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

      {/* 科室卡片网格 */}
      <Card>
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-sm">
            科室列表 <span className="text-slate-400 font-normal">（{results.length} 个科室）</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {results.map((dept) => (
              <Card
                key={dept.department}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedDept === dept.department
                    ? 'ring-2 ring-indigo-500 border-indigo-500'
                    : 'hover:border-indigo-200'
                }`}
                onClick={() => handleView(dept.department)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <Building2 className="w-4.5 h-4.5 text-indigo-600" />
                    </div>
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-600 border-0 text-xs">
                      {dept.emrCount} 份
                    </Badge>
                  </div>
                  <h3 className="font-medium text-slate-800 mb-1">{dept.department}</h3>
                  <div className="text-xs text-slate-500 space-y-0.5">
                    <div>医生：{dept.doctorCount} 人</div>
                    <div>在院患者：{dept.inHospital} 人</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {results.length === 0 && hasSearched && (
            <div className="py-10 text-center text-slate-400 text-sm">未找到匹配科室</div>
          )}
        </CardContent>
      </Card>

      {/* 选中科室的病历列表 */}
      {selectedDept && (
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-500" />
              {selectedDept} - 病历列表
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {(() => {
              const dept = results.find((d) => d.department === selectedDept);
              const records = dept?.records || [];
              if (records.length === 0) {
                return (
                  <div className="py-12 text-center">
                    <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="text-slate-400 text-sm">暂无病历记录</p>
                  </div>
                );
              }
              return (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="text-left py-2.5 px-4 font-medium">患者</th>
                      <th className="text-left py-2.5 px-4 font-medium">性别</th>
                      <th className="text-left py-2.5 px-4 font-medium">年龄</th>
                      <th className="text-left py-2.5 px-4 font-medium w-24">管床医生</th>
                      <th className="text-left py-2.5 px-4 font-medium">诊断</th>
                      <th className="text-left py-2.5 px-4 font-medium w-20">类型</th>
                      <th className="text-left py-2.5 px-4 font-medium w-28">日期</th>
                      <th className="text-center py-2.5 px-4 font-medium w-20">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-medium text-slate-800">{r.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">{r.gender}</td>
                        <td className="py-2.5 px-4 text-slate-600">{r.age}岁</td>
                        <td className="py-2.5 px-4 text-slate-600">{r.doctor}</td>
                        <td className="py-2.5 px-4 text-slate-600">{r.diagnosis}</td>
                        <td className="py-2.5 px-4">
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-600 border-0 text-xs">
                            {r.emrType}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 text-xs flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {r.visitDate}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex justify-center">
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600">
                              <Eye className="w-3.5 h-3.5 mr-0.5" />查看
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
