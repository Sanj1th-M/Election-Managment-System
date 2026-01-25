# College Voting System

A secure, full-stack PERN (PostgreSQL, Express, React, Node.js) voting application designed for Model Residential Polytechnic College.

## 🔒 Security Warning

> [!IMPORTANT]
> **NEVER COMMIT SECRETS**
> This repository is configured to strictly ignore environment variables (`.env`), SSL keys, and database files.
> *   **Do not** force-add sensitive files.
> *   **Do not** commit real passwords or API keys in code comments.
> *   **Do not** commit the `uploads/` folder content (except `.gitkeep`).

## 🚀 Setup Instructions

### Prerequisites
*   Node.js (v18+)
*   PostgreSQL

### 1. Installation

Cloning the repo and installing dependencies:

```bash
# Install Root (if any workspace tools are used)
npm install

# Install Backend
cd backend
npm install

# Install Frontend
cd ../frontend
npm install
```

### 2. Configuration

Create `.env` files based on the examples.

**Backend (`backend/.env`):**
```ini
PORT=5000
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=college_voting
JWT_SECRET=your_super_secret_key_change_this
SESSION_SECRET=another_secret_key_change_this
NODE_ENV=development
```

**Frontend (`frontend/.env`):**
```ini
VITE_API_URL=http://localhost:5000/api
```

### 3. Running the App

It is recommended to run the backend and frontend in separate terminals.

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

## 📂 Project Structure

*   `backend/` - Node.js/Express API, database migrations, and business logic.
*   `frontend/` - React/Vite application for Voter and Admin interfaces.
*   `docs/` - Project documentation and security reports.

## 🛡️ License

Private and Confidential - Model Residential Polytechnic College
