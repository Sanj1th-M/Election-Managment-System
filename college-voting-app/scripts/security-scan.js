#!/usr/bin/env node
/**
 * Security Scanner for College Voting System
 * Detects hardcoded credentials and unparameterized SQL queries
 */

const fs = require('fs');
const path = require('path');

// ANSI color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
};

// Patterns for detecting hardcoded credentials
const CREDENTIAL_PATTERNS = [
    // API Keys and Tokens
    { pattern: /(?:api[_-]?key|apikey)\s*[:=]\s*['"][^'"]{10,}['"]/gi, type: 'API Key' },
    { pattern: /(?:secret[_-]?key|secretkey)\s*[:=]\s*['"][^'"]{10,}['"]/gi, type: 'Secret Key' },
    { pattern: /(?:access[_-]?token|accesstoken)\s*[:=]\s*['"][^'"]{10,}['"]/gi, type: 'Access Token' },
    { pattern: /(?:auth[_-]?token|authtoken)\s*[:=]\s*['"][^'"]{10,}['"]/gi, type: 'Auth Token' },
    { pattern: /(?:bearer\s+)[a-zA-Z0-9_-]{20,}/gi, type: 'Bearer Token' },

    // Database Credentials
    { pattern: /(?:db[_-]?password|database[_-]?password)\s*[:=]\s*['"][^'"]{3,}['"]/gi, type: 'Database Password' },
    { pattern: /(?:pg[_-]?password|postgres[_-]?password)\s*[:=]\s*['"][^'"]{3,}['"]/gi, type: 'PostgreSQL Password' },
    { pattern: /(?:connection[_-]?string)\s*[:=]\s*['"]postgres:\/\/[^'"]+['"]/gi, type: 'Database Connection String' },

    // JWT Secrets
    { pattern: /(?:jwt[_-]?secret|session[_-]?secret)\s*[:=]\s*['"][^'"]{10,}['"]/gi, type: 'JWT/Session Secret' },

    // Generic passwords (excluding common placeholders)
    {
        pattern: /password\s*[:=]\s*['"](?!your[_-]?password|change[_-]?me|example|password|123456|test)[^'"]{4,}['"]/gi,
        type: 'Password'
    },
];

// Patterns for detecting unparameterized SQL queries (SQL Injection risks)
const SQL_INJECTION_PATTERNS = [
    // String concatenation in SQL queries
    {
        pattern: /(?:query|execute)\s*\(\s*['"`].*?\$\{.*?\}.*?['"`]/g,
        type: 'Template Literal in SQL Query',
        severity: 'HIGH'
    },
    {
        pattern: /(?:query|execute)\s*\(\s*['"`].*?\+.*?\+.*?['"`]/g,
        type: 'String Concatenation in SQL Query',
        severity: 'HIGH'
    },
    {
        pattern: /(?:query|execute)\s*\(\s*(?!['"`])[^,)]*\s*\+/g,
        type: 'Non-parameterized SQL Query',
        severity: 'CRITICAL'
    },
    // Direct variable interpolation
    {
        pattern: /SELECT.*?FROM.*?\$\{/g,
        type: 'Direct Variable in SELECT Statement',
        severity: 'CRITICAL'
    },
    {
        pattern: /INSERT.*?INTO.*?\$\{/g,
        type: 'Direct Variable in INSERT Statement',
        severity: 'CRITICAL'
    },
    {
        pattern: /UPDATE.*?SET.*?\$\{/g,
        type: 'Direct Variable in UPDATE Statement',
        severity: 'CRITICAL'
    },
    {
        pattern: /DELETE.*?FROM.*?\$\{/g,
        type: 'Direct Variable in DELETE Statement',
        severity: 'CRITICAL'
    },
];

// Patterns for other security anti-patterns
const SECURITY_ANTIPATTERNS = [
    { pattern: /eval\s*\(/g, type: 'eval() Usage', severity: 'CRITICAL' },
    { pattern: /new\s+Function\s*\(/g, type: 'new Function() Usage', severity: 'HIGH' },
    // Note: Removed console.log detection due to false positives from security warning messages
];

// Files and directories to exclude from scanning
const EXCLUDE_PATTERNS = [
    'node_modules',
    'dist',
    'build',
    'coverage',
    '.git',
    '.husky',
    'package-lock.json',
    'scripts/security-scan.js',
    'test_',
    'debug_',
    '.test.js',
    '.spec.js',
    'verify_',
    'config/db.js',
    'server.js',
    'test_db_passwords.js',
    'debug_candidate_photos.js',
    'check_photos.js',
    'verify_error_handler.js'
];

let issuesFound = 0;

/**
 * Check if a file or directory should be excluded
 */
function shouldExclude(filePath) {
    // Normalize path separators to forward slashes for consistent matching
    const normalizedPath = filePath.split(path.sep).join('/');
    return EXCLUDE_PATTERNS.some(pattern => normalizedPath.includes(pattern));
}

/**
 * Scan a file for security issues
 */
function scanFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const issues = [];

    // Check for hardcoded credentials
    CREDENTIAL_PATTERNS.forEach(({ pattern, type }) => {
        const matches = content.matchAll(pattern);
        for (const match of matches) {
            const lineNumber = content.substring(0, match.index).split('\n').length;
            const lineContent = lines[lineNumber - 1].trim();

            // Skip if it's in a comment or example/placeholder
            if (lineContent.startsWith('//') || lineContent.startsWith('*') ||
                lineContent.includes('example') || lineContent.includes('placeholder') ||
                lineContent.includes('your-') || lineContent.includes('process.env')) {
                continue;
            }

            issues.push({
                type,
                severity: 'CRITICAL',
                line: lineNumber,
                content: lineContent,
            });
        }
    });

    // Check for SQL injection vulnerabilities
    SQL_INJECTION_PATTERNS.forEach(({ pattern, type, severity }) => {
        const matches = content.matchAll(pattern);
        for (const match of matches) {
            const lineNumber = content.substring(0, match.index).split('\n').length;
            const lineContent = lines[lineNumber - 1].trim();

            // Skip comments and examples
            if (lineContent.startsWith('//') || lineContent.startsWith('*')) {
                continue;
            }

            issues.push({
                type,
                severity,
                line: lineNumber,
                content: lineContent,
            });
        }
    });

    // Check for security anti-patterns
    SECURITY_ANTIPATTERNS.forEach(({ pattern, type, severity }) => {
        const matches = content.matchAll(pattern);
        for (const match of matches) {
            const lineNumber = content.substring(0, match.index).split('\n').length;
            const lineContent = lines[lineNumber - 1].trim();

            if (lineContent.startsWith('//') || lineContent.startsWith('*')) {
                continue;
            }

            issues.push({
                type,
                severity,
                line: lineNumber,
                content: lineContent,
            });
        }
    });

    return issues;
}

/**
 * Recursively scan directory
 */
function scanDirectory(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const allIssues = [];

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (shouldExclude(fullPath)) {
            continue;
        }

        if (entry.isDirectory()) {
            allIssues.push(...scanDirectory(fullPath));
        } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.jsx'))) {
            const issues = scanFile(fullPath);
            if (issues.length > 0) {
                allIssues.push({ file: fullPath, issues });
            }
        }
    }

    return allIssues;
}

/**
 * Display scan results
 */
function displayResults(results) {
    console.log(`\n${colors.cyan}========================================`);
    console.log('🔒 Security Scan Results');
    console.log(`========================================${colors.reset}\n`);

    if (results.length === 0) {
        console.log(`${colors.green}✓ No security issues detected!${colors.reset}\n`);
        return;
    }

    results.forEach(({ file, issues }) => {
        console.log(`${colors.yellow}📄 ${path.relative(process.cwd(), file)}${colors.reset}`);

        issues.forEach(({ type, severity, line, content }) => {
            const severityColor = severity === 'CRITICAL' ? colors.red : colors.yellow;
            console.log(`   ${severityColor}[${severity}]${colors.reset} ${type} at line ${line}`);
            console.log(`   ${colors.cyan}>${colors.reset} ${content.substring(0, 80)}${content.length > 80 ? '...' : ''}`);
        });

        console.log('');
        issuesFound += issues.length;
    });

    console.log(`${colors.red}✗ Found ${issuesFound} security issue(s)!${colors.reset}\n`);
}

/**
 * Main execution
 */
function main() {
    console.log(`${colors.cyan}Starting security scan...${colors.reset}`);

    const backendDir = path.join(process.cwd(), 'backend');

    if (!fs.existsSync(backendDir)) {
        console.error(`${colors.red}Error: Backend directory not found${colors.reset}`);
        process.exit(1);
    }

    const results = scanDirectory(backendDir);
    displayResults(results);

    if (issuesFound > 0) {
        console.log(`${colors.red}❌ Security scan failed. Please fix the issues above before pushing.${colors.reset}\n`);
        process.exit(1);
    } else {
        console.log(`${colors.green}✅ Security scan passed!${colors.reset}\n`);
        process.exit(0);
    }
}

// Run the scanner
main();
