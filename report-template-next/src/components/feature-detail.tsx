/** biome-ignore-all lint/a11y/useKeyWithClickEvents: Supported for now */
'use client';

import { ArrowLeft, Check, ChevronDown, Copy, Download, FileText, Image, Video } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MediaModal } from '@/components/media-modal';
import { ThemeToggle } from '@/components/theme-toggle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { loadTestResults } from '@/lib/test-data';
import { Button } from './ui/button';

// Helper function to get OS icon and info
function getOSInfo(os: string) {
  const osMap: Record<string, { icon: string; label: string }> = {
    '10': { icon: '🪟', label: 'Windows 10' },
    '11': { icon: '🪟', label: 'Windows 11' },
    '10.12': { icon: '🍎', label: 'macOS Sierra' },
    '10.1.2': { icon: '🐧', label: 'iOS 10' },
    '7.1': { icon: '🤖', label: 'Android 7.1' },
    '16.04': { icon: '🐧', label: 'Ubuntu 16.04' },
  };
  return osMap[os] || { icon: '❓', label: `OS ${os}` };
}

// Helper function to get browser icon and info
function getBrowserInfo(browser: string) {
  const browserMap: Record<string, { icon: string; label: string }> = {
    S3: { icon: '🧭', label: 'Safari 3' },
    S6: { icon: '🧭', label: 'Safari 6' },
    S8: { icon: '🧭', label: 'Safari 8' },
    '10': { icon: '🦊', label: 'Firefox 10' },
    '14': { icon: '🌐', label: 'Chrome 14' },
    '53': { icon: '🌐', label: 'Chrome 53' },
    '56': { icon: '🌐', label: 'Chrome 56' },
    '58': { icon: '🌐', label: 'Chrome 58' },
  };
  return browserMap[browser] || { icon: '🌐', label: `Browser ${browser}` };
}

// Helper function to check if scenario has failing steps
function scenarioHasFailingSteps(scenario: any): boolean {
  return scenario.steps.some((step: any) => step.status === 'failed');
}

// Helper function to copy text to clipboard
async function copyToClipboard(text: string, attachmentId: string, setCopiedAttachmentId: any) {
  try {
    await navigator.clipboard.writeText(text);
    setCopiedAttachmentId(attachmentId);
    setTimeout(() => setCopiedAttachmentId(null), 2000);
  } catch (err) {
    console.error('Failed to copy:', err);
  }
}

interface FeatureDetailProps {
  featureName: string;
}

export function FeatureDetail({ featureName }: FeatureDetailProps) {
  const [expandedScenario, setExpandedScenario] = useState<number | null>(0);
  const [selectedAttachment, setSelectedAttachment] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedAttachmentId, setCopiedAttachmentId] = useState<string | null>(null);
  const [testData, setTestData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await loadTestResults();
        setTestData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load test data');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Find feature from loaded test data
  const featureData = testData?.features.find((f: any) => f.name === featureName) || {
    tags: [],
    totalScenarios: 0,
    passed: 0,
    failed: 0,
    totalDuration: '00:00:00.000',
    scenarios: [],
  };

  // Prepare step duration data for chart
  const stepDurationData = featureData.scenarios.flatMap((scenario: any) =>
    scenario.steps.map((step: any) => ({
      scenario: scenario.name,
      step: `${step.text.substring(0, 20)}...`,
      duration: parseFloat(step.duration.split(':')[2]),
      fullStep: step.text,
    })),
  );

  // Scenario pass/fail distribution
  const scenarioDistribution = [
    { name: 'Passed', value: featureData.passed, fill: '#10b981' },
    { name: 'Failed', value: featureData.failed, fill: '#ef4444' },
    { name: 'Skipped', value: featureData.skipped, fill: '#a78bfa' },
    { name: 'Pending', value: featureData.pending || 0, fill: '#3b82f6' },
    { name: 'Undefined', value: featureData.undefined || 0, fill: '#eab308' },
    { name: 'Ambiguous', value: featureData.ambiguous || 0, fill: '#f97316' },
  ].filter((item) => item.value > 0);

  // Step execution time by scenario
  const scenarioTimings = featureData.scenarios.map((scenario: any) => ({
    name: scenario.name.substring(0, 15),
    duration: parseFloat(scenario.duration.split(':')[1]) * 60 + parseFloat(scenario.duration.split(':')[2]),
    steps: scenario.steps.length,
  }));

  return (
    <div className='min-h-screen bg-background'>
      {isLoading ? (
        <div className='flex items-center justify-center h-screen'>
          <p className='text-muted-foreground'>Loading feature details...</p>
        </div>
      ) : error ? (
        <div className='flex items-center justify-center h-screen'>
          <div className='rounded-lg border border-red-200 bg-red-50 p-4'>
            <p className='text-red-800'>Error: {error}</p>
            <Link href='/' className='mt-4 inline-flex items-center gap-2 text-sm text-red-700 hover:text-red-900'>
              <ArrowLeft className='h-4 w-4' />
              Back to report
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className='border-b bg-card'>
            <div className='max-w-7xl mx-auto p-6'>
              <div className='flex items-center justify-between mb-3'>
                <Link
                  href='/'
                  className='inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground'
                >
                  <ArrowLeft className='h-4 w-4' />
                  Back to report
                </Link>
                <ThemeToggle />
              </div>

              {featureData.tags.length > 0 && (
                <div className='flex gap-2 mb-3'>
                  {featureData.tags.map((tag: string) => (
                    <span key={tag} className='text-xs text-muted-foreground'>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <h1 className='text-3xl font-bold text-foreground'>
                <span className='text-muted-foreground'>Feature:</span> {featureName}
              </h1>
            </div>
          </div>

          <div className='max-w-7xl mx-auto p-6'>
            {/* Top Summary Section */}
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8'>
              {/* Scenarios Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Scenarios</CardTitle>
                </CardHeader>
                <CardContent className='flex flex-col items-center'>
                  {scenarioDistribution.length > 0 ? (
                    <>
                      <div className='relative h-40 w-40 mb-4'>
                        <ResponsiveContainer width='100%' height='100%'>
                          <PieChart>
                            <Pie
                              data={scenarioDistribution}
                              cx='50%'
                              cy='50%'
                              innerRadius={60}
                              outerRadius={80}
                              dataKey='value'
                              label={false}
                            >
                              {scenarioDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <div className='absolute inset-0 flex items-center justify-center'>
                          <span className='text-2xl font-bold'>{featureData.totalScenarios}</span>
                        </div>
                      </div>

                      <div className='w-full space-y-2 text-sm'>
                        {scenarioDistribution.map((item) => (
                          <div key={item.name} className='flex items-center justify-between'>
                            <span className='flex items-center gap-2'>
                              <span className='h-2 w-2 rounded-full' style={{ backgroundColor: item.fill }}></span>
                              {item.name}
                            </span>
                            <span className='font-semibold'>
                              {((item.value / featureData.totalScenarios) * 100).toFixed(2)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className='py-8 text-center'>
                      <p className='text-muted-foreground'>No scenario data available</p>
                    </div>
                  )}

                  <div className='mt-4 pt-4 border-t w-full'>
                    <p className='text-xs text-muted-foreground mb-1'>Total duration:</p>
                    <p className='font-mono text-sm font-semibold'>{featureData.totalDuration}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Metadata */}
              <Card>
                <CardHeader>
                  <CardTitle>Metadata</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div>
                    <p className='text-xs text-muted-foreground mb-1'>Device</p>
                    <p className='font-semibold'>{featureData.device}</p>
                  </div>
                  <div>
                    <p className='text-xs text-muted-foreground mb-1'>OS</p>
                    <div className='flex items-center gap-2'>
                      <span className='text-lg' title={getOSInfo(featureData.os).label}>
                        {getOSInfo(featureData.os).icon}
                      </span>
                      <p className='font-semibold'>{featureData.os}</p>
                    </div>
                  </div>
                  <div>
                    <p className='text-xs text-muted-foreground mb-1'>Browser</p>
                    <div className='flex items-center gap-2'>
                      <span className='text-lg' title={getBrowserInfo(featureData.browser).label}>
                        {getBrowserInfo(featureData.browser).icon}
                      </span>
                      <p className='font-semibold'>{featureData.browser}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Scenario Timings */}
              <Card>
                <CardHeader>
                  <CardTitle>Execution Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width='100%' height={200}>
                    <BarChart data={scenarioTimings}>
                      <CartesianGrid strokeDasharray='3 3' />
                      <XAxis dataKey='name' fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey='duration' fill='#3b82f6' radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <p className='text-xs text-muted-foreground mt-2 text-center'>Execution time (seconds)</p>
                </CardContent>
              </Card>
            </div>

            {/* Additional Insights */}
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8'>
              {/* Step Duration Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Step Execution Times</CardTitle>
                  <CardDescription>Individual step durations across scenarios</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width='100%' height={300}>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                      <CartesianGrid strokeDasharray='3 3' />
                      <XAxis dataKey='duration' name='Duration (ms)' />
                      <YAxis dataKey='scenario' name='Scenario' type='category' />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter name='Steps' data={stepDurationData} fill='#8b5cf6' />
                    </ScatterChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Steps per Scenario */}
              <Card>
                <CardHeader>
                  <CardTitle>Steps per Scenario</CardTitle>
                  <CardDescription>Number of steps in each scenario</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width='100%' height={300}>
                    <BarChart data={scenarioTimings} layout='vertical'>
                      <CartesianGrid strokeDasharray='3 3' />
                      <XAxis type='number' />
                      <YAxis dataKey='name' type='category' width={100} fontSize={12} />
                      <Tooltip />
                      <Bar dataKey='steps' fill='#06b6d4' radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Scenarios Section */}
            <div className='space-y-4'>
              <h2 className='text-2xl font-bold text-foreground'>Scenarios</h2>

              {featureData.scenarios.map((scenario: any) => (
                <div key={scenario.id} className='border rounded-lg overflow-hidden bg-card'>
                  <Button
                    variant='ghost'
                    size='lg'
                    onClick={() => setExpandedScenario(expandedScenario === scenario.id ? null : scenario.id)}
                    className='h-auto w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors'
                  >
                    <div className='flex items-center gap-3 text-left'>
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                          scenarioHasFailingSteps(scenario) ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {scenario.steps.length}
                      </span>
                      <div className='flex-1'>
                        {scenario.tags && scenario.tags.length > 0 && (
                          <div className='flex gap-2 mb-1'>
                            {scenario.tags.map((tag: string) => (
                              <span key={tag} className='text-xs text-muted-foreground'>
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className='font-semibold text-foreground'>Scenario: {scenario.name}</p>
                        <p className='text-xs text-muted-foreground'>{scenario.description}</p>
                      </div>
                    </div>
                    <div className='flex items-center gap-2'>
                      <span className='text-xs text-muted-foreground'>Duration: {scenario.duration}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          expandedScenario === scenario.id ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </Button>

                  {expandedScenario === scenario.id && (
                    <div className='border-t p-4 space-y-3 bg-muted/20'>
                      {scenario.steps.map((step: any, idx: number) => {
                        const statusColors: Record<string, string> = {
                          passed: 'bg-green-100 text-green-800',
                          failed: 'bg-red-100 text-red-800',
                          skipped: 'bg-purple-100 text-purple-800',
                          undefined: 'bg-yellow-100 text-yellow-800',
                          ambiguous: 'bg-orange-100 text-orange-800',
                          pending: 'bg-blue-100 text-blue-800',
                        };
                        const statusIcons: Record<string, string> = {
                          passed: '✓',
                          failed: '✕',
                          skipped: '⊘',
                          undefined: '?',
                          ambiguous: '~',
                          pending: '⧖',
                        };
                        const statusColor = statusColors[step.status] || 'bg-gray-100 text-gray-800';
                        const statusIcon = statusIcons[step.status] || '•';

                        return (
                          <div key={idx} className='flex items-start gap-3 pb-4 border-b last:border-b-0'>
                            <span
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${statusColor} text-xs font-semibold shrink-0 mt-1`}
                            >
                              {statusIcon}
                            </span>
                            <div className='flex-1 min-w-0'>
                              <p className='text-sm'>
                                <span className='font-semibold text-blue-600'>{step.keyword}</span>{' '}
                                <span className='text-foreground'>{step.text}</span>
                              </p>
                              <p className='text-xs text-muted-foreground mt-1 mb-3'>{step.duration}</p>

                              {/* Attachments Section */}
                              {step.attachments && step.attachments.length > 0 && (
                                <div className='mt-3 space-y-2 bg-background/50 p-3 rounded border border-muted'>
                                  <p className='text-xs font-semibold text-muted-foreground'>Attachments:</p>
                                  <div className='space-y-2'>
                                    {step.attachments.map((attachment: any, attachIdx: number) => (
                                      <div
                                        key={attachIdx}
                                        className='flex items-start gap-2 bg-background p-2 rounded border border-muted/50'
                                      >
                                        <div className='shrink-0 pt-0.5'>
                                          {attachment.type === 'screenshot' && (
                                            <Image className='h-4 w-4 text-blue-500' />
                                          )}
                                          {attachment.type === 'log' && <FileText className='h-4 w-4 text-amber-500' />}
                                          {attachment.type === 'video' && <Video className='h-4 w-4 text-purple-500' />}
                                        </div>
                                        <div className='flex-1 min-w-0'>
                                          <div className='flex items-center justify-between gap-2'>
                                            <Button
                                              onClick={() => {
                                                setSelectedAttachment(attachment);
                                                setIsModalOpen(true);
                                              }}
                                              className='text-xs font-medium truncate hover:text-blue-600 hover:underline text-left'
                                            >
                                              {attachment.name}
                                            </Button>
                                            <span className='text-xs text-muted-foreground whitespace-nowrap'>
                                              {attachment.size}
                                            </span>
                                          </div>

                                          {/* Log Preview */}
                                          {attachment.type === 'log' && attachment.content && (
                                            <div className='mt-2 space-y-2'>
                                              <div className='flex items-center justify-between px-2 py-1 bg-slate-800 rounded-t text-xs'>
                                                <span className='text-slate-300'>Console Log</span>
                                                <Button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    copyToClipboard(
                                                      attachment.content,
                                                      `log-${attachment.name}`,
                                                      setCopiedAttachmentId,
                                                    );
                                                  }}
                                                  className='flex items-center gap-1 px-2 py-1 text-slate-300 hover:text-slate-100 hover:bg-slate-700 rounded transition-colors'
                                                  title='Copy log content'
                                                >
                                                  {copiedAttachmentId === `log-${attachment.name}` ? (
                                                    <>
                                                      <Check className='h-3 w-3' />
                                                      <span className='text-xs'>Copied</span>
                                                    </>
                                                  ) : (
                                                    <>
                                                      <Copy className='h-3 w-3' />
                                                      <span className='text-xs'>Copy</span>
                                                    </>
                                                  )}
                                                </Button>
                                              </div>
                                              <div
                                                className='bg-slate-900 text-slate-100 p-2 rounded-b text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto cursor-pointer hover:opacity-80'
                                                onClick={() => {
                                                  setSelectedAttachment(attachment);
                                                  setIsModalOpen(true);
                                                }}
                                              >
                                                {attachment.content.split('\n').map((line: string, lineIdx: number) => (
                                                  <div key={lineIdx}>{line}</div>
                                                ))}
                                              </div>
                                            </div>
                                          )}

                                          {/* Screenshot Preview */}
                                          {attachment.type === 'screenshot' && (
                                            <div
                                              className='mt-2 bg-slate-200 dark:bg-slate-700 rounded h-24 flex items-center justify-center text-xs text-muted-foreground cursor-pointer hover:opacity-80 transition-opacity'
                                              onClick={() => {
                                                setSelectedAttachment(attachment);
                                                setIsModalOpen(true);
                                              }}
                                            >
                                              <div className='text-center'>
                                                <Image className='h-6 w-6 mx-auto mb-1 opacity-50' />
                                                Click to enlarge
                                              </div>
                                            </div>
                                          )}

                                          {/* Video Preview */}
                                          {attachment.type === 'video' && (
                                            <div
                                              className='mt-2 bg-slate-900 rounded h-24 flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity'
                                              onClick={() => {
                                                setSelectedAttachment(attachment);
                                                setIsModalOpen(true);
                                              }}
                                            >
                                              <div className='text-center'>
                                                <Video className='h-6 w-6 mx-auto mb-1 text-purple-400' />
                                                <p className='text-xs text-slate-300'>Click to play</p>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                        <Button
                                          className='shrink-0 p-1 hover:bg-muted rounded transition-colors'
                                          title='Download attachment'
                                        >
                                          <Download className='h-4 w-4 text-muted-foreground hover:text-foreground' />
                                        </Button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Media Modal */}
            {selectedAttachment && (
              <MediaModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} attachment={selectedAttachment} />
            )}
          </div>
        </>
      )}
    </div>
  );
}
