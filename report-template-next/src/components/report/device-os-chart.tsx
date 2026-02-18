'use client';

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface DeviceOSChartProps {
  features?: Array<{
    device: string;
    os: string;
    passed: number;
    failed: number;
    skipped: number;
  }>;
}

export function DeviceOSChart({ features }: DeviceOSChartProps) {
  // Build device/OS breakdown from features data
  const deviceMap = new Map<string, { passed: number; failed: number; skipped: number }>();

  if (features && features.length > 0) {
    features.forEach((feature) => {
      const key = feature.device;
      if (!deviceMap.has(key)) {
        deviceMap.set(key, { passed: 0, failed: 0, skipped: 0 });
      }
      const current = deviceMap.get(key)!;
      current.passed += feature.passed;
      current.failed += feature.failed;
      current.skipped += feature.skipped;
    });
  }

  const chartData =
    deviceMap.size > 0
      ? Array.from(deviceMap, ([name, values]) => ({ name, ...values }))
      : [
          { name: 'Virtual Machine', passed: 4, failed: 2, skipped: 3 },
          { name: 'Google Pixel 2', passed: 1, failed: 1, skipped: 0 },
          { name: 'iPhone X', passed: 1, failed: 0, skipped: 0 },
          { name: 'MacBook Pro', passed: 0, failed: 0, skipped: 1 },
          { name: 'Samsung S7', passed: 0, failed: 1, skipped: 0 },
        ];

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h3 className='text-sm font-semibold text-foreground'>Device & OS Breakdown</h3>
      </div>
      <ResponsiveContainer width='100%' height={300}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray='3 3' />
          <XAxis dataKey='name' angle={-45} textAnchor='end' height={80} />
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
