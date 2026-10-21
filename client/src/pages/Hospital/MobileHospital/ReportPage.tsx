import { useState } from 'react';
import {
  Search,
  FileText,
  ChevronRight,
  User,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { Badge } from '@client/src/components/ui/badge';

const examReports = [
  { id: 1, item: '胸部CT平扫', date: '2024-01-15', dept: '放射科', status: 'done', doctor: '李医生' },
  { id: 2, item: '头颅MRI增强', date: '2024-01-14', dept: '放射科', status: 'done', doctor: '王医生' },
  { id: 3, item: '腹部彩超', date: '2024-01-15', dept: '超声科', status: 'pending', doctor: '张医生' },
  { id: 4, item: '心电图检查', date: '2024-01-12', dept: '心电图室', status: 'done', doctor: '赵医生' },
];

const labReports = [
  { id: 1, item: '血常规+生化全套', date: '2024-01-15', dept: '检验科', status: 'done', abnormal: 3 },
  { id: 2, item: '肝功能检查', date: '2024-01-14', dept: '检验科', status: 'done', abnormal: 0 },
  { id: 3, item: '尿常规', date: '2024-01-15', dept: '检验科', status: 'pending', abnormal: 0 },
  { id: 4, item: '凝血功能检查', date: '2024-01-13', dept: '检验科', status: 'done', abnormal: 1 },
];

const reportDetail = {
  patient: '李大明',
  gender: '男',
  age: 58,
  patientId: 'P001',
  item: '胸部CT平扫',
  date: '2024-01-15 09:30',
  reportTime: '2024-01-15 14:20',
  doctor: '李医生',
  dept: '放射科',
  applyDept: '呼吸内科',
  clinicalDiagnosis: '咳嗽待查',
  findings: [
    { name: '肺野透亮度', result: '双侧对称', reference: '-', abnormal: false },
    { name: '肺纹理', result: '增粗', reference: '清晰', abnormal: true },
    { name: '左肺下叶', result: '斑片状高密度影', reference: '-', abnormal: true },
    { name: '右肺', result: '未见明显异常', reference: '-', abnormal: false },
    { name: '纵隔', result: '居中，未见肿大淋巴结', reference: '-', abnormal: false },
    { name: '心影大小', result: '正常', reference: '正常', abnormal: false },
    { name: '双侧胸膜', result: '未见增厚', reference: '-', abnormal: false },
    { name: '双侧胸腔', result: '未见积液', reference: '-', abnormal: false },
  ],
  diagnosis: '1. 左肺下叶炎症\n2. 建议抗感染治疗后复查',
};

export default function ReportPage() {
  const [activeTab, setActiveTab] = useState('exam');
  const [showDetail, setShowDetail] = useState(false);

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

        {/* Tab */}
        <div className="bg-white px-3 flex-shrink-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="exam" className="flex-1">检查报告</TabsTrigger>
              <TabsTrigger value="lab" className="flex-1">检验报告</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* 报告列表 */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <TabsContent value="exam" className="p-0 m-0 space-y-3">
            {examReports.map((report) => (
              <div
                key={report.id}
                onClick={() => setShowDetail(true)}
                className="bg-white rounded-xl p-3 active:bg-slate-50"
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
                onClick={() => setShowDetail(true)}
                className="bg-white rounded-xl p-3 active:bg-slate-50"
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
        </div>
      </div>

      {/* 报告详情弹窗（移动端全屏） */}
      {showDetail && (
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
                <span className="font-bold">{reportDetail.item}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-blue-100">
                <span>{reportDetail.dept}</span>
                <span>{reportDetail.date}</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge className="bg-white/20 text-white border-0 text-xs">
                  <CheckCircle size={10} className="mr-1" />
                  报告已出
                </Badge>
                <Badge className="bg-amber-500/80 text-white border-0 text-xs">
                  <AlertCircle size={10} className="mr-1" />
                  有异常
                </Badge>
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
                  <p className="text-sm font-medium text-slate-800">{reportDetail.patient}</p>
                  <p className="text-xs text-slate-400">{reportDetail.gender} · {reportDetail.age}岁 · {reportDetail.patientId}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-slate-500">申请科室：</span><span className="text-slate-700">{reportDetail.applyDept}</span></div>
                <div><span className="text-slate-500">临床诊断：</span><span className="text-slate-700">{reportDetail.clinicalDiagnosis}</span></div>
                <div><span className="text-slate-500">检查日期：</span><span className="text-slate-700">{reportDetail.date}</span></div>
                <div><span className="text-slate-500">报告时间：</span><span className="text-slate-700">{reportDetail.reportTime}</span></div>
              </div>
            </div>

            {/* 检查结果 */}
            <div className="bg-white rounded-xl p-3">
              <h3 className="text-sm font-medium text-slate-800 mb-2">检查所见</h3>
              <div className="space-y-0">
                {reportDetail.findings.map((item, i) => (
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
                {reportDetail.diagnosis}
              </p>
            </div>

            {/* 报告医生 */}
            <div className="bg-white rounded-xl p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">检查医生</span>
                <span className="text-slate-700">{reportDetail.doctor}</span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1.5">
                <span className="text-slate-500">报告时间</span>
                <span className="text-slate-700">{reportDetail.reportTime}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
