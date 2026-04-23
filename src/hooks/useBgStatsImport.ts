import { useState } from 'react';
import { parseBgStatsExport } from '../services/import/bgStats.parser';
import { importBgStats } from '../services/import/bgStats.importer';
import type { BgStatsParseResult } from '../services/import/bgStats.parser';
import type { ImportResult } from '../services/import/bgStats.importer';
import type { PlaySession } from '../types/plays.types';

export type ImportStep = 'idle' | 'parsing' | 'preview' | 'importing' | 'done' | 'error';

export interface BgStatsImportState {
  step: ImportStep;
  parsed: BgStatsParseResult | null;
  result: ImportResult | null;
  progress: string;
  error: string | null;
  handleFile: (file: File) => Promise<void>;
  startImport: () => Promise<void>;
  reset: () => void;
}

export function useBgStatsImport(
  userId: string,
  existingFingerprints: Set<string>,
  onImportComplete: (newSessions: PlaySession[]) => void,
): BgStatsImportState {
  const [step, setStep] = useState<ImportStep>('idle');
  const [parsed, setParsed] = useState<BgStatsParseResult | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setStep('parsing');
    setError(null);
    try {
      const text = await file.text();
      const json = JSON.parse(text) as unknown;
      const parseResult = parseBgStatsExport(json);
      if (!parseResult.isValid) {
        setError(parseResult.error ?? 'Invalid file.');
        setStep('error');
        return;
      }
      setParsed(parseResult);
      setStep('preview');
    } catch {
      setError('Could not read the file. Make sure it is a valid BG Stats JSON export.');
      setStep('error');
    }
  };

  const startImport = async () => {
    if (!parsed) return;
    setStep('importing');
    try {
      const importResult = await importBgStats(userId, parsed, setProgress, existingFingerprints);
      setResult(importResult);
      onImportComplete(importResult.newSessions);
      setStep('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Import failed.');
      setStep('error');
    }
  };

  const reset = () => {
    setStep('idle');
    setParsed(null);
    setResult(null);
    setProgress('');
    setError(null);
  };

  return { step, parsed, result, progress, error, handleFile, startImport, reset };
}
