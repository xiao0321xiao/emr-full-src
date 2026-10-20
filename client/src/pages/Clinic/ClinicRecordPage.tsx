import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Printer, Download } from 'lucide-react';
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
    return (
      diseases[key]?.icdDiagnosisName ||
      diseases[key]?.name ||
      key
    );
  };

  // 格式化就诊日期为"YYYY年MM月DD日 HH时MM分"
  const formatVisitDate = (dateStr: string): string => {
    const now = new Date();
    const date = new Date(dateStr);
    const baseDate = isNaN(date.getTime()) ? now : date;
    const y = baseDate.getFullYear();
    const m = String(baseDate.getMonth() + 1).padStart(2, '0');
    const d = String(baseDate.getDate()).padStart(2, '0');
    // 时分取当前时间（就诊时分）
    const h = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${y}年${m}月${d}日 ${h}时${min}分`;
  };

  // 格式化打印时间
  const formatPrintTime = (): string => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const h = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}`;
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
    .join('，');

  // 生命体征（体格检查第一行）
  const vitalSignsParts: string[] = [];
  if (record.physicalExam.general) {
    vitalSignsParts.push(`一般状况：${record.physicalExam.general}`);
  }
  const vitalSigns = vitalSignsParts.length > 0
    ? vitalSignsParts.join('；')
    : '心率：80次/分；血压：120/80mmHg；呼吸：18次/分；脉搏：80次/分';

  const visitDateFormatted = formatVisitDate(record.visitDate);
  const printTimeFormatted = formatPrintTime();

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

      {/* A4 病历单 */}
      <main className="py-6 md:py-8 px-4 print:p-0 print:py-0">
        <div
          ref={recordRef}
          className="max-w-[210mm] mx-auto bg-white shadow-md print:shadow-none relative"
          style={{
            width: '100%',
            maxWidth: '210mm',
            minHeight: '297mm',
          }}
        >
          <div
            className="p-10 md:p-12 min-h-[297mm] flex flex-col"
            style={{
              fontFamily: '"SimSun", "宋体", "SimHei", Georgia, serif',
              color: '#1a202c',
              lineHeight: 1.8,
              fontSize: '14px',
            }}
          >
            {/* 抬头区域 */}
            <div className="relative mb-2">
              <div className="flex items-start justify-between">
                {/* 左侧：医院logo + 名称 */}
                <div className="flex items-center gap-3">
                  {/* 简笔医院图标（麦穗+十字） */}
                  <div
                    className="w-12 h-12 flex items-center justify-center flex-shrink-0"
                    style={{ color: '#1a365d' }}
                  >
                    <svg
                      viewBox="0 0 48 48"
                      width="48"
                      height="48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      {/* 外圈麦穗弧 */}
                      <path d="M24 6 Q8 10 8 28 Q8 40 24 44 Q40 40 40 28 Q40 10 24 6" />
                      {/* 十字 */}
                      <rect x="20" y="14" width="8" height="20" rx="1" fill="currentColor" />
                      <rect x="14" y="20" width="20" height="8" rx="1" fill="currentColor" />
                      {/* 底部柄 */}
                      <path d="M24 44 L24 46" />
                    </svg>
                  </div>
                  <div>
                    <h1
                      className="font-bold tracking-wide leading-tight"
                      style={{
                        fontSize: '22px',
                        color: '#1a365d',
                      }}
                    >
                      奶龙国第一人民医院
                    </h1>
                    <p
                      className="leading-tight mt-1"
                      style={{
                        fontSize: '11px',
                        color: '#4a5568',
                        letterSpacing: '0.05em',
                        fontFamily: 'Georgia, serif',
                      }}
                    >
                      Nailong First People&apos;s Hospital
                    </p>
                  </div>
                </div>

                {/* 右侧：二维码占位框 */}
                <div className="flex-shrink-0">
                  <div
                    className="border border-[#718096] p-1 bg-white"
                    style={{ width: '72px', height: '72px' }}
                  >
                    {/* 简化二维码图案 - CSS grid 小方块 */}
                    <div
                      className="w-full h-full grid"
                      style={{
                        gridTemplateColumns: 'repeat(10, 1fr)',
                        gridTemplateRows: 'repeat(10, 1fr)',
                        gap: '1px',
                      }}
                    >
                      {Array.from({ length: 100 }).map((_, i) => {
                        const row = Math.floor(i / 10);
                        const col = i % 10;
                        // 三个定位角 + 随机图案
                        const isCorner =
                          (row < 3 && col < 3) ||
                          (row < 3 && col > 6) ||
                          (row > 6 && col < 3);
                        const isCornerInner =
                          (row === 1 && col === 1) ||
                          (row === 1 && col === 8) ||
                          (row === 8 && col === 1);
                        const pseudoRandom = (row * 7 + col * 13 + row * col) % 3 === 0;
                        const show = isCorner || pseudoRandom;
                        const isWhite = isCornerInner;
                        return (
                          <div
                            key={i}
                            style={{
                              backgroundColor: show && !isWhite ? '#4a5568' : 'transparent',
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* 中间大标题 */}
              <div className="text-center mt-3">
                <h2
                  className="font-bold tracking-[0.3em]"
                  style={{
                    fontSize: '24px',
                    color: '#1a202c',
                  }}
                >
                  门（急）诊病历
                </h2>
              </div>
            </div>

            {/* 患者信息第一行 */}
            <div
              className="mt-2 py-1.5 border-t border-b"
              style={{ borderColor: '#2d3748' }}
            >
              <div className="flex flex-wrap items-center gap-x-8 gap-y-1 text-sm">
                <span>
                  姓名：{record.patientName || '____________'}
                </span>
                <span>
                  年龄：{record.age ? record.age + '岁' : '________'}
                </span>
                <span>
                  性别：{record.gender || '____'}
                </span>
                <span>
                  登记号：{record.recordNo}
                </span>
              </div>
            </div>

            {/* 患者信息第二行：科室 + 就诊日期 */}
            <div
              className="py-1.5 border-b"
              style={{ borderColor: '#2d3748' }}
            >
              <div className="flex justify-between items-center text-sm">
                <span>就诊科室：{record.department}门诊</span>
                <span>就诊日期：{visitDateFormatted}</span>
              </div>
            </div>

            {/* 病历正文区 */}
            <div className="flex-1 mt-4 space-y-2 text-sm">
              {/* 主诉 */}
              {record.chiefComplaint && (
                <div>
                  <p className="whitespace-pre-wrap">
                    <span className="inline-block">主&#12288;&#12288;诉：</span>
                    {record.chiefComplaint}
                  </p>
                </div>
              )}

              {/* 现病史 */}
              {record.presentIllness && (
                <div>
                  <p>
                    <span className="inline-block">现&#12288;病&#12288;史：</span>
                  </p>
                  <p className="pl-10 whitespace-pre-wrap indent-8">
                    {record.presentIllness}
                  </p>
                </div>
              )}

              {/* 既往史 */}
              {record.pastHistory && (
                <div>
                  <p className="whitespace-pre-wrap">
                    <span className="inline-block">既&#12288;往&#12288;史：</span>
                    {record.pastHistory}
                  </p>
                </div>
              )}

              {/* 体格检查 */}
              <div>
                <p>
                  <span className="inline-block">体 格 检 查：</span>
                </p>
                <p className="pl-10 whitespace-pre-wrap">
                  {vitalSigns}
                </p>
                <p className="pl-10 whitespace-pre-wrap">
                  神经精神检查：{neuroPsychSummary || '未见明显异常'}
                </p>
                {record.physicalExam.notes && (
                  <p className="pl-10 whitespace-pre-wrap">
                    补充：{record.physicalExam.notes}
                  </p>
                )}
              </div>

              {/* 辅助检查结果 */}
              <div>
                <p className="whitespace-pre-wrap">
                  <span className="inline-block">辅助检查结果：</span>
                  {record.auxiliaryExam || '无'}
                </p>
              </div>

              {/* 诊断 */}
              {record.diagnoses.length > 0 && (
                <div>
                  <p>
                    <span className="inline-block">诊&#12288;&#12288;断：</span>
                  </p>
                  <div className="pl-10 space-y-0.5">
                    {record.diagnoses.map((key, index) => (
                      <p key={key}>
                        {index + 1}. {getDiseaseName(key)}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* 诊疗意见 */}
              {(record.nonDrugTreatment || record.healthEducation) && (
                <div>
                  <p>
                    <span className="inline-block">诊 疗 意 见：</span>
                  </p>
                  <div className="pl-10 space-y-0.5">
                    {record.nonDrugTreatment && (
                      <p className="whitespace-pre-wrap">
                        {record.nonDrugTreatment}
                      </p>
                    )}
                    {record.healthEducation && (
                      <p className="whitespace-pre-wrap">
                        {record.healthEducation}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Rx 处方 */}
              {record.prescriptions.length > 0 && (
                <div>
                  <p>
                    <span className="inline-block font-bold" style={{ fontFamily: 'Georgia, serif' }}>
                      Rx：
                    </span>
                  </p>
                  <div className="pl-6 space-y-1.5 mt-1">
                    {record.prescriptions.map((p, index) => {
                      const med = medications[p.drugKey];
                      const genericName = med?.genericName || p.drugKey;
                      const manufacturer = med?.manufacturers?.[0] || '';
                      const spec = med?.specList?.[0] || '';
                      // 简单估算盒数：默认1盒
                      const boxCount = 1;
                      return (
                        <div key={index}>
                          <p>
                            {index + 1}. {genericName}
                            {manufacturer && `[${manufacturer}]`}
                            {spec && `[${spec}]`}
                            {' '}X {boxCount}盒
                          </p>
                          <p className="pl-6">
                            用法：
                            {p.dosage || '遵医嘱'}
                            {p.duration && `  ${p.duration}`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 检查 */}
              <div>
                <p>
                  <span className="inline-block">检&#12288;&#12288;查：</span>
                </p>
              </div>

              {/* 医师签名 */}
              <div className="mt-6">
                <p>
                  医师签名：____________
                </p>
              </div>
            </div>

            {/* 底部：页码 + 打印时间 */}
            <div className="mt-auto pt-4 flex justify-between items-end text-xs text-[#4a5568]">
              <span className="w-16"></span>
              <span>第1页</span>
              <span>打印时间：{printTimeFormatted}</span>
            </div>
          </div>
        </div>

        {/* 底部说明 */}
        <div className="max-w-[210mm] mx-auto mt-4 text-center text-xs text-[#a0aec0] print:hidden">
          <p>
            本病历由「模拟门诊」生成。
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
