# Personal Chat App - Web

## Overview
This is the Web app for the Personal Chat Application. Users can register, log in, and chat with their own devices (Web + Mobile) using a QR login system for Mobile. Messages are end-to-end encrypted and synced across devices. Backup and restore functionality is included.

---

## Tech Stack
- **Next.js** (React framework)
- **React** for frontend components
- **Axios** for API calls
- **CSS Modules** for styling
- **JWT** for session tokens
- **End-to-end encryption** for messages

---

## Installation

1. Clone the repo:
```bash
git clone <repo-url>
cd web
npm install
const API_BASE = "http://localhost:4000";
npm run dev
Features / How to Use

Register / Login:

Register with email + password.

Login redirects to the chat screen.

QR Login for Mobile:

Click "Login on Mobile" to generate a QR code.

QR token expires after a short time.

Chat:

Send/receive messages.

Messages sync in real-time across Web and Mobile (Mobile simulation possible).

Backup & Restore:

Export full chat history.

Import backup file to restore chat.

End-to-End Encryption & Token Refresh:

Messages are encrypted locally; the server cannot read content.

Session tokens refresh every 15 minutes automatically.

AI Usage

Used AI tools (Cursor / ChatGPT) for:

Generating boilerplate components.

Refactoring code for readability.

UI/UX tweaks and copywriting.

Documentation guidance.