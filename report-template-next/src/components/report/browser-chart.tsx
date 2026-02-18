'use client';

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface BrowserChartProps {
  features?: Array<{
    browser: string;
    passed: number;
    failed: number;
    skipped: number;
  }>;
}

export function BrowserChart({ features }: BrowserChartProps) {
  // Build browser breakdown from features data
  const browserMap = new Map<string, { passed: number; failed: number; skipped: number }>();

  if (features && features.length > 0) {
    features.forEach((feature) => {
      const key = feature.browser;
      if (!browserMap.has(key)) {
        browserMap.set(key, { passed: 0, failed: 0, skipped: 0 });
      }
      const current = browserMap.get(key)!;
      current.passed += feature.passed;
      current.failed += feature.failed;
      current.skipped += feature.skipped;
    });
  }

  const chartData =
    browserMap.size > 0
      ? Array.from(browserMap, ([name, values]) => ({ name: `Browser ${name}`, ...values }))
      : [
          { name: 'Chrome', passed: 8, failed: 1, skipped: 0, other: 1 },
          { name: 'Safari', passed: 2, failed: 0, skipped: 0, other: 0 },
          { name: 'Firefox', passed: 1, failed: 1, skipped: 0, other: 0 },
          { name: 'Edge', passed: 1, failed: 0, skipped: 0, other: 0 },
          { name: 'Unknown', passed: 1, failed: 1, skipped: 1, other: 1 },
        ];

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h3 className='text-sm font-semibold text-foreground'>Browser Test Results</h3>
      </div>
      <ResponsiveContainer width='100%' height={300}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray='3 3' />
          <XAxis dataKey='name' />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey='passed' fill='#10b981' />
          <Bar dataKey='failed' fill='#ef4444' />
          <Bar dataKey='skipped' fill='#8b5cf6' />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
