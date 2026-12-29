import { Checkbox, DatePicker, Input, Radio, TimePicker } from "antd";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import type { KeyboardEvent, Ref } from "react";
import type { AnswerValue, Field } from "~/lib/forms";
import { FileInput } from "./FileInput";
import styles from "./public.module.css";

dayjs.extend(customParseFormat);

const DATE = "YYYY-MM-DD";
const TIME = "HH:mm";

export type FieldInputProps = {
  field: Field;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  onBlur: () => void;
  /** Used to move the focus to the first field with an error. */
  inputRef: Ref<{ focus: () => void }>;
  hasError: boolean;
};

/** Enter picks the typed date or time. Without this it would also submit the form. */
function keepFormOpen(event: KeyboardEvent<HTMLElement>) {
  if (event.key === "Enter") event.preventDefault();
}

/** The right input for the type of the field. */
export function FieldInput(props: FieldInputProps) {
  const { field, onChange, onBlur, inputRef, hasError } = props;
  const text = typeof props.value === "string" ? props.value : "";
  const list = Array.isArray(props.value) ? props.value : [];
  const choices = field.options.map(({ name }) => ({ label: name, value: name }));

  const common = {
    placeholder: field.placeholder,
    status: hasError ? ("error" as const) : undefined,
    "aria-labelledby": `label-${field.id}`,
    onBlur,
  };

  switch (field.type) {
    case "textarea":
      return (
        <Input.TextArea
          {...common}
          ref={inputRef as Ref<never>}
          rows={5}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "radio":
      return (
        <Radio.Group
          vertical
          options={choices}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "checkbox":
      return (
        <Checkbox.Group
          className={styles.choices}
          options={choices}
          value={list}
          onChange={onChange}
        />
      );
    case "date":
      return (
        <DatePicker
          {...common}
          ref={inputRef as Ref<never>}
          className={styles.picker}
          onKeyDown={keepFormOpen}
          value={text ? dayjs(text, DATE) : null}
          onChange={(date) => onChange(date ? date.format(DATE) : "")}
        />
      );
    case "time":
      return (
        <TimePicker
          {...common}
          ref={inputRef as Ref<never>}
          className={styles.picker}
          onKeyDown={keepFormOpen}
          use12Hours
          format="h:mm a"
          value={text ? dayjs(text, TIME) : null}
          onChange={(time) => onChange(time ? time.format(TIME) : "")}
        />
      );
    case "file":
      return <FileInput fieldId={field.id} value={text} onChange={onChange} />;
    default:
      return (
        <Input
          {...common}
          ref={inputRef as Ref<never>}
          type={field.type === "none" ? "text" : field.type}
          autoComplete="off"
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      );
  }
}
