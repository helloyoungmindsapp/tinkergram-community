"use client";

import { useEffect, useId, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import { ACCEPT_ATTRIBUTE, IMAGE_EXTENSIONS, MAX_UPLOAD_BYTES, fileExtension, formatBytes } from "@/config/ideas";
import { MAX_FILES, MAX_TOTAL_UPLOAD_BYTES } from "@/config/v1";
import { fileProblem, filesProblem } from "@/lib/validation";

/** One chosen file: preview (images) or type badge, name, size, and Remove. */
function FileRow({ file, onRemove }: { file: File; onRemove: () => void }) {
  const ext = fileExtension(file.name);
  const isImage = (IMAGE_EXTENSIONS as readonly string[]).includes(ext);
  // Local preview URL for images, released when the file is removed or the form closes.
  const preview = useMemo(() => (isImage ? URL.createObjectURL(file) : null), [file, isImage]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);
  return (
    <li className="flex items-center gap-4 rounded-lg border-2 border-brand-line bg-paper p-3">
      <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-md bg-brand-soft">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview, never uploaded anywhere
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-black text-brand uppercase" aria-hidden>
            {ext === "docx" ? "DOC" : ext}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-brand-ink" title={file.name}>
          {file.name}
        </p>
        <p className="text-sm text-brand-muted">{formatBytes(file.size)}</p>
      </div>
      <button type="button" className="btn-ghost min-h-10 shrink-0 px-3 text-sm text-danger hover:bg-danger-soft" onClick={onRemove} aria-label={`Remove ${file.name}`}>
        Remove
      </button>
    </li>
  );
}

/**
 * Up to MAX_FILES attachments, MAX_TOTAL_UPLOAD_BYTES in total. Each file is checked when chosen (type,
 * size) and the backend re-checks the actual bytes. The files are held in state and sent on submit.
 */
export function MultiFileField({
  files,
  onChange,
  error,
  name = "files",
  label = "Upload your idea",
  optional = true,
  hint,
}: {
  files: File[];
  onChange: (files: File[], problem: string | null) => void;
  error?: string;
  /** Field name used for error focus. */
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const total = files.reduce((n, f) => n + f.size, 0);
  const full = files.length >= MAX_FILES;

  function add(list: FileList | null) {
    const picked = [...(list ?? [])];
    if (inputRef.current) inputRef.current.value = ""; // allow picking the same file again
    if (!picked.length) return;
    const room = MAX_FILES - files.length;
    if (picked.length > room) return onChange(files, `You can attach up to ${MAX_FILES} files.`);
    const bad = picked.map(fileProblem).find(Boolean);
    if (bad) return onChange(files, bad);
    const next = [...files, ...picked];
    const problem = filesProblem(next);
    onChange(problem ? files : next, problem);
  }

  // Drag-and-drop goes through the same checks as choosing files.
  const [dragging, setDragging] = useState(false);
  const dropProps = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      add(e.dataTransfer.files);
    },
  };

  const describedBy = [`${id}-hint`, error ? `${id}-error` : ""].filter(Boolean).join(" ");

  return (
    <div>
      <span id={`${id}-label`} className="field-label">
        {label} {optional && <span className="ml-1 text-sm font-semibold text-brand-muted">(optional)</span>}
      </span>
      <input
        ref={inputRef}
        id={id}
        type="file"
        multiple
        accept={ACCEPT_ATTRIBUTE}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => add(e.target.files)}
      />
      {files.length > 0 && (
        <ul className="mb-3 grid gap-2" aria-label="Chosen files">
          {files.map((f, i) => (
            <FileRow key={`${f.name}-${f.size}-${f.lastModified}-${i}`} file={f} onRemove={() => onChange(files.filter((_, j) => j !== i), null)} />
          ))}
        </ul>
      )}
      {!full && (
        <button
          type="button"
          name={name}
          onClick={() => inputRef.current?.click()}
          aria-labelledby={`${id}-label ${id}-choose`}
          aria-describedby={describedBy}
          {...dropProps}
          className={`flex w-full flex-col items-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-3 focus-visible:outline-brand ${dragging ? "border-brand bg-sun-soft" : error ? "border-danger bg-paper" : "border-brand-line bg-paper"}`}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3F408C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
          <span id={`${id}-choose`} className="font-bold text-brand">
            {files.length ? "Add another file" : "Choose files"}
          </span>
          <span aria-hidden className="hidden text-sm text-brand-muted sm:block">
            or drop them here
          </span>
        </button>
      )}
      <p id={`${id}-hint`} className="field-hint">
        {hint ?? (
          <>
            Drawings, photos or documents: JPG, PNG, WEBP, PDF or Word (DOCX). Up to {MAX_FILES} files, {formatBytes(MAX_UPLOAD_BYTES)} in total.
          </>
        )}{" "}
        {files.length > 0 && (
          <span className="font-bold">
            {files.length}/{MAX_FILES} files, {formatBytes(total)} of {formatBytes(MAX_TOTAL_UPLOAD_BYTES)}.
          </span>
        )}
      </p>
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
