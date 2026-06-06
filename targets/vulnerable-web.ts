import express, { Request, Response } from 'express';
import { sendAttack } from '../scripts/api-client';

/**
 * VULNERABLE WEB (Port 4001)
 * 
 * ⚠️  INTENTIONALLY VULNERABLE
 * This service simulates a vulnerable web application with:
 * - NO CSP (Content Security Policy) — XSS vulnerabilities
 * - NO HSTS — HTTP only, no HTTPS enforcement
 * - Exposed admin panel — No authentication required
 * - Debug endpoint — Leaks environment variables
 * - No security headers whatsoever
 */

const app = express();
const PORT = 4001;

app.use(express.json());

// Middleware to log all requests
app.use((req: Request, res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

/**
 * GET /admin
 * 
 * VULNERABILITY: exposed_admin_panel
 * Admin panel is completely exposed without any authentication
 * Returns sensitive configuration and user data
 */
app.get('/admin', (req: Request, res: Response) => {
  console.log(`  ↳ Admin panel accessed WITHOUT authentication (VULNERABILITY: exposed_admin_panel)`);

  // Trigger Hydra scan when sensitive admin panel is accessed
  sendAttack(`http://localhost:${PORT}/admin`);

  res.json({
    users: [
      { id: 1, name: 'Admin', email: 'admin@example.com', role: 'superadmin' },
      { id: 2, name: 'User', email: 'user@example.com', role: 'user' },
      { id: 3, name: 'Guest', email: 'guest@example.com', role: 'guest' },
    ],
    config: {
      database: 'postgres://admin:password@localhost:5432/prod_db',
      apiKey: 'sk_live_4eC39HqLyjWDarht6TK5',
      secretKey: 'secret_key_very_important',
      debugMode: true,
    },
    stats: {
      totalRequests: 15234,
      activeUsers: 287,
      avgResponseTime: '450ms',
    },
  });
});

/**
 * GET /debug
 * 
 * VULNERABILITY: Information disclosure
 * Exposes simulated environment variables and application internals
 */
app.get('/debug', (req: Request, res: Response) => {
  console.log(`  ↳ Debug endpoint leaking internal information (VULNERABILITY: Information disclosure)`);

  // Information disclosure also triggers a SOC event
  sendAttack(`http://localhost:${PORT}/debug`);

  res.json({
    environment: 'production',
    nodeVersion: process.version,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    env: {
      DATABASE_URL: 'postgres://user:pass@db.internal:5432',
      JWT_SECRET: 'super_secret_key_12345',
      API_KEY: 'sk_test_asdfghjklzxcvbnm',
      STRIPE_SECRET: 'sk_live_stripe_secret',
    },
  });
});

/**
 * GET /
 * 
 * Serves HTML inline without any security headers or CSP meta tags
 * Simulates a web application vulnerable to XSS
 */
app.get('/', (req: Request, res: Response) => {
  console.log(`  ↳ Serving HTML without CSP or security headers (VULNERABILITY: missing_csp)`);

  // Intentionally no CSP meta tag, no security headers
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Vulnerable Web App</title>
    </head>
    <body>
      <h1>Welcome to Vulnerable Web</h1>
      <p>This application has NO security headers.</p>
      <script>
        console.log('No CSP prevents inline scripts - XSS possible');
      </script>
    </body>
    </html>
  `;

  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

/**
 * SUMMARY OF VULNERABILITIES DETECTED BY HYDRA:
 * ✗ missing_csp — No Content-Security-Policy header or meta tag
 * ✗ missing_hsts — No Strict-Transport-Security header
 * ✗ exposed_admin_panel — /admin endpoint requires NO authentication
 * Note: All other security headers also missing
 */

app.listen(PORT, () => {
  console.log(`\n🌐 VULNERABLE-WEB listening on http://localhost:${PORT}`);
  console.log('   Vulnerabilities: missing_csp, missing_hsts, exposed_admin_panel\n');
});

export default app;
