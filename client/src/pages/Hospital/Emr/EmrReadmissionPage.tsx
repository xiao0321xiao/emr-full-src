import { useState, useEffect } from 'react';
import { formatPatientLine, deriveWardFromDept, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  FileText,
  FilePlus,
  User,
  BedDouble,
  Calendar,
  Save,
  CheckCircle,
  Printer,
  Edit3,
  Eye,
  Image as ImageIcon,
  Stamp,
  History,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import hospitalSeal from '@client/src/assets/hospital/hospital-seal-new.gif';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatient } from './EmrPatientContext';
import * as hisApi from '@client/src/api/his';
import { logger } from '@lark-apaas/client-toolkit/logger';
import type { HisInpatient } from '@shared/api.interface';
import { SAMPLE_PATIENTS } from '@client/src/data/patients';
import { deleteDocRecord } from '@client/src/utils/doc-storage';

const BLANK_READMISSION_TEMPLATE = `【主诉】

【现病史】

【既往史】
（含本次入院前的历次住院情况）

【体格检查】

【初步诊断】

【诊疗计划】
`;

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

interface PastAdmissionItem {
  id: string;
  source: 'local' | 'backend' | 'sample';
  admissionDate: string;
  dischargeDate?: string;
  diagnosis: string;
  dischargeStatus?: string;
  department?: string;
}

/**
 * 示例患者的历史入院数据（用于演示和兜底）
 */
const SAMPLE_PAST_ADMISSIONS: Record<string, PastAdmissionItem[]> = {
  patient_lirenjie: [
    {
      id: 'sample_lirenjie_1',
      source: 'sample',
      admissionDate: '2024-03-15',
      dischargeDate: '2024-04-02',
      diagnosis: '双相情感障碍，目前为伴有精神病性症状的躁狂发作',
      dischargeStatus: '好转出院',
      department: '精神心理科',
    },
    {
      id: 'sample_lirenjie_2',
      source: 'sample',
      admissionDate: '2025-07-20',
      dischargeDate: '2025-08-15',
      diagnosis: '神经性呕吐伴电解质紊乱；性别烦躁',
      dischargeStatus: '症状缓解，自动要求出院',
      department: '消化内科',
    },
    {
      id: 'sample_lirenjie_3',
      source: 'sample',
      admissionDate: '2026-01-10',
      dischargeDate: '2026-02-05',
      diagnosis: '混合性痔疮伴肛裂出血；包皮过长',
      dischargeStatus: '治愈出院',
      department: '肛肠科',
    },
  ],
  patient_leiqiyuan: [
    {
      id: 'sample_leiqiyuan_1',
      source: 'sample',
      admissionDate: '2023-05-08',
      dischargeDate: '2023-05-15',
      diagnosis: '功能失调性子宫出血；多囊卵巢综合征',
      dischargeStatus: '好转出院',
      department: '妇科',
    },
    {
      id: 'sample_leiqiyuan_2',
      source: 'sample',
      admissionDate: '2025-11-20',
      dischargeDate: '2025-12-05',
      diagnosis: '重度抑郁发作伴精神病性症状',
      dischargeStatus: '病情稳定，转门诊治疗',
      department: '精神心理科',
    },
  ],
};

/**
 * 从 localStorage 中扫描同患者的所有入院记录，统计入院次数
 * 并返回既往入院史列表
 */
function getAdmissionHistoryFromLocal(patientId: string): PastAdmissionItem[] {
  const history: PastAdmissionItem[] = [];
  try {
    // 扫描所有以 emr_ 开头的 key，找同患者的入院/再入院记录
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;
      // 入院记录和再入院记录都计入
      if (!key.startsWith('emr_admission_note_') && !key.startsWith('emr_readmission_note_')) continue;
      if (!key.endsWith(`_${patientId}`)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const data = JSON.parse(raw);
      const content: string = data.content || '';
      // 从内容中提取诊断和日期（粗略）
      const diagnosisMatch = content.match(/【初步诊断】\n([\s\S]*?)(?=\n【|$)/);
      const diagnosis = diagnosisMatch
        ? diagnosisMatch[1].trim().split('\n').filter(Boolean).slice(0, 2).join('；')
        : '诊断不详';
      // 入院日期从 patient 上下文或保存时间推断
      const dateStr = data.savedAt ? new Date(data.savedAt).toISOString().slice(0, 10) : '';
      history.push({
        id: key,
        source: 'local',
        admissionDate: dateStr || '日期不详',
        diagnosis: diagnosis || '—',
        dischargeStatus: key.startsWith('emr_readmission_') ? '已出院' : '—',
      });
    }
  } catch {
    // ignore
  }
  return history.sort((a, b) => (a.admissionDate < b.admissionDate ? -1 : 1));
}

/**
 * 从后端 HIS 系统获取同患者的历史住院记录（多次入院）
 */
async function getAdmissionHistoryFromBackend(patientId: string): Promise<PastAdmissionItem[]> {
  try {
    // 通过 list inpatients 按 patientName 等查找近似记录，这里走 progress notes 作为参考
    const notes = await hisApi.listProgressNotes(patientId);
    const admissionNotes = notes.filter((n) => n.noteType === 'admission');
    return admissionNotes.map((n, idx) => {
      // 从 content 中提取诊断
      const diagnosisMatch = n.content.match(/【初步诊断】\n([\s\S]*?)(?=\n【|$)/);
      const diagnosis = diagnosisMatch
        ? diagnosisMatch[1].trim().split('\n').filter(Boolean).slice(0, 2).join('；')
        : '诊断不详';
      return {
        id: `backend_${n.id ?? n.noteTime ?? idx}`,
        source: 'backend' as const,
        admissionDate: n.noteTime ? n.noteTime.slice(0, 10) : '—',
        diagnosis,
        dischargeStatus: '—',
      };
    });
  } catch (err) {
    logger.warn('从后端获取历史入院记录失败', err);
    return [];
  }
}

export default function EmrReadmissionPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [patient, setPatient] = useEmrPatient();
  const [showSeal, setShowSeal] = useState(false);
  const [admissionCount, setAdmissionCount] = useState(1);
  const [pastAdmissions, setPastAdmissions] = useState<PastAdmissionItem[]>([]);

  const STORAGE_KEY = 'emr_readmission_note';

  // 计算入院次数 + 加载既往入院史
  useEffect(() => {
    if (!patient) {
      setAdmissionCount(1);
      setPastAdmissions([]);
      return;
    }

    let cancelled = false;

    const loadHistory = async () => {
      // 先从 localStorage 统计
      const localHistory = getAdmissionHistoryFromLocal(patient.id);

      // 如果是住院患者，尝试从后端补充
      let backendHistory: PastAdmissionItem[] = [];
      if (patient.inpatientNo && patient.patientType !== '门诊') {
        try {
          backendHistory = await getAdmissionHistoryFromBackend(patient.id);
        } catch {
          backendHistory = [];
        }
      }

      if (cancelled) return;

      // 合并去重（按 admissionDate + diagnosis 粗略去重）
      const seen = new Set<string>();
      const merged: PastAdmissionItem[] = [];
      for (const item of [...backendHistory, ...localHistory]) {
        const key = `${item.admissionDate}_${item.diagnosis}`;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
      }
      merged.sort((a, b) => (a.admissionDate < b.admissionDate ? -1 : 1));

      // 如果后端和本地都没有数据，尝试用示例数据兜底（仅示例患者）
      let finalHistory = merged;
      if (merged.length === 0) {
        const sampleKey = SAMPLE_PATIENTS.find((p) => p.id === patient.id)?.id
          || SAMPLE_PATIENTS.find((p) => p.name === patient.name)?.id;
        if (sampleKey && SAMPLE_PAST_ADMISSIONS[sampleKey]) {
          finalHistory = SAMPLE_PAST_ADMISSIONS[sampleKey];
        }
      }

      setPastAdmissions(finalHistory);
      // 当前这一次是第 N 次 = 历史次数 + 1
      setAdmissionCount(finalHistory.length + 1);
    };

    loadHistory();
    return () => { cancelled = true; };
  }, [patient]);

  // 切换患者时从 localStorage 加载
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setIsEditing(false);
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      let loadedContent = '';
      let loadedSigningDoctor = '';
      let loadedStatus: 'draft' | 'pending-review' | 'completed' = 'draft';
      let hasLocal = false;

      try {
        const key = `${STORAGE_KEY}_${patient.id}`;
        const saved = localStorage.getItem(key);
        if (saved) {
          const data = JSON.parse(saved);
          loadedContent = data.content || BLANK_READMISSION_TEMPLATE;
          loadedSigningDoctor = data.signingDoctor || '';
          loadedStatus = data.status || 'draft';
          hasLocal = true;
        }
      } catch {
        loadedContent = BLANK_READMISSION_TEMPLATE;
        loadedSigningDoctor = '';
        loadedStatus = 'draft';
      }

      if (!cancelled) {
        setContent(loadedContent || BLANK_READMISSION_TEMPLATE);
        setSigningDoctor(loadedSigningDoctor);
        setStatus(loadedStatus);
        setIsEditing(false);
      }

      // localStorage 为空时使用空白模板
      if (!hasLocal && !cancelled) {
        setContent(BLANK_READMISSION_TEMPLATE);
      }
    };

    loadData();
    return () => { cancelled = true; };
  }, [patient]);

  const handleDeleteAdmission = async (item: PastAdmissionItem) => {
    if (!window.confirm('确定删除这条入院记录吗？')) return;

    try {
      if (item.source === 'local') {
        // 直接删除 localStorage 中的原始记录
        localStorage.removeItem(item.id);
        // 同时尝试用 doc-storage 删除（如果是云端同步的记录）
        try {
          await deleteDocRecord(item.id);
        } catch {
          // 忽略 doc-storage 删除失败，因为 localStorage 已经处理
        }
      } else if (item.source === 'sample') {
        toast.info('示例数据不可删除');
        return;
      } else {
        toast.info('HIS 系统记录不可删除');
        return;
      }

      toast.success('入院记录已删除');

      // 刷新列表
      const localHistory = getAdmissionHistoryFromLocal(patient!.id);
      const seen = new Set<string>();
      const merged: PastAdmissionItem[] = [];
      for (const histItem of localHistory) {
        const key = `${histItem.admissionDate}_${histItem.diagnosis}`;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(histItem);
      }
      merged.sort((a, b) => (a.admissionDate < b.admissionDate ? -1 : 1));
      setPastAdmissions(merged);
      setAdmissionCount(merged.length + 1);
    } catch {
      toast.error('删除失败');
    }
  };

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({
        content,
        signingDoctor,
        status,
        savedAt: new Date().toISOString(),
      }));
      setIsEditing(false);
      toast.success('再次入院记录已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('再次入院记录已提交审核，状态：待质控');
  };

  const handleNewRecord = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    if (content && content !== BLANK_READMISSION_TEMPLATE && !window.confirm('当前记录内容将被清空，确定要新建空白记录吗？')) {
      return;
    }
    setContent(BLANK_READMISSION_TEMPLATE);
    setSigningDoctor('');
    setStatus('draft');
    setIsEditing(true);
    toast.info('已创建新的再次入院记录');
  };

  const buildPrintHtml = (): string => {
    const today = new Date().toLocaleDateString('zh-CN');
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const sealUrl = typeof window !== 'undefined'
      ? new URL(hospitalSeal, window.location.href).href
      : hospitalSeal;
    const signImgUrl = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    const ward = patient?.department ? deriveWardFromDept(patient.department) : '';
    const bedNo = patient?.bedNo || '';
    const patientNo = patient?.patientNo || '';
    const patientNoLabel = getPatientNoLabel(patientNo);
    const ordinal = admissionCount > 1 ? `第${admissionCount}次` : '再次';
    const titleText = `${ordinal}入院记录`;
    // 将标题拆成等宽字间距显示
    const titleChars = titleText.split('').join(' ');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>${titleText}</title>
<style>
  @page { size: A4 portrait; margin: 12mm 15mm 15mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { position: relative; padding-left: 38px; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1.5px solid #334155; min-height: 72px; }
  .print-vertical-hospital { position: absolute; left: 0; top: 0; height: 100%; display: flex; align-items: flex-start; gap: 4px; }
  .print-hospital-emblem { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; margin-top: 2px; }
  .print-hospital-vertical-text { display: flex; flex-direction: row; align-items: flex-start; gap: 3px; }
  .print-hv-cn { writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-family: "SimHei", "微软雅黑", sans-serif; font-size: 15px; font-weight: bold; color: #1a365d; letter-spacing: 3px; line-height: 1.2; text-orientation: upright; white-space: nowrap; }
  .print-hv-en { writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-family: Georgia, "Times New Roman", serif; font-size: 7px; color: #475569; letter-spacing: 1px; text-orientation: upright; line-height: 1.2; white-space: nowrap; }
  .print-title-main { text-align: center; font-family: "SimHei", "微软雅黑", sans-serif; font-size: 22px; font-weight: bold; color: #1e293b; letter-spacing: 6px; margin: 4px 0 6px 0; line-height: 1.3; }
  .print-patient-bar { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; color: #1e293b; padding: 4px 0; line-height: 1.6; }
  .print-patient-bar span { white-space: nowrap; }
  .print-page-no { position: absolute; top: 0; right: 0; font-size: 12px; color: #475569; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; padding-left: 38px; }
  .print-pre { white-space: pre-wrap; word-wrap: break-word; font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  .print-past-history { margin-bottom: 14px; }
  .print-past-history-title { font-weight: bold; margin-bottom: 6px; color: #1e293b; font-size: 14px; font-family: SimHei, 微软雅黑, sans-serif; }
  .print-past-table { width: 100%; border-collapse: collapse; font-size: 12.5px; border: 1px solid #334155; }
  .print-past-table th { border: 1px solid #334155; padding: 5px 6px; text-align: center; background: #f1f5f9; font-weight: bold; font-family: SimHei, 微软雅黑, sans-serif; color: #1e293b; }
  .print-past-table td { border: 1px solid #334155; padding: 5px 6px; vertical-align: top; color: #1e293b; }
  .print-past-table td.center { text-align: center; }
  .print-signature-block { margin-top: 30px; display: flex; justify-content: flex-end; padding-left: 38px; }
  .print-signature-inner { position: relative; display: flex; flex-direction: column; align-items: flex-end; }
  .print-sign-row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; border-bottom: 1px solid #334155; padding-bottom: 2px; min-width: 160px; }
  .print-sign-name { font-size: 13px; color: #1a202c; font-family: "SimSun", "宋体", serif; white-space: nowrap; flex-shrink: 0; }
  .print-sign-img { display: flex; align-items: center; justify-content: center; width: 90px; height: 26px; overflow: hidden; flex-shrink: 0; }
  .print-sign-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-sign-date { font-size: 12px; color: #64748b; text-align: right; margin-top: 3px; }
  .print-seal-stamp { position: absolute; right: -10px; bottom: -20px; width: 50mm; height: 50mm; z-index: 0; pointer-events: none; opacity: 0.85; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-vertical-hospital">
      <img src="${emblemUrl}" class="print-hospital-emblem" alt="院徽" />
      <div class="print-hospital-vertical-text">
        <div class="print-hv-cn">${hName}</div>
        <div class="print-hv-en">${hEn}</div>
      </div>
    </div>
    <div class="print-page-no">第 1 页</div>
    <h1 class="print-title-main">${titleChars}</h1>
    <div class="print-patient-bar">
      <span>姓名：${patient?.name || ''}　性别：${patient?.gender || ''}　年龄：${patient?.age || ''}岁　科别：${patient?.department || ''}</span>
      <span>床号：${bedNo || ''}　${patientNoLabel}：${patientNo || ''}　入院日期：${patient?.admissionDate || ''}</span>
    </div>
  </div>
  <div class="print-body">
    ${pastAdmissions.length > 0 ? `
      <div class="print-past-history">
        <div class="print-past-history-title">既往住院史（共 ${pastAdmissions.length} 次）</div>
        <table class="print-past-table">
          <thead>
            <tr>
              <th style="width:40px;">次数</th>
              <th style="width:80px;">入院日期</th>
              <th style="width:80px;">出院日期</th>
              <th>入院诊断</th>
              <th style="width:60px;">科室</th>
              <th style="width:70px;">出院情况</th>
            </tr>
          </thead>
          <tbody>
            ${pastAdmissions.map((item, idx) => `
            <tr>
              <td class="center">${idx + 1}</td>
              <td class="center">${item.admissionDate || '—'}</td>
              <td class="center">${item.dischargeDate || '—'}</td>
              <td>${item.diagnosis || '—'}</td>
              <td class="center">${item.department || '—'}</td>
              <td class="center">${item.dischargeStatus || '—'}</td>
            </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}
    <pre class="print-pre">${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-inner">
      <div class="print-sign-row">
        <span class="print-sign-name">${signingDoctor || ''}</span>
        <span class="print-sign-img">${signImgUrl ? `<img src="${signImgUrl}" alt="医师签名" />` : ''}</span>
      </div>
      <div class="print-sign-date">${today}</div>
      ${showSeal ? `<img src="${sealUrl}" class="print-seal-stamp" alt="医院公章" />` : ''}
    </div>
  </div>
</body></html>
    `;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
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
      setTimeout(() => { printWindow.print(); }, 200);
    };
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, {
            fileName: '再次入院记录',
          });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch(() => { document.body.removeChild(iframe); });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };

  const ordinal = admissionCount > 1 ? `第${admissionCount}次` : '再次';
  const pageTitle = `${ordinal}入院记录`;
  const titleDisplayChars = pageTitle.split('').join(' ');

  return (
    <div className="space-y-4">
      {/* 顶部信息栏 */}
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || '未选择'}
                  <span className="text-sm font-normal text-slate-500 ml-2">
                    {patient?.gender || '-'} · {patient?.age || '-'}岁
                  </span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3 flex-wrap">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{patient?.admissionDate || '-'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                  <span className="text-amber-600 font-medium">
                    <History className="w-3 h-3 inline mr-1" />本次为{ordinal}入院
                  </span>
                  {loadingBackend && <span className="text-blue-500">（加载中...）</span>}
                </div>
              </div>
            </div>
              <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="default"
                onClick={handleNewRecord}
                disabled={!patient}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <FilePlus className="w-4 h-4 mr-1" />
                新建记录
              </Button>
              <Button
                variant={showSeal ? 'default' : 'outline'}
                onClick={() => setShowSeal(!showSeal)}
                className={showSeal ? 'bg-red-600 hover:bg-red-700 text-white border-red-600' : 'border-red-300 text-red-600 hover:bg-red-50'}
                aria-label={showSeal ? '取消盖章' : '加盖院章'}
              >
                <Stamp className="w-4 h-4 mr-1" />
                {showSeal ? '已盖章' : '盖章'}
              </Button>
              <div className="w-px h-5 bg-slate-200" />
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                  patientType="inpatient"
                />
              </div>
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                {isEditing ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {isEditing ? '预览' : '编辑'}
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                打印
              </Button>
              <Button variant="outline" onClick={handleExportImage}>
                <ImageIcon className="w-4 h-4 mr-1" />
                导出图片
              </Button>
              {isEditing && (
                <Button variant="outline" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
                </Button>
              )}
              {status !== 'completed' && (
                <Button
                  variant="default"
                  onClick={handleSubmit}
                  disabled={status === 'pending-review'}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  {status === 'pending-review' ? '待质控中' : '提交审核'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 既往入院史展示 */}
      <Card className="print:hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <History className="w-4 h-4 text-amber-600" />
            既往入院史
            <span className="text-sm font-normal text-slate-500 ml-1">（共 {pastAdmissions.length} 次）</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pastAdmissions.length === 0 ? (
            <div className="text-sm text-slate-400 text-center py-8">
              <History className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p>暂无既往入院记录</p>
              <p className="text-xs mt-1">首次入院患者，无历史住院记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-slate-200 rounded-lg">
                <thead>
                  <tr className="bg-slate-50 text-slate-600">
                    <th className="py-2 px-3 text-center font-medium border-b border-slate-200 w-16">序号</th>
                    <th className="py-2 px-3 text-center font-medium border-b border-slate-200 w-28">入院日期</th>
                    <th className="py-2 px-3 text-center font-medium border-b border-slate-200 w-28">出院日期</th>
                    <th className="py-2 px-3 text-center font-medium border-b border-slate-200">入院诊断</th>
                    <th className="py-2 px-3 text-center font-medium border-b border-slate-200 w-24">科室</th>
                    <th className="py-2 px-3 text-center font-medium border-b border-slate-200 w-28">出院情况</th>
                    <th className="py-2 px-3 text-center font-medium border-b border-slate-200 w-20">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pastAdmissions.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 border-b border-slate-100 last:border-b-0">
                      <td className="py-2 px-3 text-slate-700 font-medium">第{idx + 1}次</td>
                      <td className="py-2 px-3 text-slate-700 font-mono text-xs">{item.admissionDate || '—'}</td>
                      <td className="py-2 px-3 text-slate-600 font-mono text-xs">{item.dischargeDate || '—'}</td>
                      <td className="py-2 px-3 text-slate-700 leading-relaxed">{item.diagnosis || '—'}</td>
                      <td className="py-2 px-3 text-slate-600">{item.department || '—'}</td>
                      <td className="py-2 px-3">
                        {item.dischargeStatus ? (
                          <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs">
                            {item.dischargeStatus}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="py-2 px-3">
                        {item.source === 'local' ? (
                          <button
                            onClick={() => handleDeleteAdmission(item)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors"
                            aria-label="删除入院记录"
                            title="删除此记录"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 再次入院记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            {pageTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* A4 表头：左侧竖排院名 + 院徽，中间标题，右侧患者信息+页码 */}
            <div className="relative pl-12 pb-4 mb-6 border-b-2 border-slate-700">
              <div className="absolute left-0 top-0 bottom-0 flex items-start gap-2">
                <Image
                  src={nailongEmblem}
                  alt="院徽"
                  className="rounded-full object-cover"
                  style={{ width: '36px', height: '36px' }}
                />
                <div className="flex items-start gap-1" style={{ height: '100%' }}>
                  <span
                    style={{
                      writingMode: 'vertical-rl',
                      WebkitWritingMode: 'vertical-rl',
                      textOrientation: 'upright',
                      fontFamily: 'SimHei, 微软雅黑, sans-serif',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      color: '#1a365d',
                      letterSpacing: '3px',
                      lineHeight: 1.2,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {hospitalName || HOSPITAL_NAME}
                  </span>
                  <span
                    style={{
                      writingMode: 'vertical-rl',
                      WebkitWritingMode: 'vertical-rl',
                      textOrientation: 'upright',
                      fontFamily: 'Georgia, Times New Roman, serif',
                      fontSize: '7.5px',
                      color: '#475569',
                      letterSpacing: '1px',
                      lineHeight: 1.2,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {hospitalEnName || HOSPITAL_EN}
                  </span>
                </div>
              </div>
              <div className="absolute right-0 top-0 text-xs text-slate-500">第 1 页</div>
              <h2 className="text-center text-3xl font-bold text-slate-800 tracking-[0.3em] mb-4" style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif' }}>
                {titleDisplayChars}
              </h2>
              <div className="flex justify-between text-sm text-slate-700 pt-1">
                <span>姓名：{patient?.name || '＿＿＿'}　性别：{patient?.gender || '＿＿＿'}　年龄：{patient?.age ? `${patient.age}岁` : '＿＿＿'}　科别：{patient?.department || '＿＿＿'}</span>
                <span>床号：{patient?.bedNo || '＿＿＿'}　{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '＿＿＿'}　入院日期：{patient?.admissionDate || '＿＿＿'}</span>
              </div>
            </div>

            {/* A4 预览中的既往入院史表格（预览/打印一致） */}
            {pastAdmissions.length > 0 && (
              <div className="mb-4 print:block">
                <div className="text-sm font-bold text-slate-800 mb-2" style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif' }}>
                  既往住院史（共 {pastAdmissions.length} 次）
                </div>
                <table className="w-full text-xs border border-slate-400" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr className="bg-slate-100" style={{ fontFamily: 'SimHei, 微软雅黑, sans-serif' }}>
                      <th className="border border-slate-400 py-1.5 px-2 text-center font-medium w-12">次数</th>
                      <th className="border border-slate-400 py-1.5 px-2 text-center font-medium w-24">入院日期</th>
                      <th className="border border-slate-400 py-1.5 px-2 text-center font-medium w-24">出院日期</th>
                      <th className="border border-slate-400 py-1.5 px-2 text-center font-medium">入院诊断</th>
                      <th className="border border-slate-400 py-1.5 px-2 text-center font-medium w-20">科室</th>
                      <th className="border border-slate-400 py-1.5 px-2 text-center font-medium w-24">出院情况</th>
                    </tr>
                  </thead>
                  <tbody style={{ fontFamily: 'SimSun, 宋体, serif' }}>
                    {pastAdmissions.map((item, idx) => (
                      <tr key={idx}>
                        <td className="border border-slate-400 py-1.5 px-2 text-center">{idx + 1}</td>
                        <td className="border border-slate-400 py-1.5 px-2 text-center">{item.admissionDate || '—'}</td>
                        <td className="border border-slate-400 py-1.5 px-2 text-center">{item.dischargeDate || '—'}</td>
                        <td className="border border-slate-400 py-1.5 px-2">{item.diagnosis || '—'}</td>
                        <td className="border border-slate-400 py-1.5 px-2 text-center">{item.department || '—'}</td>
                        <td className="border border-slate-400 py-1.5 px-2 text-center">{item.dischargeStatus || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {isEditing ? (
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[500px] text-sm whitespace-pre-wrap font-sans leading-relaxed"
              />
            ) : (
              <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-sans">
                {content}
              </pre>
            )}

            {/* 签名区：左打印体姓名 + 右电子签名图 + 下日期（湘雅二范本） */}
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="flex flex-col items-end relative pr-4 pb-[30mm]">
                <div className="flex items-center gap-3 border-b border-slate-500 pb-0.5 mb-1" style={{ minWidth: '180px' }}>
                  <span className="text-sm font-medium text-slate-700 flex-shrink-0">{signingDoctor || ''}</span>
                  {signingDoctor && (
                    <div className="overflow-hidden flex-shrink-0" style={{ width: '120px', height: '28px' }}>
                      <Image
                        src={getSignatureByName(signingDoctor, 'doctor')}
                        alt="医师签名"
                        className="w-full h-full object-contain opacity-85"
                        style={{ backgroundColor: 'transparent' }}
                      />
                    </div>
                  )}
                  {!signingDoctor && (
                    <SignatureSelect
                      role="doctor"
                      value={signingDoctor || undefined}
                      label="医师签名"
                      editable
                      variant="text"
                      onSelect={(doc) => {
                        setSigningDoctor(doc.name);
                        toast.success('医师签名成功');
                      }}
                      onRevoke={() => {
                        setSigningDoctor('');
                        toast.info('已撤销医师签名');
                      }}
                    />
                  )}
                </div>
                <div className="text-sm text-slate-600 relative z-10">
                  {new Date().toLocaleDateString('zh-CN')}
                </div>
                {showSeal && (
                  <Image
                    src={hospitalSeal}
                    alt="医院公章"
                    style={{
                      position: 'absolute',
                      right: 0,
                      bottom: 0,
                      width: '50mm',
                      height: '50mm',
                      zIndex: 0,
                      pointerEvents: 'none',
                      opacity: 0.85,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
