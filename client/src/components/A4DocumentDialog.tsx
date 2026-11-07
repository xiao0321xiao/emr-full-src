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
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  printFromDom,
  exportImageFromDom,
  exportPdfFromDom,
} from '@client/src/utils/print-pipeline';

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
  contentId?: string;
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
      onSave,
      printTitle = title,
      showPageNumber = true,
      paperWidthMm = 210,
      paperHeightMm = 297,
      showReference = false,
      onShowReferenceChange,
      referenceList = [],
      onInsertToCursor,
      contentId,
    } = props;

    const [searchKeyword, setSearchKeyword] = useState('');
    const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
    const [activeType, setActiveType] = useState<string>('all');
    const previewRef = useRef<HTMLDivElement>(null);
    const paperRef = useRef<HTMLDivElement>(null);
    const resizeRef = useRef<HTMLDivElement>(null);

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
      if (!showReference) return;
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
    }, [showReference, drawerWidth]);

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

    const handleToggleReference = () => {
      if (onShowReferenceChange) {
        onShowReferenceChange(!showReference);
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

    // 打开弹窗时清空选中与搜索
    useEffect(() => {
      if (!open) {
        setSelectedDocId(null);
        setSearchKeyword('');
        setActiveType('all');
      }
    }, [open]);

    return (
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
          }}
        >
          {/* ===== 顶部标题栏 ===== */}
          <DialogHeader className="px-5 pt-3 pb-2 border-b border-slate-200 flex-shrink-0 flex flex-row items-center justify-between">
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
                      if (paperRef.current) {
                        try {
                          await exportImageFromDom(paperRef.current, printTitle);
                        } catch {
                          // toast already shown
                        }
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
                      if (paperRef.current) {
                        try {
                          await exportPdfFromDom(paperRef.current, printTitle);
                        } catch {
                          // toast already shown
                        }
                      }
                    }}
                    className="h-8 text-xs"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    导出PDF
                  </Button>
                )}
                {/* 参考资料切换按钮 */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleReference}
                  className="h-8 text-xs"
                  aria-label={showReference ? '收起参考资料' : '展开参考资料'}
                >
                  {showReference ? (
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
                ref={paperRef}
              >
                {children}
              </A4SinglePaper>
            </div>

            {/* —— 参考资料抽屉左侧拖拽条 —— */}
            {showReference && (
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
              style={{ width: showReference ? `${drawerWidth}px` : '0px' }}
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
                <div className="flex-1 overflow-y-auto px-2">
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
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setSelectedDocId(doc.id)}
                          className={
                            'w-full text-left px-2.5 py-2 rounded transition-colors ' +
                            (selectedDocId === doc.id
                              ? 'bg-blue-50 text-blue-700'
                              : 'hover:bg-slate-50 text-slate-700')
                          }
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
                      <span className="truncate pr-2">预览：{selectedDoc.title}</span>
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
                      className="flex-1 overflow-y-auto px-3 py-2 text-xs text-slate-600 leading-relaxed whitespace-pre-wrap select-text"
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
    );
  },
);

// ===== A4 纸张组件（min-height 模式，内容多时纵向延伸） =====

interface A4SinglePaperProps {
  children: React.ReactNode;
  paperPadding?: string;
  showPageNumber?: boolean;
  paperWidthMm?: number;
  paperHeightMm?: number;
}

const A4SinglePaper = forwardRef<HTMLDivElement, A4SinglePaperProps>(
  function A4SinglePaper(
    {
      children,
      paperPadding = '20mm',
      showPageNumber = true,
      paperWidthMm = 210,
      paperHeightMm = 297,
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
        className="a4-canvas"
      >
        <div
          ref={ref}
          className="a4-paper"
          style={{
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
          {showPageNumber && (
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
