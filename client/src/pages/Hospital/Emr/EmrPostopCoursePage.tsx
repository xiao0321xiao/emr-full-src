import { useState, useEffect, useRef } from 'react';
import { formatPatientLine, getPatientNoLabel } from '@client/src/utils/patient-info';
import { saveDocRecord, createNewRecord, getDocHistory } from '@client/src/utils/doc-storage';
import type { DocRecord, DocRecordStatus } from '@shared/api.interface';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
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

const BLANK_POSTOP_COURSE_TEMPLATE = `【一般项目】
姓名：   性别：   年龄：   科别：   床号：
住院号：         手术名称：
手术日期：  年  月  日  时  分
记录时间：  年  月  日  时  分

【术前诊断】
1.
2.

【术中诊断】
1.
2.

【手术名称】

【麻醉方式】

【手术简要经过】
1. 手术体位：
2. 手术切口：
3. 手术步骤简要：
4. 术中出血情况：
5. 术中输血情况：
6. 术中补液：
7. 标本处理：
8. 引流管放置：
9. 手术是否顺利：

【术后处理措施】
1. 术后监测：
2. 抗感染：
3. 止血：
4. 补液：
5. 营养支持：
6. 镇痛：
7. 其他：

【术后应当特别注意观察的事项】
1. 生命体征观察：
2. 出血情况观察：
3. 引流管观察：
4. 切口观察：
5. 并发症预防：
6. 复查项目：
`;

export default function EmrPostopCoursePage() {
  const { hospitalName, hospitalEnName } = useHospitalName();

  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'view'>('edit');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<DocRecordStatus>('draft');
  const [signingDoctor, setSigningDoctor] = useState('');
  const [patient, setPatient] = useEmrPatientSafe();
  const [record, setRecord] = useState<DocRecord | null>(null);
  const isMountedRef = useRef(true);

  const POSTOP_DOC_ID = 26;
  const POSTOP_DOC_NAME = '术后首次病程记录';

  const STATUS_LEVELS: Record<DocRecordStatus, number> = {
    draft: 0,
    saved: 1,
    pending_review: 2,
    qc_pending: 3,
    qc_done: 4,
  };

  // 切换患者时从后端 + localStorage 加载记录
  useEffect(() => {
    isMountedRef.current = true;
    if (!patient) {
      setContent('');
      setSigningDoctor('');
      setIsEditing(false);
      setStatus('draft');
      setRecord(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const history = await getDocHistory(POSTOP_DOC_ID, patient.id);
        if (cancelled || !isMountedRef.current) return;
        if (history.length > 0) {
          const latest = history[0];
          setRecord(latest);
          const contentVal = latest.formData.content;
          setContent(
            Array.isArray(contentVal)
              ? contentVal.join('\n') || BLANK_POSTOP_COURSE_TEMPLATE
              : contentVal || BLANK_POSTOP_COURSE_TEMPLATE
          );
          setSigningDoctor(latest.doctorName || '');
          setStatus(latest.status);
        } else {
          setRecord(null);
          setContent(BLANK_POSTOP_COURSE_TEMPLATE);
          setSigningDoctor('');
          setStatus('draft');
        }
        setIsEditing(false);
      } catch {
        if (cancelled || !isMountedRef.current) return;
        setContent(BLANK_POSTOP_COURSE_TEMPLATE);
        setSigningDoctor('');
        setStatus('draft');
        setRecord(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [patient]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const buildRecordToSave = (targetStatus: DocRecordStatus): DocRecord => {
    const currentLevel = record ? STATUS_LEVELS[record.status] : 0;
    const targetLevel = STATUS_LEVELS[targetStatus];
    const finalStatus: DocRecordStatus =
      targetLevel > currentLevel ? targetStatus : (record?.status ?? 'draft');

    const base: DocRecord = record ?? createNewRecord(POSTOP_DOC_ID, POSTOP_DOC_NAME);
    const toSave: DocRecord = {
      ...base,
      docName: POSTOP_DOC_NAME,
      patientId: patient?.id ?? '',
      patientName: patient?.name ?? '',
      formData: {
        ...base.formData,
        content,
      },
      doctorName: signingDoctor || undefined,
      doctorSigned: !!signingDoctor,
      status: finalStatus,
    };
    // 提交审核/质控时，同步设置 qcStatus 为 pending
    if (finalStatus === 'pending_review' || finalStatus === 'qc_pending') {
      toSave.qcStatus = 'pending';
    }
    return toSave;
  };

  const handleSave = async (targetStatus: DocRecordStatus = 'saved') => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    const toSave = buildRecordToSave(targetStatus);
    const msgMap: Record<DocRecordStatus, string> = {
      draft: '已保存为草稿',
      saved: '术后首次病程记录已保存',
      pending_review: '术后首次病程记录已提交审核，状态：待质控',
      qc_pending: '已提交质控',
      qc_done: '已质控',
    };
    try {
      const saved = await saveDocRecord(toSave);
      if (!isMountedRef.current) return;
      setRecord(saved);
      setStatus(saved.status);
      setIsEditing(false);
      toast.success(msgMap[saved.status] || '已保存');
    } catch (err) {
      if (!isMountedRef.current) return;
      const errMsg = err instanceof Error ? err.message : '保存失败，请稍后重试';
      toast.error(errMsg);
      logger.error('保存术后首次病程记录失败', err);
    }
  };

  const handleSubmit = async () => {
    if (!patient) {
      toast.error('请先选择患者');
      return;
    }
    // 先保存内容，再推进状态到 pending_review
    await handleSave('pending_review');
  };

  const buildPrintHtml = (): string => {
    const dateStr = new Date().toLocaleDateString('zh-CN');
    const emblemUrl = new URL(nailongEmblem, window.location.href).href;
    const signImg = signingDoctor
      ? getSignatureByName(signingDoctor, 'doctor')
      : '';
    return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>术后首次病程记录</title>
<style>
@page { size: A4 portrait; margin: 15mm; }
body { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #000; margin: 0; padding: 0; }
.print-header { position: relative; display: flex; align-items: center; justify-content: center; padding-bottom: 12px; margin-bottom: 20px; border-bottom: 2px solid #334155; }
.print-emblem-col { display: flex; align-items: center; gap: 12px; }
.print-emblem { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.print-hospital-name { font-size: 26px; font-weight: bold; color: #1a365d; line-height: 1.2; }
.print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.22em; margin-top: 2px; font-family: Georgia, serif; text-align: justify; text-align-last: justify; }
.print-body { font-size: 14px; line-height: 1.8; color: #1a202c; }
.print-pre { font-family: "SimSun", "宋体", serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; }
${EMR_SECTION_TITLE_CSS}
.print-signature-block { margin-top: 40px; padding-top: 16px; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; position: relative; padding-right: 10mm; padding-bottom: 30mm; }
.print-signature-row { display: flex; align-items: flex-end; gap: 10px; position: relative; z-index: 1; }
.print-signature-label { font-size: 14px; color: #475569; white-space: nowrap; }
.print-signature-img { min-width: 180px; border-bottom: none; padding-bottom: 4px; height: 44px; display: flex; justify-content: flex-end; align-items: flex-end; overflow: hidden; }
.print-signature-img img { width: 100%; height: 100%; object-fit: contain; }
.print-signature-value { min-width: 180px; border-bottom: none; padding-bottom: 4px; font-size: 14px; text-align: right; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
img { max-width: 100%; }
</style></head><body>
<div class="a4-page">
  <div class="print-header">
    <div class="print-emblem-col">
      <img src="${emblemUrl}" class="print-emblem" alt="院徽" />
      <div>
        <div class="print-hospital-name">${hospitalName}</div>
        <div class="print-hospital-en">${hospitalEnName}</div>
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
  ${buildBilingualTitleHtml('术后首次病程记录', SECTION_EN_MAP['术后首次病程记录'] || '', 1)}
  <div class="print-body">
    <div class="print-pre">${renderEmrSectionsHtml(content)}</div>
  </div>
  <div class="print-signature-block">
    <div class="print-signature-row">
      <span class="print-signature-label">医师签名：</span>
      <span class="print-signature-img">${signImg ? `<img src="${signImg}" alt="医师签名" />` : ''}</span>
    </div>
    <div class="print-signature-row">
      <span class="print-signature-label">日　　期：</span>
      <span class="print-signature-value">${dateStr}</span>
    </div>
  </div>
</div>
</body></html>`;
  };

  const handlePrint = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    printDocument(buildPrintHtml(), '术后病程记录');
  };

  const handleExportImage = () => {
    if (!patient) {
      toast.info('请先选择患者');
      return;
    }
    const dateStr = new Date().toISOString().slice(0, 10);
    const fileName = `${patient?.name || '患者'}_术后首次病程记录_${dateStr}`;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    iframe.onload = () => {
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open();
      doc.write(buildPrintHtml());
      doc.close();
      setTimeout(() => {
        const body = doc.body;
        import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
          exportA4PagedImages(body, { fileName }).then(() => {
            if (iframe.parentNode) document.body.removeChild(iframe);
          }).catch((err: unknown) => {
            logger.error('导出图片失败', err);
            toast.error('导出图片失败，请稍后重试');
            if (iframe.parentNode) document.body.removeChild(iframe);
          });
        }).catch((err: unknown) => {
          logger.error('导出图片失败', err);
          toast.error('导出图片失败，请稍后重试');
          if (iframe.parentNode) document.body.removeChild(iframe);
        });
      }, 300);
    };
    document.body.appendChild(iframe);
  };

  const printDate = new Date().toLocaleDateString('zh-CN');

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
                  <span><BedDouble className="w-3 h-3 inline mr-1" />{patient?.bedNo || '-'} 床</span>
                  <span><Calendar className="w-3 h-3 inline mr-1" />入院：{formatDateTime(patient?.admissionDate)}</span>
                  <span>{getPatientNoLabel(patient?.patientNo || '')}：{patient?.patientNo || '-'}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap justify-end items-center gap-2">
              <div className="w-56 shrink-0">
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
              <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'edit' ? 'view' : 'edit')}>
                {viewMode === 'edit' ? <Eye className="w-4 h-4 mr-1" /> : <Edit3 className="w-4 h-4 mr-1" />}
                {viewMode === 'edit' ? '查看' : '预览'}
              </Button>
              {status !== 'qc_done' && (
                <Button
                  variant="default"
                  onClick={handleSubmit}
                  disabled={status === 'pending_review' || status === 'qc_pending'}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  {status === 'pending_review' || status === 'qc_pending' ? '待质控中' : '提交审核'}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 术后首次病程记录内容 */}
      <Card>
        <CardHeader className="pb-2 print:hidden">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            术后首次病程记录
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === 'view' ? (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8" style={{ minHeight: '800px' }}>
              <div dangerouslySetInnerHTML={{ __html: buildPrintHtml().replace(/<!DOCTYPE html><html><head>[\s\S]*?<\/head><body>/, '').replace(/<\/body><\/html>$/, '') }} />
            </div>
          ) : (
          <div data-print-content className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-lg p-8 print:border-0 print:shadow-none">
            {/* 打印抬头 */}
            <div className="hidden print:flex items-center justify-between pb-4 mb-4 border-b-2 border-slate-800">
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
                <div className="emr-patient-bar text-right text-xs text-slate-600">
                  <div className="emr-patient-row" style={{ justifyContent: 'flex-end' }}>
                    <span>姓名：{patient?.name || ''}</span>
                    <span>性别：{patient?.gender || ''}</span>
                    <span>年龄：{patient?.age || ''}岁</span>
                  </div>
                  <div className="emr-patient-row" style={{ justifyContent: 'flex-end' }}>
                    <span>{formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</span>
                  </div>
                </div>
            </div>
            <BilingualTitle level={1} cn="术后首次病程记录" />
            <div
              className="text-sm text-slate-700 leading-relaxed font-sans"
              style={{ fontFamily: 'SimSun, 宋体, serif' }}
              dangerouslySetInnerHTML={{ __html: renderEmrSectionsHtml(content) }}
            />
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <div className="text-right relative">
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
          )}
        </CardContent>
      </Card>

      {/* 编辑弹窗（A4 纸张样式） */}
      <A4DocumentDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        title="编辑术后首次病程记录"
        showToolbar={true}
        onSave={() => handleSave('saved')}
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
            <Button variant="default" onClick={() => handleSave('saved')}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </>
        }
      >
        <div style={{ fontFamily: 'SimSun, 宋体, serif', fontSize: '14px', lineHeight: 1.8, color: '#000' }}>
          {/* 文书标题 */}
          <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '18px', marginBottom: '20px' }}>
            术后首次病程记录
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
              placeholder="请输入术后首次病程记录内容..."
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

      {/* 打印专用DOM */}
      <div id="print-content" className="hidden">
        <div className="print-page">
          {/* 医院抬头 */}
          <div className="print-header">
            <div className="flex items-center gap-3">
              <Image src={nailongEmblem} alt="医院院徽" className="print-logo rounded-full object-cover" />
              <div>
                 <div className="print-hospital-name">奶龙国第一人民医院</div>
                 <div className="print-hospital-en">THE FIRST PEOPLE'S HOSPITAL OF NAILONG</div>
              </div>
            </div>
            <div className="emr-patient-bar text-right">
              <div className="emr-patient-row" style={{ justifyContent: 'flex-end', gap: '12px' }}>
                <span>姓名：{patient?.name || ''}</span>
                <span>性别：{patient?.gender || ''}</span>
                <span>年龄：{patient?.age || ''}岁</span>
              </div>
              <div className="emr-patient-row" style={{ justifyContent: 'flex-end' }}>
                <span>{formatPatientLine({ department: patient?.department, bedNo: patient?.bedNo, patientNo: patient?.patientNo })}</span>
              </div>
            </div>
          </div>

          {/* 文书标题 */}
          <div dangerouslySetInnerHTML={{ __html: buildBilingualTitleHtml('术后首次病程记录', SECTION_EN_MAP['术后首次病程记录'] || '', 1) }} />

          {/* 正文内容 */}
          <div className="print-body">
            <div
              className="print-pre"
              dangerouslySetInnerHTML={{ __html: renderEmrSectionsHtml(content) }}
            />
          </div>

          {/* 签名区 */}
          <div className="print-signature-block">
            <div className="print-signature-row">
              <div className="print-signature-label">医师签名：</div>
              <div className="print-signature-img">
                {signingDoctor && (
                  <Image
                    src={getSignatureByName(signingDoctor, 'doctor')}
                    alt="医师签名"
                    style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', backgroundColor: 'transparent' }}
                  />
                )}
              </div>
            </div>
            <div className="print-signature-row print-seal-row">
              <div className="print-signature-label">日　　期：</div>
              <div className="print-signature-value print-seal-date-value">{printDate}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-content,
          #print-content * {
            visibility: visible !important;
          }
          #print-content {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-page {
            width: 100%;
            min-height: 100vh;
            background: #fff !important;
            padding: 20mm 18mm;
            box-sizing: border-box;
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif;
            color: #1a202c;
          }
          .print-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding-bottom: 12px !important;
            margin-bottom: 20px !important;
            border-bottom: 2px solid #334155 !important;
          }
          .print-logo {
            width: 48px !important;
            height: 48px !important;
            border-radius: 50% !important;
            object-fit: cover !important;
          }
           .print-hospital-name {
             font-size: 26px !important;
             font-weight: bold !important;
             color: #1a365d !important;
             line-height: 1.2 !important;
           }
           .print-hospital-en {
              font-size: 10px !important;
             color: #64748b !important;
             letter-spacing: 0.22em !important;
             margin-top: 2px !important;
             font-family: Georgia, serif !important;
             text-align: justify !important;
             text-align-last: justify !important;
           }
          .print-body {
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
          }
          .print-pre {
            font-family: "SimSun", "宋体", "SimHei", Georgia, serif !important;
            font-size: 14px !important;
            line-height: 1.8 !important;
            color: #1a202c !important;
            margin: 0 !important;
          }
          .emr-section-title { margin: 12px 0 6px !important; }
          .emr-section-title-cn { font-size: 15.4px !important; font-weight: bold !important; color: #1a202c !important; line-height: 1.4 !important; }
          .emr-section-title-en { font-size: 11.5px !important; font-weight: 500 !important; color: #475569 !important; letter-spacing: 0.12em !important; line-height: 1.4 !important; margin-top: 1px !important; text-transform: uppercase !important; }
          .emr-paragraph { margin: 0 !important; font-size: 14px !important; line-height: 1.8 !important; color: #1a202c !important; white-space: normal !important; }
          .emr-bilingual-title { text-align: left !important; }
          .emr-bilingual-title-cn { color: #1a202c !important; white-space: nowrap !important; }
          .emr-bilingual-title-en { color: #475569 !important; white-space: nowrap !important; font-style: normal !important; text-transform: uppercase !important; }
          .emr-patient-bar { margin-top: 8px !important; margin-bottom: 8px !important; font-size: 12px !important; color: #475569 !important; }
          .emr-patient-bar .emr-patient-row { display: flex !important; justify-content: space-between !important; align-items: center !important; width: 100% !important; line-height: 1.7 !important; gap: 12px !important; flex-wrap: nowrap !important; }
          .emr-patient-bar .emr-patient-row + .emr-patient-row { margin-top: 8px !important; }
          .emr-patient-bar span { white-space: nowrap !important; }
          .print-signature-block {
            margin-top: 40px !important;
            padding-top: 16px !important;
            display: flex !important;
            justify-content: flex-end !important;
            gap: 40px !important;
            padding-right: 10mm !important;
            padding-bottom: 30mm !important;
            position: relative !important;
          }
          .print-signature-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
            margin-bottom: 8px !important;
          }
          .print-signature-label {
            font-size: 14px !important;
            color: #475569 !important;
            white-space: nowrap !important;
          }
          .print-signature-img {
            min-width: 180px !important; border-bottom: none !important;
            padding-bottom: 4px !important; display: flex !important; justify-content: flex-end !important;
            height: 44px !important; align-items: flex-end !important; overflow: hidden !important;
          }
          .print-signature-value {
            min-width: 180px !important;
            border-bottom: none !important;
            padding-bottom: 4px !important;
            font-size: 14px !important;
            text-align: right !important;
          }
          .print-seal-row {
            position: relative !important;
            overflow: visible !important;
          }
          .print-seal-date-value {
            position: relative !important;
            z-index: 1 !important;
          }
          .print-signature-block {
            padding-right: 10mm !important;
            padding-bottom: 30mm !important;
          }
          body {
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait !important;
            margin: 0 !important;
          }
          img {
            max-width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
