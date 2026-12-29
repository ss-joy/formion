/** Form types and helpers shared by the server, the dashboard and the public pages. */

export const FIELD_TYPES = [
  "none",
  "text",
  "textarea",
  "number",
  "email",
  "radio",
  "checkbox",
  "date",
  "time",
  "file",
] as const;

export type FieldType = (typeof FIELD_TYPES)[number];

export type FieldOption = { id: number; name: string };

export type Field = {
  id: number;
  type: FieldType;
  name: string;
  placeholder: string;
  optionalText: string;
  isRequired: boolean;
  options: FieldOption[];
};

export type Form = { id: string; title: string; fields: Field[] };

export type FormResponse = {
  id: string;
  answers: { fieldId: number; value: string | null }[];
};

/** Answers as the public form sends them: field id -> value. */
export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;

export const MAX_FILE_SIZE_MB = 50;
export const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024;

/** Radio and checkbox fields are the ones with a list of options. */
export const hasOptions = (type: FieldType) =>
  type === "radio" || type === "checkbox";

/** Checkbox answers are stored as a JSON list. */
export function parseCheckboxAnswer(value: string | null): string[] {
  return value ? (JSON.parse(value) as string[]) : [];
}
