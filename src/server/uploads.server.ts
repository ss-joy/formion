import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const uploadsDir = () => path.resolve(process.env.UPLOADS_DIR || "uploads");

/** Saves a file under a random name and returns that name. */
export async function saveUpload(file: File) {
  const extension = path.extname(file.name).match(/^\.[a-z0-9]{1,10}$/i)?.[0];
  const savedName = randomUUID() + (extension?.toLowerCase() ?? "");

  await mkdir(uploadsDir(), { recursive: true });
  await writeFile(
    path.join(uploadsDir(), savedName),
    new Uint8Array(await file.arrayBuffer()),
  );
  return savedName;
}

export const readUpload = (savedName: string) =>
  readFile(path.join(uploadsDir(), savedName));

/** Deletes files from disk. A file that can't be deleted is only logged. */
export async function removeUploads(savedNames: string[]) {
  await Promise.all(
    savedNames.map((savedName) =>
      unlink(path.join(uploadsDir(), savedName)).catch((error) => {
        console.error("Error deleting uploaded file:", error);
      }),
    ),
  );
}
