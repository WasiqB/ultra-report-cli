'use client';

interface RunInfoProps {
  reportData?: {
    name: string;
    description: string;
    project: string;
    release: string;
    cycle: string;
    executionStartTime: string;
    executionEndTime: string;
  };
}

export function RunInfo({ reportData }: RunInfoProps) {
  const runData = reportData
    ? [
        { label: 'Project', value: reportData.project },
        { label: 'Release', value: reportData.release },
        { label: 'Cycle', value: reportData.cycle },
        { label: 'Execution Start Time', value: reportData.executionStartTime },
        { label: 'Execution End Time', value: reportData.executionEndTime },
      ]
    : [
        { label: 'Project', value: 'Custom project' },
        { label: 'Release', value: '1.2.3' },
        { label: 'Cycle', value: 'B11221.34341' },
        { label: 'Execution Start Time', value: 'Nov 18th 2017, 02:31 PM EST' },
        { label: 'Execution End Time', value: 'Nov 19th 2017, 02:56 PM EST' },
      ];

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h3 className='text-sm font-semibold text-foreground'>Run Info</h3>
      </div>
      <div className='space-y-3'>
        {runData.map((item) => (
          <div key={item.label} className='flex flex-col gap-1'>
            <span className='text-xs font-medium text-muted-foreground'>{item.label}</span>
            <span className='text-sm text-foreground'>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
