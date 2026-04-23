import type { BggSearchResult, Game } from '../types/game.types';

const BGG_BASE = '/api/bgg';

const parseXml = (text: string): Document =>
  new DOMParser().parseFromString(text, 'application/xml');

export async function searchBggGames(query: string): Promise<BggSearchResult[]> {
  const res = await fetch(
    `${BGG_BASE}/search?query=${encodeURIComponent(query)}&type=boardgame&exact=0`
  );
  const doc = parseXml(await res.text());
  const items = Array.from(doc.querySelectorAll('item'));

  return items.slice(0, 20).map((item) => ({
    bgg_id: Number(item.getAttribute('id')),
    title: item.querySelector('name[type="primary"]')?.getAttribute('value') ?? 'Unknown',
    year: Number(item.querySelector('yearpublished')?.getAttribute('value')) || null,
  }));
}

export async function fetchBggGameDetail(bggId: number): Promise<Omit<Game, 'id' | 'cached_at' | 'rank' | 'is_expansion' | 'parent_bgg_id'>> {
  const res = await fetch(`${BGG_BASE}/thing?id=${bggId}&type=boardgame&stats=1`);
  const doc = parseXml(await res.text());
  const item = doc.querySelector('item');

  if (!item) throw new Error(`BGG game ${bggId} not found`);

  const text = (selector: string, attr = 'value') =>
    item.querySelector(selector)?.getAttribute(attr) ?? null;

  return {
    bgg_id: bggId,
    title: text('name[type="primary"]') ?? 'Unknown',
    thumbnail: item.querySelector('thumbnail')?.textContent?.trim() ?? null,
    year: Number(text('yearpublished')) || null,
    description: item.querySelector('description')?.textContent?.trim() ?? null,
    min_players: Number(text('minplayers')) || null,
    max_players: Number(text('maxplayers')) || null,
    play_time: Number(text('playingtime')) || null,
    bgg_rating: Number(item.querySelector('average')?.getAttribute('value')) || null,
  };
}
