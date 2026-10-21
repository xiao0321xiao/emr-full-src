import { useState } from 'react';
import { toast } from 'sonner';
import {
  Award,
  Search,
  Filter,
  Star,
  Printer,
  Eye,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';

interface FinalQualityRecord {
  id: string;
  patientName: string;
  mrn: string;
  department: string;
  doctor: string;
  dischargeDate: string;
  score: number;
  grade: '甲级' | '乙级' | '丙级';
  defects: number;
  reviewer: string;
  status: '已评' | '待评';
}

const INITIAL_RECORDS: FinalQualityRecord[] = [
  { id: 'FQ001', patientName: '李秀英', mrn: 'ZY202401002', department: '呼吸内科', doctor: '赵医生', dischargeDate: '2024-01-18', score: 95, grade: '甲级', defects: 2, reviewer: '王主任', status: '已评' },
  { id: 'FQ002', patientName: '张志远', mrn: 'ZY202401003', department: '神经内科', doctor: '陈医生', dischargeDate: '2024-01-15', score: 92, grade: '甲级', defects: 3, reviewer: '王主任', status: '已评' },
  { id: 'FQ003', patientName: '孙丽华', mrn: 'ZY202401006', department: '妇产科', doctor: '李医生', dischargeDate: '2024-01-16', score: 88, grade: '乙级', defects: 5, reviewer: '张主任', status: '已评' },
  { id: 'FQ004', patientName: '陈大海', mrn: 'ZY202401007', department: 'ICU', doctor: 'ICU医生', dischargeDate: '2024-01-12', score: 96, grade: '甲级', defects: 1, reviewer: '王主任', status: '已评' },
  { id: 'FQ005', patientName: '王建国', mrn: 'ZY202401001', department: '心内科', doctor: '乐可', dischargeDate: '2024-01-20', score: 0, grade: '甲级', defects: 0, reviewer: '', status: '待评' },
  { id: 'FQ006', patientName: '赵小明', mrn: 'ZY202401005', department: '普外科', doctor: '赵医生', dischargeDate: '2024-01-28', score: 0, grade: '甲级', defects: 0, reviewer: '', status: '待评' },
  { id: 'FQ007', patientName: '刘芳', mrn: 'ZY202401004', department: '消化内科', doctor: '王医生', dischargeDate: '2024-01-25', score: 78, grade: '丙级', defects: 10, reviewer: '张主任', status: '已评' },
];

export default function QualityFinalPage() {
  const [records, setRecords] = useState<FinalQualityRecord[]>(INITIAL_RECORDS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '已评' | '待评'>('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [showScore, setShowScore] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<FinalQualityRecord | null>(null);
  const [score, setScore] = useState('');
  const [comment, setComment] = useState('');

  const filtered = records.filter((r) => {
    if (search && !r.patientName.includes(search) && !r.mrn.includes(search)) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (deptFilter !== 'all' && r.department !== deptFilter) return false;
    return true;
  });

  const avgScore = records.filter((r) => r.status === '已评').length > 0
    ? (records.filter((r) => r.status === '已评').reduce((s, r) => s + r.score, 0) / records.filter((r) => r.status === '已评').length).toFixed(1)
    : '0';

  const gradeColor = {
    '甲级': 'bg-emerald-100 text-emerald-700 border-0',
    '乙级': 'bg-amber-100 text-amber-700 border-0',
    '丙级': 'bg-red-100 text-red-700 border-0',
  };

  const handleReview = (record: FinalQualityRecord) => {
    setCurrentRecord(record);
    setScore('');
    setComment('');
    setShowScore(true);
  };

  const submitScore = () => {
    if (!score || isNaN(Number(score))) {
      toast.error('请输入评分');
      return;
    }
    const numScore = Number(score);
    let grade: FinalQualityRecord['grade'] = '甲级';
    if (numScore < 80) grade = '丙级';
    else if (numScore < 90) grade = '乙级';

    setRecords((prev) =>
      prev.map((r) =>
        r.id === currentRecord?.id
          ? { ...r, score: numScore, grade, defects: Math.max(0, Math.floor((100 - numScore) / 3)), reviewer: '乐可', status: '已评' as const }
          : r
      )
    );
    setShowScore(false);
    toast.success(`评分完成：${numScore}分 · ${grade}病历`);
  };

  const handlePrint = () => {
    toast.info('正在准备打印...');
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">终末质控</h2>
            <p className="text-sm text-slate-500">
              共 {records.length} 份 · 已评 {records.filter(r => r.status === '已评').length} 份 · 平均分 {avgScore}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="w-4 h-4 mr-1" />
          打印质控报告
        </Button>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['甲级', '乙级', '丙级'].map((g) => {
          const count = records.filter((r) => r.grade === g && r.status === '已评').length;
          return (
            <Card key={g} className={g === '甲级' ? 'bg-gradient-to-br from-emerald-50 to-white' : g === '乙级' ? 'bg-gradient-to-br from-amber-50 to-white' : 'bg-gradient-to-br from-red-50 to-white'}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-slate-500">{g}病历</div>
                    <div className="text-2xl font-bold text-slate-800">{count}</div>
                  </div>
                  <Star className={`w-8 h-8 ${g === '甲级' ? 'text-emerald-400' : g === '乙级' ? 'text-amber-400' : 'text-red-400'}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
        <Card className="bg-gradient-to-br from-purple-50 to-white">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-500">平均分</div>
                <div className="text-2xl font-bold text-purple-600">{avgScore}</div>
              </div>
              <Award className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              placeholder="搜索患者姓名/住院号..."
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="已评">已评</SelectItem>
                <SelectItem value="待评">待评</SelectItem>
              </SelectContent>
            </Select>
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部科室</SelectItem>
                <SelectItem value="心内科">心内科</SelectItem>
                <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                <SelectItem value="神经内科">神经内科</SelectItem>
                <SelectItem value="消化内科">消化内科</SelectItem>
                <SelectItem value="普外科">普外科</SelectItem>
                <SelectItem value="妇产科">妇产科</SelectItem>
                <SelectItem value="ICU">ICU</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="text-left py-2.5 px-4 font-medium">患者</th>
                <th className="text-left py-2.5 px-4 font-medium">住院号</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">科室</th>
                <th className="text-left py-2.5 px-4 font-medium w-24">主治医师</th>
                <th className="text-left py-2.5 px-4 font-medium w-28">出院日期</th>
                <th className="text-center py-2.5 px-4 font-medium w-20">评分</th>
                <th className="text-left py-2.5 px-4 font-medium w-16">等级</th>
                <th className="text-center py-2.5 px-4 font-medium w-20">缺陷数</th>
                <th className="text-left py-2.5 px-4 font-medium w-20">质控员</th>
                <th className="text-center py-2.5 px-4 font-medium w-32">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => (
                <tr key={record.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-medium text-slate-800">{record.patientName}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.mrn}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.department}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.doctor}</td>
                  <td className="py-2.5 px-4 text-slate-600">{record.dischargeDate}</td>
                  <td className="py-2.5 px-4 text-center">
                    {record.status === '已评' ? (
                      <span className={`font-bold text-lg ${
                        record.score >= 90 ? 'text-emerald-600' :
                        record.score >= 80 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {record.score}
                      </span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    {record.status === '已评' ? (
                      <Badge variant="outline" className={gradeColor[record.grade]}>
                        {record.grade}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">待评</Badge>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {record.status === '已评' ? (
                      <span className={record.defects > 5 ? 'text-red-600 font-medium' : 'text-slate-600'}>
                        {record.defects} 项
                      </span>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{record.reviewer || '-'}</td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center justify-center gap-1">
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600">
                        <Eye className="w-3.5 h-3.5 mr-0.5" />查看
                      </Button>
                      {record.status === '待评' && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleReview(record)}
                          className="h-7 px-2 text-xs"
                        >
                          <Star className="w-3.5 h-3.5 mr-0.5" />评分
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">暂无符合条件的记录</div>
          )}
        </CardContent>
      </Card>

      {/* 评分 Dialog */}
      <Dialog open={showScore} onOpenChange={setShowScore}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-500" />
              终末质控评分
            </DialogTitle>
          </DialogHeader>
          {currentRecord && (
            <div className="py-3 space-y-3">
              <div className="bg-slate-50 rounded-lg p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">患者</span>
                  <span className="font-medium">{currentRecord.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">科室</span>
                  <span className="font-medium">{currentRecord.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">主治医师</span>
                  <span className="font-medium">{currentRecord.doctor}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">评分（满分100分）</label>
                <Input
                  type="number"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  placeholder="请输入评分"
                  className="text-lg font-bold text-center"
                />
                <p className="text-xs text-slate-400 mt-1">
                  ≥90分=甲级 · 80-89分=乙级 · ＜80分=丙级
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1 block">质控意见</label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="min-h-[80px] text-sm"
                  placeholder="请输入质控意见..."
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScore(false)}>取消</Button>
            <Button variant="default" onClick={submitScore}>
              提交评分
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
