/**
 * Remembers an uploaded file in the browser, so it is still there when the visitor
 * reloads the page before submitting the form.
 */
export type Upload = { savedName: string; originalName: string };

const key = (fieldId: number) => `formion-upload-${fieldId}`;

export function recallUpload(fieldId: number): Upload | null {
  const saved = localStorage.getItem(key(fieldId));
  return saved ? (JSON.parse(saved) as Upload) : null;
}

export const rememberUpload = (fieldId: number, upload: Upload) =>
  localStorage.setItem(key(fieldId), JSON.stringify(upload));

export const forgetUpload = (fieldId: number) =>
  localStorage.removeItem(key(fieldId));
