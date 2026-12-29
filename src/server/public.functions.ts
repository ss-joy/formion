/** What visitors can do without logging in: open a form and answer it. */
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AnswerValue, Field } from "~/lib/forms";
import { prisma } from "./db.server";
import { findForm } from "./form-query.server";

const formId = z.string().min(1);

export const getPublicForm = createServerFn()
  .validator(formId)
  .handler(async ({ data }) => {
    const form = await findForm({ id: data });
    if (!form) throw notFound();
    return form;
  });

/** Checks one answer and returns the text to store (null when left blank). */
function toStoredValue(field: Field, answer: AnswerValue | undefined) {
  if (answer === undefined || answer.length === 0) {
    if (field.isRequired) throw new Error(`Please enter ${field.name}.`);
    return null;
  }

  const isOption = (name: string) =>
    field.options.some((option) => option.name === name);
  const invalid = () => new Error(`The answer for ${field.name} is not valid.`);

  if (field.type === "checkbox") {
    if (!Array.isArray(answer) || !answer.every(isOption)) throw invalid();
    return JSON.stringify(answer);
  }
  if (typeof answer !== "string") throw invalid();

  let isValid = true;
  switch (field.type) {
    case "radio":
      isValid = isOption(answer);
      break;
    case "email":
      isValid = z.email().safeParse(answer).success;
      break;
    case "number":
      isValid = Number.isFinite(Number(answer));
      break;
    case "date":
      isValid = z.iso.date().safeParse(answer).success;
      break;
    case "time":
      isValid = /^([01]\d|2[0-3]):[0-5]\d$/.test(answer);
      break;
  }
  if (!isValid) throw invalid();
  return answer;
}

export const submitResponse = createServerFn({ method: "POST" })
  .validator(
    z.object({
      formId,
      answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
    }),
  )
  .handler(async ({ data }) => {
    const form = await findForm({ id: data.formId });
    if (!form) throw notFound();

    const answers = form.fields.map((field) => ({
      fieldId: field.id,
      value: toStoredValue(field, data.answers[field.id]),
    }));
    await prisma.formResponse.create({
      data: { formId: form.id, answers: { create: answers } },
    });
  });
