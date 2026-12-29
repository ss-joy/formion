import { createFileRoute } from "@tanstack/react-router";
import { MAX_FILE_SIZE, MAX_FILE_SIZE_MB } from "~/lib/forms";
import { prisma } from "~/server/db.server";
import { saveUpload } from "~/server/uploads.server";

const fail = (message: string, status: number) =>
  Response.json({ message }, { status });

const tooLarge = () =>
  fail(`Your file should not be larger than ${MAX_FILE_SIZE_MB}MB.`, 413);

/** Uploads one file for a file field. Used by the public form. */
export const Route = createFileRoute("/api/uploads")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Refuse before reading the body. The extra 10 KB is the form data around the file.
        const length = Number(request.headers.get("content-length"));
        if (!length) return fail("Content-Length is required.", 411);
        if (length > MAX_FILE_SIZE + 10_240) return tooLarge();

        const body = await request.formData().catch(() => null);
        const file = body?.get("file");
        const fieldId = Number(body?.get("fieldId"));
        if (!(file instanceof File) || !Number.isInteger(fieldId)) {
          return fail("The file or the field is missing.", 400);
        }
        if (file.size > MAX_FILE_SIZE) return tooLarge();

        const field = await prisma.formField.findFirst({
          where: { id: fieldId, type: "file" },
        });
        if (!field) return fail("This field does not accept files.", 400);

        const savedName = await saveUpload(file);
        await prisma.fileUpload.create({
          data: { fieldId, savedName, originalName: file.name },
        });
        return Response.json(
          { savedName, originalName: file.name },
          { status: 201 },
        );
      },
    },
  },
});
