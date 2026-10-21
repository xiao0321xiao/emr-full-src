import { useState } from 'react';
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

const MOCK_RESULTS: PatientRecord[] = [
  { id: '1', name: '王建国', gender: '男', age: 62, mrn: 'ZY202401001', department: '心内科', diagnosis: '冠心病 不稳定型心绞痛', emrType: '住院病历', visitDate: '2024-01-10', status: '已完成' },
  { id: '2', name: '王建国', gender: '男', age: 62, mrn: 'MZ202400101', department: '心内科', diagnosis: '胸痛待查', emrType: '门诊病历', visitDate: '2024-01-05', status: '已完成' },
  { id: '3', name: '王建国', gender: '男', age: 60, mrn: 'MZ202308562', department: '内分泌科', diagnosis: '2型糖尿病', emrType: '门诊病历', visitDate: '2023-12-20', status: '已完成' },
];

export default function EmrSearchPatientPage() {
  const [keyword, setKeyword] = useState('');
  const [searchType, setSearchType] = useState('name');
  const [results, setResults] = useState<PatientRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    if (!keyword.trim()) {
      toast.error('请输入搜索关键词');
      return;
    }
    setHasSearched(true);
    if (keyword.includes('王') || keyword.includes('建国') || keyword.includes('ZY202401001')) {
      setResults(MOCK_RESULTS);
    } else {
      setResults([]);
    }
  };

  const handleView = (record: PatientRecord) => {
    toast.info(`正在打开 ${record.name} 的病历`);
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
            <div className="flex-1">
              <label className="text-sm text-slate-600 mb-1 block">关键词</label>
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="请输入患者姓名或号码..."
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
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">
                搜索结果 <span className="text-slate-400 font-normal">（{results.length} 条）</span>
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
                  {results.map((record) => (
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
