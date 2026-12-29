import { ConfigProvider } from "antd";
import { Controller, useForm } from "react-hook-form";
import { FaChevronRight } from "react-icons/fa6";
import { toast } from "sonner";
import { z } from "zod";
import type { Answers, AnswerValue, Field, Form } from "~/lib/forms";
import { submitResponse } from "~/server/public.functions";
import { FieldInput } from "./FieldInput";
import { forgetUpload } from "./rememberedUploads";

const THEME = {
  token: { colorPrimary: "#013e88", fontFamily: "inherit", fontSize: 16 },
  components: {
    Input: {
      colorBgContainer: "#eceff5",
      colorBorder: "#eceff5",
      borderRadius: 23,
      paddingInline: 27,
      controlHeight: 45,
    },
    DatePicker: { controlHeight: 45 },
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
      <main className="mx-auto my-6 w-full max-w-[600px] rounded-lg bg-white p-6 font-sans shadow-xl sm:my-24">
        <h1 className="mt-6 mb-10 text-3xl text-brand-deep">{form.title}</h1>

        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-6">
            {form.fields.map((field) => (
              <Controller
                key={field.id}
                name={String(field.id)}
                control={control}
                rules={{ validate: (value) => validate(field, value) }}
                render={({ field: input, fieldState: { error } }) => (
                  <div role="group" aria-labelledby={`label-${field.id}`}>
                    <p
                      id={`label-${field.id}`}
                      className="mb-2.5 flex gap-2 tracking-wider text-brand uppercase"
                    >
                      {field.name}
                      {field.optionalText && (
                        <span className="text-muted">{field.optionalText}</span>
                      )}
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
                      <p role="alert" className="mt-1 text-accent">
                        {error.message}
                      </p>
                    )}
                  </div>
                )}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 flex h-[45px] w-full cursor-pointer items-center justify-between rounded-full bg-accent px-5 text-sm font-semibold tracking-wider text-white uppercase shadow-md hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? "Sending..." : "Submit"}
            <FaChevronRight />
          </button>
        </form>
      </main>
    </ConfigProvider>
  );
}
