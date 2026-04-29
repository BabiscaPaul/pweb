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

export type BBOPoint = {
  timestamp: string;
  bidPrice: number;
  bidQty: number;
  askPrice: number;
  askQty: number;
  spread: number;
};

export type BBOQuery = {
  symbol: string;
  from: string;
  to: string;
  granularity?: '1s' | '5s' | '1m' | '5m';
};
