import type { Summary } from './types';
import { summaryMock } from './mocks/summary.mock';

// GET /api/summary
export async function getSummary(): Promise<Summary> {
  return Promise.resolve(summaryMock);
}
