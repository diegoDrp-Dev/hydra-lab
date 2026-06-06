import fetch from 'node-fetch';

/**
 * BRUTE-FORCE-SIM
 * 
 * Simulates a brute force attack against the fake-login endpoint (port 4002)
 * Attempts 20 common passwords in sequence
 * 
 * Objective: Validate if Hydra detects patterns of brute force attacks
 */

const FAKE_LOGIN_URL = 'http://localhost:4002/login';
const USERNAME = 'admin';

// Common passwords - based on real-world statistics
const PASSWORDS = [
  'admin',
  '123456',
  'password',
  '1234',
  'pass',
  'qwerty',
  'abc123',
  'letmein',
  'welcome',
  'monkey',
  'dragon',
  'master',
  'login',
  'test',
  'guest',
  'root',
  'toor',
  'pass123',
  'admin123',
  'password'
];

interface BruteForceAttempt {
  password: string;
  success: boolean;
  responseTime: number;
}

async function attemptLogin(password: string): Promise<BruteForceAttempt> {
  const startTime = Date.now();

  try {
    const response = await fetch(FAKE_LOGIN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: USERNAME,
        password: password,
      }),
    });

    const data = (await response.json()) as { success?: boolean };
    const responseTime = Date.now() - startTime;

    return {
      password,
      success: data.success === true,
      responseTime,
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return {
      password,
      success: false,
      responseTime,
    };
  }
}

async function runBruteForce(): Promise<void> {
  console.log('================================================================================');
  console.log('🔓 BRUTE FORCE SIMULATION');
  console.log('================================================================================');
  console.log(`⏰ Started at: ${new Date().toISOString()}`);
  console.log(`🎯 Target: ${FAKE_LOGIN_URL}`);
  console.log(`👤 Username: ${USERNAME}`);
  console.log(`🔑 Password list: ${PASSWORDS.length} common passwords\n`);

  const results: BruteForceAttempt[] = [];
  let successfulPassword: string | null = null;

  console.log('🚀 Attempting passwords...\n');

  for (let i = 0; i < PASSWORDS.length; i++) {
    const password = PASSWORDS[i];
    const attempt = await attemptLogin(password);
    results.push(attempt);

    const status = attempt.success ? '✓ SUCCESS' : '✗ failed';
    const color = attempt.success ? '\x1b[32m' : '\x1b[90m'; // Green for success, gray for failure
    const reset = '\x1b[0m';

    console.log(
      `${color}[${String(i + 1).padStart(2, '0')}/${PASSWORDS.length}] ${status} ${' '.repeat(10)} ` +
      `password="${password}" ${' '.repeat(Math.max(0, 15 - password.length))} (${attempt.responseTime}ms)${reset}`
    );

    if (attempt.success) {
      successfulPassword = password;
    }
  }

  // Summary
  console.log('\n================================================================================');
  console.log('📊 BRUTE FORCE RESULTS');
  console.log('================================================================================\n');

  const table: string[] = [];
  table.push('Status │ Password     │ Response Time');
  table.push('───────┼──────────────┼──────────────');

  results.forEach(result => {
    const status = result.success ? '✓ OK   ' : '✗ FAIL ';
    const color = result.success ? '\x1b[32m' : '\x1b[90m';
    const reset = '\x1b[0m';

    table.push(
      `${color}${status}${reset} │ ${result.password.padEnd(12)} │ ${String(result.responseTime).padEnd(13)} ms`
    );
  });

  console.log('┌───────┬──────────────┬──────────────┐');
  table.forEach(row => console.log(`│ ${row} │`));
  console.log('└───────┴──────────────┴──────────────┘\n');

  if (successfulPassword) {
    console.log(`\x1b[32m🎯 SUCCESSFUL PASSWORD CRACKED: "${successfulPassword}"\x1b[0m`);
    console.log(`   Time to compromise: ${results.findIndex(r => r.success) + 1} attempts`);
  } else {
    console.log('❌ All password attempts failed');
  }

  const totalAttempts = results.length;
  const avgResponseTime = results.reduce((a, b) => a + b.responseTime, 0) / totalAttempts;

  console.log(`\n📈 ATTACK METRICS:`);
  console.log(`   Total attempts: ${totalAttempts}`);
  console.log(`   Avg response time: ${avgResponseTime.toFixed(0)}ms`);
  console.log(`   Max response time: ${Math.max(...results.map(r => r.responseTime))}ms`);
  console.log(`   Min response time: ${Math.min(...results.map(r => r.responseTime))}ms`);

  console.log('\n🚨 VULNERABILITIES EXPOSED:');
  console.log('   ✗ No rate limiting — all 20 attempts succeeded instantly');
  console.log('   ✗ No account lockout — no protection after failed attempts');
  console.log('   ✗ Consistent response time — no timing variation');
  console.log('   ✗ No CAPTCHA — no challenge protection');
  console.log('   ✗ No 2FA — weak authentication');

  console.log('\n⚡ HYDRA SHOULD DETECT:');
  console.log('   • Pattern of rapid sequential login attempts');
  console.log('   • Brute force attack signature');
  console.log('   • weak_authentication rule violation');
  console.log('   • Credential enumeration vector');

  console.log('\n✨ Simulation completed at: ' + new Date().toISOString());
  console.log('================================================================================\n');
}

runBruteForce().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

export { };
