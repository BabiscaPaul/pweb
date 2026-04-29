import type { Summary } from '../types';

export const summaryMock: Summary = {
  totalMessages: 268_744_131,
  peakThroughputPerSec: 47_312_000,
  avgLatencyNs: 21.1,
  symbolsTracked: 500,
  totalTrades: 7_243_891,
  totalNotionalUsd: 284_500_000_000,
  dataset: {
    source: 'NASDAQ ITCH 5.0',
    sessionDate: '2019-01-30',
  },
};
