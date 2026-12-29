"use client";

import { useEffect, useId, useMemo, useRef, useState, type DragEvent } from "react";
import { ACCEPT_ATTRIBUTE, ALLOWED_UPLOADS, IMAGE_EXTENSIONS, MAX_UPLOAD_BYTES, fileExtension, formatBytes } from "@/config/ideas";

/** "drawing": JPG, PNG or PDF only (activities). */
type Allow = "all" | "drawing";
const DRAWING = ["jpg", "jpeg", "png", "pdf"];

/** Quick check in the browser for instant feedback; the backend re-checks the actual file contents. */
export function clientFileProblem(file: File, allow: Allow = "all"): string | null {
  if (allow === "drawing" && !DRAWING.includes(fileExtension(file.name))) return "Please upload a JPG or PNG image, or a PDF.";
  if (!(fileExtension(file.name) in ALLOWED_UPLOADS)) return "Please choose a JPG, PNG or WEBP image, a PDF or a Word (DOCX) document.";
  if (file.size === 0) return "That file is empty. Please choose another one.";
  if (file.size > MAX_UPLOAD_BYTES) return `That file is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_UPLOAD_BYTES)}.`;
  return null;
}

/**
 * Optional single attachment with preview (images) or file type (PDF, Word), and Replace / Remove.
 * The chosen file is held in state and appended to the form data on submit.
 */
export function FileField({
  file,
  onChange,
  error,
  name = "file",
  label = "Upload your idea",
  optional = true,
  hint,
  allow = "all",
}: {
  file: File | null;
  onChange: (file: File | null, problem: string | null) => void;
  error?: string;
  /** Field name used for error focus (e.g. "file", "file2"). */
  name?: string;
  label?: React.ReactNode;
  optional?: boolean;
  hint?: React.ReactNode;
  allow?: Allow;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const ext = file ? fileExtension(file.name) : "";
  const isImage = (IMAGE_EXTENSIONS as readonly string[]).includes(ext);
  // Local preview URL for images, released when the file changes or the form closes.
  const preview = useMemo(() => (file && isImage ? URL.createObjectURL(file) : null), [file, isImage]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function choose(list: FileList | null) {
    const picked = list?.[0] ?? null;
    if (inputRef.current) inputRef.current.value = ""; // allow picking the same file again
    if (!picked) return;
    const problem = clientFileProblem(picked, allow);
    onChange(problem ? null : picked, problem);
  }

  // Drag-and-drop goes through the same checks as choosing a file.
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
      choose(e.dataTransfer.files);
    },
  };

  const describedBy = [`${id}-hint`, error ? `${id}-error` : ""].filter(Boolean).join(" ");

  return (
    <div>
      <span id={`${id}-label`} className="field-label">
        {label} {optional && <span className="ml-2 inline-block border-2 border-ink bg-white px-1.5 align-middle font-display text-[11px] font-extrabold tracking-wide text-ink uppercase">Optional</span>}
      </span>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={allow === "drawing" ? ".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" : ACCEPT_ATTRIBUTE}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => choose(e.target.files)}
      />
      {file ? (
        <div className="flex items-center gap-4 border-[3px] border-ink bg-white p-3 shadow-[4px_4px_0_var(--color-ink)]">
          <div className="grid size-16 shrink-0 place-items-center overflow-hidden border-2 border-ink bg-lilac">
            {isImage && preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob preview, never uploaded anywhere
              <img src={preview} alt="Preview of your chosen image" className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-sm font-black text-ink uppercase" aria-hidden>
                {ext === "docx" ? "DOC" : ext}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-ink" title={file.name}>
              {file.name}
            </p>
            <p className="text-sm text-brand-muted">{formatBytes(file.size)}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
            <button type="button" className="btn-ghost min-h-12 px-3 text-[15px] underline" onClick={() => inputRef.current?.click()} aria-label={`Replace ${file.name}`}>
              Replace
            </button>
            <button type="button" className="btn-ghost min-h-12 px-3 text-[15px] text-danger underline" onClick={() => onChange(null, null)} aria-label={`Remove ${file.name}`}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          name={name}
          onClick={() => inputRef.current?.click()}
          aria-labelledby={`${id}-label ${id}-choose`}
          aria-describedby={describedBy}
          {...dropProps}
          className={`flex w-full flex-col items-center gap-1.5 border-[3px] border-dashed px-4 py-7 text-center transition-colors hover:bg-sun-soft ${dragging ? "border-ink bg-sun" : error ? "border-danger bg-danger-soft/40" : "border-ink bg-white"}`}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3F408C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
          <span id={`${id}-choose`} className="font-display font-extrabold text-ink underline decoration-sun decoration-[3px] underline-offset-4">
            Choose a file
          </span>
          <span aria-hidden className="hidden text-sm text-brand-muted sm:block">
            or drop it here
          </span>
        </button>
      )}
      <p id={`${id}-hint`} className="field-hint">
        {hint ?? (allow === "drawing" ? <>JPG, PNG or PDF, up to 10 MB. One file.</> : <>A drawing, photo or document: JPG, PNG, WEBP, PDF or Word (DOCX), up to {formatBytes(MAX_UPLOAD_BYTES)}. One file.</>)}
      </p>
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
