# Roxiler Systems – Store Rating Application
**Submitted by: Khush Jiwani**

---

## Tech Stack
- **Backend:** ExpressJS + Sequelize ORM
- **Database:** PostgreSQL
- **Frontend:** ReactJS

---

## Features

### System Administrator
- Dashboard: total users, stores, ratings count
- Add users (admin / normal / store owner) with full validation
- Add stores
- Filter & sort users by name, email, address, role
- Filter & sort stores by name, email, address
- View store owner's average rating in user details

### Normal User
- Sign up & log in
- View all registered stores with overall rating
- Search stores by name or address
- Submit or modify rating (1–5 stars) for any store
- Change password

### Store Owner
- View their own store's dashboard
- See average rating & list of users who rated
- Sort raters by name, email, rating, date
- Change password

---

## Form Validations
| Field    | Rule |
|----------|------|
| Name     | 20–60 characters |
| Address  | Max 400 characters |
| Password | 8–16 chars, ≥1 uppercase, ≥1 special character |
| Email    | Standard email format |

---

## Setup Instructions

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14

### 1. Database
```sql
CREATE DATABASE roxiler_store_rating;
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npm install
npm start
```
The server auto-syncs tables and seeds a default admin on first run.

**Default Admin:** `admin@roxiler.com` / `Admin@123`

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Open http://localhost:3000

---

## API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| PUT | /api/auth/update-password | Authenticated |
| GET | /api/auth/me | Authenticated |

### Admin
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/admin/dashboard | Admin |
| GET | /api/admin/users | Admin |
| POST | /api/admin/users | Admin |
| GET | /api/admin/users/:id | Admin |
| GET | /api/admin/stores | Admin |
| POST | /api/admin/stores | Admin |

### Stores
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/stores | Authenticated |
| POST | /api/stores/rate | Normal User |
| GET | /api/stores/my-store | Store Owner |

---

## Database Schema

```
users
├── id (PK)
├── name (20-60 chars)
├── email (unique)
├── password (hashed)
├── address (max 400)
└── role (admin | user | store_owner)

stores
├── id (PK)
├── name (20-60 chars)
├── email (unique)
├── address (max 400)
└── owner_id (FK → users)

ratings
├── id (PK)
├── user_id (FK → users)
├── store_id (FK → stores)
├── rating (1-5)
└── UNIQUE(user_id, store_id)
```

---

## Project Structure
```
roxiler-store-rating/
├── backend/
│   ├── src/
│   │   ├── config/database.js
│   │   ├── middleware/auth.js
│   │   ├── models/ (User, Store, Rating)
│   │   ├── controllers/ (auth, admin, store, owner)
│   │   ├── routes/ (auth, admin, stores)
│   │   └── index.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/AuthContext.js
    │   ├── components/Navbar.js
    │   ├── pages/ (Login, Register, AdminDashboard,
    │   │           UserDashboard, OwnerDashboard, UpdatePassword)
    │   ├── App.js
    │   └── index.css
    └── package.json
```
