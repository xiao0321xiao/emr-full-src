const STORAGE_KEY = 'scaleBatch';

/** 批量测评中第一步填写的本人信息，后续量表直接沿用，不再重复填写 */
export interface BatchPatientInfo {
  userName: string;
  gender: string;
  age: string;
  education: string;
  maritalStatus: string;
  isAnonymous: boolean;
}

export interface BatchState {
  scales: string[];
  currentIndex: number;
  recordIds: string[];
  patientInfo?: BatchPatientInfo;
}

/**
 * 从 URL searchParams 解析 batch 参数
 * 返回解析后的量表 key 数组，无效或为空时返回空数组
 */
export function parseBatchFromUrl(searchParams: URLSearchParams): string[] {
  const raw = searchParams.get('batch');
  if (!raw) return [];
  const scales = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return scales;
}

/**
 * 从 sessionStorage 读取批量测评状态
 */
export function loadBatchState(): BatchState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BatchState;
    if (
      Array.isArray(parsed.scales) &&
      typeof parsed.currentIndex === 'number' &&
      Array.isArray(parsed.recordIds)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 保存批量测评状态到 sessionStorage
 */
export function saveBatchState(state: BatchState): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

/**
 * 清空 sessionStorage 中的批量测评状态
 */
export function clearBatchState(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * 初始化批量测评状态：
 * - URL 有 batch 参数且量表数 > 1：以 URL 为准初始化并写入 sessionStorage
 * - URL 无 batch 参数：不自动恢复 sessionStorage（避免干扰单量表）
 * - URL 有 batch 参数但只有 1 个量表：视为单量表，不进入批量模式
 */
export function initBatchState(
  searchParams: URLSearchParams,
): BatchState | null {
  const urlScales = parseBatchFromUrl(searchParams);
  if (urlScales.length > 1) {
    const saved = loadBatchState();
    const state: BatchState = {
      scales: urlScales,
      currentIndex: 0,
      recordIds: [],
      ...(saved?.patientInfo ? { patientInfo: saved.patientInfo } : {}),
    };
    saveBatchState(state);
    return state;
  }
  return null;
}

/** 记下第一步填写的本人信息，供批量里后续量表直接沿用 */
export function saveBatchPatientInfo(
  state: BatchState,
  info: BatchPatientInfo,
): BatchState {
  const next: BatchState = { ...state, patientInfo: { ...info } };
  saveBatchState(next);
  return next;
}

/**
 * 从 sessionStorage 恢复当前进度：
 * 1. URL 有 batch 参数：
 *    - 若 sessionStorage 中已有且 scales 相同且 currentIndex 匹配当前量表 → 恢复（刷新场景）
 *    - 否则以 URL 为准重新初始化
 * 2. URL 无 batch 参数：
 *    - 若 sessionStorage 中 currentIndex 对应的量表正好是当前页 scaleKey → 恢复（批量流程内跳转）
 *    - 否则不恢复（避免干扰单量表测评）
 */
export function restoreBatchState(
  searchParams: URLSearchParams,
  currentScaleKey: string,
): BatchState | null {
  const saved = loadBatchState();
  const urlScales = parseBatchFromUrl(searchParams);

  // URL 有 batch 参数
  if (urlScales.length > 1) {
    const idx = urlScales.indexOf(currentScaleKey);
    const sameQueue =
      !!saved &&
      saved.scales.length === urlScales.length &&
      saved.scales.every((s, i) => s === urlScales[i]);

    // sessionStorage 中有匹配的队列且当前量表一致 → 恢复进度（刷新场景）
    if (
      sameQueue &&
      saved &&
      saved.currentIndex < saved.scales.length &&
      saved.scales[saved.currentIndex] === currentScaleKey
    ) {
      return saved;
    }
    // 队列一致但下标对不上 → 以当前量表在队列中的位置为准，保留已完成的 recordIds
    if (sameQueue && saved && idx >= 0) {
      const state: BatchState = {
        scales: urlScales,
        currentIndex: idx,
        recordIds: Array.isArray(saved.recordIds) ? saved.recordIds.slice(0, idx) : [],
        ...(saved.patientInfo ? { patientInfo: saved.patientInfo } : {}),
      };
      saveBatchState(state);
      return state;
    }
    // 否则以 URL 为准初始化；若 URL 指向的不是第一个量表（例如刷新在第二题），
    // 下标按当前量表定位，避免答完第二个又被拉回第一个
    const state: BatchState = {
      scales: urlScales,
      currentIndex: idx >= 0 ? idx : 0,
      recordIds: [],
      ...(saved?.patientInfo ? { patientInfo: saved.patientInfo } : {}),
    };
    saveBatchState(state);
    return state;
  }

  // URL 只有 1 个或没有 batch 参数 → 视为单量表，检查是否为批量流程内跳转
  if (saved && saved.scales.length > 1) {
    if (
      saved.currentIndex < saved.scales.length &&
      saved.scales[saved.currentIndex] === currentScaleKey
    ) {
      // 当前量表正好是队列中的第 currentIndex 个 → 批量流程内跳转，恢复
      return saved;
    }
  }

  return null;
}

/**
 * 推进到下一个量表，返回更新后的状态
 */
export function advanceBatch(
  state: BatchState,
  completedRecordId: string,
): { state: BatchState; hasNext: boolean; nextScale?: string } {
  const nextIndex = state.currentIndex + 1;
  const newRecordIds = [...state.recordIds, completedRecordId];
  const hasNext = nextIndex < state.scales.length;
  const nextScale = hasNext ? state.scales[nextIndex] : undefined;

  const newState: BatchState = {
    scales: state.scales,
    currentIndex: nextIndex,
    recordIds: newRecordIds,
    ...(state.patientInfo ? { patientInfo: state.patientInfo } : {}),
  };

  return { state: newState, hasNext, nextScale };
}
