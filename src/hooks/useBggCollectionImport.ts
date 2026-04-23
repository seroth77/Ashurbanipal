import { useState } from 'react';
import { parseBggCollectionExport } from '../services/import/bggCollection.parser';
import { importBggCollection } from '../services/import/bggCollection.importer';
import type { BggCollectionParseResult } from '../services/import/bggCollection.parser';
import type { BggCollectionImportResult } from '../services/import/bggCollection.importer';

export type ImportStep = 'idle' | 'parsing' | 'preview' | 'importing' | 'done' | 'error';

export interface BggCollectionImportState {
  step: ImportStep;
  parsed: BggCollectionParseResult | null;
  result: BggCollectionImportResult | null;
  progress: string;
  error: string | null;
  handleFile: (file: File) => Promise<void>;
  startImport: () => Promise<void>;
  reset: () => void;
}

export function useBggCollectionImport(userId: string): BggCollectionImportState {
  const [step, setStep] = useState<ImportStep>('idle');
  const [parsed, setParsed] = useState<BggCollectionParseResult | null>(null);
  const [result, setResult] = useState<BggCollectionImportResult | null>(null);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setStep('parsing');
    setError(null);
    try {
      const text = await file.text();
      const parseResult = parseBggCollectionExport(text);
      if (!parseResult.isValid) {
        setError(parseResult.error ?? 'Invalid file.');
        setStep('error');
        return;
      }
      setParsed(parseResult);
      setStep('preview');
    } catch {
      setError('Could not read the file. Make sure it is a valid BGG collection CSV export.');
      setStep('error');
    }
  };

  const startImport = async () => {
    if (!parsed) return;
    setStep('importing');
    try {
      const importResult = await importBggCollection(userId, parsed, setProgress);
      setResult(importResult);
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
