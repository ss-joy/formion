import { createFileRoute } from "@tanstack/react-router";
import { prisma } from "~/server/db.server";
import { getSessionUser } from "~/server/auth.server";
import { readUpload } from "~/server/uploads.server";

// Safe to open in the browser. Anything else (such as HTML) is downloaded instead,
// because visitors upload these files and form owners open them.
const VIEWABLE: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  txt: "text/plain; charset=utf-8",
};

/** Opens an uploaded file. Only for the owner of the form. */
export const Route = createFileRoute("/api/files/$savedName")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const user = await getSessionUser();
        if (!user) {
          return new Response("Please log in first.", { status: 401 });
        }

        const upload = await prisma.fileUpload.findUnique({
          where: {
            savedName: params.savedName,
            field: { form: { userId: user.id } },
          },
        });
        const content =
          upload && (await readUpload(upload.savedName).catch(() => null));
        if (!upload || !content) {
          return new Response("File not found.", { status: 404 });
        }

        const type = VIEWABLE[upload.savedName.split(".").pop() ?? ""];
        const name = encodeURIComponent(upload.originalName);
        return new Response(new Uint8Array(content), {
          headers: {
            "Content-Type": type ?? "application/octet-stream",
            "Content-Disposition": `${type ? "inline" : "attachment"}; filename*=UTF-8''${name}`,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-store",
          },
        });
      },
    },
  },
});
