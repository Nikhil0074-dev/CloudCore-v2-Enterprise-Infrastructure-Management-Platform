# CloudCore v2 Enterprise Infrastructure Management Platform

A production-grade, full-stack MERN application for data center companies, cloud service providers, and IT infrastructure firms.

---

## Architecture

```
React + Vite Frontend  ←→  Express REST API  ←→  MongoDB Atlas
                       ←→  Socket.io (real-time)
                       ←→  Stripe (billing)
```

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Recharts, Tailwind CSS |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB + MongoDB Atlas |
| Auth | JWT (access + refresh tokens), httpOnly cookies, bcrypt |
| Real-time | Socket.io |
| Payments | Stripe subscriptions + webhooks |
| Email | Nodemailer (transactional) |
| DevOps | Docker, Docker Compose |

---

## Quick Start

### 1. Clone & configure

```bash
git clone https://github.com/yourname/cloudcore.git
cd cloudcore
cp .env.example .env
# Fill in MONGO_URI, JWT secrets, Stripe keys, SMTP config
```

### 2. Install & run

```bash
# Backend
cd server && npm install && npm run dev

# Frontend (new terminal)
cd client && npm install && npm run dev
```

### 3. Docker (recommended)

```bash
docker compose up -d
```

---

## API Reference

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/refresh | Public (cookie) |
| POST | /api/auth/logout | Auth |
| GET | /api/auth/me | Auth |
| POST | /api/auth/forgot-password | Public |
| PUT | /api/auth/reset-password/:token | Public |

### Blog
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/blog | Public |
| GET | /api/blog/:slug | Public |
| POST | /api/blog | Admin |
| PUT | /api/blog/:id | Admin |
| DELETE | /api/blog/:id | Admin |

### Jobs
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/jobs | Public |
| POST | /api/jobs | Admin, HR |
| POST | /api/jobs/:id/apply | Public (multipart) |
| GET | /api/jobs/:id/applications | Admin, HR |
| PUT | /api/jobs/:jobId/applications/:appId | Admin, HR |

### Tickets
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/tickets | Client |
| GET | /api/tickets/my | Client |
| GET | /api/tickets | Admin |
| POST | /api/tickets/:id/reply | Auth |
| PUT | /api/tickets/:id | Admin |

### Subscriptions
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/subscriptions/plans | Public |
| POST | /api/subscriptions/checkout | Client |
| POST | /api/subscriptions/webhook | Stripe |
| GET | /api/subscriptions/my | Client |
| PUT | /api/subscriptions/:id/cancel | Client |

### Monitor
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/monitor/servers | Auth |
| GET | /api/monitor/servers/:id/history | Auth |
| GET | /api/monitor/summary | Admin |

### Admin
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/admin/stats | Admin |
| GET | /api/admin/revenue | Admin |
| GET | /api/admin/users | Admin |
| PUT | /api/admin/users/:id | Admin |

---

## User Roles

| Role | Capabilities |
|---|---|
| `admin` | Full platform access — users, content, billing, tickets |
| `client` | Dashboard, monitoring, support tickets, billing |
| `hr` | Job management, application review, resume downloads |

---

## Project Structure

```
cloudcore/
├── server/
│   ├── config/         # DB connection
│   ├── controllers/    # Business logic (auth, blog, jobs, tickets, subs, monitor, admin)
│   ├── middleware/     # JWT protect, RBAC authorize, error handler, Joi validate
│   ├── models/         # Mongoose schemas (User, Blog, Job, Ticket, Subscription)
│   ├── routes/         # Express routers
│   └── utils/          # AppError, asyncHandler, generateToken, email
└── client/
    └── src/
        ├── api/        # Axios client with refresh token interceptor
        ├── context/    # AuthContext, SocketContext
        ├── hooks/      # useFetch
        ├── components/ # Navbar, ProtectedRoute, PricingCard, ServiceCard
        └── pages/      # Home, Login, Register, Dashboard, AdminPanel, Blog, Pricing, etc.
```
