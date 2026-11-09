// ============================================================
// EMR 病历存储统一工具
// - 统一 localStorage 读写格式（永远写 JSON）
// - 旧格式（裸文本/旧数组）自动迁移到新格式
// - 空内容保护：绝不把空内容写回 localStorage 覆盖已有数据
// - isHtml / isEmptyHtml / plainTextToHtml 等通用辅助函数
// ============================================================

// ---- 入院记录相关 ----

export interface AdmissionNoteStorageData {
  content: string;
  signingDoctor: string;
  status: 'draft' | 'pending-review' | 'completed';
}

const ADMISSION_NOTE_KEY_PREFIX = 'emr_admission_note_';

/**
 * 入院记录存储键名
 */
export function getAdmissionNoteKey(patientId: string): string {
  return `${ADMISSION_NOTE_KEY_PREFIX}${patientId}`;
}

/**
 * 判断一段文本是否为 HTML（富文本）
 * 识别以常见块级元素开头的内容，避免把富文本误判为纯文本再包一层 p
 */
export function isHtml(text: string): boolean {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (!trimmed) return false;
  return /<(p|div|h[1-6]|table|section|style|span|ul|ol|li|blockquote|pre)\b/i.test(trimmed);
}

/**
 * 判断 HTML 是否为"空内容"
 * - 空字符串、空白字符
 * - 只有 <p><br></p>、<p>&nbsp;</p>、<p></p> 等空段落
 */
export function isEmptyHtml(html: string): boolean {
  if (!html || typeof html !== 'string') return true;
  // 去掉所有 HTML 标签和空白字符
  const text = html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, '');
  return text.length === 0;
}

/**
 * 纯文本转 HTML（每行一个 <p>）
 */
export function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>';
  return text
    .split('\n')
    .map((line: string) => `<p>${line || '&nbsp;'}</p>`)
    .join('');
}

/**
 * HTML 转纯文本
 */
export function htmlToPlainText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

/**
 * 读取入院记录（带旧格式迁移）
 * - 新格式：JSON.parse 成功且为对象、有 content 字段 → 直接使用
 * - 旧格式（裸文本）：parse 失败或结果为 string → 迁移为 content
 * - 旧格式（纯数组）：视为异常，当空处理
 * - 迁移后如果内容非空，自动写回 JSON 格式
 */
export function readAdmissionNote(patientId: string): AdmissionNoteStorageData | null {
  try {
    const key = getAdmissionNoteKey(patientId);
    const saved = localStorage.getItem(key);
    if (saved === null || saved === undefined) return null;

    // 先尝试 JSON.parse
    let parsed: unknown;
    let parseOk = false;
    try {
      parsed = JSON.parse(saved);
      parseOk = true;
    } catch {
      parseOk = false;
    }

    // 新格式：对象 + content 字段
    if (
      parseOk &&
      parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      'content' in (parsed as Record<string, unknown>)
    ) {
      const obj = parsed as Record<string, unknown>;
      return {
        content: String(obj.content ?? ''),
        signingDoctor: String(obj.signingDoctor ?? ''),
        status:
          (obj.status === 'pending-review' || obj.status === 'completed')
            ? obj.status
            : 'draft',
      };
    }

    // 旧格式：裸文本（parse 失败，或 parse 出来是 string）
    let rawText = '';
    if (!parseOk) {
      rawText = saved; // 裸文本
    } else if (typeof parsed === 'string') {
      rawText = parsed;
    } else if (Array.isArray(parsed)) {
      // 数组格式，无法识别，返回 null
      return null;
    } else {
      // 其他对象但没有 content，返回 null
      return null;
    }

    // 迁移：裸文本 → content
    if (!rawText || !rawText.trim()) {
      return null;
    }

    const content = isHtml(rawText) ? rawText : plainTextToHtml(rawText);

    const result: AdmissionNoteStorageData = {
      content,
      signingDoctor: '',
      status: 'draft',
    };

    // 迁移写回：仅当迁移后内容非空时才写
    if (!isEmptyHtml(content)) {
      try {
        localStorage.setItem(key, JSON.stringify(result));
      } catch {
        // ignore write error
      }
    }

    return result;
  } catch {
    return null;
  }
}

/**
 * 写入入院记录（永远写 JSON 格式）
 * - 仅当内容非空时才写；空内容不写，避免覆盖已有数据
 */
export function writeAdmissionNote(
  patientId: string,
  data: AdmissionNoteStorageData,
): boolean {
  try {
    // 空内容保护：内容全空时不写回
    if (isEmptyHtml(data.content)) {
      return false;
    }
    const key = getAdmissionNoteKey(patientId);
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// ---- 病程记录相关（首次/日常通用） ----

export interface CourseNoteItem {
  id: string;
  date: string;
  doctor: string;
  type: string;
  content: string;
  signatureTime?: string;
}

export interface CourseNoteStorageData {
  notes: CourseNoteItem[];
  signingDoctor: string;
  status?: 'draft' | 'pending-review' | 'completed';
}

/**
 * 判断所有病程记录的内容是否全为空
 */
export function areAllNotesEmpty(notes: CourseNoteItem[]): boolean {
  if (!notes || notes.length === 0) return true;
  return notes.every((n) => isEmptyHtml(n.content));
}

/**
 * 读取病程记录（首次 / 日常）
 * - 支持旧格式（纯数组）和新格式（{ notes, signingDoctor, status }）
 * - 读取后将 content 统一为 HTML
 * - 注意：本函数只负责读取和格式迁移，不做"空内容不写回"
 *   写回由调用方的 useEffect 配合 loadedRef 守卫完成
 */
export function readCourseNotes(
  storageKey: string,
  patientId: string,
): CourseNoteStorageData | null {
  try {
    const key = `${storageKey}_${patientId}`;
    const saved = localStorage.getItem(key);
    if (saved === null || saved === undefined) return null;

    const parsed = JSON.parse(saved);
    let notes: CourseNoteItem[] = [];
    let signingDoctor = '';
    let status: 'draft' | 'pending-review' | 'completed' = 'draft';

    if (Array.isArray(parsed)) {
      // 旧格式：纯数组
      notes = parsed as CourseNoteItem[];
    } else if (parsed && typeof parsed === 'object') {
      // 新格式：{ notes, signingDoctor, status }
      const obj = parsed as Record<string, unknown>;
      notes = Array.isArray(obj.notes) ? (obj.notes as CourseNoteItem[]) : [];
      signingDoctor = String(obj.signingDoctor ?? '');
      if (obj.status === 'pending-review' || obj.status === 'completed') {
        status = obj.status;
      }
    }

    // content 统一转 HTML
    const converted = notes.map((n: CourseNoteItem) => ({
      ...n,
      content: isHtml(n.content) ? n.content : plainTextToHtml(n.content || ''),
    }));

    return { notes: converted, signingDoctor, status };
  } catch {
    return null;
  }
}

/**
 * 写入病程记录
 * - 空内容保护：所有 note 的 content 都为空时不写回
 */
export function writeCourseNotes(
  storageKey: string,
  patientId: string,
  data: CourseNoteStorageData,
): boolean {
  try {
    // 空内容保护：所有 note 内容都为空时不写
    if (areAllNotesEmpty(data.notes)) {
      return false;
    }
    const key = `${storageKey}_${patientId}`;
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
