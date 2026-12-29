import type { Prisma } from "~/generated/prisma/client";
import type { Form } from "~/lib/forms";
import { prisma } from "./db.server";

/** A form with its fields and options in display order, or null. */
export function findForm(
  where: Prisma.FormWhereUniqueInput,
): Promise<Form | null> {
  return prisma.form.findUnique({
    where,
    select: {
      id: true,
      title: true,
      fields: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: {
          id: true,
          type: true,
          name: true,
          placeholder: true,
          optionalText: true,
          isRequired: true,
          options: {
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            select: { id: true, name: true },
          },
        },
      },
    },
  });
}
