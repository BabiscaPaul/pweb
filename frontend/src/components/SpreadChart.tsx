import { useEffect, useRef } from 'react';
import {
  AreaSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { BBOPoint } from '../api/types';

type Props = {
  points: BBOPoint[];
  height?: number;
};

const COLORS = {
  bg: '#0b0e14',
  text: '#8a93a3',
  grid: '#11151c',
  border: '#1c2230',
  spread: '#34d399',
};

function toUtc(timestamp: string): UTCTimestamp {
  return Math.floor(new Date(timestamp + 'Z').getTime() / 1000) as UTCTimestamp;
}

export function SpreadChart({ points, height = 140 }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: COLORS.bg },
        textColor: COLORS.text,
        fontFamily: 'JetBrains Mono, ui-monospace, monospace',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: COLORS.grid },
        horzLines: { color: COLORS.grid },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: COLORS.border, width: 1, style: 3 },
        horzLine: { color: COLORS.border, width: 1, style: 3 },
      },
      rightPriceScale: { borderColor: COLORS.border },
      timeScale: {
        borderColor: COLORS.border,
        timeVisible: true,
        secondsVisible: false,
      },
    });

    seriesRef.current = chart.addSeries(AreaSeries, {
      lineColor: COLORS.spread,
      topColor: 'rgba(52, 211, 153, 0.35)',
      bottomColor: 'rgba(52, 211, 153, 0.02)',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'Spread',
    });

    chartRef.current = chart;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [height]);

  useEffect(() => {
    if (!seriesRef.current || !chartRef.current) return;

    seriesRef.current.setData(
      points.map((p) => ({ time: toUtc(p.timestamp), value: p.spread })),
    );
    chartRef.current.timeScale().fitContent();
  }, [points]);

  return <div ref={containerRef} style={{ width: '100%', height }} />;
}
