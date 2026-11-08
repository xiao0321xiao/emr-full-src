import {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useMemo,
  useCallback,
} from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import './a4-stacking.css';
import {
  X,
  Printer,
  Image as ImageIcon,
  Save,
  BookOpen,
  PanelRightClose,
  PanelRightOpen,
  Copy,
  Search,
  GripVertical,
  Mail,
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  printFromDom,
  exportImageFromDom,
  exportPdfFromDom,
} from '@client/src/utils/print-pipeline';
import { exportDocxFromHtml, exportDocxFromDom } from '@client/src/utils/export-docx-from-html';
import { buildExportFileName } from '@client/src/utils/export-filename';
import SendEmailDialog, { type EmailAttachmentItem } from './SendEmailDialog';
import { buildEmailSubject } from '@client/src/utils/email-templates';
import { generatePdfBase64FromHtml, formatFileSize } from '@client/src/utils/email-pdf';
import { HOSPITAL_CN_NAME, HOSPITAL_EN_NAME } from '@client/src/utils/hospital-constants';

// ===== 类型定义 =====

export type ReferenceDocType = 'inpatient' | 'outpatient' | 'leke' | 'past';

export interface ReferenceDoc {
  id: string;
  type: ReferenceDocType;
  typeLabel: string;
  title: string;
  date: string;
  content?: string;
}

export interface A4DocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  titleBadge?: React.ReactNode;
  children: React.ReactNode;
  footerActions?: React.ReactNode;
  paperPadding?: string;
  showCloseButton?: boolean;
  showToolbar?: boolean;
  onPrint?: () => void;
  onExportImage?: () => void;
  onExportPdf?: () => void;
  onExportDocx?: () => void;
  onExportTemplate?: () => void;
  onSave?: () => void;
  printTitle?: string;
  showPageNumber?: boolean;
  paperWidthMm?: number;
  paperHeightMm?: number;
  // 参考资料
  showReference?: boolean;
  onShowReferenceChange?: (show: boolean) => void;
  referenceList?: ReferenceDoc[];
  onInsertToCursor?: (text: string) => void;
  onViewReference?: (doc: ReferenceDoc) => void;
  contentId?: string;
  // 发送给患者
  showSendToPatient?: boolean;
  patientName?: string;
  patientEmail?: string;
  patientKey?: string;
  documentType?: string;
  docRecordId?: string;
  recordNo?: string;
  generateDocHtml?: () => Promise<string> | string;
  onEmailSent?: () => void;
  // 内容是自带 A4 分页样式的 iframe 时，去掉外层纸的 padding/背景/阴影
  iframeA4Mode?: boolean;
  // 弹窗是否可拖动（按标题栏拖动）
  draggable?: boolean;
}

export interface A4DocumentDialogRef {
  insertText: (text: string) => void;
}

// ===== 主组件 =====

const A4DocumentDialog = forwardRef<A4DocumentDialogRef, A4DocumentDialogProps>(
  function A4DocumentDialog(props, ref) {
    const {
      open,
      onOpenChange,
      title,
      titleBadge,
      children,
      footerActions,
      paperPadding = '20mm',
      showCloseButton = true,
      showToolbar = false,
      onPrint,
      onExportImage,
      onExportPdf,
      onExportDocx,
      onExportTemplate,
      onSave,
      printTitle = title,
      showPageNumber = true,
      paperWidthMm = 210,
      paperHeightMm = 297,
      showReference = false,
      onShowReferenceChange,
      referenceList = [],
      onInsertToCursor,
      onViewReference,
      contentId,
      showSendToPatient = false,
      patientName = '',
      patientEmail = '',
      patientKey,
      documentType,
      docRecordId,
      recordNo,
      generateDocHtml,
      onEmailSent,
      iframeA4Mode = false,
      draggable = false,
    } = props;

    const [searchKeyword, setSearchKeyword] = useState('');
    const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
    const [emailDialogOpen, setEmailDialogOpen] = useState(false);
    const [emailPreparing, setEmailPreparing] = useState(false);
    const [emailSubject, setEmailSubject] = useState('');
    const [emailHtml, setEmailHtml] = useState('');
    const [emailDocHtml, setEmailDocHtml] = useState('');
    const [emailAttachments, setEmailAttachments] = useState<EmailAttachmentItem[]>([]);
    const [activeType, setActiveType] = useState<string>('all');
    const [innerShowReference, setInnerShowReference] = useState(false);
    const previewRef = useRef<HTMLDivElement>(null);
    const paperRef = useRef<HTMLDivElement>(null);
    const resizeRef = useRef<HTMLDivElement>(null);

    // 弹窗拖动状态
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const dragStartRef = useRef({
      x: 0,
      y: 0,
      startX: 0,
      startY: 0,
      dialogW: 0,
      dialogH: 0,
    });
    const dialogContentRef = useRef<HTMLDivElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    // 抽屉宽度（带 localStorage 持久化）
    const WIDTH_STORAGE_KEY = 'emr-history-panel-width';
    const [drawerWidth, setDrawerWidth] = useState<number>(() => {
      try {
        const saved = localStorage.getItem(WIDTH_STORAGE_KEY);
        if (saved) {
          const n = Number(saved);
          if (n >= 300 && n <= 600) return n;
        }
      } catch {
        // ignore
      }
      return 320;
    });

    // 拖拽调整宽度
    useEffect(() => {
      if (!effectiveShowReference) return;
      const handle = resizeRef.current;
      if (!handle) return;

      let isResizing = false;
      let startX = 0;
      let startWidth = 0;

      const onMouseDown = (e: MouseEvent) => {
        isResizing = true;
        startX = e.clientX;
        startWidth = drawerWidth;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        e.preventDefault();
      };

      const onMouseMove = (e: MouseEvent) => {
        if (!isResizing) return;
        // 注意：抽屉在右侧，向左拖动增加宽度。但是对于弹窗内抽屉，
        // 位置是右侧，向左拖动 = 宽度变大 = clientX 减小
        const delta = startX - e.clientX;
        const next = Math.min(600, Math.max(300, startWidth + delta));
        setDrawerWidth(next);
      };

      const onMouseUp = () => {
        if (!isResizing) return;
        isResizing = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        try {
          localStorage.setItem(WIDTH_STORAGE_KEY, String(drawerWidth));
        } catch {
          // ignore
        }
      };

      handle.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      return () => {
        handle.removeEventListener('mousedown', onMouseDown);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };
    }, [effectiveShowReference, drawerWidth]);

    useImperativeHandle(ref, () => ({
      insertText: (text: string) => {
        if (onInsertToCursor) {
          onInsertToCursor(text);
        }
      },
    }));

    // 类型筛选 Tab
    const TYPE_TABS: { key: string; label: string }[] = [
      { key: 'all', label: '全部' },
      { key: 'inpatient', label: '住院' },
      { key: 'outpatient', label: '门诊' },
      { key: 'leke', label: 'LEKE' },
      { key: 'past', label: '既往住院' },
    ];

    // 搜索 + 按 type 筛选
    const filteredDocs = useMemo(() => {
      return referenceList.filter((doc) => {
        if (activeType !== 'all' && doc.type !== activeType) return false;
        if (!searchKeyword) return true;
        const kw = searchKeyword.toLowerCase();
        return (
          doc.title.toLowerCase().includes(kw) ||
          doc.typeLabel.toLowerCase().includes(kw)
        );
      });
    }, [referenceList, searchKeyword, activeType]);

    const selectedDoc =
      referenceList.find((d: ReferenceDoc) => d.id === selectedDocId) ?? null;

    const handleSendEmail = useCallback(async () => {
      if (!patientEmail) {
        toast.warning('该患者未设置邮箱');
        return;
      }
      setEmailPreparing(true);
      try {
        let docHtml = '';
        if (generateDocHtml) {
          docHtml = await generateDocHtml();
        } else if (paperRef.current) {
          docHtml = paperRef.current.outerHTML;
        }
        setEmailDocHtml(docHtml);

        const subj = buildEmailSubject(documentType || title, patientName);
        setEmailSubject(subj);

        const genericHtml = buildGenericEmailHtml(patientName, documentType || title, recordNo || '');
        setEmailHtml(genericHtml);

        if (docHtml) {
          const filename = `${documentType || '文书'}_${patientName}_${recordNo || '001'}.pdf`;
          try {
            const pdfResult = await generatePdfBase64FromHtml({
              html: docHtml,
              filename,
            });
            if (pdfResult) {
              const sizeBytes = Math.round((pdfResult.base64.length * 3) / 4);
              setEmailAttachments([{
                filename: pdfResult.filename,
                contentBase64: pdfResult.base64,
                size: formatFileSize(sizeBytes),
                type: 'application/pdf',
              }]);
            } else {
              logger.warn('生成PDF附件失败：未找到可渲染页面');
              setEmailAttachments([]);
            }
          } catch (pdfErr) {
            logger.warn('生成PDF附件失败', pdfErr);
            setEmailAttachments([]);
          }
        }

        setEmailDialogOpen(true);
      } catch (err) {
        logger.error('准备邮件失败', err);
        toast.error('准备邮件失败');
      } finally {
        setEmailPreparing(false);
      }
    }, [patientName, patientEmail, documentType, title, recordNo, generateDocHtml]);

    const effectiveShowReference = onShowReferenceChange
      ? showReference
      : innerShowReference;

    const handleToggleReference = () => {
      if (onShowReferenceChange) {
        onShowReferenceChange(!showReference);
      } else {
        setInnerShowReference((prev) => !prev);
      }
    };

    const handleInsertSelected = useCallback(() => {
      if (!selectedDoc || !onInsertToCursor) return;
      // 优先插入用户在预览区选中的文本
      let textToInsert = '';
      const sel = window.getSelection();
      if (sel && sel.toString().trim()) {
        textToInsert = sel.toString();
      } else {
        textToInsert = selectedDoc.content ?? selectedDoc.title;
      }
      onInsertToCursor(textToInsert);
    }, [selectedDoc, onInsertToCursor]);

    const handleCopyAll = useCallback(async () => {
      if (!selectedDoc) return;
      const text = selectedDoc.content ?? '';
      try {
        await navigator.clipboard.writeText(text);
        toast.success('已复制到剪贴板');
      } catch {
        // 降级：execCommand
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          toast.success('已复制到剪贴板');
        } catch (copyErr) {
          logger.warn('复制失败', copyErr);
          toast.error('复制失败，请手动选择复制');
        }
        document.body.removeChild(ta);
      }
    }, [selectedDoc]);

    // 打开弹窗时清空选中与搜索 + 重置拖动位置
    useEffect(() => {
      if (!open) {
        setSelectedDocId(null);
        setSearchKeyword('');
        setActiveType('all');
        setDragOffset({ x: 0, y: 0 });
      }
    }, [open]);

    // 标题栏拖动开始
    const handleHeaderMouseDown = (e: React.MouseEvent) => {
      if (!draggable) return;
      // 点击在按钮/输入框等交互元素上不触发拖动
      const target = e.target as HTMLElement;
      if (target.closest('button, input, textarea, select, a')) return;

      e.preventDefault();
      // 通过事件目标找到 dialog-content 元素（DialogContent 不是 forwardRef，不能直接挂 ref）
      const dialogEl = (e.currentTarget as HTMLElement).closest(
        '[data-slot="dialog-content"]',
      ) as HTMLElement | null;
      const rect = dialogEl?.getBoundingClientRect();
      dialogContentRef.current = dialogEl as HTMLDivElement | null;
      dragStartRef.current = {
        x: dragOffset.x,
        y: dragOffset.y,
        startX: e.clientX,
        startY: e.clientY,
        dialogW: rect?.width ?? 0,
        dialogH: rect?.height ?? 0,
      };
      setIsDragging(true);
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = 'none';
    };

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStartRef.current.startX;
      const dy = e.clientY - dragStartRef.current.startY;

      // 限制在视口范围内（至少保留 80px 在可视区内）
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minVisible = 80;
      const halfW = dragStartRef.current.dialogW / 2;
      const halfH = dragStartRef.current.dialogH / 2;

      let nextX = dragStartRef.current.x + dx;
      let nextY = dragStartRef.current.y + dy;

      // 水平边界：弹窗至少 minVisible 在屏幕内
      const maxX = halfW - minVisible;
      const minX = -(halfW - minVisible);
      nextX = Math.min(maxX, Math.max(minX, nextX));

      // 垂直边界
      const maxY = halfH - minVisible;
      const minY = -(halfH - minVisible);
      nextY = Math.min(maxY, Math.max(minY, nextY));

      setDragOffset({ x: nextX, y: nextY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
    };

    return (
      <>
        <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="p-0 overflow-hidden flex flex-col a4-editor-dialog"
          id={contentId}
          style={{
            width: '1100px',
            maxWidth: '95vw',
            maxHeight: 'calc(100vh - 80px)',
            height: 'auto',
            borderRadius: '8px',
            marginLeft: `${dragOffset.x}px`,
            marginTop: `${dragOffset.y}px`,
            transition: isDragging ? 'none' : undefined,
          }}
        >
          {/* ===== 顶部标题栏 ===== */}
          <DialogHeader
            className={
              'px-5 pt-3 pb-2 border-b border-slate-200 flex-shrink-0 flex flex-row items-center justify-between ' +
              (draggable ? 'cursor-grab active:cursor-grabbing select-none' : '')
            }
            onMouseDown={handleHeaderMouseDown}
          >
            <DialogTitle className="text-base font-medium flex items-center gap-2 m-0">
              {title}
              {titleBadge && <span className="ml-2">{titleBadge}</span>}
            </DialogTitle>
            <DialogDescription className="sr-only">{title}</DialogDescription>
            {showToolbar && (
              <div className="flex items-center gap-1">
                {onSave && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onSave}
                    className="h-8 text-xs"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    保存
                  </Button>
                )}
                {onPrint && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onPrint}
                    className="h-8 text-xs"
                  >
                    <Printer className="w-4 h-4 mr-1" />
                    打印
                  </Button>
                )}
                {!onPrint && showToolbar && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (paperRef.current) {
                        printFromDom(paperRef.current, printTitle);
                      }
                    }}
                    className="h-8 text-xs"
                  >
                    <Printer className="w-4 h-4 mr-1" />
                    打印
                  </Button>
                )}
                {onExportImage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onExportImage}
                    className="h-8 text-xs"
                  >
                    <ImageIcon className="w-4 h-4 mr-1" />
                    导出图片
                  </Button>
                )}
                {!onExportImage && showToolbar && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      if (!paperRef.current) {
                        toast.warning('文档内容未就绪，请稍后再试');
                        return;
                      }
                      try {
                        await exportImageFromDom(paperRef.current, printTitle);
                      } catch (e) {
                        logger.error('默认导出图片失败', e);
                        // toast 已在 exportImageFromDom 内部展示
                      }
                    }}
                    className="h-8 text-xs"
                  >
                    <ImageIcon className="w-4 h-4 mr-1" />
                    导出图片
                  </Button>
                )}
                {onExportPdf && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onExportPdf}
                    className="h-8 text-xs"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    导出PDF
                  </Button>
                )}
                {!onExportPdf && showToolbar && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      if (!paperRef.current) {
                        toast.warning('文档内容未就绪，请稍后再试');
                        return;
                      }
                      try {
                        await exportPdfFromDom(paperRef.current, printTitle);
                      } catch (e) {
                        logger.error('默认导出 PDF 失败', e);
                        // toast 已在 exportPdfFromDom 内部展示
                      }
                    }}
                    className="h-8 text-xs"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    导出PDF
                  </Button>
                )}
                {showSendToPatient && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSendEmail}
                    disabled={emailPreparing}
                    className="h-8 text-xs"
                  >
                    <Mail className="w-4 h-4 mr-1" />
                    发送给患者
                  </Button>
                )}
                {/* 参考资料切换按钮 */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleReference}
                  className="h-8 text-xs"
                  aria-label={effectiveShowReference ? '收起参考资料' : '展开参考资料'}
                >
                  {effectiveShowReference ? (
                    <PanelRightClose className="w-4 h-4 mr-1" />
                  ) : (
                    <PanelRightOpen className="w-4 h-4 mr-1" />
                  )}
                  参考资料
                </Button>
              </div>
            )}
          </DialogHeader>

          {/* ===== 中部主体 ===== */}
          <div className="flex-1 min-h-0 flex overflow-hidden">
            {/* —— 左侧 A4 纸张画布 —— */}
            <div className="a4-canvas flex-1 min-h-0">
              <A4SinglePaper
                paperPadding={paperPadding}
                showPageNumber={showPageNumber}
                paperWidthMm={paperWidthMm}
                paperHeightMm={paperHeightMm}
                iframeA4Mode={iframeA4Mode}
                bareCanvas={true}
                ref={paperRef}
              >
                {children}
              </A4SinglePaper>
            </div>

            {/* —— 参考资料抽屉左侧拖拽条 —— */}
            {effectiveShowReference && (
              <div
                ref={resizeRef}
                className="flex-shrink-0 w-1 cursor-col-resize hover:bg-blue-400 transition-colors bg-slate-200 group relative"
                title="拖拽调整宽度"
              >
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <GripVertical className="w-3 h-3 text-slate-500" />
                </div>
              </div>
            )}

            {/* —— 右侧参考资料抽屉 —— */}
            <div
              className="flex-shrink-0 border-l-0 bg-white overflow-hidden transition-[width] duration-200 ease-in-out"
              style={{ width: effectiveShowReference ? `${drawerWidth}px` : '0px' }}
            >
              <div
                className="flex flex-col h-full"
                style={{ width: `${drawerWidth}px`, flexShrink: 0 }}
              >
                {/* 面板头部 */}
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 flex-shrink-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <BookOpen className="w-4 h-4" />
                    参考资料 / 历史文书
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleReference}
                    className="p-1 rounded hover:bg-slate-100"
                    aria-label="收起参考资料"
                  >
                    <X className="w-4 h-4 text-slate-500" />
                  </button>
                </div>

                {/* 类型筛选 Tab */}
                <div className="flex items-center gap-0.5 px-2 pt-2 pb-1 border-b border-slate-100 flex-shrink-0 overflow-x-auto">
                  {TYPE_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveType(tab.key)}
                      className={
                        'px-2 py-1 text-xs rounded whitespace-nowrap transition-colors ' +
                        (activeType === tab.key
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700')
                      }
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* 搜索框 */}
                <div className="px-3 py-2 flex-shrink-0">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <Input
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      placeholder="搜索文书名..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                </div>

                {/* 文书列表 */}
                <div className="flex-1 min-h-0 overflow-y-auto px-2">
                  {filteredDocs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                      <BookOpen className="w-8 h-8 mb-2 opacity-40" />
                      <div className="text-xs">
                        {referenceList.length === 0
                          ? '暂无该患者的历史文书记录'
                          : '未找到匹配的文书'}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1 py-1">
                      {filteredDocs.map((doc: ReferenceDoc) => (
                        <div
                          key={doc.id}
                          className={
                            'rounded transition-colors ' +
                            (selectedDocId === doc.id
                              ? 'bg-blue-50 text-blue-700'
                              : 'hover:bg-slate-50 text-slate-700')
                          }
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedDocId(doc.id)}
                            className="w-full text-left px-2.5 py-2"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="truncate font-medium text-xs flex-1">
                                {doc.title}
                              </div>
                              <Badge
                                variant="outline"
                                className="flex-shrink-0 h-5 px-1.5 text-[10px] font-normal"
                              >
                                {doc.typeLabel}
                              </Badge>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {doc.date}
                            </div>
                          </button>
                          {onViewReference && (
                            <div className="px-2.5 pb-1.5 -mt-0.5">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-[10px] text-blue-600 hover:text-blue-700 hover:bg-blue-100/50 w-full"
                                onClick={() => onViewReference(doc)}
                              >
                                <BookOpen className="w-3 h-3 mr-1" />
                                查看完整文书
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 选中文书预览区 */}
                {selectedDoc && (
                  <div
                    className="border-t border-slate-200 flex-shrink-0 flex flex-col"
                    style={{ height: '45%' }}
                  >
                    <div className="px-3 py-1.5 text-xs font-medium text-slate-600 flex-shrink-0 bg-slate-50 flex items-center justify-between">
                      <span className="truncate pr-2 flex items-center gap-1">
                        <span className="inline-block w-1 h-3 bg-slate-300 rounded-full" />
                        文本预览：{selectedDoc.title}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-1.5 text-[10px] text-slate-500 hover:text-slate-700 flex-shrink-0"
                        onClick={handleCopyAll}
                      >
                        <Copy className="w-3 h-3 mr-0.5" />
                        全选复制
                      </Button>
                    </div>
                    <div
                      ref={previewRef}
                      className="flex-1 min-h-0 overflow-y-auto px-3 py-2 text-xs text-slate-600 leading-relaxed whitespace-pre-wrap select-text"
                    >
                      {selectedDoc.content ?? '（暂无内容）'}
                    </div>
                    <div className="px-3 py-2 border-t border-slate-200 flex-shrink-0">
                      <Button
                        size="sm"
                        className="w-full h-7 text-xs"
                        style={{ backgroundColor: '#2b6cb0' }}
                        onClick={handleInsertSelected}
                        disabled={!onInsertToCursor}
                      >
                        <Copy className="w-3.5 h-3.5 mr-1" />
                        插入到光标处
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ===== 底部按钮栏 ===== */}
          <div className="px-5 py-2.5 border-t border-slate-200 flex items-center justify-between gap-2 flex-shrink-0 bg-white">
            <div className="flex items-center gap-2">
              {showCloseButton && (
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  <X className="w-4 h-4 mr-1" /> 关闭
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">{footerActions}</div>
          </div>
        </DialogContent>
      </Dialog>

      <SendEmailDialog
        open={emailDialogOpen}
        onOpenChange={setEmailDialogOpen}
        patientName={patientName}
        patientEmail={patientEmail}
        patientKey={patientKey}
        documentType={documentType || title}
        docRecordId={docRecordId}
        recordNo={recordNo}
        defaultSubject={emailSubject}
        emailHtml={emailHtml}
        attachments={emailAttachments}
        docPreviewHtml={emailDocHtml}
        onSent={onEmailSent}
      />
      </>
    );
  },
);

function buildGenericEmailHtml(patientName: string, docName: string, recordNo: string): string {
  const now = new Date().toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
  const hospitalName = HOSPITAL_CN_NAME;
  const hospitalEn = HOSPITAL_EN_NAME;

  return `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head><meta charset="UTF-8" /><title>${docName}</title></head>
    <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 24px 0;">
        <tr><td align="center">
          <table width="680" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); overflow: hidden;">
            <tr><td style="background: linear-gradient(135deg, #2b6cb0 0%, #2c5282 100%); padding: 20px 32px;">
              <div style="color: #ffffff; font-size: 18px; font-weight: 600;">${hospitalName}</div>
              <div style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 1px; margin-top: 2px;">${hospitalEn}</div>
            </td></tr>
            <tr><td style="padding: 32px 40px 24px 40px;">
              <h1 style="margin: 0 0 24px 0; font-size: 20px; color: #1f2937; text-align: center; font-weight: 600;">【${docName}】已为您开具</h1>
              <p style="margin: 0 0 16px 0; color: #1f2937; font-size: 16px; font-weight: 500;">${patientName}您好！</p>
              <p style="margin: 0 0 16px 0; line-height: 1.8; color: #374151; font-size: 15px;">
                医生已为您开具《${docName}》，相关文件已作为附件随本邮件发送，请查阅。
              </p>
              <p style="margin: 0 0 16px 0; line-height: 1.8; color: #374151; font-size: 15px;">
                如有疑问请致电我院导诊台，或前往相应科室咨询。
              </p>
              <div style="margin-top: 32px; text-align: right; color: #4b5563;">
                <p style="margin: 0 0 4px 0; font-size: 15px; font-weight: 500;">${hospitalName}</p>
                <p style="margin: 0; font-size: 13px; color: #9ca3af;">${now}</p>
              </div>
            </td></tr>
            <tr><td style="padding: 16px 40px 24px 40px; border-top: 1px solid #f3f4f6;">
              <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">本邮件由系统自动发送，请勿直接回复。</p>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

// ===== A4 纸张组件（min-height 模式，内容多时纵向延伸） =====

interface A4SinglePaperProps {
  children: React.ReactNode;
  paperPadding?: string;
  showPageNumber?: boolean;
  paperWidthMm?: number;
  paperHeightMm?: number;
  iframeA4Mode?: boolean;
  // 外层画布裸模式：去掉自身滚动和内边距，让外层容器负责滚动（避免双滚动条）
  bareCanvas?: boolean;
}

const A4SinglePaper = forwardRef<HTMLDivElement, A4SinglePaperProps>(
  function A4SinglePaper(
    {
      children,
      paperPadding = '20mm',
      showPageNumber = true,
      paperWidthMm = 210,
      paperHeightMm = 297,
      iframeA4Mode = false,
      bareCanvas = false,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    const PAPER_WIDTH = 794;
    const PAPER_HEIGHT = 1123;

    useEffect(() => {
      if (!containerRef.current) return;
      const container = containerRef.current;

      const updateScale = () => {
        const containerWidth = container.clientWidth;
        const available = Math.max(containerWidth - 32, 100);
        setScale(available / PAPER_WIDTH);
      };

      updateScale();
      const ro = new ResizeObserver(updateScale);
      ro.observe(container);
      return () => ro.disconnect();
    }, []);

    return (
      <div
        ref={containerRef}
        className={
          iframeA4Mode || bareCanvas
            ? 'a4-canvas a4-canvas-inner-bare'
            : 'a4-canvas'
        }
      >
        <div
          ref={ref}
          className={iframeA4Mode ? 'a4-paper iframe-a4-mode' : 'a4-paper'}
          style={iframeA4Mode ? {
            width: `${PAPER_WIDTH}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
          } : {
            width: `${PAPER_WIDTH}px`,
            minHeight: `${PAPER_HEIGHT}px`,
            padding: paperPadding,
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
          }}
        >
          <div style={{ width: '100%', position: 'relative' }}>
            {children}
          </div>
          {showPageNumber && !iframeA4Mode && (
            <div
              style={{
                position: 'absolute',
              bottom: '32px',
              left: 0,
              right: 0,
              textAlign: 'center',
              fontSize: '13px',
              color: '#666',
                fontFamily: 'SimSun, 宋体, serif',
              }}
            >
              第 1 页 / 共 1 页
            </div>
          )}
        </div>
      </div>
    );
  },
);

export { A4DocumentDialog };
export default A4DocumentDialog;
