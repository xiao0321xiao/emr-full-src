import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from 'react';
import { showConfirm } from '@lark-apaas/client-toolkit';

// ===== 类型定义 =====

export interface DocTab {
  /** tab 唯一 ID，通常为 templateId_recordId 或 templateId_new */
  id: string;
  /** 文书模板 ID */
  templateId: number;
  /** 记录 ID，新建时为 'new' */
  recordId: string;
  /** 标签显示标题 */
  title: string;
  /** 是否有未保存修改 */
  isDirty: boolean;
  /** 文书分类/标签 */
  category?: string;
  /** 打开时的基础路径（用于重建 URL） */
  basePath: string;
}

interface DocDraft {
  formData: Record<string, unknown>;
  richHtml?: string;
  timestamp: number;
}

interface DocTabsContextValue {
  tabs: DocTab[];
  activeTabId: string | null;
  /** 打开一个文书标签；已存在则激活 */
  openTab: (tab: Omit<DocTab, 'isDirty'> & { isDirty?: boolean }) => void;
  /** 关闭标签 */
  closeTab: (tabId: string, force?: boolean) => Promise<boolean>;
  /** 激活标签 */
  activateTab: (tabId: string) => void;
  /** 设置标签标题 */
  setTabTitle: (tabId: string, title: string) => void;
  /** 设置标签脏状态 */
  setTabDirty: (tabId: string, dirty: boolean) => void;
  /** 保存草稿到内存 */
  saveDraft: (tabId: string, draft: Omit<DocDraft, 'timestamp'>) => void;
  /** 读取草稿 */
  getDraft: (tabId: string) => DocDraft | null;
  /** 清空草稿 */
  clearDraft: (tabId: string) => void;
}

const DocTabsContext = createContext<DocTabsContextValue | null>(null);

const STORAGE_KEY = 'emr_doc_tabs_state';
const DRAFT_PREFIX = 'emr_draft_';

// ===== Provider =====

export function DocTabsProvider({ children }: { children: ReactNode }) {
  const [tabs, setTabs] = useState<DocTab[]>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      /* ignore */
    }
    return [];
  });
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Map<string, DocDraft>>(new Map());

  // 持久化 tabs 到 sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(tabs));
    } catch {
      /* ignore */
    }
  }, [tabs]);

  const openTab = useCallback((tab: Omit<DocTab, 'isDirty'> & { isDirty?: boolean }) => {
    setTabs((prev) => {
      const existing = prev.find((t) => t.id === tab.id);
      if (existing) {
        return prev;
      }
      return [...prev, { ...tab, isDirty: tab.isDirty ?? false }];
    });
    setActiveTabId(tab.id);
  }, []);

  const activateTab = useCallback((tabId: string) => {
    setActiveTabId(tabId);
  }, []);

  const setTabTitle = useCallback((tabId: string, title: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === tabId ? { ...t, title } : t)),
    );
  }, []);

  const setTabDirty = useCallback((tabId: string, dirty: boolean) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === tabId ? { ...t, isDirty: dirty } : t)),
    );
  }, []);

  const closeTab = useCallback(
    async (tabId: string, force = false): Promise<boolean> => {
      const tab = tabs.find((t) => t.id === tabId);
      if (!tab) return true;

      if (!force && tab.isDirty) {
        const confirmed = await showConfirm(
          `「${tab.title}」有未保存的修改，确定关闭吗？`,
        );
        if (!confirmed) return false;
      }

      setTabs((prev) => {
        const idx = prev.findIndex((t) => t.id === tabId);
        if (idx === -1) return prev;
        const next = prev.filter((t) => t.id !== tabId);
        // 如果关闭的是当前激活标签，切换到相邻标签
        if (tabId === activeTabId) {
          const nextActive = next[idx] ?? next[idx - 1] ?? null;
          setActiveTabId(nextActive ? nextActive.id : null);
        }
        return next;
      });

      // 清理草稿
      setDrafts((prev) => {
        const next = new Map(prev);
        next.delete(tabId);
        return next;
      });
      try {
        sessionStorage.removeItem(DRAFT_PREFIX + tabId);
      } catch {
        /* ignore */
      }

      return true;
    },
    [tabs, activeTabId],
  );

  const saveDraft = useCallback(
    (tabId: string, draft: Omit<DocDraft, 'timestamp'>) => {
      const withTs: DocDraft = { ...draft, timestamp: Date.now() };
      setDrafts((prev) => {
        const next = new Map(prev);
        next.set(tabId, withTs);
        return next;
      });
      // 同时持久化到 sessionStorage 作为备份
      try {
        sessionStorage.setItem(DRAFT_PREFIX + tabId, JSON.stringify(withTs));
      } catch {
        /* ignore */
      }
    },
    [],
  );

  const getDraft = useCallback(
    (tabId: string): DocDraft | null => {
      const inMem = drafts.get(tabId);
      if (inMem) return inMem;
      // 从 sessionStorage 恢复
      try {
        const raw = sessionStorage.getItem(DRAFT_PREFIX + tabId);
        if (raw) {
          const parsed = JSON.parse(raw) as DocDraft;
          setDrafts((prev) => {
            const next = new Map(prev);
            next.set(tabId, parsed);
            return next;
          });
          return parsed;
        }
      } catch {
        /* ignore */
      }
      return null;
    },
    [drafts],
  );

  const clearDraft = useCallback((tabId: string) => {
    setDrafts((prev) => {
      const next = new Map(prev);
      next.delete(tabId);
      return next;
    });
    try {
      sessionStorage.removeItem(DRAFT_PREFIX + tabId);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<DocTabsContextValue>(
    () => ({
      tabs,
      activeTabId,
      openTab,
      closeTab,
      activateTab,
      setTabTitle,
      setTabDirty,
      saveDraft,
      getDraft,
      clearDraft,
    }),
    [
      tabs,
      activeTabId,
      openTab,
      closeTab,
      activateTab,
      setTabTitle,
      setTabDirty,
      saveDraft,
      getDraft,
      clearDraft,
    ],
  );

  return (
    <DocTabsContext.Provider value={value}>{children}</DocTabsContext.Provider>
  );
}

// ===== Hook =====

export function useDocTabs(): DocTabsContextValue {
  const ctx = useContext(DocTabsContext);
  if (!ctx) {
    throw new Error('useDocTabs must be used within a DocTabsProvider');
  }
  return ctx;
}

/** 可选使用的版本，没有 provider 时返回 null */
export function useDocTabsSafe(): DocTabsContextValue | null {
  return useContext(DocTabsContext);
}
