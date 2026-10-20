import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Printer, Download, AlertTriangle } from 'lucide-react';
import html2canvas from 'html2canvas';
import { diseases } from '@client/src/data/encyclopedia';
import { medications } from '@client/src/data/medications';
import { getRecordById, type ClinicRecord } from '@client/src/data/clinic';
import { logger } from '@lark-apaas/client-toolkit/logger';

const ClinicRecordPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const recordRef = useRef<HTMLDivElement>(null);
  const [record, setRecord] = useState<ClinicRecord | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const r = getRecordById(id);
    if (!r) {
      setRecord(null);
      return;
    }
    setRecord(r);
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportImage = async () => {
    if (!recordRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(recordRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `病历单_${record?.recordNo || ''}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      logger.error('导出图片失败', String(e));
    } finally {
      setExporting(false);
    }
  };

  if (!record) {
    return (
      <div className="min-h-screen bg-[#fafbfc]">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-16 text-center">
          <p className="text-[#4a5568] text-base">未找到该病历</p>
          <button
            onClick={() => navigate('/clinic/my-records')}
            className="mt-4 text-[#2b6cb0] text-sm hover:underline"
          >
            返回我的病历
          </button>
        </div>
      </div>
    );
  }

  const getDiseaseName = (key: string): string => {
    return diseases[key]?.name || key;
  };

  const getDrugName = (key: string): string => {
    return medications[key]?.genericName || key;
  };

  const neuroPsychSummary = [
    ['意识', record.physicalExam.consciousness],
    ['定向力', record.physicalExam.orientation],
    ['感知觉', record.physicalExam.perception],
    ['思维', record.physicalExam.thinking],
    ['情感', record.physicalExam.emotion],
    ['认知功能', record.physicalExam.cognition],
    ['意志行为', record.physicalExam.behavior],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}：${v}`)
    .join('；');

  return (
    <div className="min-h-screen bg-[#e2e8f0] print:bg-white">
      {/* 顶部操作栏（打印时隐藏） */}
      <div className="bg-white border-b border-[#e2e8f0] sticky top-0 z-10 print:hidden">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 text-[#4a5568] hover:text-[#1a365d] transition-colors text-sm"
              aria-label="返回"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">返回</span>
            </button>
            <span className="text-sm text-[#718096]">
              病历号：{record.recordNo}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-[#2d3748] border border-[#cbd5e0] rounded-md hover:bg-[#f7fafc] transition-colors"
            >
              <Printer className="w-4 h-4" />
              打印
            </button>
            <button
              onClick={handleExportImage}
              disabled={exporting}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-[#2b6cb0] rounded-md hover:bg-[#2c5282] transition-colors disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {exporting ? '导出中...' : '导出图片'}
            </button>
          </div>
        </div>
      </div>

      {/* 免责提示（打印时隐藏） */}
      <div className="bg-[#fff5f5] border-b border-[#feb2b2] print:hidden">
        <div className="max-w-[960px] mx-auto px-4 md:px-6 py-2 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#c53030] flex-shrink-0" />
          <p className="text-xs text-[#742a2a]">
            <strong>重要提示：</strong>
            本病历为模拟生成，仅供娱乐，不构成真实诊疗建议
          </p>
        </div>
      </div>

      {/* A4 病历单 */}
      <main className="py-6 md:py-8 px-4 print:p-0 print:py-0">
        <div
          ref={recordRef}
          className="max-w-[210mm] mx-auto bg-white shadow-md print:shadow-none"
          style={{
            width: '100%',
            maxWidth: '210mm',
            minHeight: '297mm',
            aspectRatio: '210 / 297',
          }}
        >
          <div
            className="p-8 md:p-12 h-full"
            style={{
              fontFamily: '"SimSun", "宋体", "SimHei", Georgia, serif',
              color: '#1a202c',
              lineHeight: 1.8,
            }}
          >
            {/* 医院抬头 */}
            <div className="text-center mb-6 pb-4 border-b-2 border-[#1a365d]">
              <h1 className="text-2xl font-bold text-[#1a365d] tracking-[0.2em]">
                XX市精神卫生中心
              </h1>
              <p className="text-lg text-[#1a365d] mt-1">
                {record.department}门诊病历
              </p>
            </div>

            {/* 病历号和日期 */}
            <div className="flex justify-between items-center text-sm mb-4">
              <span>病历号：{record.recordNo}</span>
              <span>就诊日期：{record.visitDate}</span>
            </div>
            <div className="flex justify-between items-center text-sm mb-6 pb-4 border-b border-dashed border-[#cbd5e0]">
              <span>科别：{record.department}</span>
              <span>医师：____________</span>
            </div>

            {/* 患者基本信息 */}
            <div className="text-sm mb-6 space-y-1">
              <p>
                姓名：{record.patientName || '____________'}
                &nbsp;&nbsp;&nbsp;&nbsp;
                性别：{record.gender || '____'}
                &nbsp;&nbsp;&nbsp;&nbsp;
                年龄：{record.age ? record.age + '岁' : '________'}
              </p>
              {record.phone && <p>联系电话：{record.phone}</p>}
            </div>

            {/* 各病历区块 */}
            <div className="space-y-4 text-sm">
              {record.chiefComplaint && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【主诉】</p>
                  <p className="pl-2 whitespace-pre-wrap">
                    {record.chiefComplaint}
                  </p>
                </div>
              )}

              {record.presentIllness && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【现病史】</p>
                  <p className="pl-2 whitespace-pre-wrap">
                    {record.presentIllness}
                  </p>
                </div>
              )}

              {record.pastHistory && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【既往史】</p>
                  <p className="pl-2 whitespace-pre-wrap">
                    {record.pastHistory}
                  </p>
                </div>
              )}

              {record.personalHistory && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【个人史】</p>
                  <p className="pl-2 whitespace-pre-wrap">
                    {record.personalHistory}
                  </p>
                </div>
              )}

              {record.familyHistory && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【家族史】</p>
                  <p className="pl-2 whitespace-pre-wrap">
                    {record.familyHistory}
                  </p>
                </div>
              )}

              <div>
                <p className="font-bold text-[#1a365d] mb-1">【体格检查】</p>
                <div className="pl-2 space-y-1">
                  {record.physicalExam.general && (
                    <p>一般状况：{record.physicalExam.general}</p>
                  )}
                  <p>神经精神检查：{neuroPsychSummary}</p>
                  {record.physicalExam.notes && (
                    <p>补充：{record.physicalExam.notes}</p>
                  )}
                </div>
              </div>

              {record.auxiliaryExam && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【辅助检查】</p>
                  <p className="pl-2 whitespace-pre-wrap">
                    {record.auxiliaryExam}
                  </p>
                </div>
              )}

              {record.diagnoses.length > 0 && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【初步诊断】</p>
                  <div className="pl-2 space-y-1">
                    {record.diagnoses.map((key, index) => (
                      <p key={key}>
                        {index + 1}. {getDiseaseName(key)}
                        {index === 0 && (
                          <span className="text-[#c53030] ml-2">（主诊断）</span>
                        )}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {(record.prescriptions.length > 0 ||
                record.nonDrugTreatment) && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">【处理意见】</p>
                  <div className="pl-2 space-y-1">
                    {record.prescriptions.map((p, index) => {
                      const name = getDrugName(p.drugKey);
                      return (
                        <p key={index}>
                          {index + 1}. {name}
                          &nbsp;&nbsp;
                          {p.dosage && (
                            <>
                              用法：{p.dosage}
                              &nbsp;&nbsp;
                            </>
                          )}
                          {p.duration && <>疗程：{p.duration}</>}
                        </p>
                      );
                    })}
                    {record.nonDrugTreatment && (
                      <p className="whitespace-pre-wrap">
                        {record.nonDrugTreatment}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {record.healthEducation && (
                <div>
                  <p className="font-bold text-[#1a365d] mb-1">
                    【健康宣教及复诊建议】
                  </p>
                  <p className="pl-2 whitespace-pre-wrap">
                    {record.healthEducation}
                  </p>
                </div>
              )}
            </div>

            {/* 医师签名 */}
            <div className="mt-10 pt-4 border-t border-dashed border-[#cbd5e0]">
              <div className="flex justify-between items-end">
                <p className="text-sm">医师签名：____________</p>
                <p className="text-sm">日期：{record.visitDate}</p>
              </div>
            </div>

            {/* 右上角模拟水印（打印时显示） */}
            <div className="hidden print:block absolute top-8 right-8 text-[#c53030] text-xs rotate-6 border border-[#c53030] px-2 py-1 opacity-70">
              模拟病历 · 仅供娱乐
            </div>
          </div>
        </div>

        {/* 底部说明 */}
        <div className="max-w-[210mm] mx-auto mt-4 text-center text-xs text-[#a0aec0] print:hidden">
          <p>
            本病历由「模拟门诊」生成，仅供娱乐，不构成任何诊疗建议。
            <Link
              to="/clinic"
              className="text-[#2b6cb0] hover:underline ml-1"
            >
              再体验一次 →
            </Link>
          </p>
        </div>
      </main>

      {/* 打印样式 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
};

export default ClinicRecordPage;
