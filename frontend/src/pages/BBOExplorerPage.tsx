import { useEffect, useState } from 'react';
import {
  Button,
  Center,
  Group,
  Loader,
  Paper,
  Select,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { TimeInput } from '@mantine/dates';
import { BBOChart } from '../components/BBOChart';
import { SpreadChart } from '../components/SpreadChart';
import { SnapshotStrip } from '../components/SnapshotStrip';
import { downloadBBOCsv, getBBO } from '../api/bbo';
import { getSymbols } from '../api/symbols';
import type { BBOPoint } from '../api/types';

const DEFAULT_SYMBOL = 'AAPL';
const DEFAULT_FROM = '09:30';
const DEFAULT_TO = '16:00';

export function BBOExplorerPage() {
  const [symbols, setSymbols] = useState<string[] | null>(null);
  const [symbol, setSymbol] = useState<string>(DEFAULT_SYMBOL);
  const [from, setFrom] = useState<string>(DEFAULT_FROM);
  const [to, setTo] = useState<string>(DEFAULT_TO);
  const [points, setPoints] = useState<BBOPoint[] | null>(null);

  useEffect(() => {
    getSymbols().then(setSymbols);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setPoints(null);
    getBBO({ symbol, from: `${from}:00`, to: `${to}:00`, granularity: '1m' }).then(
      (data) => {
        if (!cancelled) setPoints(data);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [symbol, from, to]);

  const handleDownload = () => {
    void downloadBBOCsv({
      symbol,
      from: `${from}:00`,
      to: `${to}:00`,
      granularity: '1m',
    });
  };

  return (
    <Stack gap="xl">
      <Stack gap={8}>
        <Title order={2}>BBO Explorer</Title>
        <Text c="dimmed" size="sm" maw={680}>
          Reconstructed best bid / offer for any tracked symbol over the
          January 30, 2019 trading session, downsampled to 1-minute buckets.
        </Text>
      </Stack>

      <Paper
        p="md"
        withBorder
        radius="xs"
        style={{
          background: '#0b0e14',
          borderColor: 'var(--terminal-border)',
        }}
      >
        <Group gap="md" align="flex-end" wrap="wrap">
          <Select
            label="Symbol"
            data={symbols ?? []}
            value={symbol}
            onChange={(v) => v && setSymbol(v)}
            searchable
            allowDeselect={false}
            disabled={!symbols}
            w={160}
          />
          <TimeInput
            label="From"
            value={from}
            onChange={(e) => setFrom(e.currentTarget.value)}
            w={120}
          />
          <TimeInput
            label="To"
            value={to}
            onChange={(e) => setTo(e.currentTarget.value)}
            w={120}
          />
          <Button
            variant="default"
            onClick={handleDownload}
            ml="auto"
          >
            Download CSV
          </Button>
        </Group>
      </Paper>

      {points && points.length > 0 ? (
        <SnapshotStrip symbol={symbol} points={points} />
      ) : null}

      <Paper
        p="md"
        withBorder
        radius="xs"
        style={{
          background: '#0b0e14',
          borderColor: 'var(--terminal-border)',
        }}
      >
        <Stack gap="sm">
          <Group justify="space-between" align="flex-end">
            <Stack gap={2}>
              <Title order={3}>Best bid / Best ask</Title>
              <Text size="xs" c="dimmed">
                Bid (cyan) / Ask (amber) · 1-minute buckets
              </Text>
            </Stack>
          </Group>
          {points ? (
            <BBOChart points={points} />
          ) : (
            <Center h={380}>
              <Loader size="sm" color="amber" />
            </Center>
          )}
        </Stack>
      </Paper>

      <Paper
        p="md"
        withBorder
        radius="xs"
        style={{
          background: '#0b0e14',
          borderColor: 'var(--terminal-border)',
        }}
      >
        <Stack gap="sm">
          <Group justify="space-between" align="flex-end">
            <Stack gap={2}>
              <Title order={3}>Spread</Title>
              <Text size="xs" c="dimmed">
                Ask − Bid, in dollars
              </Text>
            </Stack>
          </Group>
          {points ? (
            <SpreadChart points={points} />
          ) : (
            <Center h={140}>
              <Loader size="sm" color="amber" />
            </Center>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
