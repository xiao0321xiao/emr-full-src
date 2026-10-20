import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useParams,
  useSearchParams,
  useNavigate,
} from 'react-router-dom';
import {
  Home,
  Loader2,
  Printer,
  Download,
  AlertTriangle,
} from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { Button } from '@client/src/components/ui/button';
import { scales, type ScaleConfig } from '@client/src/data/scales';
import { getAssessment, getPublicTask, getPublicSettings } from '@client/src/api/index';
import { calculateScore } from '@client/src/utils/scoring';
import { exportTaskReportImage } from '@client/src/utils/reportExport';
import { useUserAuth } from '@client/src/hooks/useUserAuth';
import type {
  AssessmentTask,
  GetAssessmentResponse,
  PublicSettingsResponse,
} from '@shared/api.interface';

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
};

const formatDateTime = (dateStr: string): string => {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const sec = String(d.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
};

const getLevelColor = (level: string): string => {
  if (level.includes('阴性') || level.includes('无') || level.includes('正常') || level.includes('良好') || level.includes('筛查阴性')) {
    return '#28a745';
  }
  if (level.includes('轻度') || level.includes('中等') || level.includes('中度') || level.includes('可能') || level.includes('临界')) {
    return '#f0a020';
  }
  if (level.includes('重度') || level.includes('严重') || level.includes('阳性') || level.includes('高') || level.includes('极重')) {
    return '#dc3545';
  }
  return '#3182ce';
};

const getLevelSeverityRank = (level: string): number => {
  if (level.includes('重度') || level.includes('严重') || level.includes('极重')) return 4;
  if (level.includes('中度') || level.includes('阳性')) return 3;
  if (level.includes('轻度') || level.includes('中等') || level.includes('可能') || level.includes('临界')) return 2;
  return 1;
};

const formatDuration = (ms: number): string => {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}秒`;
  const min = Math.floor(sec / 60);
  const remainSec = sec % 60;
  return `${min}分${remainSec}秒`;
};

const TaskReportPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);

  const pk = searchParams.get('pk') || '';
  const idsParam = searchParams.get('ids') || '';
  const assessmentIds = idsParam ? idsParam.split(',').filter(Boolean) : [];

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<AssessmentTask | null>(null);
  const [records, setRecords] = useState<GetAssessmentResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const { isLoggedIn } = useUserAuth();
  const userToken = typeof window !== 'undefined' ? localStorage.getItem('user_token') || '' : '';
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [requireLogin, setRequireLogin] = useState(false);

  // 二次校验：强制登录模式下未登录则不展示报告内容
  useEffect(() => {
    let cancelled = false;
    getPublicSettings()
      .then((s: PublicSettingsResponse) => {
        if (cancelled) return;
        setRequireLogin(s.requireLogin === true);
      })
      .catch(() => {
        if (cancelled) return;
        setRequireLogin(false);
      })
      .finally(() => {
        if (!cancelled) setSettingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (assessmentIds.length === 0 || !taskId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const taskPromise = getPublicTask(taskId, userToken || undefined).catch((err: unknown) => {
      logger.error('加载任务信息失败', err);
      return null;
    });

    const recordPromises = assessmentIds.map((id) =>
      getAssessment(id).catch((err: unknown) => {
        logger.error(`加载测评记录失败: ${id}`, err);
        return null;
      }),
    );

    Promise.all([taskPromise, ...recordPromises])
      .then((results) => {
        if (cancelled) return;
        const [taskResult, ...recordResults] = results;
        if (taskResult) setTask(taskResult);
        const validRecords = recordResults.filter(
          (r): r is GetAssessmentResponse => r !== null,
        );
        setRecords(validRecords);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logger.error('加载报告失败', err);
        setError('加载失败，请稍后重试');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [taskId, assessmentIds.join(',')]);

  // 估算每个量表卡片的打印高度（相对单位，用于排序）
  // SCL-90/EPQ有大表/大图表→高；通用量表+诊断+判断标准→中；短量表→低
  const estimateCardHeight = (record: GetAssessmentResponse): number => {
    const scale = scales[record.scaleKey] as ScaleConfig | undefined;
    if (scale?.specialReport === 'scl90') return 800; // SCL-90大表最高
    if (scale?.specialReport === 'epq') return 450;   // EPQ含E-N图
    // 通用量表：标题栏+总分表+诊断+判断标准+完成时间 ≈ 160-220
    const hasDiagnosis = record.resultDiagnosis ? 60 : 0;
    return 160 + hasDiagnosis;
  };

  // 按卡片预估高度排序：短卡在前，长卡在后，更易填满页面减少空白
  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => estimateCardHeight(a) - estimateCardHeight(b));
  }, [records]);

  const userName = records[0]?.userName || '';
  const gender = records[0]?.gender || '';
  const age = records[0]?.age || '';
  const testDateTime = records.length > 0 ? formatDateTime(records[0].createdAt) : '';

  // 找出最严重的量表，用于综合建议
  const mostSevere = records.reduce<GetAssessmentResponse | null>((prev, curr) => {
    if (!prev) return curr;
    return getLevelSeverityRank(curr.resultLevel) > getLevelSeverityRank(prev.resultLevel) ? curr : prev;
  }, null);

  const handlePrint = useCallback(() => {
    const PAGE_HEIGHT = 940; // A4可用高度 px @96dpi（20mm上+18mm下+页眉页脚余量）
    const CARD_GAP = 12;

    const originalBody = document.querySelector<HTMLElement>('.task-report-body');
    if (!originalBody) {
      window.print();
      return;
    }

    // 1. 克隆报告主体到离屏容器测量
    const measureBox = document.createElement('div');
    measureBox.id = 'print-measure-box';
    measureBox.style.position = 'absolute';
    measureBox.style.left = '-10000px';
    measureBox.style.top = '0';
    measureBox.style.width = '794px'; // A4宽度 - 左右15mm ≈ 794px
    measureBox.style.background = '#fff';
    measureBox.style.zIndex = '-9999';
    measureBox.style.pointerEvents = 'none';

    const clone = originalBody.cloneNode(true) as HTMLElement;
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    clone.style.border = 'none';
    clone.style.width = '100%';
    clone.style.maxWidth = '100%';
    measureBox.appendChild(clone);
    document.body.appendChild(measureBox);

    // 2. 替换签名：把所有"乐可"文本节点换成横线
    const replaceSignatureWithLine = (root: HTMLElement): void => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const targets: Text[] = [];
      let node: Node | null = walker.nextNode();
      while (node) {
        if (node.nodeValue && node.nodeValue.includes('乐可')) {
          targets.push(node as Text);
        }
        node = walker.nextNode();
      }
      targets.forEach((textNode) => {
        const span = document.createElement('span');
        span.style.display = 'inline-block';
        span.style.width = '140px';
        span.style.borderBottom = '1px solid #333';
        span.style.verticalAlign = 'middle';
        span.style.marginLeft = '8px';
        span.innerHTML = '&nbsp;';
        textNode.parentNode?.replaceChild(span, textNode);
      });
      // 同时把 .signature-name 类的元素也替换成横线（双重保险）
      root.querySelectorAll('.signature-name').forEach((el) => {
        const span = document.createElement('span');
        span.style.display = 'inline-block';
        span.style.width = '140px';
        span.style.borderBottom = '1px solid #333';
        span.style.verticalAlign = 'middle';
        span.style.marginLeft = '8px';
        span.innerHTML = '&nbsp;';
        el.parentNode?.replaceChild(span, el);
      });
      // 隐藏屏幕版的 signature-line（已经有上面的横线替换了）
      root.querySelectorAll('.signature-line').forEach((el) => {
        (el as HTMLElement).style.display = 'none';
      });
    };
    replaceSignatureWithLine(clone);

    // 3. 用实际渲染高度做分页切片
    const doPagination = (root: HTMLElement): void => {
      // 收集所有顶级子元素（标题区、个人信息、测评结果区、签名、备注）
      const topChildren = Array.from(root.children) as HTMLElement[];

      let accumulated = 0;
      let isFirstPage = true;
      let pageHeight = PAGE_HEIGHT; // 第一页和其他页高度一样（都有@page margin和页眉页脚）

      // 先处理顶部固定区块（report-title-area + report-person-info）
      // 找到 report-result-section 之前的所有元素作为"页头组"
      const resultSection = root.querySelector('.report-result-section') as HTMLElement | null;

      // 逐元素遍历顶级子元素
      for (let i = 0; i < topChildren.length; i++) {
        const child = topChildren[i];
        const h = child.offsetHeight || 0;

        if (h === 0) continue;

        // 如果是测评结果区，内部还有多个 report-scale-card
        if (child.classList.contains('report-result-section')) {
          // 先放标题
          const titleEl = child.querySelector('.report-result-title') as HTMLElement | null;
          const titleH = titleEl?.offsetHeight || 0;
          if (titleH > 0) {
            if (accumulated + titleH > pageHeight && accumulated > 0) {
              // 标题放不下，前面加分页
              const pb = document.createElement('div');
              pb.style.pageBreakBefore = 'always';
              pb.style.breakBefore = 'page';
              pb.style.height = '0';
              pb.style.lineHeight = '0';
              pb.style.fontSize = '0';
              child.insertBefore(pb, titleEl);
              accumulated = 0;
              isFirstPage = false;
            }
            accumulated += titleH;
          }

          // 再遍历卡片容器里的每个卡片
          const cardsContainer = child.querySelector('div[style*="flex-direction: column"]') as HTMLElement | null;
          if (!cardsContainer) {
            accumulated += h;
            continue;
          }

          const cards = Array.from(cardsContainer.children).filter(
            (el) => (el as HTMLElement).classList.contains('report-scale-card')
          ) as HTMLElement[];

          for (let ci = 0; ci < cards.length; ci++) {
            const card = cards[ci];
            const cardH = card.offsetHeight || 0;
            const gap = ci === 0 && accumulated === titleH ? 0 : CARD_GAP;
            const totalNeed = gap + cardH;

            if (cardH > pageHeight) {
              // 超高卡片（如SCL-90）：内部按表格行切片
              if (accumulated + gap > pageHeight) {
                const pb = document.createElement('div');
                pb.style.pageBreakBefore = 'always';
                pb.style.breakBefore = 'page';
                pb.style.height = '0';
                cardsContainer.insertBefore(pb, card);
                accumulated = 0;
                isFirstPage = false;
              }
              accumulated += gap;

              // 找到卡片内的大表 tbody，逐行切片
              const tables = card.querySelectorAll('table');
              let sliced = false;
              tables.forEach((table) => {
                const tbody = table.querySelector('tbody');
                if (!tbody) return;
                const rows = Array.from(tbody.children) as HTMLTableRowElement[];
                if (rows.length < 5) return; // 小表不切

                let rowAccum = accumulated;
                let lastPbInTbody: HTMLDivElement | null = null;

                for (let ri = 0; ri < rows.length; ri++) {
                  const row = rows[ri];
                  const rh = row.offsetHeight || 20;
                  if (rowAccum + rh > pageHeight && rowAccum > 0) {
                    // 这行放不下，在该行前插入分页
                    const pb = document.createElement('div');
                    pb.style.pageBreakBefore = 'always';
                    pb.style.breakBefore = 'page';
                    pb.style.height = '0';
                    pb.className = 'print-row-break';
                    tbody.insertBefore(pb, row);
                    rowAccum = 0;
                    lastPbInTbody = pb;
                    sliced = true;
                  }
                  rowAccum += rh;
                }

                // 更新累计高度（最后一行的位置）
                accumulated = rowAccum;
              });

              // 表格切片后，还要加上卡片其他内容的高度（标题、诊断、建议等）
              // 简单估算：卡片高度 - 表体高度
              if (!sliced) {
                // 没切的话用整卡高度（整卡放不进一页但表也没切，可能是EPQ这种图+表）
                // 直接让它自然跨页，更新accumulated
                const overflow = totalNeed - (pageHeight - accumulated);
                if (overflow > 0) {
                  const pagesSpanned = Math.ceil(overflow / pageHeight);
                  accumulated = pageHeight - (overflow - pagesSpanned * pageHeight);
                  accumulated = Math.max(0, Math.min(pageHeight, accumulated));
                  isFirstPage = false;
                } else {
                  accumulated += totalNeed;
                }
              }
            } else if (accumulated + totalNeed <= pageHeight) {
              // 能放下
              accumulated += totalNeed;
            } else {
              // 放不下，在卡片前加分页
              const pb = document.createElement('div');
              pb.style.pageBreakBefore = 'always';
              pb.style.breakBefore = 'page';
              pb.style.height = '0';
              cardsContainer.insertBefore(pb, card);
              accumulated = cardH;
              isFirstPage = false;
            }
          }
        } else {
          // 普通顶级元素（标题区、个人信息、签名、备注等）
          if (accumulated + h > pageHeight && accumulated > 0) {
            const pb = document.createElement('div');
            pb.style.pageBreakBefore = 'always';
            pb.style.breakBefore = 'page';
            pb.style.height = '0';
            child.parentNode?.insertBefore(pb, child);
            accumulated = 0;
            isFirstPage = false;
          }
          accumulated += h;
          // 元素之间留点间距
          accumulated += 4;
        }
      }
    };

    // 强制回流后再测量
    requestAnimationFrame(() => {
      try {
        doPagination(clone);
      } catch (e) {
        logger.error('分页计算失败', e);
      }

      // 4. 把克隆体标记为打印专用，原始体打印时隐藏
      clone.id = 'print-ready-body';
      clone.classList.add('print-ready-body');

      // 5. 给body加打印专用class，切换显示克隆体还是原体
      document.body.classList.add('task-print-active');

      // 6. 执行打印
      const doPrint = (): void => {
        window.print();
      };

      // 等一帧让布局稳定
      setTimeout(doPrint, 50);
    });

    // 7. 打印后清理
    const cleanup = (): void => {
      document.body.classList.remove('task-print-active');
      const box = document.getElementById('print-measure-box');
      if (box) box.remove();
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
  }, []);

  // 打印后清理（兼容旧逻辑，现在主要在handlePrint内清理）
  useEffect(() => {
    const handleAfterPrint = (): void => {
      document.body.classList.remove('task-print-active');
      const box = document.getElementById('print-measure-box');
      if (box) box.remove();
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const handleExportImage = useCallback(async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      await exportTaskReportImage(
        reportRef.current,
        `心理测评综合报告_${userName || '匿名'}_${testDateTime}.png`,
      );
    } catch {
      // 错误已在工具函数内打日志
    } finally {
      setExporting(false);
    }
  }, [userName, testDateTime]);

  // 设置加载中：显示 loading 而非报告内容
  if (settingsLoading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  // 强制登录 + 未登录：展示登录提示页，阻止查看报告
  if (requireLogin && !isLoggedIn) {
    const redirectPath = `/task/${taskId || ''}/report${window.location.search}`;
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm sm:p-12">
          <div
            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: '#ebf4ff' }}
          >
            <AlertTriangle className="h-7 w-7" style={{ color: '#3182ce' }} />
          </div>
          <h1 className="mb-2 text-xl font-bold text-gray-800">请先登录后查看报告</h1>
          <p className="mb-8 text-[15px] text-gray-500 leading-relaxed">
            该任务报告需要登录后才能查看，请先登录账号。
          </p>
          <Button
            className="h-11 bg-[#3182ce] px-6 font-medium hover:bg-[#2c5282]"
            onClick={() => {
              navigate(`/user/login?redirect=${encodeURIComponent(redirectPath)}`, {
                state: { redirect: redirectPath },
              });
            }}
          >
            去登录
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3182ce' }} />
          <p className="text-gray-500">加载报告中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="rounded-lg bg-white p-6 text-center shadow-sm">
          <p className="text-gray-600">{error}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>
            <Home className="h-4 w-4" />
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  const reportNo = `BG${taskId ? taskId.slice(0, 8).toUpperCase() : '00000000'}`;

  return (
    <div className="min-h-screen py-6 px-4" style={{ backgroundColor: '#e8e8e8' }}>
      {/* 操作栏 */}
      <div className="mx-auto mb-4 flex justify-end gap-2 print:hidden" style={{ maxWidth: '800px' }}>
        <Button variant="outline" size="sm" onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-1" />
          打印
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportImage} disabled={exporting}>
          <Download className="h-4 w-4 mr-1" />
          {exporting ? '导出中...' : '导出图片'}
        </Button>
        <Button variant="outline" size="sm" onClick={() => navigate('/')}>
          <Home className="h-4 w-4 mr-1" />
          返回首页
        </Button>
      </div>

      {/* 打印样式注入 */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 20mm 15mm 18mm 15mm;
            @top-center {
              content: "心理测评助手 · 综合报告";
              font-size: 10pt;
              color: #666;
              font-family: "SimSun", "宋体", serif;
              border-bottom: 1px solid #ccc;
              padding-bottom: 4mm;
            }
            @bottom-center {
              content: "第 " counter(page) " 页 / 共 " counter(pages) " 页";
              font-size: 9pt;
              color: #666;
              font-family: "SimSun", "宋体", serif;
            }
          }
          @page :first {
            @top-center { content: ""; }
            margin-top: 12mm;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: #fff !important;
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          /* 重置所有祖先容器 */
          #root, #root > div, #root > div > div,
          .min-h-screen, .flex.flex-col, main.flex-1 {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
            min-height: auto !important;
            height: auto !important;
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            flex: none !important;
          }
          /* 隐藏操作按钮、导航 */
          .print\:hidden,
          header, nav, footer, aside,
          [data-print="hide"] {
            display: none !important;
          }
          /* ===== 核心：打印时只显示JS切片后的克隆体 ===== */
          body.task-print-active .task-report-body {
            display: none !important;
          }
          body.task-print-active #print-measure-box {
            position: static !important;
            left: auto !important;
            top: auto !important;
            width: 100% !important;
            z-index: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          body.task-print-active #print-measure-box .print-ready-body {
            display: block !important;
            box-shadow: none !important;
            border: none !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            min-height: auto !important;
            background: #fff !important;
            font-family: "SimSun", "宋体", serif !important;
            color: #1a1a1a !important;
            font-size: 12pt;
            line-height: 1.6;
          }
          /* ===== JS物理分页：禁用所有浏览器自动分页 ===== */
          #print-measure-box, #print-measure-box * {
            page-break-before: auto !important;
            page-break-after: auto !important;
            page-break-inside: auto !important;
            break-before: auto !important;
            break-after: auto !important;
            break-inside: auto !important;
            orphans: 1 !important;
            widows: 1 !important;
            box-decoration-break: slice !important;
            -webkit-box-decoration-break: slice !important;
          }
          /* 表格行：允许切断（大表必须切行） */
          #print-measure-box tr {
            page-break-inside: auto !important;
            break-inside: auto !important;
          }
          #print-measure-box thead {
            display: table-header-group !important;
          }
          /* 图片/画布/图表：不切 */
          #print-measure-box canvas,
          #print-measure-box img,
          #print-measure-box svg {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            max-width: 100% !important;
          }
          /* 表格文字缩小以适配 */
          #print-measure-box table {
            font-size: 11pt !important;
            width: 100% !important;
            table-layout: fixed !important;
          }
          #print-measure-box table th,
          #print-measure-box table td {
            padding: 4px 8px !important;
            word-break: break-all !important;
          }
          /* 打印时隐藏屏幕版页码（由@page页脚接管） */
          #print-measure-box .print-page-indicator {
            display: none !important;
          }
          /* 打印行内分页符 */
          .print-row-break {
            page-break-before: always !important;
            break-before: page !important;
            height: 0 !important;
            line-height: 0 !important;
            font-size: 0 !important;
            display: block !important;
            width: 100% !important;
          }
          /* 强制重置阴影 */
          .shadow-lg, .shadow-sm {
            box-shadow: none !important;
          }
        }
        /* 屏幕预览：正常显示 */
        @media screen {
          #print-measure-box { display: none !important; }
        }
          }
        }
        /* 导出图片时（通过 for-export class 触发）：隐藏名字显示横线 */
        .task-report-body.for-export .signature-name {
          display: none !important;
        }
        .task-report-body.for-export .signature-line {
          display: inline-block !important;
        }
      `}</style>

      {/* 报告单主体 — A4 风格 */}
      <div
        ref={reportRef}
        className="task-report-body mx-auto bg-white shadow-lg print:shadow-none"
        style={{
          width: '100%',
          maxWidth: '800px',
          minHeight: '1132px',
          padding: '48px 56px',
          fontFamily: '"SimSun", "宋体", serif',
          color: '#1a1a1a',
        }}
      >
        {/* 顶部标题区 */}
         <div
            className="report-title-area text-center mb-8"
            style={{
              borderBottom: '2px solid #1a1a1a',
              paddingBottom: '16px',
              textAlign: 'center',
            }}
          >
            <h1 style={{
              fontSize: '28px',
              fontWeight: 700,
              letterSpacing: '4px',
              marginBottom: '4px',
              textAlign: 'center',
            }}>
              心理测评结果报告单
            </h1>
            <p style={{
              fontSize: '14px',
              color: '#555',
              letterSpacing: '2px',
              textAlign: 'center',
            }}>
              PSYCHOLOGICAL ASSESSMENT REPORT
            </p>
           <div className="flex justify-between mt-3 print-page-indicator" style={{ fontSize: '13px', color: '#333' }}>
             <span>报告编号：{reportNo}</span>
             <span>第 1 页 / 共 1 页</span>
           </div>
         </div>

        {/* 个人信息区块 */}
        <div className="report-person-info mb-6">
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #3182ce',
          }}>
            【个人信息】
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', tableLayout: 'fixed' }}>
             <tbody>
               <tr>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '14%', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>姓名</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '19%', textAlign: 'center', verticalAlign: 'middle' }}>{userName || '-'}</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '14%', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>性别</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '19%', textAlign: 'center', verticalAlign: 'middle' }}>{gender || '-'}</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '14%', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>年龄</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', width: '20%', textAlign: 'center', verticalAlign: 'middle' }}>{age ? `${age}岁` : '-'}</td>
               </tr>
               <tr>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>测查项目</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={3}>
                   {task?.name || '心理测评综合'}（共 {records.length} 项）
                 </td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>测评日期</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }}>{testDateTime || '-'}</td>
               </tr>
               <tr>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>测试地点</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={2}>在线自评</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', backgroundColor: '#f5f5f5', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>报告日期</td>
                 <td style={{ border: '1px solid #999', padding: '8px 12px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={2}>{testDateTime || '-'}</td>
               </tr>
             </tbody>
           </table>
        </div>

          {/* 测评结果区块 */}
         <div className="mb-6 report-result-section">
           <h2 className="report-result-title" style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #3182ce',
          }}>
            【测评结果】
          </h2>

             {sortedRecords.length === 0 ? (
             <p className="text-gray-500 text-center py-8">暂无测评记录</p>
           ) : (
             <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
               {sortedRecords.map((record, index) => {
                const scale = scales[record.scaleKey] as ScaleConfig | undefined;
                const levelColor = getLevelColor(record.resultLevel);
                const scaleName = scale?.name || record.scaleName;
                const totalScore = record.totalScore ?? 0;
                const scl90Special = scale?.specialReport === 'scl90';
                const epqSpecial = scale?.specialReport === 'epq';

                // EPQ 四维度数据
                let epqData: { raw: Record<string, number>; t: Record<string, number>; temperament: string } | null = null;
                if (epqSpecial && scale?.scoring && record.answers && record.answers.length > 0) {
                  const answers = record.answers;
                  const scoring = scale.scoring;
                  const keys = ['P', 'E', 'N', 'L'] as const;
                  const raw: Record<string, number> = {};
                  for (const k of keys) {
                    const sf = scoring[k];
                    if (!sf) continue;
                    let s = 0;
                    for (const idx of sf.positive) {
                      if (answers[idx] === 1) s += 1;
                    }
                    for (const idx of sf.reverse) {
                      if (answers[idx] === 0) s += 1;
                    }
                    raw[k] = s;
                  }
                  const t: Record<string, number> = {};
                  const fs = record.factorScores || {};
                  for (const k of keys) {
                    if (typeof fs[k] === 'number') t[k] = fs[k];
                  }
                  let temperament = '';
                  if (typeof t.E === 'number' && typeof t.N === 'number') {
                    if (t.E > 50 && t.N > 50) temperament = '胆汁质（外向不稳定）';
                    else if (t.E > 50 && t.N <= 50) temperament = '多血质（外向稳定）';
                    else if (t.E <= 50 && t.N > 50) temperament = '抑郁质（内向不稳定）';
                    else temperament = '粘液质（内向稳定）';
                  }
                  epqData = { raw, t, temperament };
                }

                // 计算 SCL-90 汇总
                let scl90Summary: { totalAvg: number; positiveItems: number; positiveSymptomAvg: number } | null = null;
                if (scl90Special && record.answers && record.answers.length > 0) {
                  const total = record.answers.reduce((s: number, v: number) => s + v, 0);
                  const totalAvg = total / 90;
                  const positiveItems = record.answers.filter((s: number) => s >= 2).length;
                  const positiveSum = record.answers
                    .filter((s: number) => s >= 2)
                    .reduce((s: number, v: number) => s + v, 0);
                  const positiveSymptomAvg = positiveItems > 0 ? positiveSum / positiveItems : 0;
                  scl90Summary = { totalAvg, positiveItems, positiveSymptomAvg };
                }

                // 因子分
                const factorScores = record.factorScores || {};
                const factorEntries = scale?.factors
                  ? Object.entries(scale.factors).filter(([, f]: [string, { index?: number[]; desc?: string }]) =>
                      Array.isArray(f.index) && f.index.length > 0
                    )
                  : [];
                const hasFactors = factorEntries.length >= 2;

                // 计算判断标准文字
                const levels = scale?.scoreRule.levels ?? [];
                const judgmentStandard = levels.length > 0
                  ? levels.map((l: { min?: number; max?: number; level: string }) =>
                      `${l.min ?? 0}-${l.max ?? ''}分：${l.level}`
                    ).join('；')
                  : '';

                return (
                  <div
                    key={record.id}
                    className="report-scale-card"
                    style={{
                      border: '1px solid #888',
                    }}
                  >
                    {/* 量表标题行 */}
                    <div className="report-scale-header" style={{
                      padding: '8px 12px',
                      backgroundColor: '#eef3f9',
                      borderBottom: '1px solid #888',
                      fontSize: '15px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}>
                      <span style={{
                         display: 'block',
                         width: '24px',
                         height: '24px',
                         lineHeight: '24px',
                         textAlign: 'center',
                         borderRadius: '50%',
                         backgroundColor: '#3182ce',
                         color: '#fff',
                         fontSize: '13px',
                         fontWeight: 700,
                         flexShrink: 0,
                       }}>
                         {index + 1}
                       </span>
                       <span style={{ flex: 1, minWidth: 0, lineHeight: 1.4, wordBreak: 'keep-all' }}>{scaleName}</span>
                      <span style={{
                         marginLeft: 'auto',
                         padding: '2px 10px',
                         borderRadius: '3px',
                         fontSize: '13px',
                         fontWeight: 600,
                         color: '#fff',
                         backgroundColor: levelColor,
                         lineHeight: '20px',
                         display: 'inline-block',
                         textAlign: 'center',
                         flexShrink: 0,
                       }}>
                         {record.resultLevel}
                       </span>
                    </div>

                    <div style={{ padding: '10px 12px', fontSize: '14px' }}>
                       {epqSpecial && epqData ? (
                          <>
                            {/* EPQ 气质类型 */}
                            {epqData.temperament && (
                              <div style={{ marginBottom: '8px', fontSize: '15px', fontWeight: 600, color: '#3182ce', textAlign: 'center' }}>
                                气质类型：{epqData.temperament}
                              </div>
                            )}
                            {/* E-N 人格剖面图 */}
                            {typeof epqData.t.E === 'number' && typeof epqData.t.N === 'number' && (
                              <div style={{ margin: '8px 0' }}>
                                <div style={{ fontSize: '13px', fontWeight: 600, textAlign: 'center', marginBottom: '4px' }}>
                                  E-N 人格剖面图
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                  <svg
                                    viewBox="0 0 320 320"
                                    style={{ width: '100%', maxWidth: '280px', height: 'auto', display: 'block', margin: '0 auto' }}
                                    preserveAspectRatio="xMidYMid meet"
                                  >
                                    {(() => {
                                      const left = 40;
                                      const top = 20;
                                      const w = 260;
                                      const h = 260;
                                      const eT = Math.max(0, Math.min(100, epqData.t.E));
                                      const nT = Math.max(0, Math.min(100, epqData.t.N));
                                      const px = left + (eT / 100) * w;
                                      const py = top + h - (nT / 100) * h;
                                      const ticks = [0, 38.5, 50, 61.5, 100];
                                      return (
                                        <>
                                          <rect x={left + w / 2} y={top} width={w / 2} height={h / 2} fill="#fff4e6" />
                                          <rect x={left} y={top} width={w / 2} height={h / 2} fill="#f0edf4" />
                                          <rect x={left + w / 2} y={top + h / 2} width={w / 2} height={h / 2} fill="#e8f5e9" />
                                          <rect x={left} y={top + h / 2} width={w / 2} height={h / 2} fill="#e3f2fd" />
                                          <rect x={left} y={top} width={w} height={h} fill="none" stroke="#333" strokeWidth="1" />
                                          {ticks.map((t) => {
                                            const x = left + (t / 100) * w;
                                            const isMid = t === 50;
                                            const isSd = t === 38.5 || t === 61.5;
                                            return (
                                              <line
                                                key={`xt-${t}`}
                                                x1={x}
                                                y1={top}
                                                x2={x}
                                                y2={top + h}
                                                stroke={isMid ? '#333' : isSd ? '#999' : '#ccc'}
                                                strokeWidth={isMid ? 1.2 : 0.8}
                                                strokeDasharray={isMid ? '4,3' : isSd ? '2,3' : 'none'}
                                              />
                                            );
                                          })}
                                          {ticks.map((t) => {
                                            const y = top + h - (t / 100) * h;
                                            const isMid = t === 50;
                                            const isSd = t === 38.5 || t === 61.5;
                                            return (
                                              <line
                                                key={`yt-${t}`}
                                                x1={left}
                                                y1={y}
                                                x2={left + w}
                                                y2={y}
                                                stroke={isMid ? '#333' : isSd ? '#999' : '#ccc'}
                                                strokeWidth={isMid ? 1.2 : 0.8}
                                                strokeDasharray={isMid ? '4,3' : isSd ? '2,3' : 'none'}
                                              />
                                            );
                                          })}
                                          {/* X 轴标签 */}
                                          <text x={left} y={top + h + 14} fontSize="10" textAnchor="middle" fill="#666">0</text>
                                          <text x={left + w / 2} y={top + h + 14} fontSize="10" textAnchor="middle" fill="#333">E 50</text>
                                          <text x={left + w} y={top + h + 14} fontSize="10" textAnchor="middle" fill="#666">100</text>
                                          {/* Y 轴标签 */}
                                          <text x={left - 6} y={top + 4} fontSize="10" textAnchor="end" fill="#666">100</text>
                                          <text x={left - 6} y={top + h / 2 + 4} fontSize="10" textAnchor="end" fill="#333">N 50</text>
                                          <text x={left - 6} y={top + h + 4} fontSize="10" textAnchor="end" fill="#666">0</text>
                                          {/* 数据点 */}
                                          <circle cx={px} cy={py} r="6" fill="#dc3545" stroke="#fff" strokeWidth="2" />
                                          {/* 四象限标注 */}
                                          <text x={left + w * 0.75} y={top + 14} fontSize="9" textAnchor="middle" fill="#999">胆汁质</text>
                                          <text x={left + w * 0.25} y={top + 14} fontSize="9" textAnchor="middle" fill="#999">抑郁质</text>
                                          <text x={left + w * 0.75} y={top + h - 4} fontSize="9" textAnchor="middle" fill="#999">多血质</text>
                                          <text x={left + w * 0.25} y={top + h - 4} fontSize="9" textAnchor="middle" fill="#999">粘液质</text>
                                        </>
                                      );
                                    })()}
                                  </svg>
                                </div>
                              </div>
                            )}
                            {/* EPQ 四维度结果表 */}
                             <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', tableLayout: 'fixed' }}>
                              <thead>
                                <tr style={{ backgroundColor: '#f0f0f0' }}>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '30%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>维度</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '18%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>原始分</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '22%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>标准分(T)</th>
                                  <th style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>水平</th>
                                </tr>
                              </thead>
                              <tbody>
                                {[
                                  { key: 'P', name: 'P 精神质' },
                                  { key: 'E', name: 'E 内外向' },
                                  { key: 'N', name: 'N 神经质' },
                                  { key: 'L', name: 'L 掩饰性' },
                                ].map(({ key, name }) => {
                                  const raw = epqData.raw[key] ?? 0;
                                  const tScore = epqData.t[key];
                                  let level = '-';
                                  let color = '#333';
                                  if (typeof tScore === 'number') {
                                    if (tScore >= 61.5) { level = key === 'E' ? '偏外向' : key === 'N' ? '情绪不稳定' : key === 'P' ? '偏高' : '掩饰性高'; color = '#dc3545'; }
                                    else if (tScore <= 38.5) { level = key === 'E' ? '偏内向' : key === 'N' ? '情绪稳定' : key === 'P' ? '偏低' : '掩饰性低'; color = '#28a745'; }
                                    else { level = '中间型'; color = '#555'; }
                                  }
                                  return (
                                    <tr key={key}>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', textAlign: 'center', verticalAlign: 'middle' }}>{name}</td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px' }}>{raw}</td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px', fontWeight: 600 }}>
                                        {typeof tScore === 'number' ? tScore.toFixed(1) : '-'}
                                      </td>
                                      <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px', fontWeight: 600, color }}>{level}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                         </>
                       ) : scl90Special && scl90Summary ? (
                         <>
                           {/* SCL-90 汇总指标 */}
                           <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', tableLayout: 'fixed' }}>
                             <tbody>
                               <tr>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '16.66%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>总分</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '16.67%', textAlign: 'center', verticalAlign: 'middle' }}>{totalScore}</td>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '16.67%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>总均分</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '16.67%', textAlign: 'center', verticalAlign: 'middle' }}>{scl90Summary.totalAvg.toFixed(2)}</td>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', width: '16.67%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>阳性项目数</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', width: '16.66%', textAlign: 'center', verticalAlign: 'middle' }}>{scl90Summary.positiveItems}</td>
                               </tr>
                               <tr>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>阴性项目数</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle' }}>{90 - scl90Summary.positiveItems}</td>
                                 <th style={{ border: '1px solid #aaa', padding: '5px 8px', backgroundColor: '#f0f0f0', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>阳性症状均分</th>
                                 <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle' }} colSpan={3}>{scl90Summary.positiveSymptomAvg.toFixed(2)}</td>
                               </tr>
                             </tbody>
                           </table>

                          {/* 因子分对照表 */}
                           {hasFactors && (
                             <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', tableLayout: 'fixed' }}>
                               <thead>
                                 <tr style={{ backgroundColor: '#f0f0f0' }}>
                                   <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '22%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>因子名称</th>
                                   <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '20%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>因子分</th>
                                   <th style={{ border: '1px solid #aaa', padding: '5px 8px', width: '15%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>程度</th>
                                   <th style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>简要说明</th>
                                 </tr>
                               </thead>
                              <tbody>
                                {factorEntries.slice(0, 9).map(([name, f]) => {
                                   const avg = factorScores[name] ?? 0;
                                   const itemCount = (f as { index?: number[] }).index?.length ?? 0;
                                   const raw = Math.round(avg * itemCount);
                                   const isHigh = avg >= 2;
                                   let sevLevel = '阴性';
                                   let sevColor = '#28a745';
                                   if (avg >= 4) { sevLevel = '重度'; sevColor = '#dc3545'; }
                                   else if (avg >= 3) { sevLevel = '中度'; sevColor = '#fd7e14'; }
                                   else if (avg >= 2) { sevLevel = '轻度'; sevColor = '#ffc107'; }
                                   return (
                                      <tr key={name}>
                                         <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '13px', textAlign: 'center', verticalAlign: 'middle' }}>{name}</td>
                                         <td style={{ border: '1px solid #aaa', padding: '5px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px' }}>
                                           {raw}
                                           <span style={{ color: '#888', fontSize: '12px' }}> / {avg.toFixed(2)}</span>
                                         </td>
                                         <td style={{
                                           border: '1px solid #aaa',
                                           padding: '5px 8px',
                                           textAlign: 'center',
                                           verticalAlign: 'middle',
                                           fontSize: '13px',
                                           fontWeight: 600,
                                           color: sevColor,
                                         }}>
                                           {isHigh ? sevLevel : '阴性'}
                                         </td>
                                        <td style={{ border: '1px solid #aaa', padding: '5px 8px', fontSize: '12px', color: '#555', textAlign: 'left', verticalAlign: 'middle' }}>
                                          {(f as { desc?: string }).desc?.slice(0, 30) || '-'}
                                        </td>
                                      </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          )}
                        </>
                      ) : (
                        <>
                          {/* 通用量表结果表 */}
                           <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '6px', tableLayout: 'fixed' }}>
                             <thead>
                               <tr style={{ backgroundColor: '#f0f0f0' }}>
                                 <th style={{ border: '1px solid #aaa', padding: '6px 8px', width: '33.33%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>总分</th>
                                 <th style={{ border: '1px solid #aaa', padding: '6px 8px', width: '33.33%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>得分范围</th>
                                 <th style={{ border: '1px solid #aaa', padding: '6px 8px', width: '33.34%', fontSize: '13px', fontWeight: 600, textAlign: 'center', verticalAlign: 'middle' }}>临床判断</th>
                               </tr>
                             </thead>
                             <tbody>
                               <tr>
                                 <td style={{ border: '1px solid #aaa', padding: '8px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '20px', fontWeight: 700, color: levelColor, lineHeight: 1.2 }}>
                                   {totalScore}
                                 </td>
                                 <td style={{ border: '1px solid #aaa', padding: '6px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '13px', color: '#555' }}>
                                   0 - {scale?.scoreRule.maxScore ?? (scale?.questions?.length ?? 0) * Math.max((typeof scale?.optionType === 'number' ? scale.optionType : 2) - 1, 1)}
                                 </td>
                                 <td style={{ border: '1px solid #aaa', padding: '6px 8px', textAlign: 'center', verticalAlign: 'middle', fontSize: '14px', fontWeight: 600, color: levelColor }}>
                                   {record.resultLevel}
                                 </td>
                               </tr>
                             </tbody>
                           </table>
                        </>
                      )}

                       {/* 诊断描述 */}
                        {record.resultDiagnosis && (
                          <div style={{ fontSize: '13px', color: '#333', margin: '6px 0', lineHeight: 1.7, paddingLeft: '2px' }}>
                            <span style={{ fontWeight: 600, display: 'inline-block', minWidth: '52px' }}>结论：</span>
                            {record.resultDiagnosis}
                          </div>
                        )}

                        {/* 判断标准 */}
                        {judgmentStandard && (
                          <div style={{ fontSize: '12px', color: '#777', margin: '4px 0', lineHeight: 1.6, paddingLeft: '2px' }}>
                            <span style={{ fontWeight: 600, display: 'inline-block', minWidth: '64px' }}>判断标准：</span>
                            {judgmentStandard}
                          </div>
                        )}

                        {/* 完成时间 */}
                        <div style={{ fontSize: '12px', color: '#888', margin: '4px 0 2px', textAlign: 'right' }}>
                          完成时间：{formatDateTime(record.createdAt)}
                          {record.durationMs ? `   用时：${formatDuration(record.durationMs)}` : ''}
                        </div>
                      </div>
                    </div>
                  );
               })}
             </div>
           )}
         </div>

        {/* 综合建议 */}
        <div className="report-suggestion mb-6">
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '8px',
            paddingLeft: '8px',
            borderLeft: '4px solid #3182ce',
          }}>
            【综合建议】
          </h2>
          <div style={{
              border: '1px solid #888',
              padding: '12px 16px',
              fontSize: '14px',
              lineHeight: 1.8,
              color: '#333',
              textAlign: 'left',
              width: '100%',
              boxSizing: 'border-box',
            }}>
              {mostSevere?.resultSuggestion || records[0]?.resultSuggestion || (
                <>本次测评结果整体良好，建议保持规律作息，维持良好的心态，定期关注自身心理状态。</>
              )}
            <br />
            <span style={{ color: '#c53030', fontWeight: 600 }}>
              注：本测评结果仅供心理评估参考，不能替代专业精神科诊断。
              如有需要请及时前往正规医院心理科/精神科就诊，或寻求专业心理咨询师的帮助。
            </span>
          </div>
        </div>

        {/* 底部签名区 */}
        <div className="report-signature" style={{
           display: 'flex',
           justifyContent: 'flex-end',
           paddingTop: '16px',
           borderTop: '1px solid #999',
           fontSize: '14px',
         }}>
           <div style={{ textAlign: 'right', lineHeight: 2.2 }}>
             <div>
               <span>主试人：</span>
               <span className="signature-name" style={{ fontFamily: '"cursive", "楷体", serif', fontSize: '18px', marginLeft: '8px' }}>乐可</span>
               <span className="signature-line" style={{ display: 'inline-block', width: '120px', borderBottom: '1px solid #333', marginLeft: '8px', verticalAlign: 'middle' }}>&nbsp;</span>
             </div>
             <div>报告日期：{testDateTime || '-'}</div>
           </div>
         </div>

        {/* 底部备注 */}
        <div className="report-note" style={{
          marginTop: '16px',
          padding: '8px 12px',
          backgroundColor: '#fafafa',
          borderLeft: '3px solid #999',
          fontSize: '12px',
          color: '#666',
          lineHeight: 1.7,
        }}>
          说明：本报告由心理测评系统自动生成，所有测评结果均基于受测者的自我报告。
          测评结果仅供临床参考，不作为诊断依据。心理诊断应由专业精神科医生结合面谈和临床观察综合判断。
        </div>
      </div>
    </div>
  );
};

export default TaskReportPage;
