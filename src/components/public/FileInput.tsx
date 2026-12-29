import { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { MAX_FILE_SIZE, MAX_FILE_SIZE_MB } from "~/lib/forms";
import { deleteUpload } from "~/server/public.functions";
import {
  forgetUpload,
  recallUpload,
  rememberUpload,
  type Upload,
} from "./rememberedUploads";

type FileInputProps = {
  fieldId: number;
  /** The saved name of the uploaded file, or an empty string. */
  value: string;
  onChange: (savedName: string) => void;
};

/** Uploads a file as soon as it is chosen. The answer is the saved file name. */
export function FileInput({ fieldId, value, onChange }: FileInputProps) {
  const [upload, setUpload] = useState<Upload | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<XMLHttpRequest | null>(null);

  // Bring back a file that was uploaded before the page was reloaded
  const restore = useRef(onChange);
  useEffect(() => {
    const remembered = recallUpload(fieldId);
    if (remembered) {
      setUpload(remembered);
      restore.current(remembered.savedName);
    }
    return () => request.current?.abort();
  }, [fieldId]);

  // fetch() can't report upload progress, so this uses XMLHttpRequest
  function uploadFile(file: File) {
    const body = new FormData();
    body.append("fieldId", String(fieldId));
    body.append("file", file);

    const xhr = new XMLHttpRequest();
    request.current = xhr;
    xhr.responseType = "json";
    xhr.upload.onprogress = ({ loaded, total }) =>
      setProgress((loaded / total) * 100);
    xhr.onload = () => {
      if (xhr.status !== 201) {
        setError(xhr.response?.message ?? "The file could not be uploaded.");
        return;
      }
      const uploaded = xhr.response as Upload;
      rememberUpload(fieldId, uploaded);
      setUpload(uploaded);
      onChange(uploaded.savedName);
    };
    xhr.onerror = () => setError("The file could not be uploaded.");
    xhr.onloadend = () => setProgress(null);

    setError(null);
    setProgress(0);
    xhr.open("POST", "/api/uploads");
    xhr.send(body);
  }

  async function removeFile() {
    try {
      await deleteUpload({ data: { savedName: value } });
      forgetUpload(fieldId);
      setUpload(null);
      onChange("");
    } catch (error) {
      console.error(error);
      setError("The file could not be deleted. Please try again.");
    }
  }

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
    onDropAccepted: ([file]) => file && uploadFile(file),
    onDropRejected: ([rejection]) =>
      setError(
        rejection?.errors[0]?.code === "file-too-large"
          ? `Your file should not be larger than ${MAX_FILE_SIZE_MB}MB.`
          : "Please choose one file.",
      ),
  });

  return (
    <>
      {progress !== null ? (
        <div className="flex items-center gap-3 rounded-full bg-field px-6 py-3">
          <div className="h-[7px] grow overflow-hidden rounded-md bg-white">
            <div
              className="h-full bg-accent"
              style={{ width: `${progress}%` }}
            />
          </div>
          <button
            type="button"
            className="cursor-pointer"
            aria-label="Cancel upload"
            onClick={() => request.current?.abort()}
          >
            <img src="/cross.svg" alt="" width={16} height={16} />
          </button>
        </div>
      ) : value && upload ? (
        <div className="flex items-center gap-3 rounded-full bg-field px-6 py-3 text-brand">
          <img src="/pdf-icon.svg" alt="" width={18} height={18} />
          <span className="truncate">{upload.originalName}</span>
          <button
            type="button"
            className="ml-auto shrink-0 cursor-pointer"
            aria-label="Delete file"
            onClick={removeFile}
          >
            <img src="/trash-icon-red.svg" alt="" width={18} height={18} />
          </button>
        </div>
      ) : (
        <div {...getRootProps({ className: "drop-zone" })}>
          <img src="/cloud-upload.svg" alt="" width={32} height={25} />
          <input {...getInputProps()} />
          <span className="text-sm text-brand">
            Drag and Drop File here <span className="text-muted">or</span>{" "}
            <b className="underline">Browse</b>
          </span>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-1 text-accent">
          {error}
        </p>
      )}
    </>
  );
}
