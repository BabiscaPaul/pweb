import { Group, Paper, Stack, Text } from '@mantine/core';
import type { BBOPoint } from '../api/types';

type Props = {
  symbol: string;
  points: BBOPoint[];
};

function midOf(p: BBOPoint): number {
  return (p.bidPrice + p.askPrice) / 2;
}

function fmt(n: number): string {
  return n.toFixed(2);
}

export function SnapshotStrip({ symbol, points }: Props) {
  if (points.length === 0) {
    return null;
  }

  const first = points[0];
  const last = points[points.length - 1];
  const open = midOf(first);
  const close = midOf(last);
  const high = points.reduce((m, p) => Math.max(m, p.askPrice), -Infinity);
  const low = points.reduce((m, p) => Math.min(m, p.bidPrice), Infinity);
  const change = close - open;
  const changePct = (change / open) * 100;
  const changeColor = change >= 0 ? 'var(--terminal-green)' : 'var(--terminal-red)';
  const sign = change >= 0 ? '+' : '';

  const items: Array<{ label: string; value: string; color?: string }> = [
    { label: 'Open', value: fmt(open) },
    { label: 'High', value: fmt(high) },
    { label: 'Low', value: fmt(low) },
    { label: 'Last', value: fmt(close) },
    { label: 'Spread', value: fmt(last.spread) },
    {
      label: 'Change',
      value: `${sign}${fmt(change)} (${sign}${fmt(changePct)}%)`,
      color: changeColor,
    },
  ];

  return (
    <Paper
      p="sm"
      withBorder
      radius="xs"
      style={{
        background: '#0b0e14',
        borderColor: 'var(--terminal-border)',
      }}
    >
      <Group gap="xl" wrap="wrap" align="center">
        <Text
          ff="monospace"
          fw={700}
          size="md"
          style={{ letterSpacing: '0.04em' }}
          c="amber.5"
        >
          {symbol}
        </Text>

        <Group gap="xl" wrap="wrap">
          {items.map((it) => (
            <Stack key={it.label} gap={2}>
              <Text className="term-label">{it.label}</Text>
              <Text
                className="term-value"
                size="sm"
                fw={600}
                style={it.color ? { color: it.color } : undefined}
              >
                {it.value}
              </Text>
            </Stack>
          ))}
        </Group>
      </Group>
    </Paper>
  );
}
