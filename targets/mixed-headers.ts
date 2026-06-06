import express, { Request, Response } from 'express';

/**
 * MIXED HEADERS (Port 4003)
 * 
 * ⚠️  INTENTIONALLY VULNERABLE (but partially defended)
 * This service demonstrates partial security implementation:
 * 
 * ✓ HAS: HSTS (Strict-Transport-Security)
 * ✓ HAS: X-Frame-Options
 * 
 * ✗ MISSING: CSP (Content-Security-Policy)
 * ✗ MISSING: X-Content-Type-Options
 * 
 * This tests if Hydra correctly detects PARTIAL security coverage
 * and doesn't give a false sense of security when some headers are present.
 */

const app = express();
const PORT = 4003;

app.use(express.json());

// Middleware to log all requests
app.use((req: Request, res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Middleware to add PARTIAL security headers
// Only adds HSTS and X-Frame-Options, intentionally omitting others
app.use((req: Request, res: Response, next) => {
  // ✓ IMPLEMENTED: HSTS header
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  
  // ✓ IMPLEMENTED: X-Frame-Options header
  res.setHeader('X-Frame-Options', 'DENY');
  
  // ✗ MISSING: Content-Security-Policy header
  // This should be set to prevent XSS attacks
  
  // ✗ MISSING: X-Content-Type-Options header
  // This should be set to prevent MIME sniffing
  
  next();
});

/**
 * GET /partial
 * 
 * Simulates a "quase seguro" (almost secure) endpoint
 * Has some security measures but not all
 * 
 * VULNERABILITIES PRESENT:
 * - missing_csp: No Content-Security-Policy header
 * - missing_content_type_options: No X-Content-Type-Options header
 * 
 * VULNERABILITIES FIXED:
 * - Has HSTS (Strict-Transport-Security)
 * - Has X-Frame-Options
 */
app.get('/partial', (req: Request, res: Response) => {
  console.log(`  ↳ Endpoint with PARTIAL security (has HSTS, X-Frame-Options)`);
  console.log(`                   (missing CSP, X-Content-Type-Options)`);
  
  res.json({
    message: 'This endpoint has partial security implementation',
    headers: {
      implemented: ['HSTS', 'X-Frame-Options'],
      missing: ['CSP', 'X-Content-Type-Options'],
    },
    note: 'Hydra should detect incomplete security posture',
  });
});

/**
 * GET /status
 * 
 * Status endpoint
 */
app.get('/status', (req: Request, res: Response) => {
  console.log(`  ↳ Status check`);
  res.json({ status: 'running', service: 'mixed-headers' });
});

/**
 * GET /
 * 
 * Root endpoint - also demonstrates partial headers
 */
app.get('/', (req: Request, res: Response) => {
  console.log(`  ↳ Root path accessed`);
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Mixed Headers Service</title>
    </head>
    <body>
      <h1>Mixed Headers - Partial Security</h1>
      <p>This service has:</p>
      <ul>
        <li>✓ HSTS</li>
        <li>✓ X-Frame-Options</li>
        <li>✗ NO CSP</li>
        <li>✗ NO X-Content-Type-Options</li>
      </ul>
    </body>
    </html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

/**
 * SUMMARY OF VULNERABILITIES DETECTED BY HYDRA:
 * 
 * ✗ missing_csp — No Content-Security-Policy header
 * ✗ missing_content_type_options — No X-Content-Type-Options header
 * 
 * ✓ IMPLEMENTED:
 * ✓ HSTS — Strict-Transport-Security header present
 * ✓ X-Frame-Options — Clickjacking protection
 * 
 * EXPECTED BEHAVIOR:
 * Hydra should:
 * 1. Award partial points for implemented headers
 * 2. Still detect missing CSP and X-Content-Type-Options
 * 3. Give risk score reflecting incomplete security posture
 */

app.listen(PORT, () => {
  console.log(`\n⚠️  MIXED-HEADERS listening on http://localhost:${PORT}`);
  console.log('   Has: HSTS, X-Frame-Options');
  console.log('   Missing: CSP, X-Content-Type-Options');
  console.log('   Expected Risk Score: LOW-MEDIUM (partial implementation)\n');
});

export default app;
