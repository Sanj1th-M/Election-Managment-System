# 🔒 Security Guidelines - College Voting System

Comprehensive security documentation for the Model Residential Polytechnic College Voting System.

---

## 📋 Table of Contents

1. [Environment Variables Security](#environment-variables-security)
2. [Production Deployment Checklist](#production-deployment-checklist)
3. [Credential Rotation Guide](#credential-rotation-guide)
4. [Network Security](#network-security)
5. [Session Management](#session-management)
6. [Common Security Pitfalls](#common-security-pitfalls)

---

## 🔐 Environment Variables Security

### Critical Rules

> [!CAUTION]
> **NEVER commit `.env` files to version control**
> 
> The `.env` file contains sensitive secrets (database passwords, session secrets) that could compromise your entire system if exposed. Always use `.env.example` templates for documentation.

### `.env` vs `.env.example`

| File | Purpose | Contains Secrets | Tracked in Git |
|------|---------|------------------|----------------|
| `.env` | Active configuration | ✅ YES | ❌ NO (gitignored) |
| `.env.example` | Template/documentation | ❌ NO | ✅ YES |

### Checking Git Status

Before committing, always verify sensitive files aren't tracked:

```bash
# Check what's tracked
git ls-files | findstr "\.env"

# Should show ONLY .env.example files
# If you see .env (without .example), STOP and remove it:
git rm --cached backend/.env
git rm --cached frontend/.env
```

---

## 🚀 Production Deployment Checklist

Before deploying to production, ensure ALL of the following are complete:

### Backend Configuration

- [ ] **SESSION_SECRET** - Generated using `crypto.randomBytes(64).toString('hex')`
- [ ] **DB_PASSWORD** - Changed from default `college_admin_2025`
- [ ] **NODE_ENV** - Set to `production`
- [ ] **FRONTEND_URL** - Points to production domain (HTTPS)
- [ ] **Admin route** - Non-obvious value (not `/admin`)

### Frontend Configuration

- [ ] **VITE_API_URL** - Points to production API (HTTPS)
- [ ] **VITE_ADMIN_ROUTE** - Matches backend `ADMIN_ROUTE`

### Database Security

- [ ] Database user has **minimal required permissions** (not superuser)
- [ ] Database accessible **only from application server** (firewall rules)
- [ ] Strong password (32+ characters, random)
- [ ] Regular backups enabled
- [ ] Connection pooling configured

### Server Security

- [ ] Application behind **HTTPS reverse proxy** (nginx, Caddy, etc.)
- [ ] **HSTS headers** enabled (already configured in server.js)
- [ ] **CSP headers** configured (already configured in server.js)
- [ ] Firewall rules **restrict** database port (5432)
- [ ] Firewall rules **restrict** backend port (5000) - only accessible via reverse proxy
- [ ] SSH key authentication (disable password auth)
- [ ] Fail2ban or equivalent intrusion prevention

### Monitoring & Logging

- [ ] Error logging to file (not just console)
- [ ] Rate limiting configured for production (already implemented)
- [ ] Uptime monitoring (UptimeRobot, Pingdom, etc.)
- [ ] Database query logging for auditing votes

---

## 🔄 Credential Rotation Guide

### SESSION_SECRET Rotation

**When to Rotate:**
- Every 90-180 days (recommended)
- Immediately if compromised
- After security incidents

**How to Rotate:**

```bash
# 1. Generate new secret
cd backend
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 2. Update .env with new value
# Edit backend/.env and replace SESSION_SECRET

# 3. Restart server
# All existing sessions will be invalidated
# Users will need to log in again
```

> [!WARNING]
> Rotating SESSION_SECRET invalidates all active sessions. Schedule during low-traffic periods.

### Database Password Rotation

**When to Rotate:**
- Every 180 days (recommended)
- Immediately if compromised
- When personnel with access leave

**How to Rotate:**

```bash
# 1. Connect to PostgreSQL
psql -U postgres

# 2. Change password
ALTER USER postgres PASSWORD 'new_secure_password_here';

# 3. Update backend/.env
DB_PASSWORD=new_secure_password_here

# 4. Restart backend server
```

---

## 🌐 Network Security

### Development: Localhost vs LAN Access

| Configuration | Use Case | Security Level | Accessibility |
|--------------|----------|----------------|---------------|
| `http://localhost:5000` | Local development only | 🟢 High | Same machine only |
| `http://10.x.x.x:5000` | Mobile device testing | 🟡 Medium | Same WiFi/LAN |
| `https://api.domain.com` | Production | 🟢 High | Internet |

### When to Use LAN IP

**Use LAN IP (`10.30.165.238:5000`) when:**
- Testing on mobile devices (same WiFi)
- Testing from other computers on same network
- Demonstrating to others on same network

**Security Considerations:**
- Anyone on same WiFi can access your API
- Enable this ONLY in trusted networks (home/office WiFi)
- NEVER use in public WiFi/coffee shops
- Return to `localhost` after testing

### Configuring LAN Access Safely

If you need LAN access, enhance security:

**Backend: Add IP Whitelist** (optional enhancement)

```javascript
// backend/middleware/ipWhitelist.js
const whitelist = ['127.0.0.1', '10.30.165.1', '10.30.165.238'];

module.exports = (req, res, next) => {
  const clientIp = req.ip;
  if (process.env.NODE_ENV === 'development' || whitelist.includes(clientIp)) {
    next();
  } else {
    res.status(403).json({ error: 'Access denied' });
  }
};
```

---

## ⏱️ Session Management

### Session Configuration

The application uses PostgreSQL-backed sessions for security:

```javascript
session({
  secret: process.env.SESSION_SECRET,  // Signs session cookies
  resave: false,                       // Don't save unchanged sessions
  saveUninitialized: false,            // Don't create sessions until login
  cookie: {
    secure: true,                      // HTTPS only (production)
    httpOnly: true,                    // Prevent XSS attacks
    maxAge: 900000,                    // 15 minutes
    sameSite: 'strict'                 // CSRF protection
  },
  rolling: true                        // Extend expiry on each request
})
```

### Session Timeout

**Default:** 15 minutes (900,000 milliseconds)

**Adjust Based On:**
- **Shorter timeout (5-10 min):** High-security environments, public computers
- **Longer timeout (30-60 min):** User convenience vs security trade-off

**Change Timeout:**

```bash
# backend/.env
SESSION_TIMEOUT=1800000  # 30 minutes in milliseconds
```

### Session Storage

- Sessions stored in **PostgreSQL** (not memory)
- Survives server restarts
- Automatically cleaned up on expiry
- Table: `session` (auto-created by connect-pg-simple)

---

## ⚠️ Common Security Pitfalls

### 1. Hard-Coded Credentials

❌ **BAD:**
```javascript
const password = "college_admin_2025";
const secret = "mysecret123";
```

✅ **GOOD:**
```javascript
const password = process.env.DB_PASSWORD;
const secret = process.env.SESSION_SECRET;
```

### 2. Debug Mode in Production

❌ **BAD:**
```bash
NODE_ENV=development  # in production
```

✅ **GOOD:**
```bash
NODE_ENV=production
```

**Why?** Development mode enables:
- Verbose error messages (expose stack traces)
- Permissive CORS (`origin: true` allows ANY domain)
- Insecure session cookies (`secure: false`)

### 3. Exposing Admin Route

❌ **MISUNDERSTANDING:**
"The admin route is in the frontend, so it's insecure!"

✅ **REALITY:**
- The admin route (`Admin@MRPC`) is intentionally exposed
- Real security is **authentication middleware** on the backend
- Even if someone knows the route, they can't access without credentials
- Security through obscurity is a **defense-in-depth** layer, not primary protection

### 4. Using Default Passwords

❌ **BAD:**
```bash
DB_PASSWORD=postgres
DB_PASSWORD=password123
DB_PASSWORD=college_admin_2025
```

✅ **GOOD:**
```bash
# Generate with:
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"

# Example strong password:
DB_PASSWORD=7f3a9c2e8b1d4f6a9c2e8b1d4f6a9c2e
```

### 5. CORS Misconfiguration

❌ **BAD (Production):**
```javascript
cors({ origin: true })  // Allows ANY domain
```

✅ **GOOD:**
```javascript
cors({
  origin: process.env.NODE_ENV === 'development' 
    ? true 
    : process.env.FRONTEND_URL,
  credentials: true
})
```

---

## 📞 Security Incident Response

If you suspect a security breach:

1. **Immediately rotate all credentials:**
   - SESSION_SECRET
   - Database passwords
   - Admin passwords

2. **Review logs for suspicious activity:**
   - Failed login attempts
   - Unauthorized admin access
   - Unusual voting patterns

3. **Check database integrity:**
   ```sql
   -- Review recent votes
   SELECT * FROM votes ORDER BY voted_at DESC LIMIT 100;
   
   -- Check for duplicate votes
   SELECT voter_id, election_id, COUNT(*) 
   FROM votes 
   GROUP BY voter_id, election_id 
   HAVING COUNT(*) > 1;
   ```

4. **Notify stakeholders** if elections are compromised

---

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/) - Web application security risks
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/security.html)

---


---

## 🔍 Automated Security Scanning

### Secret Detection (Gitleaks)

Periodically scan the repository for accidental secret commits:

```bash
gitleaks detect --source . --verbose
```

- **Note**: Gitleaks is installed on your system.
- **Pass Criteria**: "No leaks found"

---

## 📝 Changelog


| Date | Change | Reason |
|------|--------|--------|
| 2026-01-20 | Initial security hardening | DevSecOps audit findings |
| 2026-01-20 | SESSION_SECRET rotated | Moved from placeholder to secure value |
| 2026-01-20 | Frontend API URL changed to localhost | Reduce LAN exposure |

---

**Last Updated:** 2026-01-20  
**Next Security Review:** April 2026 (90 days)
