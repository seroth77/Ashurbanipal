import { createClient } from '@supabase/supabase-js';
import { createReadStream } from 'fs';
import { resolve } from 'path';
import { parse } from 'csv-parse';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const CSV_PATH = resolve(process.cwd(), 'data/boardgames_ranks.csv');
const BATCH_SIZE = 500;
const NOW = new Date().toISOString();

interface GameRow {
  bgg_id: number;
  title: string;
  year: number | null;
  rank: number | null;
  bgg_rating: number | null;
  is_expansion: boolean;
  cached_at: string;
}

function toInt(val: string): number | null {
  const n = parseInt(val, 10);
  return isNaN(n) ? null : n;
}

function toFloat(val: string): number | null {
  const n = parseFloat(val);
  return isNaN(n) ? null : Math.round(n * 10000) / 10000;
}

async function insertBatch(batch: GameRow[]): Promise<number> {
  const { error } = await supabase
    .from('games')
    .upsert(batch, { onConflict: 'bgg_id', ignoreDuplicates: true });

  if (error) {
    console.error('\nBatch error:', error.message, JSON.stringify(batch[0]));
    return 0;
  }
  return batch.length;
}

async function seed() {
  console.log('Reading CSV...');

  let batch: GameRow[] = [];
  let total = 0;

  const parser = createReadStream(CSV_PATH).pipe(
    parse({ columns: true, skip_empty_lines: true, trim: true })
  );

  for await (const record of parser) {
    const bgg_id = toInt(record.id);
    if (!bgg_id) continue;

    batch.push({
      bgg_id,
      title: record.name,
      year: toInt(record.yearpublished),
      rank: toInt(record.rank),
      bgg_rating: toFloat(record.bayesaverage),
      is_expansion: record.is_expansion === '1',
      cached_at: NOW,
    });

    if (batch.length >= BATCH_SIZE) {
      total += await insertBatch(batch);
      process.stdout.write(`\rInserted ${total} rows...`);
      batch = [];
    }
  }

  if (batch.length) {
    total += await insertBatch(batch);
  }

  console.log(`\nDone. ${total} rows inserted.`);
}

seed().catch(console.error);
