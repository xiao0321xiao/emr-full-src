import { useState, useEffect } from 'react';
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
  X,
  Save,
  Printer,
  Image as ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';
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
import { PatientSelect, NurseSelect } from '@client/src/components/selectors';
import type { Patient } from '@client/src/data/patients';
import { formatAge } from '@shared/utils/age';
import {
  NursingRecordEditor,
  buildNursingRecordSheetHtml,
  emptyNursingRecordRow,
  type NursingRecordRow,
} from '@client/src/components/nursing/NursingRecordSheet';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useEmrPatientSafe } from '../Emr/EmrPatientContext';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { A4DocumentDialog } from '@client/src/components/A4DocumentDialog';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';
import { getAllGlobalPatients } from '@client/src/utils/patient-store';


interface DocItem {
  id: string;
  patient: string;
  patientNo?: string;
  inpatientNo?: string;
  gender?: string;
  age?: number;
  department?: string;
  bed: string;
  type: string;
  time: string;
  nurse: string;
  status: 'completed' | 'draft';
  content: string;
  rows?: NursingRecordRow[];
}

interface TemplateItem {
  id: string;
  name: string;
  category: string;
}

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

function loadNursingDocs(): DocItem[] {
  try {
    const raw = localStorage.getItem('nis_nursing_docs');
    const list = raw ? (JSON.parse(raw) as DocItem[]) : [];
    const all = getAllGlobalPatients();
    const uuidLike = /^[0-9a-f]{8}-[0-9a-f]{4}-/i;
    return list.map((doc) => {
      if (!doc.patient || !uuidLike.test(doc.patient)) return doc;
      const hit = all.find((p) => p.id === doc.patient);
      if (!hit) return doc;
      return {
        ...doc,
        patient: hit.name,
        patientNo: doc.patientNo || hit.patientNo || '',
        inpatientNo: doc.inpatientNo || hit.inpatientNo || '',
        gender: doc.gender || hit.gender || '',
        age: doc.age || hit.age || 0,
        department: doc.department || hit.department || '',
        bed: doc.bed && doc.bed !== '—' ? doc.bed : hit.bedNo || '—',
      };
    });
  } catch {
    return [];
  }
}

const NURSING_TEMPLATES: TemplateItem[] = [
  { id: 'T000', name: '患者护理记录单', category: '护理记录' },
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
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [globalPatient, setGlobalPatient] = useEmrPatientSafe();
  const [activeTab, setActiveTab] = useState('records');
  const [showEditor, setShowEditor] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [selectedType, setSelectedType] = useState('一般护理记录单');
  const [docContent, setDocContent] = useState('');
  const [recordRows, setRecordRows] = useState<NursingRecordRow[]>([emptyNursingRecordRow()]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedPatientMeta, setSelectedPatientMeta] = useState<Patient | null>(null);
  const [selectedNurse, setSelectedNurse] = useState('张护士');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [docs, setDocs] = useState<DocItem[]>(() => loadNursingDocs());

  useEffect(() => {
    localStorage.setItem('nis_nursing_docs', JSON.stringify(docs));
  }, [docs]);
  const [viewDoc, setViewDoc] = useState<DocItem | null>(null);
  const [editingDoc, setEditingDoc] = useState<DocItem | null>(null);

  const filtered = docs.filter((d) =>
    d.patient.includes(searchKeyword) || d.type.includes(searchKeyword)
  );

  const patientOptions = Array.from(new Set(docs.map((d) => d.patient))).map((p) => ({
    value: p,
    label: p,
  }));

  const vitalSigns = [
    { label: '体温', value: '—', unit: '℃' },
    { label: '脉搏', value: '—', unit: '次/分' },
    { label: '呼吸', value: '—', unit: '次/分' },
    { label: '血压', value: '—', unit: 'mmHg' },
    { label: '血氧', value: '—', unit: '%' },
    { label: '血糖', value: '—', unit: 'mmol/L' },
  ];

  const openNewEditor = (typeName?: string) => {
    const nurse = currentNurseName;
    setEditingDoc(null);
    setSelectedType(typeName || '一般护理记录单');
    setDocContent('');
    setSelectedNurse(nurse);
    setRecordRows([{ ...emptyNursingRecordRow(), signature: nurse }]);
    setSelectedPatient(globalPatient?.name || '');
    setSelectedPatientMeta(globalPatient || null);
    setShowEditor(true);
  };

  const openViewDialog = (doc: DocItem) => {
    setViewDoc(doc);
    setViewMode(true);
  };

  /** 把任意护理文书转换成湘雅二版“患者护理记录单”的一行，保证单独查看与全部查看同一模板 */
  const docToNursingRow = (doc: DocItem): NursingRecordRow => {
    const rawTime = String(doc.time || '').replace(/\//g, '-');
    const [datePart, timePart] = rawTime.split(/\s+/);
    return {
      ...emptyNursingRecordRow(),
      date: datePart || '',
      time: (timePart || '').slice(0, 8),
      nursingNote: String(doc.content || '').replace(/^护理记录\s+\d+\s+行$/, ''),
      signature: doc.nurse || '',
    };
  };

  /** 查看该患者全部护理文书：合并全部记录，统一套用湘雅二医院患者护理记录单模板 */
  const openViewAll = (patientName: string) => {
    const patientDocs = docs.filter((d) => d.patient === patientName);
    if (!patientDocs.length) {
      toast.info('该患者暂无护理文书');
      return;
    }
    const first = patientDocs[0];
    const mergedRows = patientDocs.flatMap((doc) =>
      doc.rows && doc.rows.length ? doc.rows : [docToNursingRow(doc)]
    );
    setViewDoc({
      ...first,
      id: 'ALL',
      type: '患者护理记录单',
      time: '全部记录',
      content: '',
      rows: mergedRows,
    });
    setViewMode(true);
  };

  const openEditDialog = (doc: DocItem) => {
    const nurse = doc.nurse || currentNurseName;
    setEditingDoc(doc);
    setSelectedType(doc.type);
    setDocContent(doc.content);
    setSelectedNurse(nurse);
    setRecordRows(
      doc.rows && doc.rows.length
        ? doc.rows.map((row) => ({ ...row, signature: row.signature || nurse }))
        : [{ ...emptyNursingRecordRow(), signature: nurse }]
    );
    setSelectedPatient(doc.patient);
    setSelectedPatientMeta({
      id: getAllGlobalPatients().find((p) => p.name === doc.patient)?.id || '',
      patientNo: doc.patientNo || '',
      inpatientNo: doc.inpatientNo || doc.patientNo || '',
      name: doc.patient,
      gender: (doc.gender as Patient['gender']) || '男',
      age: doc.age || 0,
      bedNo: doc.bed,
      department: doc.department || '',
    } as Patient);
    setShowEditor(true);
  };

  const isSheetRecord = selectedType === '患者护理记录单';

  const currentNurseName = (() => {
    try {
      const staff = JSON.parse(localStorage.getItem('nis_current_staff') || 'null');
      return staff?.name || '张护士';
    } catch {
      return '张护士';
    }
  })();

  const handleNurseChange = (name: string) => {
    const next = String(name || '').trim();
    if (!next) return;
    setSelectedNurse(next);
    setRecordRows((prev) =>
      prev.map((row) =>
        !row.signature || row.signature === selectedNurse ? { ...row, signature: next } : row
      )
    );
  };

  const patientSnapshot = () => ({
    patient: selectedPatient || '未指定患者',
    patientNo: selectedPatientMeta?.patientNo || '',
    inpatientNo: selectedPatientMeta?.inpatientNo || selectedPatientMeta?.patientNo || '',
    gender: selectedPatientMeta?.gender || '',
    age: selectedPatientMeta?.age || 0,
    department: selectedPatientMeta?.department || '',
    bed: selectedPatientMeta?.bedNo || '—',
  });

  const handleSaveDraft = () => {
    const now = new Date().toLocaleString('zh-CN');
    if (editingDoc) {
      setDocs((prev) =>
        prev.map((d) =>
          d.id === editingDoc.id
            ? { ...d, ...patientSnapshot(), nurse: selectedNurse || d.nurse, content: isSheetRecord ? `护理记录 ${recordRows.length} 行` : docContent, rows: isSheetRecord ? recordRows : d.rows, type: selectedType, time: now, status: 'draft' }
            : d
        )
      );
      toast.success('草稿已保存');
    } else {
      const newDoc: DocItem = {
        id: `D${Date.now()}`,
        ...patientSnapshot(),
        type: selectedType,
        time: now,
        nurse: selectedNurse || currentNurseName,
        status: 'draft',
        content: isSheetRecord ? `护理记录 ${recordRows.length} 行` : docContent,
        rows: isSheetRecord ? recordRows : undefined,
      };
      setDocs((prev) => [newDoc, ...prev]);
      toast.success('草稿已保存');
    }
    setShowEditor(false);
  };

  const handleSubmit = () => {
    if (isSheetRecord && !selectedPatient) {
      toast.error('请先选择患者');
      return;
    }
    if (!isSheetRecord && !docContent.trim()) {
      toast.error('请填写护理记录内容');
      return;
    }
    const now = new Date().toLocaleString('zh-CN');
    if (editingDoc) {
      setDocs((prev) =>
        prev.map((d) =>
          d.id === editingDoc.id
            ? { ...d, ...patientSnapshot(), nurse: selectedNurse || d.nurse, content: isSheetRecord ? `护理记录 ${recordRows.length} 行` : docContent, rows: isSheetRecord ? recordRows : d.rows, type: selectedType, time: now, status: 'completed' }
            : d
        )
      );
      toast.success(`${selectedType} 已保存提交`);
    } else {
      const newDoc: DocItem = {
        id: `D${Date.now()}`,
        ...patientSnapshot(),
        type: selectedType,
        time: now,
        nurse: selectedNurse || currentNurseName,
        status: 'completed',
        content: isSheetRecord ? `护理记录 ${recordRows.length} 行` : docContent,
        rows: isSheetRecord ? recordRows : undefined,
      };
      setDocs((prev) => [newDoc, ...prev]);
      toast.success(`${selectedType} 已保存提交`);
    }
    setShowEditor(false);
  };

  const draftCount = docs.filter((d) => d.status === 'draft').length;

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
        <Button onClick={() => openNewEditor()}>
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
                    {draftCount}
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
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                          <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                          暂无文书记录
                        </td>
                      </tr>
                    ) : (
                      filtered.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              <span
                                className="font-medium text-slate-800 cursor-pointer hover:text-blue-600"
                                onClick={() => openViewAll(doc.patient)}
                                title="查看该患者全部护理文书"
                              >
                                {doc.patient}
                              </span>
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
                            <div className="flex justify-end gap-2">
                              <button
                                className="text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                                onClick={() => openViewDialog(doc)}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                查看
                              </button>
                              <button
                                className="text-sm text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                                onClick={() => openViewAll(doc.patient)}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                查看全部
                              </button>
                              <button
                                className="text-sm text-amber-600 hover:text-amber-700 inline-flex items-center gap-1"
                                onClick={() => openEditDialog(doc)}
                              >
                                <Edit className="w-3.5 h-3.5" />
                                {doc.status === 'draft' ? '继续编辑' : '编辑'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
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
                {NURSING_TEMPLATES.filter((t) => t.category === category).map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => openNewEditor(tpl.name)}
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
      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent className={isSheetRecord ? 'max-sm:max-w-[98vw] max-w-[1180px] w-[98vw] h-[84vh] max-h-[84vh] p-0 gap-0 overflow-hidden flex flex-col' : 'max-w-4xl max-h-[85vh] flex flex-col'}>
          <DialogHeader className={isSheetRecord ? 'shrink-0 border-b border-slate-200 px-6 py-4' : 'border-b border-slate-200 pb-3'}>
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-blue-600" />
              <DialogTitle>{selectedType}</DialogTitle>
            </div>
          </DialogHeader>
          <div className={isSheetRecord ? 'flex-1 min-h-0 overflow-y-auto space-y-4 px-6 py-3' : 'flex-1 overflow-y-auto space-y-4 py-2'}>
            {/* 基本信息 */}
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm md:grid-cols-4">
              <div>
                <Label className="text-xs text-slate-400">患者姓名</Label>
                <PatientSelect
                  value={selectedPatientMeta?.id || ''}
                  onChange={(p) => {
                    setSelectedPatient(p.name);
                    setSelectedPatientMeta(p);
                    setGlobalPatient(p);
                  }}
                  placeholder="请选择患者"
                  width="100%"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-400">床号</Label>
                <div className="text-slate-700 mt-1">{selectedPatientMeta?.bedNo || '—'}</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">记录时间</Label>
                <div className="text-slate-700 mt-1">{new Date().toLocaleString('zh-CN')}</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">责任护士</Label>
                <div className="mt-1">
                  <NurseSelect
                    value={selectedNurse}
                    onChange={(nurse) => handleNurseChange(nurse.name)}
                    placeholder="选择责任护士"
                    width="100%"
                  />
                </div>
              </div>
            </div>

            {isSheetRecord ? (
              <NursingRecordEditor
                rows={recordRows}
                onChange={setRecordRows}
                defaultSignature={selectedNurse}
              />
            ) : (
              <>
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
              />
            </div>

            {/* 护理措施 */}
            <div>
              <h4 className="text-sm font-bold text-slate-700 mb-2 border-l-4 border-purple-500 pl-2">
                护理措施执行情况
              </h4>
              <div className="space-y-2">
                {[
                  { item: '吸氧 2L/min', done: false },
                  { item: '心电监护', done: false },
                  { item: '建立静脉通路', done: false },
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
              </>
            )}
          </div>
          <DialogFooter className={isSheetRecord ? 'shrink-0 border-t border-slate-200 px-6 py-3' : 'border-t border-slate-200 pt-3'}>
            <Button variant="outline" onClick={() => setShowEditor(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button variant="outline" onClick={handleSaveDraft}>
              <Clock className="w-4 h-4 mr-1" />
              存草稿
            </Button>
            <Button onClick={handleSubmit}>
              <Save className="w-4 h-4 mr-1" />
              保存提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* A4 预览弹窗 */}
      <A4DocumentDialog
        open={viewMode}
        onOpenChange={(open) => {
          setViewMode(open);
          if (!open) setViewDoc(null);
        }}
        title={viewDoc ? (viewDoc.id === 'ALL' ? `${viewDoc.patient} - 全部护理文书` : `${viewDoc.type} - ${viewDoc.patient}`) : '护理文书'}
        paperPadding="0"
        paperOrientation="landscape"
        footerActions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                if (viewDoc) {
                  setViewMode(false);
                  openEditDialog(viewDoc);
                }
              }}
            >
              <Edit className="w-4 h-4 mr-1" /> 重新编辑
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" /> 打印
            </Button>
          </>
        }
      >
        {viewDoc && (
          <iframe
            title="护理文书预览"
            srcDoc={buildPrintHtml()}
            style={{
              width: '100%',
              height: '210mm',
              border: 'none',
              display: 'block',
            }}
          />
        )}
      </A4DocumentDialog>
    </div>
  );

  function escapeHtml(str: string): string {
    return str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildPrintHtml(): string {
    if (!viewDoc) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl =
      typeof window !== 'undefined'
        ? new URL(nailongEmblem, window.location.href).href
        : nailongEmblem;

    // 护理文书统一套用湘雅二医院“患者护理记录单”横向模板：
    // 单独查看一份、查看该患者全部护理文书，都使用同一张 26 列表格。
    const rowsForSheet = viewDoc.rows && viewDoc.rows.length
      ? viewDoc.rows
      : [docToNursingRow(viewDoc)];

    return buildNursingRecordSheetHtml({
      hospitalName: hName,
      hospitalEn: hEn,
      emblemUrl,
      title: viewDoc.id === 'ALL' ? '患者护理记录单' : viewDoc.type,
      patient: {
        name: viewDoc.patient,
        bedNo: viewDoc.bed,
        age: viewDoc.age,
        gender: viewDoc.gender,
        department: viewDoc.department,
        patientNo: viewDoc.inpatientNo || viewDoc.patientNo,
      },
      rows: rowsForSheet,
      fallbackNurse: viewDoc.nurse,
    });

    if (viewDoc.type === '患者护理记录单') {
      return buildNursingRecordSheetHtml({
        hospitalName: hName,
        hospitalEn: hEn,
        emblemUrl,
        title: viewDoc.type,
        patient: {
          name: viewDoc.patient,
          bedNo: viewDoc.bed,
          age: viewDoc.age,
          gender: viewDoc.gender,
          department: viewDoc.department,
          patientNo: viewDoc.inpatientNo || viewDoc.patientNo,
        },
        rows: viewDoc.rows || [emptyNursingRecordRow()],
        fallbackNurse: viewDoc.nurse,
      });
    }
    const docType = escapeHtml(viewDoc.type || '护理记录单');
    const patient = escapeHtml(viewDoc.patient || '—');
    const patientNo = escapeHtml(viewDoc.patientNo || '—');
    const gender = escapeHtml(viewDoc.gender || '—');
    const age = viewDoc.age ? escapeHtml(formatAge(viewDoc.age)) : '—';
    const department = escapeHtml(viewDoc.department || '—');
    const bed = escapeHtml(viewDoc.bed || '—');
    const nurse = escapeHtml(viewDoc.nurse || '—');
    const time = escapeHtml(viewDoc.time || '—');
    const content = viewDoc.content
      ? escapeHtml(viewDoc.content)
          .split('\n')
          .map((line: string) => `<p style="margin:0 0 8px 0;text-indent:2em;">${line || '&nbsp;'}</p>`)
          .join('')
      : '<p style="color:#94a3b8;text-indent:2em;">暂无记录内容</p>';
    const nurseSig = getSignatureByName(viewDoc.nurse || '', 'nurse');
    const showNurseSig = Boolean(viewDoc.nurse && nurseSig);

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${docType}</title>
<style>
  @page { size: A4 portrait; margin: 20mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; width: 210mm; box-sizing: border-box; }
  .a4-page { position: relative; width: 210mm; min-height: 297mm; padding: 20mm 18mm; box-sizing: border-box; page-break-after: always; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; text-align: justify; text-align-last: justify; width: 100%; display: block; letter-spacing: 2px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; text-align: justify; text-align-last: justify; width: 100%; display: block; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 4px 0 20px 0; letter-spacing: 0.2em; }
  .print-meta { display: flex; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 16px; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  /* ===== 统一 print-* 类体系 ===== */
  .print-label-row { display: flex; align-items: baseline; gap: 4px; flex-wrap: nowrap; }
  .print-label { white-space: nowrap; color: #1a202c; flex-shrink: 0; display: inline-flex; align-items: baseline; text-align: right; }
  .print-label-row .print-label { flex-shrink: 0; text-align: right; }
  .print-value { flex: 1; min-width: 0; line-height: 1.5; word-break: break-word; }
  .print-value-underline { border-bottom: 1px solid #94a3b8; padding: 0 4px 2px 4px; min-height: 1.5em; display: inline-block; width: 100%; box-sizing: border-box; }
  .print-input { border: 1px solid #1a202c; background: transparent; padding: 6px 8px; font-size: 10.5pt; line-height: 1.5; border-radius: 0; box-sizing: border-box; width: 100%; vertical-align: middle; color: #1a202c; outline: none; }
  .print-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10.5pt; line-height: 1.5; color: #1a202c; }
  .print-table th, .print-table td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: middle; text-align: left; word-break: break-word; box-sizing: border-box; }
  .print-table th { font-weight: normal; background: transparent; text-align: right; white-space: nowrap; padding-right: 8px; }
  .print-table th.label-cell { width: 80px; text-align: right; }
  /* 签名区：打印体在左 + 签名图在右 */
  .print-sign-area { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 60px; padding-top: 16px; border-top: 1px solid #e2e8f0; gap: 40px; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; min-width: 140px; }
  .print-sign-line { width: 140px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { max-height: 36px; max-width: 160px; width: auto; height: auto; object-fit: contain; background: transparent; display: inline-block; }
  .print-sign-name-row { display: flex; align-items: center; justify-content: space-between; height: 36px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; width: 200px; padding: 0 4px; }
  .print-sign-name { font-size: 14px; color: #1a202c; font-family: "SimSun", "宋体", serif; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-section, .print-sign-area { page-break-inside: avoid; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
    <div class="print-header">
      <div class="print-logo-wrap">
        <img src="${emblemUrl}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${hName}</div>
          <div class="print-hospital-en">${hEn}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>记录日期：${time}</div>
      </div>
    </div>
    <h1 class="print-title">${docType}</h1>
    <div class="print-meta">
      <div>科室：${department}</div>
      <div>门诊号：${patientNo}</div>
    </div>
    <div class="print-section">
      <div class="print-section-title">患者信息</div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px 24px;">
        <div class="print-label-row">
          <span class="print-label">姓　名：</span>
          <span class="print-value print-value-underline">${patient}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">性　别：</span>
          <span class="print-value print-value-underline">${gender}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">年　龄：</span>
          <span class="print-value print-value-underline">${age}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">床　号：</span>
          <span class="print-value print-value-underline">${bed}</span>
        </div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">护理记录内容</div>
      <div class="print-input" style="min-height:200px;white-space:normal;line-height:2;">${content}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>护士签名</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${nurse}</span>
          ${showNurseSig ? `<img src="${nurseSig}" alt="签名" class="print-sign-img" />` : ''}
        </div>
      </div>
      <div class="print-sign-item">
        <div>日　　期：</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${time}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  }

  function handlePrint(): void {
    if (!viewDoc) {
      toast.error('请先选择文书');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 200);
    };
  }

  function handleExportImage(): void {
    if (!viewDoc) {
      toast.error('请先选择文书');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:0;width:1123px;min-height:794px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = (): void => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: viewDoc?.type || '护理文书' });
        })
        .then(() => {
          document.body.removeChild(iframe);
        })
        .catch(() => {
          document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  }
}
