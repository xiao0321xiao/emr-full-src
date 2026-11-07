import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, FileText } from 'lucide-react';
import { useDocTabs } from './DocTabsContext';

export default function DocTabBar() {
  const { tabs, activeTabId, activateTab, closeTab } = useDocTabs();
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLButtonElement>(null);
  const lastClickRef = useRef<{ id: string; time: number } | null>(null);

  // 激活标签变化时滚动到可视区
  useEffect(() => {
    if (activeTabRef.current && scrollRef.current) {
      const el = activeTabRef.current;
      const container = scrollRef.current;
      const elLeft = el.offsetLeft;
      const elRight = elLeft + el.offsetWidth;
      const scrollLeft = container.scrollLeft;
      const scrollRight = scrollLeft + container.clientWidth;

      if (elLeft < scrollLeft) {
        container.scrollTo({ left: elLeft - 8, behavior: 'smooth' });
      } else if (elRight > scrollRight) {
        container.scrollTo({
          left: elRight - container.clientWidth + 8,
          behavior: 'smooth',
        });
      }
    }
  }, [activeTabId]);

  if (tabs.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border-b border-slate-200 flex-shrink-0 flex items-center print:hidden">
      <div
        ref={scrollRef}
        className="flex-1 overflow-x-auto overflow-y-hidden"
        style={{ scrollbarWidth: 'thin' }}
      >
        <div className="flex items-end h-10 px-1 gap-0.5 min-w-full">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                className={`group flex items-center h-9 px-3 rounded-t-md cursor-pointer transition-colors border border-b-0 flex-shrink-0 ${
                  isActive
                    ? 'bg-white border-slate-200 text-blue-700 -mb-px border-b-white'
                    : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
                }`}
                onClick={() => {
                  const now = Date.now();
                  const last = lastClickRef.current;
                  if (last && last.id === tab.id && now - last.time < 300) return;
                  lastClickRef.current = { id: tab.id, time: now };
                  activateTab(tab.id);
                  navigate(`${tab.basePath}/${tab.templateId}/${tab.recordId}`);
                }}
              >
                <FileText
                  className={`w-3.5 h-3.5 mr-1.5 flex-shrink-0 ${
                    isActive ? 'text-blue-500' : 'text-slate-400'
                  }`}
                />
                <span
                  className={`text-xs font-medium max-w-[140px] truncate ${
                    tab.isDirty ? 'italic' : ''
                  }`}
                >
                  {tab.title}
                </span>
                {tab.isDirty && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ml-1.5 flex-shrink-0 ${
                      isActive ? 'bg-orange-500' : 'bg-orange-400'
                    }`}
                    title="未保存修改"
                  />
                )}
                <button
                  type="button"
                  onClick={async (e) => {
                    e.stopPropagation();
                    const idx = tabs.findIndex((t) => t.id === tab.id);
                    const remaining = tabs.filter((t) => t.id !== tab.id);
                    const nextTab = remaining[idx] ?? remaining[idx - 1] ?? null;
                    const isActive = tab.id === activeTabId;
                    const closed = await closeTab(tab.id);
                    if (closed && isActive) {
                      if (nextTab) {
                        navigate(`${nextTab.basePath}/${nextTab.templateId}/${nextTab.recordId}`);
                      } else {
                        navigate(tab.basePath);
                      }
                    }
                  }}
                  className={`ml-1.5 p-0.5 rounded flex-shrink-0 transition-opacity ${
                    isActive
                      ? 'opacity-70 hover:opacity-100 hover:bg-slate-100'
                      : 'opacity-0 group-hover:opacity-70 hover:bg-slate-200'
                  }`}
                  aria-label={`关闭 ${tab.title}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
