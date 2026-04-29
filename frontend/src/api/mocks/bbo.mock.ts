import type { BBOPoint } from '../types';

const SESSION_DATE = '2019-01-30';
const SESSION_OPEN_MIN = 9 * 60 + 30;
const SESSION_CLOSE_MIN = 16 * 60;
const TOTAL_MINUTES = SESSION_CLOSE_MIN - SESSION_OPEN_MIN + 1;

const KNOWN_BASE_PRICES: Record<string, number> = {
  AAPL: 165.2,
  MSFT: 104.45,
  GOOG: 1118.5,
  AMZN: 1716.1,
  TSLA: 308.72,
  NVDA: 138.9,
  META: 184.7,
  JPM: 105.6,
  BAC: 28.4,
  WMT: 95.2,
};

function seedFromSymbol(symbol: string): number {
  let h = 7;
  for (let i = 0; i < symbol.length; i += 1) {
    h = (h * 31 + symbol.charCodeAt(i)) >>> 0;
  }
  return h || 1;
}

function mulberry32(seed: number): () => number {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pad(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

function minuteToIso(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${SESSION_DATE}T${pad(h)}:${pad(m)}:00`;
}

const cache = new Map<string, BBOPoint[]>();

export function getBBOMock(symbol: string): BBOPoint[] {
  const cached = cache.get(symbol);
  if (cached) return cached;

  const seed = seedFromSymbol(symbol);
  const rng = mulberry32(seed);

  const basePrice = KNOWN_BASE_PRICES[symbol] ?? 30 + (seed % 250);
  const volatility = basePrice * 0.0009;
  const baseSpread = Math.max(0.01, basePrice * 0.00012);

  let mid = basePrice;
  const points: BBOPoint[] = [];

  for (let i = 0; i < TOTAL_MINUTES; i += 1) {
    mid += (rng() - 0.5) * volatility;

    const spreadJitter = baseSpread * (0.5 + rng());
    const spread = Math.max(0.01, Math.round(spreadJitter * 100) / 100);

    const bidPrice = Math.round((mid - spread / 2) * 100) / 100;
    const askPrice = Math.round((mid + spread / 2) * 100) / 100;

    points.push({
      timestamp: minuteToIso(SESSION_OPEN_MIN + i),
      bidPrice,
      bidQty: 100 + Math.floor(rng() * 500),
      askPrice,
      askQty: 100 + Math.floor(rng() * 500),
      spread: Math.round((askPrice - bidPrice) * 100) / 100,
    });
  }

  cache.set(symbol, points);
  return points;
}
