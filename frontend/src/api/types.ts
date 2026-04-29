export type Summary = {
  totalMessages: number;
  peakThroughputPerSec: number;
  avgLatencyNs: number;
  symbolsTracked: number;
  totalTrades: number;
  totalNotionalUsd: number;
  dataset: {
    source: string;
    sessionDate: string;
  };
};

export type MostActiveSymbol = {
  symbol: string;
  tradeCount: number;
};
