import { useRef, useState, type ReactNode } from 'react';
import type { ImportStep } from '../../../hooks/useBgStatsImport';

interface Props {
  step: ImportStep;
  fileAccept: string;
  instructions: ReactNode;
  preview: ReactNode;
  result: ReactNode;
  progress: string;
  error: string | null;
  onFile: (file: File) => void;
  onImport: () => void;
  onReset: () => void;
}

export function ImportFlow({
  step, fileAccept, instructions, preview, result,
  progress, error, onFile, onImport, onReset,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div className="flex flex-col gap-4">
      {step === 'idle' && (
        <>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
              dragging
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-surface)]'
                : 'border-[var(--color-border)] hover:border-[var(--color-accent)] hover:bg-[var(--color-bg-subtle)]'
            }`}
          >
            <span className="text-3xl">📂</span>
            <div className="text-center">
              <p className="text-sm font-medium text-[var(--color-text)]">Drop your file here</p>
              <p className="text-xs text-[var(--color-muted)] mt-1">
                or click to browse — accepts <code>{fileAccept}</code>
              </p>
            </div>
          </div>
          <input ref={inputRef} type="file" accept={fileAccept} className="hidden" onChange={onFileChange} />
          <div className="text-xs text-[var(--color-muted)]">{instructions}</div>
        </>
      )}

      {step === 'parsing' && (
        <div className="flex items-center gap-3 py-2">
          <span className="text-xl">⏳</span>
          <p className="text-sm text-[var(--color-muted)]">Reading file…</p>
        </div>
      )}

      {step === 'preview' && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
            <div className="bg-[var(--color-bg-subtle)] px-4 py-3 border-b border-[var(--color-border)]">
              <p className="text-sm font-semibold text-[var(--color-text)]">Ready to import</p>
            </div>
            <div className="px-4 py-4 flex flex-col gap-2">{preview}</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onImport}
              className="flex-1 bg-[var(--color-accent)] text-[var(--color-accent-text)] text-sm font-medium py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              Import
            </button>
            <button
              onClick={onReset}
              className="flex-1 bg-[var(--color-bg-subtle)] text-[var(--color-muted)] text-sm font-medium py-2 rounded-lg hover:text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {step === 'importing' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full border-2 border-[var(--color-accent)] border-t-transparent animate-spin shrink-0" />
            <p className="text-sm text-[var(--color-text)]">{progress || 'Importing…'}</p>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--color-bg-subtle)] overflow-hidden">
            <div className="h-full bg-[var(--color-accent)] animate-pulse rounded-full w-2/3" />
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
            <div className="bg-[var(--color-bg-subtle)] px-4 py-3 border-b border-[var(--color-border)] flex items-center gap-2">
              <span className="text-base">✅</span>
              <p className="text-sm font-semibold text-[var(--color-text)]">Import complete</p>
            </div>
            <div className="px-4 py-4 flex flex-col gap-2">{result}</div>
          </div>
          <button
            onClick={onReset}
            className="w-full bg-[var(--color-bg-subtle)] text-[var(--color-muted)] text-sm font-medium py-2 rounded-lg hover:text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
          >
            Import another file
          </button>
        </div>
      )}

      {step === 'error' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--color-danger-surface)] border border-[var(--color-danger)]">
            <span className="text-base shrink-0">⚠️</span>
            <p className="text-sm text-[var(--color-text)]">{error}</p>
          </div>
          <button
            onClick={onReset}
            className="w-full bg-[var(--color-bg-subtle)] text-[var(--color-muted)] text-sm font-medium py-2 rounded-lg hover:text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

export function PreviewRow({ label, value, muted = false }: { label: string; value: number; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-sm ${muted ? 'text-[var(--color-muted)]' : 'text-[var(--color-text)]'}`}>{label}</span>
      <span className={`text-sm font-semibold tabular-nums ${muted ? 'text-[var(--color-muted)]' : 'text-[var(--color-accent)]'}`}>{value}</span>
    </div>
  );
}
