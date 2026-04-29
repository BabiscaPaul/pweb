import { useEffect, useState } from 'react';
import {
  Center,
  Group,
  Loader,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { KpiCard } from '../components/KpiCard';
import { getSummary } from '../api/summary';
import { getMostActiveSymbols } from '../api/symbols';
import type { MostActiveSymbol, Summary } from '../api/types';
import { fmtCompact, fmtDecimal, fmtInt, fmtUsdCompact } from '../utils/format';

const LIMIT_OPTIONS = ['5', '10', '25', '50', '100'];
const DEFAULT_LIMIT = 10;

export function OverviewPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [mostActive, setMostActive] = useState<MostActiveSymbol[] | null>(null);
  const [limit, setLimit] = useState<number>(DEFAULT_LIMIT);

  useEffect(() => {
    getSummary().then(setSummary);
  }, []);

  useEffect(() => {
    getMostActiveSymbols({ limit }).then(setMostActive);
  }, [limit]);

  if (!summary) {
    return (
      <Center h="60vh">
        <Loader size="sm" color="amber" />
      </Center>
    );
  }

  return (
    <Stack gap="xl">
      <Stack gap={8}>
        <Title order={2}>Overview</Title>
        <Text c="dimmed" size="sm" maw={680}>
          Visualizing the output of a C++ ITCH 5.0 feed handler over Nasdaq's{' '}
          <Text component="span" ff="monospace" c="bright">
            {summary.dataset.sessionDate}
          </Text>{' '}
          trading session ({summary.dataset.source}).
        </Text>
      </Stack>

      <SimpleGrid cols={{ base: 2, sm: 3, lg: 6 }} spacing="md">
        <KpiCard
          label="Messages parsed"
          value={fmtInt(summary.totalMessages)}
        />
        <KpiCard
          label="Peak throughput"
          value={fmtCompact(summary.peakThroughputPerSec)}
          unit="msgs / sec"
        />
        <KpiCard
          label="Avg latency"
          value={fmtDecimal(summary.avgLatencyNs)}
          unit="ns / msg"
        />
        <KpiCard
          label="Symbols tracked"
          value={fmtInt(summary.symbolsTracked)}
        />
        <KpiCard
          label="Total trades"
          value={fmtInt(summary.totalTrades)}
        />
        <KpiCard
          label="Total notional"
          value={fmtUsdCompact(summary.totalNotionalUsd)}
        />
      </SimpleGrid>

      <Paper
        p="md"
        withBorder
        radius="xs"
        style={{
          background: '#0b0e14',
          borderColor: 'var(--terminal-border)',
        }}
      >
        <Group justify="space-between" align="flex-end" mb="md" wrap="wrap">
          <Stack gap={2}>
            <Title order={3}>Most traded</Title>
            <Text size="xs" c="dimmed">
              By trade count, descending
            </Text>
          </Stack>
          <Select
            label="Show top"
            data={LIMIT_OPTIONS}
            value={String(limit)}
            onChange={(v) => v && setLimit(Number(v))}
            allowDeselect={false}
            w={120}
          />
        </Group>

        {mostActive ? (
          <Table
            withRowBorders
            highlightOnHover
            verticalSpacing="xs"
            horizontalSpacing="md"
            stickyHeader
          >
            <Table.Thead>
              <Table.Tr>
                <Table.Th w={56}>
                  <Text className="term-label">#</Text>
                </Table.Th>
                <Table.Th>
                  <Text className="term-label">Symbol</Text>
                </Table.Th>
                <Table.Th ta="right">
                  <Text className="term-label">Trade count</Text>
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {mostActive.map((row, i) => (
                <Table.Tr key={row.symbol}>
                  <Table.Td>
                    <Text ff="monospace" c="dimmed" size="sm">
                      {i + 1}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text ff="monospace" fw={600} c="amber.5">
                      {row.symbol}
                    </Text>
                  </Table.Td>
                  <Table.Td ta="right">
                    <Text className="term-value" size="sm">
                      {fmtInt(row.tradeCount)}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        ) : (
          <Center py="xl">
            <Loader size="sm" color="amber" />
          </Center>
        )}
      </Paper>
    </Stack>
  );
}
