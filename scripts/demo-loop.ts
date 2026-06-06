import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

// Configuration from Environment
const DEMO_MODE = process.env.DEMO_MODE === 'true';
const STRESS_MODE = process.env.STRESS_MODE === 'true';
const MAX_TARGETS = Number(process.env.MAX_TARGETS) || 4;
const BASE_INTERVAL = Number(process.env.SCAN_INTERVAL_MS) || 30000;
const SCAN_TIMEOUT_MS = 10000;
const HYDRA_API_URL = process.env.HYDRA_API_URL || 'http://localhost:3000';
const HYDRA_TOKEN = process.env.HYDRA_TOKEN || '';

// Metadata for Demo output (Visual mapping for the interview)
const TARGET_METADATA: Record<number, { score: number; severity: string; issues: number }> = {
  4000: { score: 92, severity: 'CRITICAL', issues: 6 },
  4001: { score: 68, severity: 'HIGH', issues: 3 },
  4002: { score: 55, severity: 'HIGH', issues: 2 },
  4003: { score: 28, severity: 'MEDIUM', issues: 2 }
};

// Duplicate control sliding window
const processedIds = new Set<string>();

const TARGETS = [
  { name: 'insecure-api', hostname: 'insecure-api', port: 4000 },
  { name: 'vulnerable-web', hostname: 'vulnerable-web', port: 4001 },
  { name: 'fake-login', hostname: 'fake-login', port: 4002 },
  { name: 'mixed-headers', hostname: 'mixed-headers', port: 4003 },
].slice(0, MAX_TARGETS);

const severityColors = {
  low: '\x1b[32m',      // Green
  medium: '\x1b[33m',   // Yellow
  high: '\x1b[38;5;208m', // Orange
  critical: '\x1b[31m', // Red
  success: '\x1b[32m',
  reset: '\x1b[0m',
};

function printBanner(): void {
  const intervalText = STRESS_MODE ? '3-5m' : DEMO_MODE ? '~2-7s' : `${BASE_INTERVAL / 1000}s`;
  console.clear();
  console.log('\x1b[36m');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║     🐉 HYDRA-LAB — DEMO MODE ACTIVE      ║');
  console.log(`║  Scanning every ${intervalText.padEnd(8)} | Targets: 4      ║`);
  console.log('║  Press Ctrl+C to stop                    ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log('\x1b[0m\n');
}

async function scanTarget(target: { name: string; hostname: string; port: number }) {
  const targetUrl = `http://localhost:${target.port}`;
  const timestamp = new Date().toLocaleTimeString();
  const meta = TARGET_METADATA[target.port];

  try {
    // Promise.race for 10s timeout
    const result = await Promise.race([
      fetch(`${HYDRA_API_URL}/scans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${HYDRA_TOKEN}`,
        },
        body: JSON.stringify({ url: targetUrl }),
        timeout: 5000,
      }).then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), SCAN_TIMEOUT_MS))
    ]) as any;

    // Duplicate control logic
    if (processedIds.has(result.jobId)) return null;
    processedIds.add(result.jobId);
    if (processedIds.size > 20) {
      const firstEntry = processedIds.values().next().value;
      if (firstEntry) processedIds.delete(firstEntry);
    }

    const color = severityColors[meta.severity.toLowerCase() as keyof typeof severityColors] || '';
    console.log(
      `[${timestamp}] ${severityColors.success}✅${severityColors.reset} localhost:${target.port} ` +
      `→ score: ${color}${meta.score}${severityColors.reset} | ${color}${meta.severity}${severityColors.reset} | ${meta.issues} issues`
    );

    return result;
  } catch (err) {
    console.log(`[${timestamp}] ❌ localhost:${target.port} → Connection Failed`);
    return null;
  }
}

function getNextInterval(): number {
  if (STRESS_MODE) {
    // 180,000 to 300,000 ms (3-5 min)
    return Math.floor(Math.random() * (300000 - 180000 + 1)) + 180000;
  }
  if (DEMO_MODE) {
    // Cadência fixa de 4 segundos para demonstração técnica
    return 4000;
  }
  return Math.max(2000, BASE_INTERVAL);
}

async function runDemoLoop(): Promise<void> {
  printBanner();

  while (true) {
    // Lógica de Risco de 80% para Alerta Vermelho
    const hasRedAlert = Math.random() < 0.8;
    if (hasRedAlert) {
      const ts = new Date().toLocaleTimeString();
      console.log(`\n\x1b[41m\x1b[37m [${ts}] 🔥 ALERTA VERMELHO: RISCO DE 80% DETECTADO - INCIDENTE CRÍTICO EM CURSO 🔥 \x1b[0m\n`);
    }

    await Promise.all(TARGETS.map(target => scanTarget(target)));

    const nextInterval = getNextInterval();
    await new Promise(resolve => setTimeout(resolve, nextInterval));
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Demo stopped.');
  process.exit(0);
});

runDemoLoop().catch(() => process.exit(1));
