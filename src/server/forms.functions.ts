/**
 * Everything the dashboard can do. Each query also checks the owner, so people can only
 * reach their own forms.
 */
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { FIELD_TYPES, type FormResponse } from "~/lib/forms";
import { loggedIn } from "./auth.functions";
import { prisma } from "./db.server";
import { findForm } from "./form-query.server";
import { removeUploads } from "./uploads.server";

const id = z.number().int().positive().max(2147483647);
const formId = z.string().min(1);
const title = z.string().trim().min(1);

// ---------- Forms ----------

export const getForms = createServerFn()
  .middleware([loggedIn])
  .handler(async ({ context }) => {
    const forms = await prisma.form.findMany({
      where: { userId: context.user.id },
      select: {
        id: true,
        title: true,
        _count: { select: { fields: true, responses: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return forms.map(({ _count, ...form }) => ({ ...form, ..._count }));
  });

export const getFormWithResponses = createServerFn()
  .middleware([loggedIn])
  .validator(formId)
  .handler(async ({ data: formId, context }) => {
    const form = await findForm({ id: formId, userId: context.user.id });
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
  .middleware([loggedIn])
  .validator(z.object({ title }))
  .handler(({ data, context }) =>
    // Every new form starts with one empty field
    prisma.form.create({
      data: {
        title: data.title,
        userId: context.user.id,
        fields: { create: {} },
      },
      select: { id: true },
    }),
  );

/** Saves the title, the fields, the options and the order of both. */
export const saveForm = createServerFn({ method: "POST" })
  .middleware([loggedIn])
  .validator(
    z.object({
      id: formId,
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
  .handler(async ({ data: form, context }) => {
    const owned = { id: form.id, userId: context.user.id };
    await prisma.$transaction([
      prisma.form.updateMany({
        where: owned,
        data: { title: form.title },
      }),
      ...form.fields.flatMap((field, fieldIndex) => [
        prisma.formField.updateMany({
          where: { id: field.id, form: owned },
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
              field: { form: owned },
            },
            data: { name: option.name, sortOrder: optionIndex },
          }),
        ),
      ]),
    ]);
  });

export const deleteForm = createServerFn({ method: "POST" })
  .middleware([loggedIn])
  .validator(formId)
  .handler(async ({ data: formId, context }) => {
    const owned = { id: formId, userId: context.user.id };
    const files = await prisma.fileUpload.findMany({
      where: { field: { form: owned } },
    });
    // Its fields, options, responses and uploads are deleted with it
    await prisma.form.deleteMany({ where: owned });
    await removeUploads(files.map((file) => file.savedName));
  });

// ---------- Fields ----------

export const addField = createServerFn({ method: "POST" })
  .middleware([loggedIn])
  .validator(formId)
  .handler(async ({ data: formId, context }) => {
    await prisma.form.findUniqueOrThrow({
      where: { id: formId, userId: context.user.id },
    });
    const last = await prisma.formField.aggregate({
      where: { formId },
      _max: { sortOrder: true },
    });
    await prisma.formField.create({
      data: { formId, sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
  });

export const changeFieldType = createServerFn({ method: "POST" })
  .middleware([loggedIn])
  .validator(z.object({ id, type: z.enum(FIELD_TYPES) }))
  .handler(async ({ data, context }) => {
    await prisma.formField.updateMany({
      where: { id: data.id, form: { userId: context.user.id } },
      data: { type: data.type },
    });
  });

export const deleteField = createServerFn({ method: "POST" })
  .middleware([loggedIn])
  .validator(id)
  .handler(async ({ data: fieldId, context }) => {
    const owned = { id: fieldId, form: { userId: context.user.id } };
    const files = await prisma.fileUpload.findMany({ where: { field: owned } });
    await prisma.formField.deleteMany({ where: owned });
    await removeUploads(files.map((file) => file.savedName));
  });

// ---------- Radio and checkbox options ----------

export const addOption = createServerFn({ method: "POST" })
  .middleware([loggedIn])
  .validator(id)
  .handler(async ({ data: fieldId, context }) => {
    const [field, last] = await Promise.all([
      prisma.formField.findUniqueOrThrow({
        where: { id: fieldId, form: { userId: context.user.id } },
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
  .middleware([loggedIn])
  .validator(id)
  .handler(async ({ data: optionId, context }) => {
    await prisma.fieldOption.deleteMany({
      where: { id: optionId, field: { form: { userId: context.user.id } } },
    });
  });

// ---------- Responses ----------

export const deleteResponse = createServerFn({ method: "POST" })
  .middleware([loggedIn])
  .validator(z.uuid())
  .handler(async ({ data: responseId, context }) => {
    const owned = { id: responseId, form: { userId: context.user.id } };
    const answers = await prisma.formAnswer.findMany({
      where: { response: owned, field: { type: "file" }, value: { not: null } },
    });
    const savedNames = answers.flatMap(({ value }) => value ?? []);

    await prisma.$transaction([
      prisma.formResponse.deleteMany({ where: owned }),
      prisma.fileUpload.deleteMany({ where: { savedName: { in: savedNames } } }),
    ]);
    await removeUploads(savedNames);
  });
