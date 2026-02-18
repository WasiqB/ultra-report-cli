'use client';

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface StatusTrendChartProps {
  features?: Array<{
    name: string;
    passed: number;
    failed: number;
    skipped: number;
    pending?: number;
    undefined?: number;
    ambiguous?: number;
  }>;
}

export function StatusTrendChart({ features = [] }: StatusTrendChartProps) {
  // Generate trend data from features - treating each feature as a historical run
  const chartData =
    features.length > 0
      ? features.map((feature, idx) => ({
          time: `Run ${idx + 1}`,
          passed: feature.passed,
          failed: feature.failed,
          pending: feature.pending || 0,
          skipped: feature.skipped,
          ambiguous: feature.ambiguous || 0,
        }))
      : [
          { time: 'Run 1', passed: 10, failed: 2, pending: 2, skipped: 1, ambiguous: 2 },
          { time: 'Run 2', passed: 11, failed: 2, pending: 2, skipped: 1, ambiguous: 2 },
          { time: 'Run 3', passed: 12, failed: 2, pending: 2, skipped: 1, ambiguous: 1 },
          { time: 'Run 4', passed: 12, failed: 1, pending: 2, skipped: 1, ambiguous: 2 },
          { time: 'Run 5', passed: 13, failed: 1, pending: 2, skipped: 1, ambiguous: 1 },
          { time: 'Current', passed: 13, failed: 3, pending: 3, skipped: 3, ambiguous: 5 },
        ];

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h3 className='text-sm font-semibold text-foreground'>Test Status Trend</h3>
        <p className='mt-1 text-xs text-muted-foreground'>Historical trend of test results across runs</p>
      </div>
      <ResponsiveContainer width='100%' height={350}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray='3 3' />
          <XAxis dataKey='time' />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type='monotone' dataKey='passed' stroke='#10b981' strokeWidth={2} connectNulls />
          <Line type='monotone' dataKey='failed' stroke='#ef4444' strokeWidth={2} connectNulls />
          <Line type='monotone' dataKey='pending' stroke='#3b82f6' strokeWidth={2} connectNulls />
          <Line type='monotone' dataKey='skipped' stroke='#8b5cf6' strokeWidth={2} connectNulls />
          <Line type='monotone' dataKey='ambiguous' stroke='#f59e0b' strokeWidth={2} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
