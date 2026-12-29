/** Everything the admin pages can do. Only for logged-in admins. */
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { FIELD_TYPES, type FormResponse } from "~/lib/forms";
import { adminOnly } from "./auth.functions";
import { prisma } from "./db.server";
import { findForm } from "./form-query.server";
import { removeUploads } from "./uploads.server";

const id = z.number().int().positive().max(2147483647);
const title = z.string().trim().min(1);

// ---------- Forms ----------

export const getForms = createServerFn()
  .middleware([adminOnly])
  .handler(() =>
    prisma.form.findMany({
      select: { id: true, title: true },
      orderBy: { id: "asc" },
    }),
  );

export const getFormWithResponses = createServerFn()
  .middleware([adminOnly])
  .validator(id)
  .handler(async ({ data: formId }) => {
    const form = await findForm(formId);
    if (!form) throw notFound();

    const responses: FormResponse[] = await prisma.formResponse.findMany({
      where: { formId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        answers: { select: { fieldId: true, value: true } },
      },
    });
    return { form, responses };
  });

export const createForm = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(z.object({ title }))
  .handler(async ({ data }) => {
    // Every new form starts with one empty field
    await prisma.form.create({
      data: { title: data.title, fields: { create: {} } },
    });
  });

/** Saves the title, the fields, the options and the order of both. */
export const saveForm = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(
    z.object({
      id,
      title,
      fields: z.array(
        z.object({
          id,
          name: z.string(),
          placeholder: z.string(),
          optionalText: z.string(),
          isRequired: z.boolean(),
          options: z.array(z.object({ id, name: z.string() })),
        }),
      ),
    }),
  )
  .handler(async ({ data: form }) => {
    await prisma.$transaction([
      prisma.form.updateMany({
        where: { id: form.id },
        data: { title: form.title },
      }),
      ...form.fields.flatMap((field, fieldIndex) => [
        prisma.formField.updateMany({
          where: { id: field.id, formId: form.id },
          data: {
            name: field.name,
            placeholder: field.placeholder,
            optionalText: field.optionalText,
            isRequired: field.isRequired,
            sortOrder: fieldIndex,
          },
        }),
        ...field.options.map((option, optionIndex) =>
          prisma.fieldOption.updateMany({
            where: {
              id: option.id,
              fieldId: field.id,
              field: { formId: form.id },
            },
            data: { name: option.name, sortOrder: optionIndex },
          }),
        ),
      ]),
    ]);
  });

export const deleteForm = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(id)
  .handler(async ({ data: formId }) => {
    const files = await prisma.fileUpload.findMany({
      where: { field: { formId } },
    });
    // Its fields, options, responses and uploads are deleted with it
    await prisma.form.deleteMany({ where: { id: formId } });
    await removeUploads(files.map((file) => file.savedName));
  });

// ---------- Fields ----------

export const addField = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(id)
  .handler(async ({ data: formId }) => {
    const last = await prisma.formField.aggregate({
      where: { formId },
      _max: { sortOrder: true },
    });
    await prisma.formField.create({
      data: { formId, sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
  });

export const changeFieldType = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(z.object({ id, type: z.enum(FIELD_TYPES) }))
  .handler(async ({ data }) => {
    await prisma.formField.updateMany({
      where: { id: data.id },
      data: { type: data.type },
    });
  });

export const deleteField = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(id)
  .handler(async ({ data: fieldId }) => {
    const files = await prisma.fileUpload.findMany({ where: { fieldId } });
    await prisma.formField.deleteMany({ where: { id: fieldId } });
    await removeUploads(files.map((file) => file.savedName));
  });

// ---------- Radio and checkbox options ----------

export const addOption = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(id)
  .handler(async ({ data: fieldId }) => {
    const [field, last] = await Promise.all([
      prisma.formField.findUniqueOrThrow({
        where: { id: fieldId },
        include: { _count: { select: { options: true } } },
      }),
      prisma.fieldOption.aggregate({
        where: { fieldId },
        _max: { sortOrder: true },
      }),
    ]);
    const label = field.type === "radio" ? "Radio" : "Checkbox";
    await prisma.fieldOption.create({
      data: {
        fieldId,
        name: `${label} option ${field._count.options + 1}`,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    });
  });

export const deleteOption = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(id)
  .handler(async ({ data: optionId }) => {
    await prisma.fieldOption.deleteMany({ where: { id: optionId } });
  });

// ---------- Responses ----------

export const deleteResponse = createServerFn({ method: "POST" })
  .middleware([adminOnly])
  .validator(z.uuid())
  .handler(async ({ data: responseId }) => {
    const answers = await prisma.formAnswer.findMany({
      where: { responseId, field: { type: "file" }, value: { not: null } },
    });
    const savedNames = answers.flatMap(({ value }) => value ?? []);

    await prisma.$transaction([
      prisma.formResponse.deleteMany({ where: { id: responseId } }),
      prisma.fileUpload.deleteMany({ where: { savedName: { in: savedNames } } }),
    ]);
    await removeUploads(savedNames);
  });
