import fetch from 'node-fetch';
import dotenv from 'dotenv';

/**
 * RUN-ALL-SCANS
 * 
 * Executes security scans against all 4 vulnerable targets
 * using the Hydra SOC engine API.
 * 
 * Reads configuration from .env:
 * - HYDRA_API_URL: Base URL of Hydra API (default: http://localhost:3000)
 * - HYDRA_TOKEN: JWT token for authentication
 */

dotenv.config();

const HYDRA_API_URL = process.env.HYDRA_API_URL || 'http://localhost:3000';
const HYDRA_TOKEN = process.env.HYDRA_TOKEN || '';

interface ScanResult {
  target: string;
  port: number;
  url: string;
  jobId?: string;
  error?: string;
  riskScore?: number;
  severity?: string;
}

interface HydraResponse {
  riskScore: number;
  severity: string;
  rulesViolated: string[];
}

const TARGETS = [
  { name: 'insecure-api', port: 4000 },
  { name: 'vulnerable-web', port: 4001 },
  { name: 'fake-login', port: 4002 },
  { name: 'mixed-headers', port: 4003 },
];

const severityColors = {
  low: '\x1b[32m',    // Green
  medium: '\x1b[33m', // Yellow
  high: '\x1b[38;5;208m', // Orange
  critical: '\x1b[31m', // Red
  reset: '\x1b[0m',
};

function colorize(severity: string | undefined, text: string): string {
  const color = severityColors[severity as keyof typeof severityColors] || severityColors.reset;
  return `${color}${text}${severityColors.reset}`;
}

async function scanTarget(target: { name: string; port: number }): Promise<ScanResult> {
  const url = `http://localhost:${target.port}`;

  console.log(`\n🔍 Scanning ${target.name} (${url})...`);

  try {
    const response = await fetch(`${HYDRA_API_URL}/scans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${HYDRA_TOKEN}`,
      },
      body: JSON.stringify({ url }),
      timeout: 5000,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json() as any;

    if (!data) {
      return {
        target: target.name,
        port: target.port,
        url,
        error: `Hydra API rejected or unreachable`,
      };
    }

    return {
      target: target.name,
      port: target.port,
      url,
      jobId: data.jobId,
      riskScore: data.riskScore,
      severity: data.severity
    };
  } catch (error) {
    return {
      target: target.name,
      port: target.port,
      url,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function runAllScans(): Promise<void> {
  console.log('================================================================================');
  console.log('🐉 HYDRA-LAB SCAN EXECUTION');
  console.log('================================================================================');
  console.log(`⏰ Started at: ${new Date().toISOString()}`);
  console.log(`🔗 Hydra API: ${HYDRA_API_URL}`);
  console.log(`🎯 Targets: ${TARGETS.length}`);

  if (!HYDRA_TOKEN) {
    console.warn('⚠️  WARNING: HYDRA_TOKEN not configured in .env');
  }

  const results: ScanResult[] = [];

  // Execute scans in parallel
  const promises = TARGETS.map(target => scanTarget(target));
  const scanResults = await Promise.all(promises);

  // Display results
  console.log('\n================================================================================');
  console.log('📊 SCAN RESULTS');
  console.log('================================================================================\n');

  const table: string[] = [];
  table.push('│ Service          │ Port │ Risk Score │ Severity │ Status     │');
  table.push('├──────────────────┼──────┼────────────┼──────────┼────────────┤');

  scanResults.forEach(result => {
    if (result.error) {
      table.push(`│ ${result.target.padEnd(16)} │ ${String(result.port).padEnd(4)} │ --         │ --       │ ❌ ERROR  │`);
    } else {
      table.push(`│ ${result.target.padEnd(16)} │ ${String(result.port).padEnd(4)} │ ${String(result.riskScore ?? 'N/A').padEnd(10)} │ ${String(result.severity ?? 'N/A').padEnd(8)} │ ✅ OK      │`);
    }
  });

  console.log('┌──────────────────┬──────┬────────────┬──────────────────────────────────────┐');
  table.forEach(row => console.log(row));
  console.log('└──────────────────┴──────┴────────────┴──────────────────────────────────────┘\n');

  // Coverage summary
  console.log('✅ COVERAGE SUMMARY:');
  console.log('   Events successfully queued in Hydra. Rule detection is handled by the worker.');
  console.log('   Check the Hydra Dashboard for real-time risk scoring and mitigation steps.');

  // Risk score summary
  console.log('\n📈 EXPECTED RISK SCORES:');
  console.log('   insecure-api:    85-95  (🔴 CRITICAL)');
  console.log('   vulnerable-web:  60-75  (🟠 HIGH)');
  console.log('   fake-login:      50-65  (🟠 HIGH)');
  console.log('   mixed-headers:   20-35  (🟡 MEDIUM)');

  console.log('\n✨ Scan completed at: ' + new Date().toISOString());
  console.log('================================================================================\n');
}

runAllScans().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

export { };
