import type { MostActiveSymbol } from './types';
import { mostActiveMock } from './mocks/most-active.mock';

const MAX_LIMIT = 100;

// GET /api/symbols/most-active?limit=10
export async function getMostActiveSymbols(params: {
  limit: number;
}): Promise<MostActiveSymbol[]> {
  const limit = Math.min(Math.max(params.limit, 1), MAX_LIMIT);
  return Promise.resolve(mostActiveMock.slice(0, limit));
}
