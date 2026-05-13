# 🔐 Secure Document Vault

A secure web-based platform for uploading, storing, encrypting, signing, and verifying digital documents.

## Technologies

- **Frontend:** React + Vite (HTTPS)
- **Backend:** Node.js + Express (HTTPS)
- **Database:** MongoDB
- **Encryption:** AES-256-CBC
- **Hashing:** SHA-256
- **Signatures:** RSA-2048
- **Auth:** JWT + OAuth (GitHub/Google) + 2FA

## Project Structure
secure_vault/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   ├── certs/
│   └── server.js
└── frontend/
└── src/
├── pages/
├── components/
├── context/
└── services/
## Requirements

- Node.js v18+
- MongoDB
- OpenSSL

## Installation & Setup

### 1. Clone the repository
```bash
git clone <repo-url>
cd secure_vault
```

### 2. Generate SSL Certificates
```bash
cd backend/certs
openssl req -x509 -newkey rsa:4096 -keyout key.pem \
  -out cert.pem -days 365 -nodes -subj "/CN=localhost"
```

### 3. Configure Environment Variables
```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

### 4. Install Backend Dependencies
```bash
cd backend
npm install
```

### 5. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 6. Start MongoDB
```bash
sudo systemctl start mongodb
```

### 7. Run Backend
```bash
cd backend
node server.js
```

### 8. Run Frontend
```bash
cd frontend
npm run dev -- --host
```

### 9. Access the Application
- Frontend: https://localhost:5173
- Backend API: https://localhost:5000

## Create First Admin User

```bash
mongosh secure_vault --eval "
db.users.updateOne(
  { email: 'your@email.com' },
  { \$set: { role: 'admin' } }
)"
```

## Security Features

| Feature | Implementation |
|---|---|
| Password Hashing | bcryptjs (salt rounds: 12) |
| JWT Authentication | jsonwebtoken |
| OAuth | GitHub + Google via Passport.js |
| Two-Factor Auth | speakeasy (TOTP) |
| Document Encryption | AES-256-CBC |
| Integrity Verification | SHA-256 Hash |
| Digital Signatures | RSA-2048 |
| Secure Communication | HTTPS (Self-signed cert) |
| RBAC | Admin / Manager / User |
| Rate Limiting | express-rate-limit |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/2fa/setup | Setup 2FA |
| POST | /api/auth/2fa/verify | Verify 2FA |
| GET | /api/auth/github | GitHub OAuth |
| GET | /api/auth/google | Google OAuth |

### Documents
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/documents/upload | Upload document |
| GET | /api/documents | Get all documents |
| GET | /api/documents/:id/download | Download document |
| GET | /api/documents/:id/verify | Verify integrity |
| DELETE | /api/documents/:id | Delete document |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/users | Get all users |
| PUT | /api/admin/users/:id/role | Update user role |
| PUT | /api/admin/users/:id/toggle | Toggle user status |
| DELETE | /api/admin/users/:id | Delete user |
| GET | /api/admin/stats | Get system stats |

## MITM Demonstration (Wireshark)

### Step 1 - Capture HTTP Traffic
1. Start Wireshark
2. Select network interface
3. Run app on HTTP
4. Filter: `http`
5. Show plaintext credentials

### Step 2 - Capture HTTPS Traffic
1. Run app on HTTPS
2. Filter: `tls`
3. Show encrypted traffic
4. Demonstrate protection

## Team
- Secure Document Vault — Data Integrity and Authentication Project
