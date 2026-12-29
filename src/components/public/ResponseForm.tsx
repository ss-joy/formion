import { ConfigProvider } from "antd";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "~/components/ui";
import type { Answers, AnswerValue, Field, Form } from "~/lib/forms";
import { submitResponse } from "~/server/public.functions";
import { FieldInput } from "./FieldInput";
import styles from "./public.module.css";
import { forgetUpload } from "./rememberedUploads";

/** antd needs real colors here. They are the ones in app.css. */
const THEME = {
  token: {
    colorPrimary: "#2233d9",
    colorText: "#17171f",
    colorTextPlaceholder: "#75757f",
    colorBorder: "#a3a3b0",
    colorError: "#c0143c",
    borderRadius: 8,
    controlHeight: 46,
    fontFamily: "inherit",
    fontSize: 16,
  },
};

function validate(field: Field, value: AnswerValue | undefined) {
  if (!value?.length) {
    return field.isRequired ? `Please enter ${field.name}.` : true;
  }
  if (field.type === "email" && !z.email().safeParse(value).success) {
    return "Please enter a valid email";
  }
  return true;
}

/** The public page where visitors fill in a form. */
export function ResponseForm({ form }: { form: Form }) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<Answers>({ mode: "onTouched" });

  async function onSubmit(values: Answers) {
    // Fields that were never touched have no value
    const answers = Object.fromEntries(
      Object.entries(values).filter(([, value]) => value !== undefined),
    );
    try {
      await submitResponse({ data: { formId: form.id, answers } });
    } catch (error) {
      console.error(error);
      toast.error("Your response could not be sent. Please try again.");
      return;
    }
    for (const field of form.fields) forgetUpload(field.id);
    reset(Object.fromEntries(form.fields.map(({ id }) => [id, ""])));
    toast.success("Thank you! Your response has been recorded.");
  }

  return (
    <ConfigProvider theme={THEME}>
      <div className={styles.page}>
        <main className={styles.sheet}>
          <h1>{form.title}</h1>

          <form noValidate onSubmit={handleSubmit(onSubmit)}>
            {form.fields.map((field) => (
              <Controller
                key={field.id}
                name={String(field.id)}
                control={control}
                rules={{ validate: (value) => validate(field, value) }}
                render={({ field: input, fieldState: { error } }) => (
                  <div role="group" aria-labelledby={`label-${field.id}`}>
                    <p id={`label-${field.id}`} className={styles.label}>
                      {field.name}
                      {field.isRequired && (
                        <span className={styles.required}> (required)</span>
                      )}
                      {field.optionalText && <small>{field.optionalText}</small>}
                    </p>
                    <FieldInput
                      field={field}
                      value={input.value}
                      onChange={input.onChange}
                      onBlur={input.onBlur}
                      inputRef={input.ref}
                      hasError={Boolean(error)}
                    />
                    {error && (
                      <p role="alert" className={styles.error}>
                        {error.message}
                      </p>
                    )}
                  </div>
                )}
              />
            ))}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Submit"}
            </Button>
          </form>
        </main>
      </div>
    </ConfigProvider>
  );
}
