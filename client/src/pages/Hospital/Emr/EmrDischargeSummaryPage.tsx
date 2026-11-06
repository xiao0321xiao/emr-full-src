import { useState, useEffect } from 'react';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
import { toast } from 'sonner';
import {
  LogOut,
  Save,
  Printer,
  CheckCircle,
  Edit3,
  Eye,
  User,
  Calendar,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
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
import { showConfirm } from '@lark-apaas/client-toolkit';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Image } from '@client/src/components/ui/image';
import PatientSelect from '@client/src/components/PatientSelect';
import { type Patient } from '@client/src/data/patients';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { useEmrPatientSafe } from './EmrPatientContext';
import {
  EmrSignatureBlock,
  formatDateTime,
  getNowDateTimeString,
} from './components/EmrDocumentHeader';

const HOSPITAL_NAME = '奶龙国第一人民医院';
const HOSPITAL_EN = "THE FIRST PEOPLE'S HOSPITAL OF NAILONG";

export default function EmrDischargeSummaryPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending-review' | 'completed'>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();

  const STORAGE_KEY = 'emr_discharge_summary';

  // 切换患者时加载对应数据
  useEffect(() => {
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setStatus('draft');
      setIsEditing(false);
      return;
    }
    try {
      const key = `${STORAGE_KEY}_${patient.id}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        const data = JSON.parse(saved);
        setContent(data.content || '');
        setSigningDoctor(data.signingDoctor || '');
        setStatus(data.status || 'draft');
      } else {
        setContent('');
        setSigningDoctor('');
        setStatus('draft');
      }
      setIsEditing(false);
    } catch {
      setContent('');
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
      toast.success('出院小结已保存');
    } catch {
      toast.error('保存失败');
    }
  };

  const handleSubmit = () => {
    setStatus('pending-review');
    setIsEditing(false);
    toast.success('出院小结已提交审核');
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
<title>出院小结</title>
<style>
  @page { size: A4 portrait; margin: 15mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; }
  .print-header { position: relative; display: flex; align-items: center; justify-content: center; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; }
  .print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
  .print-pre { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
  ${EMR_SECTION_TITLE_CSS}
  .print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; justify-content: flex-end; }
  .print-signature-inner { display: inline-flex; flex-direction: column; align-items: stretch; min-width: 280px; }
  .print-signature-row { display: flex; align-items: flex-end; gap: 4px; margin-bottom: 0; }
  .print-signature-label { width: 84px; font-size: 14px; color: #1e293b; white-space: nowrap; flex-shrink: 0; padding-bottom: 2px; }
  .print-signature-line { flex: 1; min-width: 160px; display: flex; align-items: flex-end; justify-content: center; height: 40px; border-bottom: 1px solid #1e293b; padding-bottom: 2px; gap: 6px; }
  .print-signature-img { display: flex; justify-content: center; align-items: flex-end; height: 40px; overflow: hidden; flex-shrink: 0; }
  .print-signature-img img { max-width: 120px; max-height: 40px; width: auto; height: 100%; object-fit: contain; background: transparent; }
  .print-signature-date-row { display: flex; align-items: flex-end; gap: 4px; margin-top: 6px; }
  .print-date-label { width: 84px; font-size: 14px; color: #1e293b; white-space: nowrap; flex-shrink: 0; padding-bottom: 2px; }
  .print-date-val { flex: 1; min-width: 160px; border-bottom: 1px solid #1e293b; padding: 0 4px; padding-bottom: 2px; font-size: 14px; text-align: center; }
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
    <div class="emr-patient-bar" style="position:absolute;right:0;bottom:0;text-align:right;">
      <div class="emr-patient-row" style="justify-content:flex-end;gap:12px;">
        <span>姓名：${patient?.name || ''}</span>
        <span>性别：${patient?.gender || ''}</span>
        <span>年龄：${patient?.age || ''}岁</span>
      </div>
      <div class="emr-patient-row" style="justify-content:flex-end;">
        <span>${formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</span>
      </div>
    </div>
  </div>
  ${buildBilingualTitleHtml('出院小结', SECTION_EN_MAP['出院小结'] || '', 1)}
  <div class="print-body">
    <div class="print-pre">${renderEmrSectionsHtml(content)}</div>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-inner">
      <div class="print-signature-row">
        <div class="print-signature-label">医师签名：</div>
        <div class="print-signature-line">
          <div class="print-signature-img">${signImgUrl ? `<img src="${signImgUrl}" alt="医师签名" />` : ''}</div>
        </div>
      </div>
      <div class="print-signature-date-row">
        <div class="print-date-label">日　　期：</div>
        <div class="print-date-val">${today}</div>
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
    printDocument(buildPrintHtml(), '出院记录');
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
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `${patient?.name || '患者'}_出院小结_${dateStr}`;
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
      <Card className="print:hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                <LogOut className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">
                  {patient?.name || ''}
                  <span className="text-sm font-normal text-slate-500 ml-2">{patient?.gender || '-'} · {patient?.age || '-'}岁 · {patient?.department || '-'}</span>
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate)}</span>
                  <span><LogOut className="w-3 h-3 inline mr-1" />出院：-</span>
                  <span>住院天数：-天</span>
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
              <div className="w-44">
                <SignatureSelect
                  role="doctor"
                  value={signingDoctor || undefined}
                  label="医师签名"
                  editable
                  variant="button"
                  onSelect={(doc) => {
                    setSigningDoctor(doc.name);
                    toast.success('签名成功');
                  }}
                  onRevoke={() => {
                    setSigningDoctor('');
                    toast.info('已撤销签名');
                  }}
                />
              </div>
              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-0">
                出院小结
              </Badge>
              {status !== 'completed' && (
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
              {status !== 'completed' && (
                <Button
                  variant="default"
                  onClick={handleSubmit}
                  disabled={status === 'pending-review'}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  {status === 'pending-review' ? '待质控' : '提交审核'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600" />
            出 院 小 结
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* 打印抬头 */}
            <div className="hidden print:block pb-3 mb-3 border-b-2 border-slate-800">
              <div className="flex items-center justify-center gap-3 mb-3">
                <Image src={nailongEmblem} alt="医院院徽" style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', backgroundColor: 'transparent' }} />
                <div style={{ width: 216 }}>
                  <div style={{ fontSize: 26, fontWeight: 'bold', color: '#000', fontFamily: 'SimHei, 黑体, sans-serif', letterSpacing: '2px', lineHeight: 1.25, textAlign: 'justify', textAlignLast: 'justify', width: '100%' }}>奶龙国第一人民医院</div>
                  <div
                    style={{ fontSize: 12, color: '#333', marginTop: 3, fontFamily: 'Palatino, Palatino Linotype, Georgia, serif', fontStyle: 'italic', letterSpacing: '0.06em', lineHeight: 1.25, textAlign: 'justify', textAlignLast: 'justify', width: '100%' }}
                  >
                      THE FIRST PEOPLE&apos;S HOSPITAL OF NAILONG
                   </div>
                </div>
              </div>
                <div className="emr-patient-bar text-xs text-slate-700">
                  <div className="emr-patient-row" style={{ gap: '12px' }}>
                    <span>姓名：{patient?.name || ''}</span>
                    <span>性别：{patient?.gender || ''}</span>
                    <span>年龄：{patient?.age || ''}岁</span>
                    <span>科室：{patient?.department || ''}</span>
                    <span>入院：{formatDateTime(patient?.admissionDate)}</span>
                    <span>出院：-</span>
                  </div>
                  <div className="emr-patient-row" style={{ justifyContent: 'flex-end', gap: '12px' }}>
                    <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || ''}</span>
                    <span>住院天数：-天</span>
                  </div>
                </div>
            </div>
            <BilingualTitle level={1} cn="出院小结" />
            <div
              className="text-sm text-slate-700 leading-relaxed font-sans"
              style={{ fontFamily: 'SimSun, 宋体, serif' }}
              dangerouslySetInnerHTML={{ __html: renderEmrSectionsHtml(content) }}
            />
            <EmrSignatureBlock
              signingDoctor={signingDoctor}
              signatureImgSrc={
                signingDoctor
                  ? getSignatureByName(signingDoctor, 'doctor')
                  : undefined
              }
              dateValue={getNowDateTimeString()}
              editable={!signingDoctor}
            />
          </div>
        </CardContent>
      </Card>

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        title="编辑出院小结"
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
            出院小结
          </div>

          {/* 患者信息栏 */}
          <div style={{ fontSize: '13px', marginBottom: '16px', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
              <span>姓名：{patient?.name || '＿＿＿'}</span>
              <span>性别：{patient?.gender || '＿＿＿'}</span>
              <span>年龄：{patient?.age ? patient.age + '岁' : '＿＿＿'}</span>
              <span>科室：{patient?.department || '＿＿＿'}</span>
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
              placeholder="请输入出院小结内容..."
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
