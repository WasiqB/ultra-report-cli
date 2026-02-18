'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '../ui/button';

interface FeaturesOverviewTableProps {
  features?: Array<{
    name: string;
    device: string;
    os: string;
    browser: string;
    passed: number;
    failed: number;
    skipped: number;
    pending?: number;
    undefined?: number;
    ambiguous?: number;
    tags?: string[];
  }>;
}

// Helper function to get device icon and label
function getDeviceInfo(device: string) {
  const deviceMap: Record<string, { icon: string; label: string }> = {
    'Virtual Machine': { icon: '💻', label: 'Desktop' },
    'MacBook Pro': { icon: '🍎', label: 'Mac' },
    'iPhone 7': { icon: '📱', label: 'iOS' },
    'Samsung S7': { icon: '🤖', label: 'Android' },
    'Google Pixel 2': { icon: '🤖', label: 'Android' },
  };
  return deviceMap[device] || { icon: '?', label: 'Unknown' };
}

// Helper function to get OS info
function getOSInfo(os: string) {
  if (os.includes('10') || os === '10') return 'Windows 10';
  if (os.includes('11')) return 'Windows 11';
  if (os === '10.12') return 'macOS Sierra';
  if (os === '10.1.2') return 'iOS 10';
  if (os === '7.1') return 'Android 7.1';
  if (os === '16.04') return 'Ubuntu 16.04';
  return os || 'Unknown';
}

// Helper function to get browser info
function getBrowserInfo(browser: string) {
  const browserMap: Record<string, string> = {
    '10': 'Firefox 10',
    '14': 'Chrome 14',
    '53': 'Chrome 53',
    '56': 'Chrome 56',
    '58': 'Chrome 58',
    S3: 'Safari 3',
    S6: 'Chrome 56',
    S8: 'Chrome 58',
  };
  return browserMap[browser] || `Browser ${browser}`;
}

export function FeaturesOverviewTable({ features = [] }: FeaturesOverviewTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  // Filter features
  const filtered = features.filter((feature) => feature.name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Sort features
  if (sortConfig) {
    filtered.sort((a, b) => {
      const aVal = a[sortConfig.key as keyof typeof a] ?? '';
      const bVal = b[sortConfig.key as keyof typeof b] ?? '';

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  const paginatedFeatures = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const handleSort = (key: string) => {
    if (sortConfig?.key === key) {
      setSortConfig({
        key,
        direction: sortConfig.direction === 'asc' ? 'desc' : 'asc',
      });
    } else {
      setSortConfig({ key, direction: 'asc' });
    }
  };

  return (
    <div className='p-6'>
      <div className='mb-4 flex items-center justify-between'>
        <h3 className='text-base font-semibold text-foreground'>Features Overview</h3>
        <input
          type='text'
          placeholder='Search features...'
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className='rounded border border-input bg-background px-3 py-1 text-xs'
        />
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b bg-muted/50'>
              <th className='px-4 py-2 text-left font-semibold cursor-pointer' onClick={() => handleSort('name')}>
                <div className='flex items-center gap-2'>
                  Feature Name
                  {sortConfig?.key === 'name' && (
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`}
                    />
                  )}
                </div>
              </th>
              <th className='px-4 py-2 text-center font-semibold'>Device</th>
              <th className='px-4 py-2 text-center font-semibold'>OS</th>
              <th className='px-4 py-2 text-center font-semibold'>Browser</th>
              <th className='px-4 py-2 text-center font-semibold cursor-pointer' onClick={() => handleSort('passed')}>
                <div className='flex items-center justify-center gap-2'>
                  Passed
                  {sortConfig?.key === 'passed' && (
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`}
                    />
                  )}
                </div>
              </th>
              <th className='px-4 py-2 text-center font-semibold cursor-pointer' onClick={() => handleSort('failed')}>
                <div className='flex items-center justify-center gap-2'>
                  Failed
                  {sortConfig?.key === 'failed' && (
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`}
                    />
                  )}
                </div>
              </th>
              <th className='px-4 py-2 text-center font-semibold'>Skipped</th>
              <th className='px-4 py-2 text-center font-semibold'>Total</th>
            </tr>
          </thead>
          <tbody>
            {paginatedFeatures.length === 0 ? (
              <tr>
                <td colSpan={8} className='px-4 py-8 text-center text-muted-foreground'>
                  No features found
                </td>
              </tr>
            ) : (
              paginatedFeatures.map((feature, idx) => {
                const total =
                  feature.passed + feature.failed + feature.skipped + (feature.pending || 0) + (feature.undefined || 0);
                const deviceInfo = getDeviceInfo(feature.device);

                return (
                  <tr key={idx} className='border-b hover:bg-muted/50 transition-colors'>
                    <td className='px-4 py-3'>
                      <Link
                        href={`/features/${encodeURIComponent(feature.name)}`}
                        className='font-medium text-primary hover:underline'
                      >
                        {feature.name}
                      </Link>
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <span title={deviceInfo.label}>{deviceInfo.icon}</span>
                    </td>
                    <td className='px-4 py-3 text-center text-xs'>{getOSInfo(feature.os)}</td>
                    <td className='px-4 py-3 text-center text-xs'>{getBrowserInfo(feature.browser)}</td>
                    <td className='px-4 py-3 text-center'>
                      <span className='inline-flex items-center justify-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800'>
                        {feature.passed || 0}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <span className='inline-flex items-center justify-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800'>
                        {feature.failed || 0}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <span className='inline-flex items-center justify-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800'>
                        {feature.skipped || 0}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-center font-medium'>{Number.isNaN(total) ? 0 : total}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className='mt-4 flex items-center justify-between'>
          <p className='text-xs text-muted-foreground'>
            Showing {paginatedFeatures.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length}
          </p>
          <div className='flex gap-2'>
            <Button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className='rounded border border-input px-3 py-1 text-xs disabled:opacity-50'
            >
              Previous
            </Button>
            <span className='flex items-center px-2 text-xs'>
              Page {currentPage} of {totalPages}
            </span>
            <Button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className='rounded border border-input px-3 py-1 text-xs disabled:opacity-50'
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
