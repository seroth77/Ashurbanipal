import { useBgStatsImport } from '../../../hooks/useBgStatsImport';
import { usePlaySessionsContext } from '../../../context/PlaySessionsContext';
import { ImportFlow, PreviewRow } from './ImportFlow';

interface Props {
  userId: string;
}

export function BgStatsImport({ userId }: Props) {
  const { fingerprints, appendImportedSessions } = usePlaySessionsContext();
  const { step, parsed, result, progress, error, handleFile, startImport, reset } =
    useBgStatsImport(userId, fingerprints, appendImportedSessions);

  return (
    <ImportFlow
      step={step}
      fileAccept=".json"
      instructions={
        <>In BG Stats: <span className="font-medium">Settings → Export Data → Export JSON</span></>
      }
      preview={parsed ? (
        <>
          <PreviewRow label="Collection games" value={parsed.collectionGames.length} />
          <PreviewRow label="  — Owned" value={parsed.collectionGames.filter((g) => g.owned).length} />
          <PreviewRow label="  — Wishlist" value={parsed.collectionGames.filter((g) => g.wishlist).length} />
          <div className="border-t border-[var(--color-border)] my-1" />
          <PreviewRow label="Play sessions" value={parsed.plays.length} />
          {parsed.skippedPlays > 0 && (
            <PreviewRow label="Plays skipped (no BGG ID)" value={parsed.skippedPlays} muted />
          )}
          <p className="text-xs text-[var(--color-muted)] mt-2">
            Games already in your collection will not be overwritten. Duplicate plays are skipped automatically.
          </p>
        </>
      ) : null}
      result={result ? (
        <>
          <PreviewRow label="Games imported" value={result.gamesImported} />
          {result.gamesSkipped > 0 && (
            <PreviewRow label="Games skipped (not in DB)" value={result.gamesSkipped} muted />
          )}
          <div className="border-t border-[var(--color-border)] my-1" />
          <PreviewRow label="Plays imported" value={result.playsImported} />
          {result.playsSkipped > 0 && (
            <PreviewRow label="Plays skipped" value={result.playsSkipped} muted />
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
