"use client";

import {
  AlertCircle,
  ArrowUpFromLine,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useFileUpload } from "@/hooks/use-file-upload";
import { formatBytes } from "@/lib/format-bytes";
import { orpcClient } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";

interface ResumeUploaderProps {
  onUploadComplete: (key: string, file: File) => void;
  onRemove: (key: string) => void;
  compact?: boolean;
}

const ALLOWED_RESUME_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
] as const;

type AllowedResumeMimeType = (typeof ALLOWED_RESUME_MIME_TYPES)[number];

const ALLOWED_RESUME_MIME_SET = new Set<string>(ALLOWED_RESUME_MIME_TYPES);

const inferResumeContentType = (file: File): AllowedResumeMimeType | null => {
  if (file.type && ALLOWED_RESUME_MIME_SET.has(file.type)) {
    return file.type as AllowedResumeMimeType;
  }

  const lowerFilename = file.name.toLowerCase();
  if (lowerFilename.endsWith(".pdf")) {
    return "application/pdf";
  }
  if (lowerFilename.endsWith(".docx")) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (lowerFilename.endsWith(".txt")) {
    return "text/plain";
  }

  return null;
};

function putFileWithProgress(
  url: string,
  file: File,
  contentType: AllowedResumeMimeType,
  signal: AbortSignal,
  onProgress: (progress: number) => void,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    const abort = () => xhr.abort();
    signal.addEventListener("abort", abort, { once: true });
    xhr.onloadend = () => signal.removeEventListener("abort", abort);
    xhr.onabort = () => reject(signal.reason ?? new Error("Upload canceled"));

    xhr.upload.onprogress = (event) => {
      if (!signal.aborted && event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status === 200 || xhr.status === 204) {
        resolve();
      } else {
        reject(new Error("Upload failed"));
      }
    };

    xhr.onerror = () => reject(new Error("Upload failed"));

    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.send(file);
  });
}

export function ResumeUploader({
  onUploadComplete,
  onRemove,
  compact = false,
}: ResumeUploaderProps) {
  const [uploadState, setUploadState] = useState<{
    uploading: boolean;
    progress: number;
    key?: string;
    error?: string;
  }>({ uploading: false, progress: 0 });

  const activeUpload = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const maxSize = 5 * 1024 * 1024;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      activeUpload.current?.abort();
    };
  }, []);

  const uploadFile = useCallback(
    async (file: File) => {
      activeUpload.current?.abort();
      const controller = new AbortController();
      activeUpload.current = controller;
      const { signal } = controller;
      setUploadState({ uploading: true, progress: 0 });

      try {
        const contentType = inferResumeContentType(file);
        if (!contentType) {
          throw new Error("Unsupported format. Upload PDF, DOCX, or TXT.");
        }

        const { url, key } = await orpcClient.media.getPresignedUrl(
          {
            filename: file.name,
            contentType,
            purpose: "resume",
          },
          { signal },
        );
        if (signal.aborted) return;

        await putFileWithProgress(
          url,
          file,
          contentType,
          signal,
          (progress) => {
            setUploadState((prev) => ({ ...prev, progress, key }));
          },
        );
        if (signal.aborted) return;
        setUploadState({ uploading: false, progress: 100, key });
        onUploadComplete(key, file);
      } catch (error) {
        if (signal.aborted) return;
        const message =
          error instanceof Error ? error.message : "Upload failed";
        setUploadState({ uploading: false, progress: 0, error: message });
        toast.error(message);
      } finally {
        if (activeUpload.current === controller) activeUpload.current = null;
      }
    },
    [onUploadComplete],
  );

  const handleFilesAdded = useCallback(
    (addedFiles: { file: File | { name: string } }[]) => {
      const file = addedFiles[0]?.file;
      if (file instanceof File) {
        uploadFile(file);
      }
    },
    [uploadFile],
  );

  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      getInputProps,
    },
  ] = useFileUpload({
    maxFiles: 1,
    maxSize,
    accept:
      ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain",
    multiple: false,
    onFilesAdded: handleFilesAdded,
  });

  const handleRemove = async (fileId: string) => {
    if (uploadState.uploading) {
      activeUpload.current?.abort();
      activeUpload.current = null;
      removeFile(fileId);
      setUploadState({ uploading: false, progress: 0 });
      onRemove("");
      return;
    }

    if (uploadState.key) {
      try {
        await orpcClient.media.deleteFile({ key: uploadState.key });
        if (!mounted.current) return;
        onRemove(uploadState.key);
      } catch {
        if (mounted.current)
          toast.error("Could not remove the file. Try again.");
        return;
      }
    } else {
      onRemove("");
    }
    removeFile(fileId);
    setUploadState({ uploading: false, progress: 0 });
  };

  return (
    <div className="flex flex-col gap-2.5">
      {files.length === 0 ? (
        <>
          <div className="w-full">
            <input
              {...getInputProps()}
              aria-label="Upload resume"
              className="sr-only"
            />
            <button
              type="button"
              data-dragging={isDragging || undefined}
              onClick={openFileDialog}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className={cn(
                "group flex w-full cursor-pointer rounded-[12px] border border-dashed text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                compact
                  ? "min-h-[88px] flex-row items-center justify-between gap-4 px-4 py-3.5"
                  : "min-h-[180px] flex-col items-center justify-center px-6 py-8 text-center",
                isDragging
                  ? "border-[#155dfc] bg-[#155dfc]/[0.04] dark:border-[#3b82f6] dark:bg-[#2b7fff]/[0.08]"
                  : "border-black/[0.14] bg-[#fafaf9] hover:border-black/[0.24] hover:bg-[#f4f4f2] dark:border-white/[0.14] dark:bg-[#131313] dark:hover:border-white/[0.24] dark:hover:bg-[#191919]",
              )}
            >
              {compact ? (
                <>
                  <span className="flex min-w-0 items-center gap-3.5">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[8px] border border-transparent bg-white text-foreground/75 shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.05)] transition-transform duration-150 group-hover:-translate-y-0.5 dark:bg-[#202020] dark:text-neutral-300 dark:shadow-[0_0_0_1px_oklch(1_0_0/0.09)]">
                      <ArrowUpFromLine className="size-4" strokeWidth={1.7} />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[13.5px] font-medium text-foreground">
                        Drop your resume or click to browse
                      </span>
                      <span className="truncate text-[12px] tabular-nums text-muted-foreground">
                        PDF, DOCX, or TXT · up to {formatBytes(maxSize)}
                      </span>
                    </span>
                  </span>
                  <span className="hidden shrink-0 rounded-[7px] bg-black/[0.045] px-2.5 py-1 text-[12px] font-medium text-foreground/80 transition-colors group-hover:bg-black/[0.08] sm:inline-flex dark:bg-white/[0.07] dark:text-neutral-200 dark:group-hover:bg-white/[0.11]">
                    Browse
                  </span>
                </>
              ) : (
                <>
                  <span className="mb-3 inline-flex size-10 items-center justify-center rounded-[10px] border border-transparent bg-white text-foreground/75 shadow-[0_0_0_1px_oklch(0_0_0/0.06)] transition-transform duration-150 group-hover:-translate-y-0.5 dark:bg-[#202020] dark:text-neutral-300 dark:shadow-[0_0_0_1px_oklch(1_0_0/0.09)]">
                    <ArrowUpFromLine className="size-4" strokeWidth={1.75} />
                  </span>
                  <p className="text-[14px] font-medium text-foreground">
                    Drop your resume or click to browse
                  </p>
                  <p className="mt-1 text-[12.5px] tabular-nums text-muted-foreground">
                    PDF, DOCX, or TXT · up to {formatBytes(maxSize)}
                  </p>
                </>
              )}
            </button>
          </div>

          {errors.length > 0 && (
            <div
              role="alert"
              className="flex items-center gap-1.5 text-[12.5px] text-destructive"
            >
              <AlertCircle className="size-3.5 shrink-0" strokeWidth={1.75} />
              <span>{errors[0]}</span>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="overflow-hidden rounded-[12px] border border-border/80 bg-card"
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-[#f5f5f4] text-foreground/80 dark:bg-[#1e1e1e] dark:text-neutral-200">
                    <FileText className="size-4" strokeWidth={1.65} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium text-foreground">
                      {file.file.name}
                    </p>
                    <p className="text-[12px] tabular-nums text-muted-foreground">
                      {formatBytes(file.file.size)}
                      {uploadState.uploading
                        ? ` · Uploading ${uploadState.progress}%`
                        : uploadState.error
                          ? " · Upload failed"
                          : " · Uploaded"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {uploadState.uploading && (
                    <Loader2
                      className="size-4 motion-safe:animate-spin text-muted-foreground"
                      strokeWidth={1.75}
                    />
                  )}
                  {uploadState.error && file.file instanceof File && (
                    <button
                      type="button"
                      onClick={() => {
                        if (file.file instanceof File) {
                          void uploadFile(file.file);
                        }
                      }}
                      className="btn-tactile-outline button-press-motion inline-flex h-7 cursor-pointer items-center rounded-[7px] px-2.5 text-[12px] font-medium"
                    >
                      Retry
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={
                      uploadState.uploading ? "Cancel upload" : "Remove file"
                    }
                    onClick={() => handleRemove(file.id)}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.08]"
                  >
                    <X className="size-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              {uploadState.error && (
                <div
                  role="alert"
                  className="flex items-center gap-1.5 border-t border-border/60 px-4 py-2 text-[12px] text-destructive"
                >
                  <AlertCircle
                    className="size-3.5 shrink-0"
                    strokeWidth={1.75}
                  />
                  <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                    {uploadState.error}
                  </span>
                </div>
              )}

              {uploadState.uploading && (
                <div className="h-[2px] w-full bg-black/[0.05] dark:bg-white/[0.08]">
                  <div
                    className="h-full bg-[#155dfc] transition-[width] duration-150 dark:bg-[#3b82f6]"
                    style={{ width: `${uploadState.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
