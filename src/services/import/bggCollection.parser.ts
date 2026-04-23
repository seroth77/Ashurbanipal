export interface BggCollectionGame {
  bggId: number;
  name: string;
  owned: boolean;
  wishlist: boolean;
  rating: number | null;
  numPlays: number;
}

export interface BggCollectionParseResult {
  isValid: boolean;
  error?: string;
  games: BggCollectionGame[];
  skipped: number;
}

function parseCSVRow(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

export function parseBggCollectionExport(text: string): BggCollectionParseResult {
  const empty: BggCollectionParseResult = { isValid: false, games: [], skipped: 0 };

  const lines = text.split('\n').map((l) => l.trimEnd()).filter((l) => l.length > 0);
  if (lines.length < 2) return { ...empty, error: 'File appears to be empty.' };

  const headers = parseCSVRow(lines[0]);
  const idx = (name: string) => headers.indexOf(name);

  const iName = idx('objectname');
  const iId = idx('objectid');
  const iRating = idx('rating');
  const iPlays = idx('numplays');
  const iOwn = idx('own');
  const iWishlist = idx('wishlist');

  if ([iName, iId, iOwn, iWishlist].some((i) => i === -1)) {
    return { ...empty, error: 'This does not appear to be a valid BGG collection export.' };
  }

  const games: BggCollectionGame[] = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i++) {
    const row = parseCSVRow(lines[i]);
    const bggId = parseInt(row[iId], 10);
    if (!bggId || isNaN(bggId)) { skipped++; continue; }

    const owned = row[iOwn] === '1';
    const wishlist = row[iWishlist] === '1';
    if (!owned && !wishlist) continue;

    const rawRating = parseFloat(row[iRating]);
    const rating = rawRating > 0 ? Math.min(10, Math.max(1, Math.round(rawRating))) : null;
    const numPlays = parseInt(row[iPlays], 10) || 0;

    games.push({ bggId, name: row[iName], owned, wishlist, rating, numPlays });
  }

  return { isValid: true, games, skipped };
}
