import type { BBOPoint, BBOQuery } from './types';
import { getBBOMock } from './mocks/bbo.mock';

// GET /api/bbo?symbol=AAPL&from=09:30:00&to=16:00:00&granularity=1m
export async function getBBO(params: BBOQuery): Promise<BBOPoint[]> {
  const all = getBBOMock(params.symbol);
  const fromMin = parseHHMM(params.from);
  const toMin = parseHHMM(params.to);

  const filtered = all.filter((p) => {
    const min = isoToMinutes(p.timestamp);
    return min >= fromMin && min <= toMin;
  });

  return Promise.resolve(filtered);
}

// GET /api/bbo/csv?symbol=AAPL&from=...&to=...
// Stubbed for now; will hit the backend once it exists.
export async function downloadBBOCsv(params: BBOQuery): Promise<void> {
  console.log('[mock] downloadBBOCsv called with', params);
  return Promise.resolve();
}

function parseHHMM(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function isoToMinutes(iso: string): number {
  const time = iso.split('T')[1] ?? '';
  const [h, m] = time.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}
