# Auth API

A Node.js/Express REST API for user authentication using JWT tokens and MongoDB.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 5
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (access + refresh tokens) + bcryptjs
- **Dev:** Nodemon

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB instance (local or Atlas)

### Installation

```bash
cd backend
npm install
```

### Environment Variables

Create a `.env` file in `backend/`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/auth
JWT_SECRET=your_jwt_secret_here
```

### Running

```bash
# Development
npm run dev

# Production
npm start
```

The server runs on `http://localhost:5000`.

## API Endpoints

### Auth

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a new user | No |
| GET | `/api/auth/find-me` | Get current user | Bearer token |

### Register

**POST** `/api/auth/register`

```json
{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

**Response:**

```json
{
  "accessToken": "<jwt>",
  "user": { "id": "...", "email": "..." }
}
```

A `refreshToken` is also set as an HTTP-only cookie (7-day expiry).

### Get Current User

**GET** `/api/auth/find-me`

**Headers:** `Authorization: Bearer <accessToken>`

## Token Strategy

| Token | Expiry | Storage |
|-------|--------|---------|
| Access token | 15 minutes | Response body |
| Refresh token | 7 days | HTTP-only cookie |

## Project Structure

```
backend/
├── src/
│   ├── app.js              # Express app setup
│   ├── server.js           # Entry point
│   ├── config/
│   │   ├── config.js       # App config
│   │   └── db.js           # MongoDB connection
│   ├── controllers/
│   │   └── authcontroller.js
│   ├── models/
│   │   └── usermodel.js
│   └── routes/
│       └── authroutes.js
└── package.json
```
