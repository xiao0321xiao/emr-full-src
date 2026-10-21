import { useState } from 'react';
import {
  FileText,
  Search,
  User,
  Edit,
  Eye,
  Plus,
  Clock,
  CheckCircle,
  FileCheck,
  FilePlus,
  ClipboardList,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';

const MOCK_DOCS = [
  { id: 'D001', patient: '张大爷', bed: '201-1', type: '护理记录单', time: '2024-01-15 08:00', nurse: '张护士', status: 'completed' },
  { id: 'D002', patient: '王大爷', bed: '202-1', type: '护理记录单', time: '2024-01-15 07:30', nurse: '李护士', status: 'completed' },
  { id: 'D003', patient: '刘大爷', bed: '203-1', type: '特级护理记录', time: '2024-01-15 06:00', nurse: '王护士', status: 'completed' },
  { id: 'D004', patient: '李阿姨', bed: '201-2', type: '入院评估单', time: '2024-01-14 15:00', nurse: '张护士', status: 'completed' },
  { id: 'D005', patient: '吴大爷', bed: '205-1', type: '护理记录单', time: '2024-01-15 08:30', nurse: '钱护士', status: 'draft' },
  { id: 'D006', patient: '赵阿姨', bed: '202-2', type: '跌倒风险评估', time: '2024-01-15 09:00', nurse: '李护士', status: 'draft' },
  { id: 'D007', patient: '孙大爷', bed: '204-1', type: '压疮评估表', time: '2024-01-14 10:00', nurse: '赵护士', status: 'completed' },
  { id: 'D008', patient: '郑阿姨', bed: '205-2', type: '疼痛评估单', time: '2024-01-15 08:00', nurse: '钱护士', status: 'completed' },
];

const MOCK_TEMPLATES = [
  { id: 'T001', name: '一般护理记录单', category: '护理记录' },
  { id: 'T002', name: '特级护理记录单', category: '护理记录' },
  { id: 'T003', name: '一级护理记录单', category: '护理记录' },
  { id: 'T004', name: '入院护理评估单', category: '评估单' },
  { id: 'T005', name: '跌倒风险评估表', category: '评估单' },
  { id: 'T006', name: '压疮风险评估表', category: '评估单' },
  { id: 'T007', name: '疼痛评估单', category: '评估单' },
  { id: 'T008', name: '导管滑脱风险评估', category: '评估单' },
  { id: 'T009', name: '健康教育记录单', category: '健康教育' },
];

export default function NursingDocPage() {
  const [activeTab, setActiveTab] = useState('records');
  const [showEditor, setShowEditor] = useState(false);
  const [selectedType, setSelectedType] = useState('护理记录单');
  const [docContent, setDocContent] = useState('');
  const [selectedPatient, setSelectedPatient] = useState('张大爷');
  const [searchKeyword, setSearchKeyword] = useState('');

  const filtered = MOCK_DOCS.filter((d) =>
    d.patient.includes(searchKeyword) || d.type.includes(searchKeyword)
  );

  const vitalSigns = [
    { label: '体温', value: '36.5', unit: '℃' },
    { label: '脉搏', value: '78', unit: '次/分' },
    { label: '呼吸', value: '18', unit: '次/分' },
    { label: '血压', value: '135/85', unit: 'mmHg' },
    { label: '血氧', value: '98', unit: '%' },
    { label: '血糖', value: '6.8', unit: 'mmol/L' },
  ];

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">护理文书</h1>
            <p className="text-sm text-slate-500">护理记录单 · 评估单列表</p>
          </div>
        </div>
        <Button onClick={() => setShowEditor(true)}>
          <Plus className="w-4 h-4 mr-1" />
          新建文书
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 左侧：文书列表 */}
        <Card className="overflow-hidden lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <CardHeader className="py-2 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
              <TabsList className="w-auto">
                <TabsTrigger value="records" className="text-sm">全部记录</TabsTrigger>
                <TabsTrigger value="assess" className="text-sm">评估单</TabsTrigger>
                <TabsTrigger value="drafts" className="text-sm">
                  草稿
                  <Badge variant="secondary" className="ml-1.5 text-xs">
                    {MOCK_DOCS.filter((d) => d.status === 'draft').length}
                  </Badge>
                </TabsTrigger>
              </TabsList>
              <div className="relative w-64">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="搜索患者/文书类型"
                  className="pl-8 text-sm h-8"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
            </CardHeader>

            <TabsContent value={activeTab} className="mt-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">患者</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">床号</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">文书类型</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">记录时间</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">责任护士</th>
                      <th className="px-4 py-2.5 text-left text-xs font-medium text-slate-500">状态</th>
                      <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filtered.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="font-medium text-slate-800">{doc.patient}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{doc.bed}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            {doc.type}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{doc.time}</td>
                        <td className="px-4 py-3 text-slate-600">{doc.nurse}</td>
                        <td className="px-4 py-3">
                          {doc.status === 'completed' ? (
                            <Badge variant="default" className="text-xs bg-emerald-500">已完成</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">草稿</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <button className="text-sm text-blue-600 hover:text-blue-700">查看</button>
                            {doc.status === 'draft' && (
                              <button className="text-sm text-amber-600 hover:text-amber-700">继续编辑</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* 右侧：文书模板 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-blue-600" />
              文书模板
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-3">
            {['护理记录', '评估单', '健康教育'].map((category) => (
              <div key={category}>
                <div className="text-xs text-slate-400 px-2 mb-1 font-medium">{category}</div>
                {MOCK_TEMPLATES.filter((t) => t.category === category).map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      setSelectedType(tpl.name);
                      setShowEditor(true);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-2 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                  >
                    <FilePlus className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{tpl.name}</span>
                  </button>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 文书编辑器弹窗 */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[85vh] flex flex-col shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-800">{selectedType}</h3>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowEditor(false)}>
                  取消
                </Button>
                <Button variant="outline" size="sm">
                  <Clock className="w-4 h-4 mr-1" />
                  存草稿
                </Button>
                <Button size="sm" onClick={() => setShowEditor(false)}>
                  <CheckCircle className="w-4 h-4 mr-1" />
                  保存提交
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* 基本信息 */}
              <div className="grid grid-cols-4 gap-4 bg-slate-50 p-3 rounded-lg text-sm">
                <div>
                  <Label className="text-xs text-slate-400">患者姓名</Label>
                  <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                    <SelectTrigger className="h-8 text-sm mt-0.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MOCK_DOCS.map((d) => (
                        <SelectItem key={d.patient} value={d.patient}>{d.patient}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">床号</Label>
                  <div className="text-slate-700 mt-1">201-1</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">记录时间</Label>
                  <div className="text-slate-700 mt-1">{new Date().toLocaleString('zh-CN')}</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">责任护士</Label>
                  <div className="text-slate-700 mt-1">张护士</div>
                </div>
              </div>

              {/* 生命体征 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-blue-500 pl-2">生命体征</h4>
                <div className="grid grid-cols-6 gap-3">
                  {vitalSigns.map((vs) => (
                    <div key={vs.label} className="text-center p-2 bg-slate-50 rounded-lg">
                      <div className="text-xs text-slate-400">{vs.label}</div>
                      <div className="font-bold text-lg text-slate-700">{vs.value}</div>
                      <div className="text-xs text-slate-400">{vs.unit}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 护理评估 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-emerald-500 pl-2">护理评估</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                    <span className="text-slate-500">意识状态</span>
                    <Select defaultValue="清醒">
                      <SelectTrigger className="w-28 h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="清醒">清醒</SelectItem>
                        <SelectItem value="嗜睡">嗜睡</SelectItem>
                        <SelectItem value="昏睡">昏睡</SelectItem>
                        <SelectItem value="昏迷">昏迷</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                    <span className="text-slate-500">饮食情况</span>
                    <Select defaultValue="普食">
                      <SelectTrigger className="w-28 h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="普食">普食</SelectItem>
                        <SelectItem value="流质">流质</SelectItem>
                        <SelectItem value="半流质">半流质</SelectItem>
                        <SelectItem value="禁食">禁食</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                    <span className="text-slate-500">睡眠情况</span>
                    <Select defaultValue="良好">
                      <SelectTrigger className="w-28 h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="良好">良好</SelectItem>
                        <SelectItem value="一般">一般</SelectItem>
                        <SelectItem value="差">差</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-slate-200 rounded">
                    <span className="text-slate-500">活动能力</span>
                    <Select defaultValue="卧床">
                      <SelectTrigger className="w-28 h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="自理">自理</SelectItem>
                        <SelectItem value="辅助">辅助活动</SelectItem>
                        <SelectItem value="卧床">卧床</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* 护理记录内容 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-amber-500 pl-2">
                  护理记录内容
                </h4>
                <Textarea
                  className="min-h-[150px] text-sm leading-relaxed resize-y"
                  placeholder="请书写护理记录..."
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  defaultValue={`患者神志清楚，精神尚可，诉胸闷较前缓解。查体：双肺呼吸音清，未闻及明显干湿性啰音。心率78次/分，律齐，各瓣膜听诊区未闻及病理性杂音。腹软，无压痛及反跳痛。双下肢无水肿。遵医嘱继续给予扩冠、抗血小板、调脂等对症支持治疗。护理上嘱患者卧床休息，避免情绪激动，保持大便通畅。密切观察患者生命体征及病情变化，如有异常及时报告医生。`}
                />
              </div>

              {/* 护理措施 */}
              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-purple-500 pl-2">
                  护理措施执行情况
                </h4>
                <div className="space-y-2">
                  {[
                    { item: '吸氧 2L/min', done: true },
                    { item: '心电监护', done: true },
                    { item: '建立静脉通路', done: true },
                    { item: '采血送检', done: false },
                    { item: '健康宣教', done: false },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <span className="text-sm text-slate-600">{item.item}</span>
                      {item.done ? (
                        <Badge variant="default" className="text-xs bg-emerald-500">已执行</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">未执行</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
