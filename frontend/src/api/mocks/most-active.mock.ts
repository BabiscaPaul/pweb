import type { MostActiveSymbol } from '../types';

const symbols = [
  'AAPL', 'MSFT', 'BAC',  'F',    'AMD',  'GE',   'T',    'INTC', 'C',    'PFE',
  'WFC',  'KO',   'AMZN', 'CSCO', 'VZ',   'XOM',  'JPM',  'CMCSA','MO',   'GM',
  'NVDA', 'BMY',  'ABBV', 'JNJ',  'GOOG', 'MRK',  'CVX',  'PG',   'V',    'MA',
  'WMT',  'NFLX', 'GS',   'BA',   'DIS',  'HD',   'IBM',  'UNH',  'NKE',  'COST',
  'ORCL', 'PEP',  'MCD',  'TGT',  'LOW',  'GILD', 'USB',  'FB',   'TSLA', 'PYPL',
  'CAT',  'MMM',  'SBUX', 'AXP',  'TXN',  'AVGO', 'QCOM', 'DOW',  'DUK',  'SO',
  'D',    'NEE',  'AEP',  'EXC',  'COP',  'OXY',  'SLB',  'HAL',  'EOG',  'PSX',
  'MPC',  'VLO',  'KMI',  'WMB',  'OKE',  'PNC',  'TFC',  'MS',   'BK',   'BLK',
  'SCHW', 'CB',   'AIG',  'MET',  'PRU',  'ALL',  'TRV',  'AFL',  'HIG',  'LNC',
  'WBA',  'CVS',  'CI',   'ANTM', 'HUM',  'CNC',  'TMO',  'DHR',  'LLY',  'AMGN',
];

let seed = 412_847;
export const mostActiveMock: MostActiveSymbol[] = symbols.map((symbol, i) => {
  seed = Math.max(8_000, Math.floor(seed * 0.96 - i * 53));
  return { symbol, tradeCount: seed };
});
