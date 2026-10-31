import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import {
  Activity,
  Pill,
  FileText,
  Plus,
  Heart,
  Droplets,
  Wind,
  Thermometer,
  AlertTriangle,
  Eye,
  Printer,
  Image as ImageIcon,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import { AnesthesiaPrint } from '@client/src/components/AnesthesiaPrint';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { DrugSelect } from '@client/src/components/selectors/DrugSelect';
import { AnesthesiologistSelect } from '@client/src/components/selectors/AnesthesiologistSelect';
import { ANESTHESIA_TYPES } from '@client/src/data/surgery-library';
import type { DrugSpecItem } from '@client/src/data/drugs';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import type { Patient } from '@client/src/data/patients';

interface DiagnosisItem {
  key: string;
  name: string;
  code?: string;
}

interface SurgeryRequestSource {
  id: string;
  patient: string;
  gender: string;
  age: number;
  dept: string;
  bedNo: string;
  patientNo: string;
  surgeries: string[];
  level: string;
  diagnosis: DiagnosisItem[];
  anesthesiaType: string;
  doctor: string;
  status: string;
}

interface PatientInfo {
  name: string;
  gender: string;
  age: number;
  dept: string;
  surgeries: string[];
  surgeon: string;
  anesthetist: string;
  anesthesiaType: string;
  room: string;
}

interface VitalRecord {
  id: string;
  time: string;
  hr: number;
  sbp: number;
  dbp: number;
  spo2: number;
  rr: number;
  temp: number;
  depth: string;
  drug: string;
  infusion: string;
  urine: string;
  remark: string;
}

interface DrugRecord {
  id: string;
  name: string;
  dose: string;
  route: string;
  time: string;
  admin: string;
}

const PATIENT_INFO: PatientInfo | null = null;
const VITAL_RECORDS: VitalRecord[] = [];
const DRUG_RECORDS: DrugRecord[] = [];

export default function AnesthesiaPage() {
  const [rawPatient, setRawPatient] = useLocalStorage<(PatientInfo & { surgery?: string }) | null>('or_anesthesia_patient', PATIENT_INFO);
  const patient: PatientInfo | null = rawPatient
    ? {
        ...rawPatient,
        surgeries: rawPatient.surgeries ?? (typeof rawPatient.surgery === 'string' && rawPatient.surgery ? [rawPatient.surgery] : []),
      }
    : null;
  const setPatient = (value: PatientInfo | null | ((prev: PatientInfo | null) => PatientInfo | null)) => {
    setRawPatient((prevRaw) => {
      const prevMapped: PatientInfo | null = prevRaw
        ? {
            ...prevRaw,
            surgeries: prevRaw.surgeries ?? (typeof prevRaw.surgery === 'string' && prevRaw.surgery ? [prevRaw.surgery] : []),
          }
        : null;
      const next = typeof value === 'function' ? value(prevMapped) : value;
      return next as (PatientInfo & { surgery?: string }) | null;
    });
  };
  const [vitalRecords, setVitalRecords] = useLocalStorage<VitalRecord[]>('or_anesthesia_vitals', VITAL_RECORDS);
  const [drugRecords, setDrugRecords] = useLocalStorage<DrugRecord[]>('or_anesthesia_drugs', DRUG_RECORDS);
  const [showAddVitalDialog, setShowAddVitalDialog] = useState(false);
  const [showAddDrugDialog, setShowAddDrugDialog] = useState(false);
  const [showSelectPatientDialog, setShowSelectPatientDialog] = useState(false);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedPatientInfo, setSelectedPatientInfo] = useState<Patient | null>(null);
  const [approvedRequests, setApprovedRequests] = useState<SurgeryRequestSource[]>([]);

  useEffect(() => {
    if (!showSelectPatientDialog) return;
    try {
      const raw = window.localStorage.getItem('or_surgery_requests');
      if (raw) {
        const all = JSON.parse(raw) as (SurgeryRequestSource & { surgery?: string; patientName?: string })[];
        const migrated: SurgeryRequestSource[] = all.map((r) => ({
          ...r,
          patient: r.patient || r.patientName || '',
          surgeries: r.surgeries ?? (typeof r.surgery === 'string' && r.surgery ? [r.surgery] : []),
        }));
        setApprovedRequests(migrated);
      } else {
        setApprovedRequests([]);
      }
    } catch {
      setApprovedRequests([]);
    }
  }, [showSelectPatientDialog]);

  const [vitalForm, setVitalForm] = useState({
    time: '12:00',
    hr: '',
    sbp: '',
    dbp: '',
    spo2: '',
    rr: '',
    temp: '',
    depth: '全麻',
    drug: '',
    remark: '',
  });

  const [drugForm, setDrugForm] = useState({
    drug: '',
    dose: '',
    route: '静推',
    time: '12:00',
    admin: '',
  });

  const handlePickPatient = (p: Patient) => {
    setSelectedPatientId(p.id);
    setSelectedPatientInfo(p);
  };

  const handleConfirmSelectPatient = () => {
    if (!selectedPatientInfo && !selectedPatientId) {
      toast.error('请选择患者');
      return;
    }
    const p = selectedPatientInfo;
    const matching = approvedRequests
      .filter((r) => r.patient === p?.name)
      .sort((a, b) => (b.id > a.id ? 1 : -1));
    const latest = matching[0];
    setPatient({
      name: p?.name || '未命名患者',
      gender: p?.gender || '男',
      age: p?.age ? Number(p.age) || 0 : 0,
      dept: p?.department || '普通外科',
      surgeries: latest?.surgeries && latest.surgeries.length > 0
        ? [...latest.surgeries]
        : [],
      surgeon: latest?.doctor || '',
      anesthetist: '',
      anesthesiaType: latest?.anesthesiaType || '全身麻醉（气管插管全麻）',
      room: 'OR-01',
    });
    setShowSelectPatientDialog(false);
    setSelectedPatientId('');
    setSelectedPatientInfo(null);
    if (latest) {
      toast.success(`已选择患者并带入手术申请信息：${p?.name || '未命名患者'}`);
    } else {
      toast.success(`已选择患者：${p?.name || '未命名患者'}`);
    }
  };

  const handleAddVital = () => {
    if (!vitalForm.hr && !vitalForm.sbp) {
      toast.error('请至少填写一项生命体征');
      return;
    }
    const newRecord: VitalRecord = {
      id: `V${Date.now()}`,
      time: vitalForm.time,
      hr: Number(vitalForm.hr) || 0,
      sbp: Number(vitalForm.sbp) || 0,
      dbp: Number(vitalForm.dbp) || 0,
      spo2: Number(vitalForm.spo2) || 0,
      rr: Number(vitalForm.rr) || 0,
      temp: Number(vitalForm.temp) || 0,
      depth: vitalForm.depth,
      drug: vitalForm.drug,
      infusion: '-',
      urine: '-',
      remark: vitalForm.remark,
    };
    setVitalRecords((prev) => [...prev, newRecord]);
    setShowAddVitalDialog(false);
    setVitalForm({
      time: '12:00', hr: '', sbp: '', dbp: '', spo2: '', rr: '', temp: '',
      depth: '全麻', drug: '', remark: '',
    });
    toast.success('生命体征记录已添加');
  };

  const handleAddDrug = () => {
    if (!drugForm.drug.trim()) {
      toast.error('请选择药品');
      return;
    }
    if (!drugForm.dose.trim()) {
      toast.error('请输入剂量');
      return;
    }
    const newDrug: DrugRecord = {
      id: `D${Date.now()}`,
      name: drugForm.drug,
      dose: drugForm.dose,
      route: drugForm.route,
      time: drugForm.time,
      admin: drugForm.admin || '未填写',
    };
    setDrugRecords((prev) => [...prev, newDrug]);
    setShowAddDrugDialog(false);
    setDrugForm({ drug: '', dose: '', route: '静推', time: '12:00', admin: '' });
    toast.success(`已追加用药：${drugForm.drug} ${drugForm.dose}`);
  };

  const latestVital = vitalRecords.length > 0 ? vitalRecords[vitalRecords.length - 1] : null;

  // 新窗口打印麻醉记录单
  const handlePrint = useCallback(async (): Promise<void> => {
    if (!patient) return;
    try {
      const { renderToStaticMarkup } = await import('react-dom/server');
      const html = renderToStaticMarkup(
        <html>
          <head>
            <meta charSet="UTF-8" />
            <title>麻醉记录单 - {patient.name}</title>
            <style>{`
              @page { size: A4; margin: 15mm 18mm; }
              body { margin: 0; padding: 0; }
              * { box-sizing: border-box; }
              .no-break-inside { page-break-inside: avoid; break-inside: avoid; }
            `}</style>
          </head>
          <body>
            <AnesthesiaPrint
              data={{
                patient: patient.name,
                gender: patient.gender,
                age: patient.age,
                dept: patient.dept,
                bedNo: '-',
                patientNo: '-',
                surgeries: patient.surgeries,
                surgeryDate: new Date().toLocaleDateString('zh-CN'),
                anesthesiaType: patient.anesthesiaType,
                anesthetist: patient.anesthetist || '',
                anesthesiaStartTime: vitalRecords.length > 0 ? vitalRecords[0].time : '',
                anesthesiaEndTime: vitalRecords.length > 0 ? vitalRecords[vitalRecords.length - 1].time : '',
                premedication: '',
                vitalRecords,
                drugRecords,
                bloodLoss: '',
                infusionVolume: '',
                transfusionVolume: '',
                urineVolume: '',
                anesthesiaEffect: '待评估',
                awakeningTime: '',
                extubationTime: '',
                awakeningScore: '',
                signatureDate: new Date().toLocaleDateString('zh-CN'),
              }}
            />
          </body>
        </html>
      );
      const printWin = window.open('', '_blank', 'width=900,height=1200');
      if (printWin) {
        printWin.document.open();
        printWin.document.write(`<!DOCTYPE html>${html}`);
        printWin.document.close();
        printWin.onload = () => {
          printWin.focus();
          const imgs = printWin.document.querySelectorAll('img');
          let loaded = 0;
          const total = imgs.length;
          const tryPrint = () => {
            if (loaded >= total) {
              printWin.print();
            }
          };
          if (total === 0) {
            printWin.print();
          } else {
            imgs.forEach((img) => {
              if (img.complete) {
                loaded += 1;
                tryPrint();
              } else {
                img.onload = () => {
                  loaded += 1;
                  tryPrint();
                };
                img.onerror = () => {
                  loaded += 1;
                  tryPrint();
                };
              }
            });
            setTimeout(() => {
              if (loaded < total) {
                printWin.print();
              }
            }, 3000);
          }
        };
      } else {
        toast.error('请允许弹出窗口以打印麻醉记录单');
      }
    } catch (err: unknown) {
      logger.error('打印麻醉记录单失败', err);
      toast.error('打印失败');
    }
  }, [patient, vitalRecords, drugRecords]);

  // 导出麻醉记录单为图片
  const handleExportImage = useCallback(() => {
    const node = document.getElementById('anesthesia-print-area');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        const patientName = patient?.name || '';
        exportA4PagedImages(node, { fileName: `麻醉记录_${patientName}` }).catch(() => {});
      }).catch(() => {});
    }
  }, [patient]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">麻醉记录</h1>
            <p className="text-sm text-slate-500">术中麻醉管理 · 生命体征监测</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSelectPatientDialog(true)}>
            选择患者
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPrintDialog(true)}
            disabled={!patient}
          >
            <Eye className="w-4 h-4 mr-1" />
            查看
          </Button>
        </div>
      </div>

      {/* 患者信息卡 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          {patient ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-slate-400">患者姓名</div>
                <div className="text-base font-medium text-slate-800 mt-1">{patient.name}</div>
                <div className="text-xs text-slate-500">{patient.gender} · {patient.age || '--'}岁</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">科室 / 手术间</div>
                <div className="text-sm text-slate-800 mt-1">{patient.dept}</div>
                <div className="text-xs text-slate-500">{patient.room}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">手术名称</div>
                <div className="text-sm text-slate-800 mt-1">
                  {patient.surgeries.length > 0 ? (
                    <div className="space-y-0.5">
                      {patient.surgeries.map((s, i) => (
                        <div key={i} className="leading-tight">{s}</div>
                      ))}
                    </div>
                  ) : (
                    '未填写'
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">麻醉方式</div>
                <Badge className="mt-1 text-xs bg-purple-100 text-purple-700">{patient.anesthesiaType}</Badge>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-slate-400">
              请先选择患者开始麻醉记录
            </div>
          )}
        </CardContent>
      </Card>

      {/* 生命体征概览 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <Heart className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital?.hr || '--'}
                </div>
                <div className="text-xs text-slate-500">心率 bpm</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital ? `${latestVital.sbp}/${latestVital.dbp}` : '--/--'}
                </div>
                <div className="text-xs text-slate-500">血压 mmHg</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Wind className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital?.spo2 ? `${latestVital.spo2}%` : '--%'}
                </div>
                <div className="text-xs text-slate-500">血氧饱和度</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Thermometer className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">
                  {latestVital?.temp || '--'}
                </div>
                <div className="text-xs text-slate-500">体温 °C</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 生命体征记录表格 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              生命体征记录
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => setShowAddVitalDialog(true)}>
              <Plus className="w-4 h-4 mr-1" />
              新增记录
            </Button>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">时间</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">心率</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">血压</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">SpO₂</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">呼吸</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">体温</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">麻醉深度</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">用药</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">输液</th>
                <th className="px-2 py-2 text-center text-xs font-medium text-slate-500">尿量</th>
                <th className="px-2 py-2 text-left text-xs font-medium text-slate-500">备注</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {vitalRecords.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-2 py-8 text-center text-slate-400 text-sm">
                    暂无生命体征记录
                  </td>
                </tr>
              ) : (
                vitalRecords.map((record, idx) => (
                  <tr key={record.id + idx} className="hover:bg-slate-50">
                    <td className="px-2 py-2 font-mono text-xs text-slate-600">{record.time}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.hr}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.sbp}/{record.dbp}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.spo2}%</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.rr}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{record.temp}</td>
                    <td className="px-2 py-2 text-center">
                      <Badge variant="outline" className="text-xs">{record.depth}</Badge>
                    </td>
                    <td className="px-2 py-2 text-xs text-slate-600">{record.drug || '-'}</td>
                    <td className="px-2 py-2 text-xs text-slate-600">{record.infusion}</td>
                    <td className="px-2 py-2 text-center text-xs text-slate-600">{record.urine}</td>
                    <td className="px-2 py-2 text-xs text-slate-500">{record.remark || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 麻醉用药记录 + 麻醉总结 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Pill className="w-4 h-4 text-purple-500" />
                麻醉用药记录
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => setShowAddDrugDialog(true)}>
                <Plus className="w-4 h-4 mr-1" />
                追加用药
              </Button>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">药名</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">剂量</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">给药方式</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-500">给药时间</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-500">给药人</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {drugRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-slate-400 text-sm">
                      暂无用药记录
                    </td>
                  </tr>
                ) : (
                  drugRecords.map((drug) => (
                    <tr key={drug.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-800">{drug.name}</td>
                      <td className="px-3 py-2 text-center text-slate-600">{drug.dose}</td>
                      <td className="px-3 py-2 text-center text-slate-600">{drug.route}</td>
                      <td className="px-3 py-2 text-center text-slate-500 text-xs">{drug.time}</td>
                      <td className="px-3 py-2 text-xs text-slate-500">{drug.admin}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              麻醉总结
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {patient ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">麻醉方式</div>
                    <div className="text-sm text-slate-800">{patient.anesthesiaType}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">麻醉效果</div>
                    <Badge className="text-xs bg-slate-200 text-slate-600">待评估</Badge>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">主刀医生</div>
                    <div className="text-sm text-slate-800">{patient.surgeon || '未填写'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">麻醉医师</div>
                    <div className="text-sm text-slate-800">{patient.anesthetist || '未填写'}</div>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">术中并发症</div>
                  <div className="text-sm text-slate-700">待记录</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">术后镇痛方案</div>
                  <div className="text-sm text-slate-700">待制定</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">苏醒情况</div>
                  <div className="text-sm text-slate-700">待记录</div>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-slate-400 text-sm">
                请先选择患者
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 打印预览弹窗 */}
      <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
        <DialogContent className="max-w-[980px] max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-medium">麻醉记录单 - 打印预览</DialogTitle>
          </DialogHeader>
          {patient && (
            <div
              className="flex justify-center py-6 bg-slate-200 rounded-md overflow-x-auto"
              id="anesthesia-print-area"
            >
              <div
                style={{
                  width: '210mm',
                  minHeight: '297mm',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                  flexShrink: 0,
                  background: '#fff',
                }}
              >
                <AnesthesiaPrint
                  data={{
                    patient: patient.name,
                    gender: patient.gender,
                    age: patient.age,
                    dept: patient.dept,
                    bedNo: '-',
                    patientNo: '-',
                    surgeries: patient.surgeries,
                    surgeryDate: new Date().toLocaleDateString('zh-CN'),
                    anesthesiaType: patient.anesthesiaType,
                    anesthetist: patient.anesthetist || '',
                    anesthesiaStartTime: vitalRecords.length > 0 ? vitalRecords[0].time : '',
                    anesthesiaEndTime: vitalRecords.length > 0 ? vitalRecords[vitalRecords.length - 1].time : '',
                    premedication: '',
                    vitalRecords,
                    drugRecords,
                    bloodLoss: '',
                    infusionVolume: '',
                    transfusionVolume: '',
                    urineVolume: '',
                    anesthesiaEffect: '待评估',
                    awakeningTime: '',
                    extubationTime: '',
                    awakeningScore: '',
                    signatureDate: new Date().toLocaleDateString('zh-CN'),
                  }}
                />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowPrintDialog(false)}>关闭</Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1.5" /> 导出图片
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1.5" /> 打印
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 选择患者弹窗 */}
       <Dialog open={showSelectPatientDialog} onOpenChange={(o) => {
         setShowSelectPatientDialog(o);
         if (!o) {
           setSelectedPatientId('');
           setSelectedPatientInfo(null);
         }
       }}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>选择麻醉患者</DialogTitle>
           </DialogHeader>
           <div className="space-y-3">
             <div className="space-y-1">
               <Label className="text-xs">患者（从患者库搜索）</Label>
               <PatientSelect
                 value={selectedPatientId}
                 onChange={handlePickPatient}
                 placeholder="搜索患者姓名/住院号..."
                 allowCreate
               />
             </div>
           </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => {
               setShowSelectPatientDialog(false);
               setSelectedPatientId('');
               setSelectedPatientInfo(null);
             }}>取消</Button>
             <Button onClick={handleConfirmSelectPatient}>确认选择</Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

      {/* 新增记录弹窗 */}
      <Dialog open={showAddVitalDialog} onOpenChange={setShowAddVitalDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增生命体征记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">记录时间</Label>
                <Input
                  type="time"
                  className="h-9 text-sm"
                  value={vitalForm.time}
                  onChange={(e) => setVitalForm({ ...vitalForm, time: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">心率</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.hr}
                  onChange={(e) => setVitalForm({ ...vitalForm, hr: e.target.value })}
                  placeholder="bpm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">收缩压</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.sbp}
                  onChange={(e) => setVitalForm({ ...vitalForm, sbp: e.target.value })}
                  placeholder="mmHg"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">舒张压</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.dbp}
                  onChange={(e) => setVitalForm({ ...vitalForm, dbp: e.target.value })}
                  placeholder="mmHg"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">血氧饱和度</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.spo2}
                  onChange={(e) => setVitalForm({ ...vitalForm, spo2: e.target.value })}
                  placeholder="%"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">呼吸频率</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.rr}
                  onChange={(e) => setVitalForm({ ...vitalForm, rr: e.target.value })}
                  placeholder="次/分"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">体温</Label>
                <Input
                  className="h-9 text-sm"
                  value={vitalForm.temp}
                  onChange={(e) => setVitalForm({ ...vitalForm, temp: e.target.value })}
                  placeholder="°C"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">麻醉深度</Label>
                <Select value={vitalForm.depth} onValueChange={(v) => setVitalForm({ ...vitalForm, depth: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="清醒">清醒</SelectItem>
                    <SelectItem value="镇静">镇静</SelectItem>
                    <SelectItem value="全麻">全麻</SelectItem>
                    <SelectItem value="苏醒期">苏醒期</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">用药</Label>
              <Input
                className="h-9 text-sm"
                value={vitalForm.drug}
                onChange={(e) => setVitalForm({ ...vitalForm, drug: e.target.value })}
                placeholder="如：舒芬太尼10μg"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Input
                className="h-9 text-sm"
                value={vitalForm.remark}
                onChange={(e) => setVitalForm({ ...vitalForm, remark: e.target.value })}
                placeholder="备注说明"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddVitalDialog(false)}>取消</Button>
            <Button onClick={handleAddVital}>保存记录</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 追加用药弹窗 */}
      <Dialog open={showAddDrugDialog} onOpenChange={setShowAddDrugDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>追加麻醉用药</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">药品名称</Label>
              <DrugSelect
                value={drugForm.drug}
                onChange={(d: DrugSpecItem) => setDrugForm({ ...drugForm, drug: d.genericName + (d.spec ? ` ${d.spec}` : '') })}
                placeholder="搜索或选择药品"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">剂量</Label>
                <Input
                  className="h-9 text-sm"
                  value={drugForm.dose}
                  onChange={(e) => setDrugForm({ ...drugForm, dose: e.target.value })}
                  placeholder="如：50mg"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">给药方式</Label>
                <Select value={drugForm.route} onValueChange={(v) => setDrugForm({ ...drugForm, route: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="静推">静推</SelectItem>
                    <SelectItem value="静脉泵注">静脉泵注</SelectItem>
                    <SelectItem value="吸入">吸入</SelectItem>
                    <SelectItem value="肌注">肌注</SelectItem>
                    <SelectItem value="口服">口服</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">给药时间</Label>
                <Input
                  type="time"
                  className="h-9 text-sm"
                  value={drugForm.time}
                  onChange={(e) => setDrugForm({ ...drugForm, time: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">给药人</Label>
                <AnesthesiologistSelect
                  value={drugForm.admin}
                  onChange={(d) => setDrugForm({ ...drugForm, admin: d.name })}
                  placeholder="选择给药人"
                  allowCreate
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDrugDialog(false)}>取消</Button>
            <Button onClick={handleAddDrug}>确认给药</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
