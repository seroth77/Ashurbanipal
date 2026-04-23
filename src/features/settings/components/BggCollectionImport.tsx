import { useBggCollectionImport } from '../../../hooks/useBggCollectionImport';
import { ImportFlow, PreviewRow } from './ImportFlow';

interface Props {
  userId: string;
}

export function BggCollectionImport({ userId }: Props) {
  const { step, parsed, result, progress, error, handleFile, startImport, reset } =
    useBggCollectionImport(userId);

  return (
    <ImportFlow
      step={step}
      fileAccept=".csv"
      instructions={
        <>On BGG: <span className="font-medium">Collection → Export → CSV</span></>
      }
      preview={parsed ? (
        <>
          <PreviewRow label="Games found" value={parsed.games.length} />
          <PreviewRow label="  — Owned" value={parsed.games.filter((g) => g.owned).length} />
          <PreviewRow label="  — Wishlist" value={parsed.games.filter((g) => g.wishlist).length} />
          {parsed.skipped > 0 && (
            <PreviewRow label="Rows skipped (no BGG ID)" value={parsed.skipped} muted />
          )}
          <p className="text-xs text-[var(--color-muted)] mt-2">
            Games already in your collection will be updated with ratings and play counts from BGG.
          </p>
        </>
      ) : null}
      result={result ? (
        <>
          <PreviewRow label="Games imported" value={result.gamesImported} />
          {result.gamesSkipped > 0 && (
            <PreviewRow label="Games skipped (not in DB)" value={result.gamesSkipped} muted />
          )}
        </>
      ) : null}
      progress={progress}
      error={error}
      onFile={handleFile}
      onImport={startImport}
      onReset={reset}
    />
  );
}
