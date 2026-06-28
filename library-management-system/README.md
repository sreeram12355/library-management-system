# 📚 Library Management System

A RESTful backend API for managing a library with role-based access control. Librarians manage books and members; members borrow and return books.

---

## 🛠 Tech Stack

| Layer          | Technology                    |
|----------------|-------------------------------|
| Runtime        | Node.js                       |
| Framework      | Express.js                    |
| Database       | PostgreSQL                    |
| Authentication | JWT (JSON Web Tokens)         |
| Password Hash  | bcryptjs                      |
| Validation     | express-validator             |

---

## 🚀 Getting Started

### Prerequisites

- Node.js v16+
- PostgreSQL 13+
- npm

---

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/library-management-system.git
cd library-management-system

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your values (see Environment Variables section)

# 4. Set up the database
psql -U postgres -c "CREATE DATABASE library_db;"
psql -U postgres -d library_db -f scripts/schema.sql

# 5. Start the server
npm run dev        # Development (with auto-reload)
npm start          # Production
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/library_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

| Variable       | Description                                | Required |
|----------------|--------------------------------------------|----------|
| `PORT`         | Port the server listens on (default: 3000) | No       |
| `DATABASE_URL` | PostgreSQL connection string               | Yes      |
| `JWT_SECRET`   | Secret key for signing JWT tokens          | Yes      |
| `JWT_EXPIRES_IN` | JWT expiry duration (default: 7d)        | No       |
| `NODE_ENV`     | `development` or `production`              | No       |

> **Never commit your `.env` file.** It is included in `.gitignore`.

---

## 🗄️ Database Setup

The `scripts/schema.sql` file creates all tables, indexes, and seeds initial data:

```bash
psql -U postgres -d library_db -f scripts/schema.sql
```

### Tables

- **users** — stores librarians and members
- **books** — library book catalog
- **borrowings** — tracks borrow/return history

### Default Librarian Account (seeded)

| Field    | Value                      |
|----------|----------------------------|
| Email    | `librarian@library.com`    |
| Password | `librarian123`             |
| Role     | `librarian`                |

> ⚠️ Change this password immediately in production.

To add additional librarians, insert directly into the database:

```sql
INSERT INTO users (name, email, password, role)
VALUES (
  'Jane Smith',
  'jane@library.com',
  -- Use bcrypt hash: bcryptjs.hashSync('yourpassword', 12)
  '$2a$12$...',
  'librarian'
);
```

---

## 📡 API Documentation

**Base URL:** `http://localhost:3000/api`

All responses follow this format:
```json
{
  "success": true | false,
  "message": "Human-readable message",
  "data": { ... }
}
```

**Authentication:** Include JWT token in the `Authorization` header:
```
Authorization: Bearer <your_token>
```

---

### 🔐 Authentication

#### Register
`POST /api/auth/register`

Creates a new member account. (Members only — librarians are seeded directly.)

**Request Body:**
```json
{
  "name": "Rohith Kumar",
  "email": "rohith@example.com",
  "password": "password123"
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Rohith Kumar",
      "email": "rohith@example.com",
      "role": "member",
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  }
}
```

**Errors:**
- `409` — Email already exists
- `422` — Validation errors

---

#### Login
`POST /api/auth/login`

**Request Body:**
```json
{
  "email": "rohith@example.com",
  "password": "password123"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "name": "Rohith Kumar",
      "email": "rohith@example.com",
      "role": "member"
    }
  }
}
```

**Errors:**
- `401` — Invalid credentials
- `422` — Validation errors

---

### 👩‍💼 Librarian Endpoints

> All require `Authorization: Bearer <token>` with role `librarian`.

#### Members

| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| GET    | `/api/members`        | Get all members     |
| DELETE | `/api/members/:id`    | Delete a member     |

**GET /api/members — Response `200`:**
```json
{
  "success": true,
  "data": {
    "members": [
      {
        "id": "uuid",
        "name": "Rohith Kumar",
        "email": "rohith@example.com",
        "role": "member",
        "created_at": "2025-01-01T00:00:00.000Z"
      }
    ],
    "total": 1
  }
}
```

**DELETE /api/members/:id — Response `200`:**
```json
{
  "success": true,
  "message": "Member deleted successfully."
}
```

---

#### Books (Librarian)

| Method | Endpoint         | Description         |
|--------|------------------|---------------------|
| POST   | `/api/books`     | Add a new book      |
| GET    | `/api/books`     | Get all books       |
| GET    | `/api/books/:id` | Get book details    |
| PUT    | `/api/books/:id` | Update a book       |
| DELETE | `/api/books/:id` | Delete a book       |

**POST /api/books — Request Body:**
```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "978-0-13-235088-4",
  "category": "Technology",
  "quantity": 5
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Book added successfully.",
  "data": {
    "book": {
      "id": "uuid",
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "isbn": "978-0-13-235088-4",
      "category": "Technology",
      "quantity": 5,
      "available_quantity": 5,
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  }
}
```

**PUT /api/books/:id — Request Body (all fields optional):**
```json
{
  "title": "Clean Code: A Handbook",
  "quantity": 10
}
```

**DELETE /api/books/:id** — Returns `400` if copies are currently borrowed.

---

### 📖 Member Endpoints

> All require `Authorization: Bearer <token>` with role `member`.

| Method | Endpoint                  | Description               |
|--------|---------------------------|---------------------------|
| GET    | `/api/books`              | View all books            |
| GET    | `/api/books/:id`          | View book details         |
| POST   | `/api/books/:id/borrow`   | Borrow a book             |
| POST   | `/api/books/:id/return`   | Return a book             |
| GET    | `/api/members/me/books`   | View my borrowed books    |

**POST /api/books/:id/borrow — Response `200`:**
```json
{
  "success": true,
  "message": "Book borrowed successfully.",
  "data": {
    "borrowing": {
      "id": "uuid",
      "user_id": "uuid",
      "book_id": "uuid",
      "borrowed_at": "2025-01-01T00:00:00.000Z",
      "returned_at": null,
      "status": "borrowed"
    }
  }
}
```

**Borrow Errors:**
- `400` — Book is unavailable (`available_quantity = 0`)
- `400` — Already borrowed (not yet returned)

**POST /api/books/:id/return — Response `200`:**
```json
{
  "success": true,
  "message": "Book returned successfully.",
  "data": {
    "borrowing": {
      "id": "uuid",
      "returned_at": "2025-01-02T00:00:00.000Z",
      "status": "returned"
    }
  }
}
```

**Return Errors:**
- `400` — You have not borrowed this book

**GET /api/members/me/books — Response `200`:**
```json
{
  "success": true,
  "data": {
    "books": [
      {
        "id": "uuid",
        "title": "Clean Code",
        "author": "Robert C. Martin",
        "isbn": "978-0-13-235088-4",
        "category": "Technology",
        "borrowed_at": "2025-01-01T00:00:00.000Z",
        "returned_at": null,
        "status": "borrowed"
      }
    ],
    "total": 1
  }
}
```

---

## 🔒 Authorization Matrix

| Action                  | Librarian | Member |
|-------------------------|-----------|--------|
| Register                | ❌ (DB only) | ✅   |
| Login                   | ✅        | ✅     |
| View Books              | ✅        | ✅     |
| Add Book                | ✅        | ❌     |
| Edit Book               | ✅        | ❌     |
| Delete Book             | ✅        | ❌     |
| Borrow Book             | ❌        | ✅     |
| Return Book             | ❌        | ✅     |
| View Members            | ✅        | ❌     |
| Delete Member           | ✅        | ❌     |
| View Own Borrowed Books | ❌        | ✅     |

---

## ⚠️ Error Responses

| Status | Meaning                       |
|--------|-------------------------------|
| 400    | Bad request / business rule   |
| 401    | Unauthenticated               |
| 403    | Forbidden (wrong role)        |
| 404    | Resource not found            |
| 409    | Conflict (duplicate)          |
| 422    | Validation failed             |
| 500    | Internal server error         |

**Error format:**
```json
{
  "success": false,
  "message": "Book is currently unavailable."
}
```

**Validation error format:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
```

---

## 📁 Project Structure

```
library-management-system/
├── src/
│   ├── config/
│   │   └── db.js                 # PostgreSQL connection pool
│   ├── controllers/
│   │   ├── auth.controller.js    # Register, login
│   │   ├── book.controller.js    # CRUD, borrow, return
│   │   └── member.controller.js  # List, delete members
│   ├── middleware/
│   │   ├── auth.middleware.js    # JWT verify + role guards
│   │   └── validation.middleware.js
│   ├── models/
│   │   ├── user.model.js
│   │   ├── book.model.js
│   │   └── borrowing.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── book.routes.js
│   │   └── member.routes.js
│   ├── validators/
│   │   ├── auth.validators.js
│   │   └── book.validators.js
│   └── app.js                    # Express app setup
├── scripts/
│   └── schema.sql                # DB schema + seed data
├── server.js                     # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```
