
---

## **README for Backend Server (`/server`)**

```markdown
# Personal Chat App - Server

## Overview
This is the backend for the Personal Chat App. Handles user authentication, QR login, session management, messaging, and backup. Uses MongoDB + Redis for storage and temporary token workflows.

---

## Tech Stack
- **Node.js + Express**
- **MongoDB** for users, messages, sessions, devices
- **Redis** for temporary QR tokens and session refresh
- **JWT** for authentication
- **bcryptjs** for password hashing
- **uuid** for session & QR tokens
- **End-to-end encryption** support

---

## Installation

1. Clone the repo:
```bash
git clone <repo-url>
cd server
npm install
MONGODB_URI=<your-mongodb-uri>
REDIS_URI=redis://localhost:6379
JWT_SECRET=<your-jwt-secret>
QR_TOKEN_TTL=300
SESSION_TTL=900
PORT=4000

Start the server:
npm run dev

API Endpoints

POST /auth/register → Register user

POST /auth/login → Login user (returns JWT)

GET /chat → Fetch messages (encrypted)

POST /chat → Send message

POST /backup/export → Export messages

POST /backup/import → Import messages

GET /qr-token → Generate QR token for mobile login

POST /mobile-qr-login → Login via QR on mobile

POST /logout → Logout user
Security Features

Messages are end-to-end encrypted locally.

Session tokens refresh every 15 minutes.

QR login tokens are single-use and short-lived.

Tokens invalidated on logout or expiry.

AI Usage

AI-assisted generation of boilerplate endpoints and middleware.

Refactoring routes and services.

Documentation support for API and README.