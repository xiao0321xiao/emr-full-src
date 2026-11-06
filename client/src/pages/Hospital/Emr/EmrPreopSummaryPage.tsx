import { useState, useEffect } from 'react';
import { formatPatientLine, getPatientNoLabel, deriveWardFromDept } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  FileText,
  User,
  BedDouble,
  Calendar,
  Save,
  CheckCircle,
  Printer,
  Edit3,
  Eye,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { SignatureSelect } from '@client/src/components/SignatureSelect';
import A4DocumentDialog from '@client/src/components/A4DocumentDialog';
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { printDocument } from './utils/print-utils';
import {
  renderEmrSectionsHtml,
  EMR_SECTION_TITLE_CSS,
  BilingualTitle,
  buildBilingualTitleHtml,
  SECTION_EN_MAP,
} from './utils/section-titles';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import { formatDateTime } from './components/EmrDocumentHeader';
import { logger } from '@lark-apaas/client-toolkit/logger';

const BLANK_PREOP_SUMMARY_TEMPLATE = `【一般项目】
姓名：   性别：   年龄：   科别：   床号：
住院号：         术前诊断：

【简要病情】

【术前诊断】
1.
2.

【诊断依据】

【手术指征】

【拟施行手术】
手术名称：
手术方式：
手术日期：
麻醉方式：

【术前准备情况】
1. 术前检查完成情况：
2. 术前讨论情况：
3. 患者及家属知情同意情况：
4. 备血：
5. 术前用药：
6. 皮肤准备：
7. 肠道准备：
8. 其他：

【手术风险评估】
ASA 分级：
手术部位感染风险：
其他：

【注意事项】
术中注意事项：
术后注意事项：

【手术者术前查看患者情况】
`;

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

export default function EmrPreopSummaryPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();

  const STORAGE_KEY = 'emr_preop_summary';

  // 切换患者时从 localStorage 加载
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setIsEditing(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const data = JSON.parse(saved);
        setContent(data.content || BLANK_PREOP_SUMMARY_TEMPLATE);
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
      } else {
        setContent(BLANK_PREOP_SUMMARY_TEMPLATE);
        setSigningDoctor('');
        setStatus('draft');
      }
      setIsEditing(false);
    } catch {
      setContent(BLANK_PREOP_SUMMARY_TEMPLATE);
      setSigningDoctor('');
      setStatus('draft');
    }
  }, [patient]);

  const handleSave = () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      localStorage.setItem(key, JSON.stringify({ content, signingDoctor, status }));
      setIsEditing(false);
      toast.success('术前小结已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('术前小结已提交审核，状态：待质控');
  };

  const buildPrintHtml = (): string => {
    const today = new Date().toLocaleDateString('zh-CN');
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl = typeof window !== 'undefined'
      ? new URL(nailongEmblem, window.location.href).href
      : nailongEmblem;
    const signImgUrl = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>术前小结</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { position: relative; display: flex; align-items: center; justify-content: center; padding-bottom: 12px; margin-bottom: 20px; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  ${EMR_SECTION_TITLE_CSS}
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; gap: 40px; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 10px; margin-bottom: 8px; }
  .print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
  .print-signature-img { min-width: 180px; border-bottom: none; padding-bottom: 4px; display: flex; justify-content: flex-end; height: 44px; align-items: flex-end; overflow: hidden; }
  .print-signature-img img { width: 100%; height: 100%; object-fit: contain; background: transparent; }
  .print-signature-value { min-width: 180px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
  .print-seal-row { position: relative; overflow: visible; padding-right: 10mm; padding-bottom: 30mm; }
  .print-seal-date-value { position: relative; z-index: 1; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="print-header">
    <div class="print-logo-wrap">
      <img src="${emblemUrl}" class="print-logo" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hName}</div>
        <div class="print-hospital-en">${hEn}</div>
      </div>
    </div>
    <div class="emr-patient-bar" style="position:absolute;right:0;bottom:0;left:0;">
      <div class="emr-patient-row" style="justify-content:flex-end;flex-wrap:wrap;gap:10px 18px;margin-bottom:2px;">
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">姓名</span><span style="display:inline-block;min-width:60px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${patient?.name || ''}</span></span>
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">性别</span><span style="display:inline-block;min-width:40px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${patient?.gender || ''}</span></span>
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">年龄</span><span style="display:inline-block;min-width:40px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${patient?.age || ''}岁</span></span>
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">科别</span><span style="display:inline-block;min-width:80px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${patient?.department || ''}</span></span>
      </div>
      <div class="emr-patient-row" style="justify-content:flex-end;flex-wrap:wrap;gap:10px 18px;">
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">病区</span><span style="display:inline-block;min-width:80px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${(patient?.ward || deriveWardFromDept(patient?.department || '')) || ''}</span></span>
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">床号</span><span style="display:inline-block;min-width:40px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${patient?.bedNo || ''}</span></span>
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">${getPatientNoLabel(patient?.patientNo || '')}</span><span style="display:inline-block;min-width:100px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${patient?.patientNo || ''}</span></span>
        <span style="display:inline-flex;align-items:flex-end;gap:2px;"><span style="display:inline-block;width:5em;text-align:justify;text-align-last:justify;font-size:12px;">入院日期</span><span style="display:inline-block;min-width:100px;border-bottom:1px solid #475569;padding:0 4px;font-size:12px;text-align:center;color:#1e293b;">${formatDateTime(patient?.admissionDate) || ''}</span></span>
      </div>
    </div>
  </div>
  ${buildBilingualTitleHtml('术前小结', SECTION_EN_MAP['术前小结'] || '', 1)}
  <div class="print-body">
    <div class="print-pre">${renderEmrSectionsHtml(content)}</div>
  </div>
  <div class="print-signature-block">
    <div>
      <div class="print-signature-row">
        <div class="print-signature-label">医师签名：</div>
        <div class="print-signature-img">${signImgUrl ? `<img src="${signImgUrl}" alt="医师签名" />` : ''}</div>
      </div>
      <div class="print-signature-row print-seal-row">
        <div class="print-signature-label">日　　期：</div>
        <div class="print-signature-value print-seal-date-value">${today}</div>
      </div>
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
    printDocument(buildPrintHtml(), '术前小结');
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

    const dateStr = new Date().toISOString().slice(0, 10);
    const fileName = `${patient?.name || '患者'}_术前小结_${dateStr}`;

    const doExport = () => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName });
        })
        .then(() => { document.body.removeChild(iframe); })
        .catch((err: unknown) => {
          logger.error('导出图片失败', err);
          toast.error('导出图片失败，请稍后重试');
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  };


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
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.ward || deriveWardFromDept(patient?.department || '') || '-'} · {patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate) || '-'}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <PatientSelect
                  value={patient?.id}
                  onChange={setPatient}
                  placeholder="选择患者"
                />
              </div>
              {status === 'draft' && (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit3 className="w-4 h-4 mr-1" />
                  编辑
                </Button>
              )}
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

      {/* 术前小结内容（A4 预览） */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            术 前 小 结
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* 打印抬头 */}
            <div className="hidden print:flex items-center justify-between pb-4 mb-4">
              <div className="flex items-center gap-3">
                <Image src={nailongEmblem} alt="医院院徽" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
              <div className="text-3xl font-bold text-slate-900">奶龙国第一人民医院</div>
                   <div
                     className="text-xs text-slate-600 mt-0.5"
                     style={{ letterSpacing: '0.22em', textAlign: 'justify', textAlignLast: 'justify', width: 'fit-content' }}
                   >
                      THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
                   </div>
                </div>
              </div>
                <div className="emr-patient-bar text-left text-xs text-slate-600">
                  <div className="emr-patient-row" style={{ justifyContent: 'flex-end', flexWrap: 'wrap', gap: '10px 18px' }}>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>姓名</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 60 }}>{patient?.name || ''}</span></span>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>性别</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 40 }}>{patient?.gender || ''}</span></span>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>年龄</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 40 }}>{patient?.age || ''}岁</span></span>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>科别</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 80 }}>{patient?.department || ''}</span></span>
                  </div>
                  <div className="emr-patient-row" style={{ justifyContent: 'flex-end', flexWrap: 'wrap', gap: '10px 18px' }}>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>病区</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 80 }}>{patient?.ward || deriveWardFromDept(patient?.department || '') || ''}</span></span>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>床号</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 40 }}>{patient?.bedNo || ''}</span></span>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>{getPatientNoLabel(patient?.patientNo || '')}</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 100 }}>{patient?.patientNo || ''}</span></span>
                    <span className="inline-flex items-end gap-0.5"><span className="inline-block" style={{ width: '5em', textAlign: 'justify', textAlignLast: 'justify' }}>入院日期</span><span className="inline-block border-b border-slate-500 px-1 text-slate-700 text-center" style={{ minWidth: 100 }}>{formatDateTime(patient?.admissionDate) || ''}</span></span>
                  </div>
                </div>
            </div>
            <BilingualTitle level={1} cn="术前小结" />
            <div
              className="text-sm text-slate-700 leading-relaxed font-sans"
              style={{ fontFamily: 'SimSun, 宋体, serif' }}
              dangerouslySetInnerHTML={{ __html: renderEmrSectionsHtml(content) }}
            />
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="text-right relative pr-4 pb-[30mm]">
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
                <div className="text-sm text-slate-600 mt-2 relative z-10">2024-01-10 11:30</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        title="编辑术前小结"
        showToolbar={true}
        onSave={handleSave}
        onPrint={handlePrint}
        onExportImage={handleExportImage}
        paperPadding="20mm 25mm"
        showPageNumber={false}
        showCloseButton={false}
        footerActions={
          <>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </>
        }
      >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#000' }}>
          {/* 文书标题 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '18px', marginBottom: '20px' }}>
            术前小结
          </div>

          {/* 患者信息栏 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patient?.name || '＿＿＿'}</span>
              <span>性别：{patient?.gender || '＿＿＿'}</span>
              <span>年龄：{patient?.age ? patient.age + '岁' : '＿＿＿'}</span>
              <span>科别：{patient?.department || '＿＿＿'}</span>
              <span>床号：{patient?.bedNo || '＿＿＿'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '＿＿＿'}</span>
              <span>入院日期：{formatDateTime(patient?.admissionDate) || '＿＿＿'}</span>
            </div>
          </div>

          {/* 正文编辑区 */}
          <div style={{ marginTop: '8px' }}>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请输入术前小结内容..."
              style={{
                width: '100%',
                minHeight: '520px',
                fontFamily: 'SimSun, 宋体, serif',
                fontSize: '14px',
                lineHeight: 1.8,
                color: '#000',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '8px 10px',
                resize: 'vertical',
                background: '#fff',
                whiteSpace: 'pre-wrap',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* 签名区 */}
          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                <span style={{ whiteSpace: 'nowrap' }}>医师签名：</span>
                <div style={{ width: '180px' }}>
                  <SignatureSelect
                    role="doctor"
                    value={signingDoctor || undefined}
                    label=""
                    editable
                    variant="button"
                    onSelect={(doc) => setSigningDoctor(doc.name)}
                    onRevoke={() => setSigningDoctor('')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </A4DocumentDialog>

    </div>
  );
}
