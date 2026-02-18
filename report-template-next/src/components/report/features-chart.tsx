'use client';

import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

interface FeaturesChartProps {
  data?: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    pending?: number;
    undefined?: number;
    ambiguous: number;
  };
}

export function FeaturesChart({ data }: FeaturesChartProps) {
  const chartData = data
    ? [
        { name: 'Passed', value: data.passed, color: '#10b981' },
        { name: 'Failed', value: data.failed, color: '#ef4444' },
        { name: 'Skipped', value: data.skipped, color: '#8b5cf6' },
        { name: 'Pending', value: data.pending || 0, color: '#3b82f6' },
        { name: 'Undefined', value: data.undefined || 0, color: '#eab308' },
        { name: 'Ambiguous', value: data.ambiguous, color: '#f59e0b' },
      ].filter((item) => item.value > 0)
    : [
        { name: 'Passed', value: 12, color: '#10b981' },
        { name: 'Failed', value: 3, color: '#ef4444' },
        { name: 'Skipped', value: 1, color: '#8b5cf6' },
        { name: 'Ambiguous', value: 3, color: '#f59e0b' },
      ];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className='flex flex-col items-center gap-4'>
      <div>
        <h3 className='text-sm font-semibold text-foreground'>Features</h3>
      </div>
      <div className='relative flex w-full items-center justify-center'>
        <ResponsiveContainer width='100%' height={200}>
          <PieChart>
            <Pie data={chartData} cx='50%' cy='50%' innerRadius={50} outerRadius={80} paddingAngle={2} dataKey='value'>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className='absolute text-center'>
          <div className='text-3xl font-bold text-foreground'>{total}</div>
        </div>
      </div>
      <div className='w-full space-y-2'>
        {chartData.map((item) => (
          <div key={item.name} className='flex items-center justify-between text-xs'>
            <div className='flex items-center gap-2'>
              <div className='h-3 w-3 rounded-full' style={{ backgroundColor: item.color }} />
              <span className='text-muted-foreground'>{item.name}</span>
            </div>
            <span className='font-medium'>{((item.value / total) * 100).toFixed(2)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
