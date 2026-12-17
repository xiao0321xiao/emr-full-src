import type { DocField, DocTemplate } from '@client/src/data/doc-templates';

export function formDataToHtml(
  template: DocTemplate,
  formData: Record<string, string | string[]>
): string {
  const sections: { name: string; fields: DocField[] }[] = [];
  let currentSection = '';
  for (const f of template.fields) {
    const s = f.section || '基本信息';
    if (s !== currentSection) {
      currentSection = s;
      sections.push({ name: s, fields: [] });
    }
    sections[sections.length - 1].fields.push(f);
  }

  const getStr = (key: string): string => {
    const v = formData[key];
    if (Array.isArray(v)) return v.join('、');
    return v || '';
  };

  const isSignatureField = (field: DocField): boolean => {
    if (field.type === 'doctor') return true;
    if (field.type === 'assessor') return true;
    if (field.type === 'signature') return true;
    if (field.type === 'text' && /签名|签字/.test(field.label)) return true;
    return false;
  };

  const isPatientHeaderField = (key: string): boolean => {
    return ['patientName', 'gender', 'age', 'department', 'dept', 'ward', 'bedNo', 'inpatientNo', 'patientNo'].includes(key);
  };

  const htmlParts: string[] = [];

  for (const section of sections) {
    const visibleFields = section.fields.filter(
      (f) => !isSignatureField(f) && !isPatientHeaderField(f.key)
    );
    if (visibleFields.length === 0) continue;

    htmlParts.push(`<h2>${section.name}</h2>`);

    for (const field of visibleFields) {
      const val = getStr(field.key);
      if (!val && field.type !== 'textarea') continue;

      if (field.type === 'textarea') {
        const lines = val.split(/\r?\n/).filter((l: string) => l.trim());
        htmlParts.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${field.label}：</span></p>`);
        if (lines.length === 0) {
          htmlParts.push('<p>&nbsp;</p>');
        } else {
          for (const line of lines) {
            htmlParts.push(`<p>${escapeHtml(line)}</p>`);
          }
        }
      } else if (field.type === 'surgery' || field.type === 'exam' || field.type === 'drug') {
        const arr = Array.isArray(formData[field.key]) ? formData[field.key] as string[] : [];
        if (arr.length > 0) {
          htmlParts.push(`<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${field.label}：</span></p>`);
          htmlParts.push('<ol>');
          for (const item of arr) {
            htmlParts.push(`<li>${escapeHtml(item)}</li>`);
          }
          htmlParts.push('</ol>');
        }
      } else {
        htmlParts.push(
          `<p><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${field.label}：</span>${escapeHtml(val) || '________'}</p>`
        );
      }
    }
  }

  const signatureFields = template.fields.filter(isSignatureField);
  if (signatureFields.length > 0) {
    htmlParts.push('<h2>签名</h2>');
    for (const field of signatureFields) {
      const val = getStr(field.key);
      htmlParts.push(
        `<p style="text-align: right;"><span class="field-label" contenteditable="false" style="user-select:none;font-weight:bold;">${field.label}：</span>${escapeHtml(val) || '____________'}</p>`
      );
    }
  }

  return htmlParts.join('\n');
}

/** 从富文本 HTML 中提取所有 .field-label 的文本内容（用于校验标签完整性） */
export function extractLabelsFromHtml(html: string): string[] {
  const div = document.createElement('div');
  div.innerHTML = html;
  const labels = div.querySelectorAll('.field-label');
  return Array.from(labels).map((el) => (el.textContent || '').trim());
}

export function htmlToPlainText(html: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

export function htmlToFormData(
  html: string,
  existingFormData: Record<string, string | string[]>
): Record<string, string | string[]> {
  return { ...existingFormData };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const RICH_EDIT_MODE_KEY = 'emr_rich_edit_mode';

export function getRichEditMode(docId: string): 'form' | 'rich' | 'official' {
  try {
    const stored = localStorage.getItem(`${RICH_EDIT_MODE_KEY}_${docId}`);
    if (stored === 'rich' || stored === 'official' || stored === 'form') return stored;
    const global = localStorage.getItem(RICH_EDIT_MODE_KEY);
    if (global === 'rich' || global === 'official' || global === 'form') return global;
  } catch {
    // ignore
  }
  return 'form';
}

export function setRichEditMode(docId: string, mode: 'form' | 'rich' | 'official'): void {
  try {
    localStorage.setItem(`${RICH_EDIT_MODE_KEY}_${docId}`, mode);
    localStorage.setItem(RICH_EDIT_MODE_KEY, mode);
  } catch {
    // ignore
  }
}
