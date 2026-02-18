'use client';

export interface Attachment {
  type: 'screenshot' | 'log' | 'video';
  name: string;
  size: string;
  content?: string;
}

export interface Step {
  keyword: string;
  text: string;
  duration: string;
  status: 'passed' | 'failed' | 'skipped' | 'pending' | 'undefined' | 'ambiguous';
  attachments?: Attachment[];
}

export interface Scenario {
  id: number;
  name: string;
  tags?: string[];
  description: string;
  duration: string;
  steps: Step[];
}

export interface Feature {
  id: number;
  name: string;
  tags: string[];
  device: string;
  os: string;
  app: string;
  browser: string;
  totalScenarios: number;
  passed: number;
  failed: number;
  skipped: number;
  pending?: number;
  undefined?: number;
  ambiguous?: number;
  totalDuration: string;
  scenarios: Scenario[];
}

export interface TestReport {
  report: {
    name: string;
    description: string;
    project: string;
    release: string;
    cycle: string;
    executionStartTime: string;
    executionEndTime: string;
  };
  summary: {
    features: {
      total: number;
      passed: number;
      failed: number;
      skipped: number;
      pending: number;
      undefined: number;
      ambiguous: number;
    };
    scenarios: {
      total: number;
      passed: number;
      failed: number;
      skipped: number;
      pending: number;
      undefined: number;
      ambiguous: number;
    };
  };
  features: Feature[];
}

let cachedData: TestReport | null = null;

export async function loadTestResults(): Promise<TestReport> {
  if (cachedData) {
    return cachedData;
  }

  try {
    const response = await fetch('/test-results.json');
    if (!response.ok) {
      throw new Error(`Failed to load test results: ${response.statusText}`);
    }
    cachedData = await response.json();
    return cachedData as TestReport;
  } catch (error) {
    console.error('Error loading test results:', error);
    throw error;
  }
}

export function getFeatureByName(features: Feature[], name: string): Feature | undefined {
  return features.find((f) => f.name === name);
}

export function transformFeaturesToTableFormat(features: Feature[]) {
  return features.map((feature) => ({
    id: feature.id,
    name: feature.name,
    tags: feature.tags,
    device: feature.device,
    os: feature.os,
    app: feature.app,
    browser: feature.browser,
    total: feature.totalScenarios,
    passed: feature.passed,
    failed: feature.failed,
    skipped: feature.skipped,
    pending: feature.pending || 0,
    undefined: feature.undefined || 0,
    ambiguous: feature.ambiguous || 0,
  }));
}
