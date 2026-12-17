import { useState, useEffect } from 'react';
import ListLoader from '@client/src/components/ListLoader';
import {
  Search,
  FileText,
  ChevronRight,
  User,
  AlertCircle,
  CheckCircle,
  X,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { Badge } from '@client/src/components/ui/badge';
import * as api from '@client/src/api/his';
import type { HisDepartment, HisUser } from '@shared/api.interface';

interface ReportItem {
  id: string;
  item: string;
  date: string;
  dept: string;
  doctor: string;
  status: 'done' | 'pending';
  abnormal?: number;
}

function generateReports(depts: HisDepartment[], doctors: HisUser[]): { exam: ReportItem[]; lab: ReportItem[] } {
  const examItems = ['胸部CT平扫', '头颅MRI增强', '腹部彩超', '心电图检查', '胸部X线'];
  const labItems = ['血常规+生化全套', '肝功能检查', '尿常规', '凝血功能检查', '血脂分析'];

  const exam: ReportItem[] = examItems.map((name, i) => {
    const doc = doctors[i % Math.max(doctors.length, 1)];
    const dept = depts[i % Math.max(depts.length, 1)];
    const date = new Date(Date.now() - i * 24 * 3600 * 1000);
    return {
      id: `exam-${i}`,
      item: name,
      date: date.toISOString().split('T')[0],
      dept: dept?.name || '相关科室',
      doctor: doc?.realName || '医师',
      status: i < 3 ? 'done' : 'pending',
    };
  });

  const lab: ReportItem[] = labItems.map((name, i) => {
    const dept = depts[(i + 2) % Math.max(depts.length, 1)];
    const date = new Date(Date.now() - i * 24 * 3600 * 1000);
    return {
      id: `lab-${i}`,
      item: name,
      date: date.toISOString().split('T')[0],
      dept: '检验科',
      doctor: '检验医师',
      status: i < 3 ? 'done' : 'pending',
      abnormal: i === 0 ? 3 : i === 3 ? 1 : 0,
    };
  });

  return { exam, lab };
}

interface ReportDetail {
  patient: string;
  gender: string;
  age: string;
  patientId: string;
  item: string;
  date: string;
  reportTime: string;
  doctor: string;
  dept: string;
  applyDept: string;
  clinicalDiagnosis: string;
  findings: { name: string; result: string; reference: string; abnormal: boolean }[];
  diagnosis: string;
}

export default function ReportPage() {
  const [activeTab, setActiveTab] = useState('exam');
  const [showDetail, setShowDetail] = useState(false);
  const [examReports, setExamReports] = useState<ReportItem[]>([]);
  const [labReports, setLabReports] = useState<ReportItem[]>([]);
  const [currentDetail, setCurrentDetail] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.listDepartments().catch(() => [] as HisDepartment[]),
      api.listUsers({ role: 'doctor' }).then((r) => r.items).catch(() => [] as HisUser[]),
    ]).then(([depts, docs]) => {
      if (!cancelled) {
        const { exam, lab } = generateReports(depts, docs);
        setExamReports(exam);
        setLabReports(lab);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const getStatusBadge = (status: string, abnormal?: number) => {
    if (status === 'done') {
      if (abnormal && abnormal > 0) {
        return <Badge variant="destructive" className="text-[10px]">{abnormal}项异常</Badge>;
      }
      return (
        <Badge variant="default" className="text-[10px] bg-emerald-500">
          已出报告
        </Badge>
      );
    }
    return <Badge variant="outline" className="text-[10px]">待出报告</Badge>;
  };

  const handleViewDetail = (report: ReportItem, type: 'exam' | 'lab') => {
    const now = new Date();
    const detail: ReportDetail = {
      patient: '就诊人',
      gender: '未填写',
      age: '-',
      patientId: 'P-0001',
      item: report.item,
      date: report.date,
      reportTime: report.status === 'done'
        ? `${report.date} 14:20`
        : '待出具',
      doctor: report.doctor,
      dept: report.dept,
      applyDept: report.dept,
      clinicalDiagnosis: '待查',
      findings: type === 'lab'
        ? [
            { name: '白细胞计数 (WBC)', result: '6.5 ×10⁹/L', reference: '4-10 ×10⁹/L', abnormal: false },
            { name: '红细胞计数 (RBC)', result: '4.8 ×10¹²/L', reference: '4-5.5 ×10¹²/L', abnormal: false },
            { name: '血红蛋白 (HGB)', result: '148 g/L', reference: '120-160 g/L', abnormal: false },
            { name: '血小板计数 (PLT)', result: '320 ×10⁹/L', reference: '100-300 ×10⁹/L', abnormal: true },
            { name: '谷丙转氨酶 (ALT)', result: '45 U/L', reference: '0-40 U/L', abnormal: true },
            { name: '谷草转氨酶 (AST)', result: '38 U/L', reference: '0-40 U/L', abnormal: false },
            { name: '总胆固醇 (TC)', result: '5.8 mmol/L', reference: '<5.2 mmol/L', abnormal: true },
          ]
        : [
            { name: '肺野透亮度', result: '双侧对称', reference: '-', abnormal: false },
            { name: '肺纹理', result: '增粗', reference: '清晰', abnormal: true },
            { name: '左肺下叶', result: '斑片状高密度影', reference: '-', abnormal: true },
            { name: '右肺', result: '未见明显异常', reference: '-', abnormal: false },
            { name: '纵隔', result: '居中，未见肿大淋巴结', reference: '-', abnormal: false },
            { name: '心影大小', result: '正常', reference: '正常', abnormal: false },
            { name: '双侧胸膜', result: '未见增厚', reference: '-', abnormal: false },
            { name: '双侧胸腔', result: '未见积液', reference: '-', abnormal: false },
          ],
      diagnosis: type === 'lab'
        ? '1. 血小板偏高，建议复查\n2. 血脂偏高，建议饮食控制\n3. 肝功能轻度异常，建议随访'
        : '1. 左肺下叶炎症可能\n2. 建议治疗后复查',
    };
    setCurrentDetail(detail);
    setShowDetail(true);
  };

  return (
    <>
      <div className="h-full flex flex-col bg-slate-50">
        {/* 顶部搜索栏 */}
        <div className="bg-white border-b border-slate-200 p-3 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="搜索检查/检验项目"
              className="w-full h-9 pl-9 pr-4 rounded-full bg-slate-100 text-sm outline-none"
            />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          {/* Tab */}
          <div className="bg-white px-3 flex-shrink-0 border-b border-slate-200">
            <TabsList className="w-full">
              <TabsTrigger value="exam" className="flex-1">检查报告</TabsTrigger>
              <TabsTrigger value="lab" className="flex-1">检验报告</TabsTrigger>
            </TabsList>
          </div>

          {/* 报告列表 */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {loading ? (
              <ListLoader />
            ) : (
              <>
                <TabsContent value="exam" className="p-0 m-0 space-y-3 h-full">
                {examReports.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => report.status === 'done' && handleViewDetail(report, 'exam')}
                    className={`bg-white rounded-xl p-3 ${report.status === 'done' ? 'active:bg-slate-50 cursor-pointer' : 'opacity-70'}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                          <FileText className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{report.item}</p>
                          <p className="text-xs text-slate-400">{report.dept} · {report.doctor}</p>
                        </div>
                      </div>
                      {getStatusBadge(report.status)}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>检查日期：{report.date}</span>
                      <span className="text-blue-600 flex items-center">
                        {report.status === 'done' ? '查看报告' : '等待报告'}
                        <ChevronRight size={12} />
                      </span>
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="lab" className="p-0 m-0 space-y-3">
                {labReports.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => report.status === 'done' && handleViewDetail(report, 'lab')}
                    className={`bg-white rounded-xl p-3 ${report.status === 'done' ? 'active:bg-slate-50 cursor-pointer' : 'opacity-70'}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                          <FileText className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{report.item}</p>
                          <p className="text-xs text-slate-400">{report.dept}</p>
                        </div>
                      </div>
                      {getStatusBadge(report.status, report.abnormal)}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>检验日期：{report.date}</span>
                      <span className="text-blue-600 flex items-center">
                        {report.status === 'done' ? '查看报告' : '等待报告'}
                        <ChevronRight size={12} />
                      </span>
                    </div>
                  </div>
                ))}
              </TabsContent>
              </>
            )}
          </div>
        </Tabs>
      </div>

      {/* 报告详情弹窗（移动端全屏） */}
      {showDetail && currentDetail && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          {/* 顶部栏 */}
          <div className="h-12 bg-white border-b border-slate-200 flex items-center px-3 gap-2 flex-shrink-0">
            <button onClick={() => setShowDetail(false)} className="text-slate-600">
              <X size={20} />
            </button>
            <span className="text-sm font-medium text-slate-800 flex-1 text-center">报告详情</span>
            <div className="w-5" />
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* 报告头部 */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <FileText size={18} />
                <span className="font-bold">{currentDetail.item}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-blue-100">
                <span>{currentDetail.dept}</span>
                <span>{currentDetail.date}</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge className="bg-white/20 text-white border-0 text-xs">
                  <CheckCircle size={10} className="mr-1" />
                  报告已出
                </Badge>
                {currentDetail.findings.some((f) => f.abnormal) && (
                  <Badge className="bg-amber-500/80 text-white border-0 text-xs">
                    <AlertCircle size={10} className="mr-1" />
                    有异常
                  </Badge>
                )}
              </div>
            </div>

            {/* 患者信息 */}
            <div className="bg-white rounded-xl p-3">
              <h3 className="text-sm font-medium text-slate-800 mb-2">患者信息</h3>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{currentDetail.patient}</p>
                  <p className="text-xs text-slate-400">{currentDetail.gender} · {currentDetail.age} · {currentDetail.patientId}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-slate-500">申请科室：</span><span className="text-slate-700">{currentDetail.applyDept}</span></div>
                <div><span className="text-slate-500">临床诊断：</span><span className="text-slate-700">{currentDetail.clinicalDiagnosis}</span></div>
                <div><span className="text-slate-500">检查日期：</span><span className="text-slate-700">{currentDetail.date}</span></div>
                <div><span className="text-slate-500">报告时间：</span><span className="text-slate-700">{currentDetail.reportTime}</span></div>
              </div>
            </div>

            {/* 检查结果 */}
            <div className="bg-white rounded-xl p-3">
              <h3 className="text-sm font-medium text-slate-800 mb-2">检查所见</h3>
              <div className="space-y-0">
                {currentDetail.findings.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                    <span className="text-xs text-slate-600">{item.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${item.abnormal ? 'text-red-500 font-medium' : 'text-slate-700'}`}>
                        {item.result}
                      </span>
                      {item.abnormal && <span className="text-xs text-red-500">↑</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 诊断意见 */}
            <div className="bg-white rounded-xl p-3">
              <h3 className="text-sm font-medium text-slate-800 mb-2">诊断意见</h3>
              <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-amber-50 p-3 rounded-lg">
                {currentDetail.diagnosis}
              </p>
            </div>

            {/* 报告医生 */}
            <div className="bg-white rounded-xl p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">检查医生</span>
                <span className="text-slate-700">{currentDetail.doctor}</span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1.5">
                <span className="text-slate-500">报告时间</span>
                <span className="text-slate-700">{currentDetail.reportTime}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
