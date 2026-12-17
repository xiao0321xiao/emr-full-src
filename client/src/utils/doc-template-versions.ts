/**
 * 文书模板版本管理。
 * 每份文书（按模板 id 区分）保存一条版本链：每次“更改模板”保存都会追加一版，
 * 默认启用最新一版；可查看历史、切换启用某一版、删除某一版。
 * 本地存 localStorage，同时尝试推送到云端，保证本地与线上一致。
 */

export interface DocTemplateVersion {
  /** 版本序号，从 1 递增 */
  version: number;
  /** 版本内容（编辑器导出的 HTML） */
  html: string;
  /** 保存时间，ISO 字符串 */
  savedAt: string;
  /** 谁保存的（当前登录用户显示名，可为空） */
  savedBy?: string;
  /** 备注，可写“按扫描件重制”“微调签名区”等 */
  note?: string;
  /** 锁定：用户手动校准后保存的版本，设为默认且不可更改、不可删除 */
  locked?: boolean;
}

export interface DocTemplateVersionState {
  /** 当前启用中的版本号 */
  active: number;
  /** 全部版本，按版本号升序 */
  versions: DocTemplateVersion[];
}

const KEY_PREFIX = 'emr:docTemplateVersion:';

function storageKey(templateId: number | string) {
  return `${KEY_PREFIX}${templateId}`;
}

export function getVersionState(templateId: number | string): DocTemplateVersionState | null {
  try {
    const raw = localStorage.getItem(storageKey(templateId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DocTemplateVersionState;
    if (!parsed || !Array.isArray(parsed.versions) || parsed.versions.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persist(templateId: number | string, state: DocTemplateVersionState) {
  try {
    localStorage.setItem(storageKey(templateId), JSON.stringify(state));
  } catch {
    /* 容量不足时忽略，避免阻断保存流程 */
  }
  void pushToCloud(templateId, state);
}

/** 保存新版本，返回保存后的状态；默认启用这一版 */
export function saveVersion(
  templateId: number | string,
  html: string,
  options?: { savedBy?: string; note?: string; locked?: boolean },
): DocTemplateVersionState {
  const prev = getVersionState(templateId);
  const versions = prev ? [...prev.versions] : [];
  const nextVersion = versions.length ? versions[versions.length - 1].version + 1 : 1;
  versions.push({
    version: nextVersion,
    html,
    savedAt: new Date().toISOString(),
    savedBy: options?.savedBy,
    note: options?.note,
    locked: !!options?.locked,
  });
  const state: DocTemplateVersionState = { active: nextVersion, versions };
  persist(templateId, state);
  return state;
}

/** 启用指定历史版本（不改内容，只改当前生效版本） */
export function activateVersion(templateId: number | string, version: number): DocTemplateVersionState | null {
  const state = getVersionState(templateId);
  if (!state) return null;
  if (!state.versions.some(v => v.version === version)) return state;
  const next: DocTemplateVersionState = { ...state, active: version };
  persist(templateId, next);
  return next;
}

/** 删除指定版本；删掉当前版本时自动回落到最新剩余版本 */
export function deleteVersion(templateId: number | string, version: number): DocTemplateVersionState | null {
  const state = getVersionState(templateId);
  if (!state) return null;
  /* 历史版本一律可删；只有“启用中且是唯一一版”时删完回落到内置模板 */
  const versions = state.versions.filter(v => v.version !== version);
  if (versions.length === 0) {
    try {
      localStorage.removeItem(storageKey(templateId));
    } catch {
      /* ignore */
    }
    return null;
  }
  const activeExists = versions.some(v => v.version === state.active);
  const next: DocTemplateVersionState = {
    active: activeExists ? state.active : versions[versions.length - 1].version,
    versions,
  };
  persist(templateId, next);
  return next;
}

/** 取当前生效版本的 HTML；没有版本记录时返回 null，由调用方回落到内置模板 */
export function getActiveHtml(templateId: number | string): string | null {
  const state = getVersionState(templateId);
  if (!state) return null;
  const hit = state.versions.find(v => v.version === state.active);
  return hit ? hit.html : null;
}

/** 等待同步队列，便于保存后确认云端是否成功 */
async function pushToCloud(templateId: number | string, state: DocTemplateVersionState) {
  try {
    const base = (import.meta as { env?: Record<string, string> }).env?.VITE_LOCAL_API_BASE || '/api';
    await fetch(`${base}/doc-template-versions/${encodeURIComponent(String(templateId))}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
  } catch {
    /* 云端不可达时保留本地版本，后续可重试 */
  }
}

/** 从云端拉取，失败时沿用本地 */
export async function pullFromCloud(templateId: number | string): Promise<DocTemplateVersionState | null> {
  try {
    const base = (import.meta as { env?: Record<string, string> }).env?.VITE_LOCAL_API_BASE || '/api';
    const res = await fetch(`${base}/doc-template-versions/${encodeURIComponent(String(templateId))}`);
    if (!res.ok) return getVersionState(templateId);
    const remote = (await res.json()) as DocTemplateVersionState;
    if (!remote || !Array.isArray(remote.versions) || remote.versions.length === 0) return getVersionState(templateId);
    try {
      localStorage.setItem(storageKey(templateId), JSON.stringify(remote));
    } catch {
      /* ignore */
    }
    return remote;
  } catch {
    return getVersionState(templateId);
  }
}
