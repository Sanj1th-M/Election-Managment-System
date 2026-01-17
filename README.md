# Election-Managment-System
A secure, automated Election Management System for Model Residential Polytechinic College featuring a real-time student dashboard and administrative control panel.
🗳️ MRPC Election Management System

Next-Generation Secure Voting Platform for Model Residential Polytechnic College

🌟 Overview

The MRPC Election Management System is a high-fidelity, secure, and automated digital voting platform. Designed specifically for college environments, it replaces traditional manual voting with a seamless, anonymous, and tamper-proof digital experience.

The platform features a Glassmorphism UI optimized for mobile and desktop, ensuring high accessibility for students across all devices.

✨ Key Features

Dynamic Voter Participation: Automatically resets voter eligibility per election. No manual database clearing required between sessions.

Anonymous Ballot Processing: Uses a decoupled relational architecture where votes are stored separately from participation records to ensure 100% voter privacy.

Real-time Admin Dashboard: * Instant Election Start/Stop (Master Kill-switch).

Live candidate management.

Automated result calculation.

Glassmorphism Design: A premium dark-mode aesthetic featuring high-fidelity tactile animations and responsive scaling.

Anti-Overflow Protection: UI safeguards against layout-breaking inputs (e.g., long registration numbers or names).

🛡️ Security Architecture (Defense in Depth)

This project implements a multi-layered security model:

Parameterized SQL Queries: Protection against SQL Injection (SQLi) at the database driver level.

Participation Tracking: A unique voter_participation table with a UNIQUE constraint on (voter_reg, election_id) prevents double-voting.

Backend Validation: Strict character limits (maxLength) and type-checking on all API endpoints.

Session Security: Administrative routes are protected by middleware to prevent unauthorized access.

💻 Tech Stack

Frontend: React.js, Tailwind CSS, Lucide React (Icons).

Backend: Node.js, Express.js.

Database: PostgreSQL (Relational Data Model).

State Management: React Hooks & Context API.
