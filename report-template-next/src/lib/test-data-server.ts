import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { TestReport } from './test-data';

export function loadTestResultsSync(): TestReport {
  try {
    const filePath = join(process.cwd(), 'public', 'test-results.json');
    const fileContent = readFileSync(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading test results:', error);
    throw error;
  }
}
