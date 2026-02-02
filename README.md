![Security: Hardened](https://img.shields.io/badge/Security-Hardened-success) ![Stack: PERN](https://img.shields.io/badge/Stack-PERN-blue) ![Status: Production](https://img.shields.io/badge/Status-Production-red)

# MRPC College Online Voting System

A full-stack secure electronic voting application built for Model Residential Polytechnic College using the PERN Stack (PostgreSQL, Express.js, React, Node.js).

## Why This System?

Standard voting systems often fail due to critical vulnerabilities: race conditions enabling double votes, compromised anonymity through traceable data, and client-side manipulation.

**The Solution:** This system enforces **ACID compliance** and **pessimistic locking** at the database level to physically prevent double-voting. It guarantees **true anonymity** by architecturally decoupling voter identity from ballots and eliminates fraud vectors through strict **server-side validation** and **defense-in-depth** security layers.

## Security Architecture

This application is built on a production-ready security foundation designed to integrity and secrecy:

*   **ACID Compliance:** Uses SQL transactions (`BEGIN`/`COMMIT`) to ensure all-or-nothing vote recording.
*   **Concurrency Control:** Implements Pessimistic Locking (`SELECT ... FOR UPDATE`) to strictly prevent race conditions and double-voting.
*   **Secret Ballot:** Uses Data Decoupling (separate tables for 'Voters' and 'Ballots' with no foreign key link) to guarantee anonymity.
*   **Timezone Integrity:** Enforces strict server-side IST (Indian Standard Time) deadlines to prevent client-side clock manipulation.
*   **Defense in Depth:** Includes Bcrypt hashing, HttpOnly/Secure cookies for session management, and Parameterized Queries to block SQL Injection.

## Tech Stack

*   **Frontend:** React.js, Tailwind CSS (Glassmorphism UI).
*   **Backend:** Node.js, Express.js.
*   **Database:** PostgreSQL.

## Screenshots

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)
*Real-time election monitoring with live statistics and candidate management*

### Voting Interface
![Voting Interface](screenshots/voting-interface.png)
*Secure ballot interface with glassmorphism design*

### Vote Confirmation
![Vote Confirmation](screenshots/vote-confirmation.png)
*Cryptographic vote verification and receipt*


## Getting Started

### 1. Prerequisites
*   Node.js (v18+)
*   PostgreSQL
*   npm or yarn

### 2. Database Setup
Run the schema file to initialize tables and triggers:
```bash
psql -U postgres -d your_db_name -f database/schema.sql
```

### 3. Environment Variables
Create a `.env` file in the `backend` directory by copying the example file:

```bash
cd backend
cp .env.example .env
```

Then, open the `.env` file and update the values with your local configuration:

```env
DATABASE_URL=postgres://user:password@localhost:5432/your_db_name
SESSION_SECRET=your_secure_random_string
TZ='Asia/Kolkata'
# Keep 'development' for local testing (allows HTTP cookies)
# Use 'production' for live deployment (requires HTTPS)
NODE_ENV='development'
```

### 4. Run Commands

**Server (Backend)**
```bash
cd backend
npm install
npm start
```

**Client (Frontend)**
```bash
cd frontend
npm install
npm run dev
```

## Testing & Quality Assurance

Ensure code stability and security compliance before deployment.

### Security Checks (Root Directory)
```bash
# Custom security scanner (detects secrets & SQLi)
node scripts/security-scan.js
```

### Backend
```bash
cd backend
# Run Unit & Integration Tests
npm test

# Run Security Audit
npm run audit

# Linting
npm run lint
```

### Frontend
```bash
cd frontend
# Linting
npm run lint
```

## Deployment

The system is designed for cloud deployment:
*   **Frontend**: Verified on **Vercel** (Automatic deployments via GitHub).
*   **Backend**: Optimized for **Render** (Node.js environment).
*   **Database**: **Neon (serverless PostgreSQL)**.

## Project Structure

```
├── backend/            # Express.js API, Security Logic, Database Config
├── frontend/           # React.js UI, Tailwind CSS, Voter Interface
├── database/           # SQL Schema, Triggers, Stored Procedures
└── scripts/            # Utility scripts (Security Scan, Seeding)
```

## License

This project is proprietary software of **Model Residential Polytechnic College**. All rights reserved.
