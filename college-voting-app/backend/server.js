/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Secure Voting System - Main Server
 * =====================================================
 * Tech Stack: PostgreSQL, Express, React, Node.js
 * Security: Helmet, Rate Limiting, Session Management
 * =====================================================
 */

// =====================================================
// CRITICAL: ENFORCE IST TIMEZONE
// =====================================================
// Set timezone BEFORE any other code runs
// This ensures all Date() operations use Indian Standard Time (UTC+5:30)
process.env.TZ = 'Asia/Kolkata';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const pool = require('./config/db');
const { productionErrorHandler, notFoundHandler } = require('./middleware/productionErrorHandler');
const { apiLimiter } = require('./middleware/rateLimit');
const { logISTTime } = require('./utils/timeUtils');

// Validate required environment variables
const requiredEnvVars = [
  'DB_HOST',
  'DB_PORT',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
  'SESSION_SECRET',
  'ADMIN_ROUTE',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);

    // Extra critical warning for SESSION_SECRET
    if (envVar === 'SESSION_SECRET') {
      console.error('\n' + '='.repeat(60));
      console.error('🔴 CRITICAL SECURITY ERROR - SESSION_SECRET NOT SET');
      console.error('='.repeat(60));
      console.error('The SESSION_SECRET environment variable is critical for');
      console.error('secure session management and MUST be set before starting');
      console.error('the server.');
      console.error('\nTo fix:');
      console.error('  1. Copy .env.example to .env');
      console.error('  2. Generate a secure random secret:');
      console.error(
        "     node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
      );
      console.error('  3. Set SESSION_SECRET in your .env file');
      console.error('  4. Restart the server');
      console.error('\n⚠️  PRODUCTION SECURITY REMINDER:');
      console.error('  - Rotate SESSION_SECRET regularly (every 90-180 days)');
      console.error('  - Use different secrets for dev/staging/production');
      console.error('  - Never commit secrets to version control');
      console.error(
        '  - Store production secrets in secure vaults (AWS Secrets Manager, HashiCorp Vault, etc.)'
      );
      console.error('='.repeat(60) + '\n');
    }

    process.exit(1);
  }

  // SECURITY FIX: Validate SESSION_SECRET minimum length
  if (envVar === 'SESSION_SECRET') {
    if (process.env.SESSION_SECRET.length < 32) {
      console.error('\n' + '='.repeat(60));
      console.error('🔴 CRITICAL SECURITY ERROR - SESSION_SECRET TOO SHORT');
      console.error('='.repeat(60));
      console.error('SESSION_SECRET must be at least 32 characters long.');
      console.error(`Current length: ${process.env.SESSION_SECRET.length} characters`);
      console.error('\nTo fix:');
      console.error('  Generate a new secure secret (64+ characters recommended):');
      console.error(
        "  node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\""
      );
      console.error('='.repeat(60) + '\n');
      process.exit(1);
    }
  }
}

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// =====================================================
// TRUST PROXY CONFIGURATION
// =====================================================
// Enable trust proxy to properly identify client IPs from X-Forwarded-For
// This is critical for rate limiting to work correctly in local network environments
// Without this, all requests appear as 127.0.0.1, causing DoS vulnerabilities
app.set('trust proxy', 1);

// =====================================================
// SECURITY MIDDLEWARE
// =====================================================

// Helmet for security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        scriptSrc: ["'self'"],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
  })
);

// CORS configuration (dynamic for development)
app.use(
  cors({
    origin: process.env.NODE_ENV === 'development' ? true : process.env.FRONTEND_URL,
    credentials: true, // Allow cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Compression (Gzip)
app.use(compression());

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// =====================================================
// SESSION MANAGEMENT
// =====================================================

// Log a security warning if not in production
if (process.env.NODE_ENV !== 'production') {
  console.warn('\n' + '!'.repeat(60));
  console.warn(
    '⚠️  SECURITY WARNING: RUNNING IN ' +
    (process.env.NODE_ENV || 'DEVELOPMENT').toUpperCase() +
    ' MODE'
  );
  console.warn('   - Session cookies will NOT be marked as "Secure" (HTTP allowed)');
  console.warn('   - Detailed error messages may be leaked to clients');
  console.warn('   - For production, always set NODE_ENV=production');
  console.warn('!'.repeat(60) + '\n');
}

app.use(
  session({
    store: new pgSession({
      pool: pool,
      tableName: 'session', // Will be created automatically
      createTableIfMissing: true,
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    // SECURITY FIX: Explicit proxy trust for production deployments behind Nginx/load balancers
    proxy: true, // Trust first proxy (critical for secure cookies in production)
    cookie: {
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      httpOnly: true, // Prevent XSS (Essential)
      maxAge: parseInt(process.env.SESSION_TIMEOUT || 900000), // 15 minutes default
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax', // Lax for dev mobile access
      path: '/',
    },
    name: 'sessionId', // Custom name (hide default 'connect.sid')
    rolling: true, // Reset expiry on each request
  })
);

// =====================================================
// SECURITY LOGGING (OWASP A09)
// =====================================================
// Log all 401/403 authentication failures
const { logSecurityEvent } = require('./middleware/securityLogger');
app.use(logSecurityEvent);

// =====================================================
// STATIC FILES (Uploads)
// =====================================================

// Static files serving removed (Images are now stored/served from Database)

// =====================================================
// API ROUTES
// =====================================================

// Apply general API rate limiting
app.use('/api', apiLimiter);

// Import routes
const setupRoutes = require('./routes/setup');
const adminRoutes = require('./routes/admin');
const voterRoutes = require('./routes/voter');
const authRoutes = require('./routes/authRoutes');
const utilRoutes = require('./routes/utils');

// Mount routes
app.use('/api/setup', setupRoutes);
app.use(`/api/${process.env.ADMIN_ROUTE}`, adminRoutes); // Secret admin route
app.use('/api/voter', voterRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/utils', utilRoutes); // Utility routes (initials generator)

// Server time endpoint (for frontend clock synchronization)
app.get('/api/server-time', (req, res) => {
  const { getISTTime, formatISTForDB } = require('./utils/timeUtils');
  const istTime = getISTTime();

  res.json({
    time: formatISTForDB(istTime),
    timezone: 'Asia/Kolkata',
    offset: '+05:30',
    timestamp: istTime.getTime(),
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// =====================================================
// ERROR HANDLING
// =====================================================

// 404 handler
app.use(notFoundHandler);

// Global error handler (production-aware)
app.use(productionErrorHandler);

// =====================================================
// SERVER STARTUP
// =====================================================

// Suppress console.log in production (security best practice)
if (process.env.NODE_ENV === 'production') {
  // eslint-disable-next-line no-console
  console.log = () => { };
  // eslint-disable-next-line no-console
  console.info = () => { };
}

// =====================================================
// ENVIRONMENT-AWARE HOST BINDING (Security Best Practice)
// =====================================================
// Development: Listen on 0.0.0.0 to allow WiFi/LAN access for mobile testing
// Production: Listen on specific host or let platform decide (more secure)
const HOST = process.env.NODE_ENV === 'production'
  ? process.env.HOST || undefined  // Production: use specific host or platform default
  : '0.0.0.0';                      // Development: allow LAN access

// Only start server if run directly (not if utilized as a module by tests)
if (require.main === module) {
  app.listen(PORT, HOST, () => {
    if (process.env.NODE_ENV !== 'production') {
      /* eslint-disable no-console */
      console.log('\n' + '='.repeat(50));
      console.log('🎓 MODEL RESIDENTIAL POLYTECHNIC COLLEGE');
      console.log('   Secure Voting System');
      console.log('='.repeat(50));
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`📡 Network: ${HOST} (WiFi/LAN access enabled for testing)`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌍 Timezone: ${process.env.TZ} (IST UTC+5:30)`);
      console.log(`🕒 Server time: ${logISTTime()}`);
      console.log(`🔐 Admin route: /api/${process.env.ADMIN_ROUTE}`);
      console.log(`🗳️  Voter route: /api/voter`);
      console.log(`🔧 Setup route: /api/setup`);
      console.log('\n' + '='.repeat(50) + '\n');
      /* eslint-enable no-console */
    } else {
      // Minimal production logging
      console.error(`Server started on port ${PORT} [IST]`);
    }
  });
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.error('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.error('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

module.exports = app;
