import type { IncomingMessage, ServerResponse } from 'http';

export default async function handler(req: IncomingMessage & { query: Record<string, string> }, res: ServerResponse) {
  const { endpoint, ...params } = req.query;
  const qs = new URLSearchParams(params).toString();
  const url = `https://boardgamegeek.com/xmlapi2/${endpoint}?${qs}`;

  const credentials = Buffer.from(
    `${process.env.BGG_USERNAME}:${process.env.BGG_PASSWORD}`
  ).toString('base64');

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BoardGameTracker/1.0)',
      'Authorization': `Basic ${credentials}`,
    },
  });
  const xml = await response.text();

  res.setHeader('Content-Type', 'application/xml');
  res.statusCode = response.status;
  res.end(xml);
}
