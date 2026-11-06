import {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useMemo,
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
} from 'lucide-react';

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
  onSave?: () => void;
  showPageNumber?: boolean;
  paperWidthMm?: number;
  paperHeightMm?: number;
  // 参考资料
  showReference?: boolean;
  onShowReferenceChange?: (show: boolean) => void;
  referenceList?: ReferenceDoc[];
  onInsertToCursor?: (text: string) => void;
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
      paperPadding = '20mm 25mm',
      showCloseButton = true,
      showToolbar = false,
      onPrint,
      onExportImage,
      onSave,
      showPageNumber = true,
      paperWidthMm = 210,
      paperHeightMm = 297,
      showReference = false,
      onShowReferenceChange,
      referenceList = [],
      onInsertToCursor,
    } = props;

    const [searchKeyword, setSearchKeyword] = useState('');
    const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
    const paperRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      insertText: (text: string) => {
        if (onInsertToCursor) {
          onInsertToCursor(text);
        }
      },
    }));

    // 搜索 + 按 type 分组
    const groupedDocs = useMemo(() => {
      const filtered = referenceList.filter((doc) => {
        if (!searchKeyword) return true;
        const kw = searchKeyword.toLowerCase();
        return (
          doc.title.toLowerCase().includes(kw) ||
          doc.typeLabel.toLowerCase().includes(kw)
        );
      });
      const groups: Record<string, { typeLabel: string; docs: ReferenceDoc[] }> = {};
      for (const doc of filtered) {
        if (!groups[doc.type]) {
          groups[doc.type] = { typeLabel: doc.typeLabel, docs: [] };
        }
        groups[doc.type].docs.push(doc);
      }
      return groups;
    }, [referenceList, searchKeyword]);

    const selectedDoc =
      referenceList.find((d: ReferenceDoc) => d.id === selectedDocId) ?? null;

    const handleToggleReference = () => {
      if (onShowReferenceChange) {
        onShowReferenceChange(!showReference);
      }
    };

    const handleInsertSelected = () => {
      if (!selectedDoc || !onInsertToCursor) return;
      onInsertToCursor(selectedDoc.content ?? selectedDoc.title);
    };

    // 打开弹窗时清空选中与搜索
    useEffect(() => {
      if (!open) {
        setSelectedDocId(null);
        setSearchKeyword('');
      }
    }, [open]);

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="p-0 overflow-hidden flex flex-col"
          style={{
            width: '1100px',
            maxWidth: '95vw',
            height: '92vh',
            maxHeight: '92vh',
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
            <div
              className="overflow-y-auto overflow-x-hidden flex-1 min-h-0"
              style={{ backgroundColor: '#e2e8f0' }}
            >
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

            {/* —— 右侧参考资料抽屉 —— */}
            <div
              className="flex-shrink-0 border-l border-slate-200 bg-white overflow-hidden transition-[width] duration-200 ease-in-out"
              style={{ width: showReference ? '320px' : '0px' }}
            >
              <div
                className="flex flex-col h-full w-[320px]"
                style={{ flexShrink: 0 }}
              >
                {/* 面板头部 */}
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 flex-shrink-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <BookOpen className="w-4 h-4" />
                    参考资料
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

                {/* 搜索框 */}
                <div className="px-3 py-2 flex-shrink-0">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <Input
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      placeholder="搜索文书..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                </div>

                {/* 文书列表（按类型分组） */}
                <div className="flex-1 overflow-y-auto px-2">
                  {Object.keys(groupedDocs).length === 0 ? (
                    <div className="text-xs text-slate-400 text-center py-6">
                      暂无参考资料
                    </div>
                  ) : (
                    Object.values(groupedDocs).map((group) => (
                      <div key={group.typeLabel} className="mb-3">
                        <div className="px-2 py-1 text-xs font-medium text-slate-500">
                          {group.typeLabel}
                        </div>
                        <div className="space-y-0.5">
                          {group.docs.map((doc: ReferenceDoc) => (
                            <button
                              key={doc.id}
                              type="button"
                              onClick={() => setSelectedDocId(doc.id)}
                              className={
                                'w-full text-left px-2 py-1.5 rounded text-xs transition-colors ' +
                                (selectedDocId === doc.id
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'hover:bg-slate-100 text-slate-700')
                              }
                            >
                              <div className="truncate font-medium">
                                {doc.title}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {doc.date}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* 选中文书预览区 */}
                {selectedDoc && (
                  <div
                    className="border-t border-slate-200 flex-shrink-0 flex flex-col"
                    style={{ height: '40%' }}
                  >
                    <div className="px-3 py-1.5 text-xs font-medium text-slate-600 flex-shrink-0 bg-slate-50">
                      预览：{selectedDoc.title}
                    </div>
                    <div className="flex-1 overflow-y-auto px-3 py-2 text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                      {selectedDoc.content ?? '（暂无内容）'}
                    </div>
                    <div className="px-3 py-2 border-t border-slate-200 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full h-7 text-xs"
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
      paperPadding = '20mm 25mm',
      showPageNumber = true,
      paperWidthMm = 210,
      paperHeightMm = 297,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useEffect(() => {
      if (!containerRef.current) return;
      const container = containerRef.current;

      const updateScale = () => {
        const containerWidth = container.clientWidth;
        // 1mm ≈ 3.7795px
        const paperPx = paperWidthMm * 3.7795275591;
        const available = containerWidth - 48; // 两侧留白
        if (paperPx > available) {
          setScale(available / paperPx);
        } else {
          setScale(1);
        }
      };

      updateScale();
      const ro = new ResizeObserver(updateScale);
      ro.observe(container);
      return () => ro.disconnect();
    }, [paperWidthMm]);

    return (
      <div
        ref={containerRef}
        style={{
          padding: '24px 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          minHeight: '100%',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          ref={ref}
          style={{
            width: `${paperWidthMm}mm`,
            minHeight: `${paperHeightMm}mm`,
            padding: paperPadding,
            paddingBottom: '16mm', // 底部留出页码空间
            margin: 0,
            background: '#fff',
            border: '1px solid #cbd5e1',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
            boxSizing: 'border-box',
            position: 'relative',
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            flexShrink: 0,
          }}
        >
          <div style={{ width: '100%', position: 'relative' }}>
            {children}
          </div>
          {showPageNumber && (
            <div
              style={{
                position: 'absolute',
                bottom: '8mm',
                left: 0,
                right: 0,
                textAlign: 'center',
                fontSize: '9pt',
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
