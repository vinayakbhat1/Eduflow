# EduFlow

Real-time class cancellation and substitution workflow for colleges.
A teacher cancels a class and offers it to colleagues; the first teacher to accept gets it; students are notified live.

**Stack:** MongoDB, Express, React (Vite), Node.js, Socket.IO, JWT.

## Run locally

Prerequisites: Node 18+, MongoDB running locally (or an Atlas URI).

```bash
# 1. API
cd server
cp .env.example .env        # then edit JWT_SECRET and TEACHER_INVITE_CODE
npm install
npm run seed                # timetable + demo users
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Demo logins after seeding (password `Password123!`): `anu@teacher.test`, `vikas@teacher.test`, `student@student.test`.
Open two browsers (two teachers + one student) to see the live flow.

```bash
cd server && npm test       # Jest + Supertest + in-memory MongoDB
```

## How it works

```
Teacher A: POST /api/offers            -> Offer(status: open) + notifications
Teacher B: POST /api/offers/:id/accept -> atomic open -> accepted
Server  -> Socket.IO rooms (role:teacher, role:student) push live updates
```

Sockets are **push only**. Every change goes through authenticated, validated REST endpoints.

## API

| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | public | Register (teachers need invite code) |
| POST | /api/auth/login | public | Returns JWT |
| GET | /api/auth/me | any user | Current user |
| GET | /api/timetable | any user | Weekly timetable |
| GET | /api/notifications | any user | Feed for the caller's role |
| GET | /api/offers?status=open | teacher | List offers |
| POST | /api/offers | teacher | Cancel a class, create offer |
| POST | /api/offers/:id/accept | teacher | Take the class (409 if already taken) |
| POST | /api/offers/:id/withdraw | teacher (owner) | Undo own cancellation |

## Design decisions

- **Race-safe accept:** one `findOneAndUpdate({_id, status:'open', createdBy:{$ne:me}})`. MongoDB updates a document atomically, so only one concurrent request matches. Covered by a test with 5 simultaneous accepts.
- **DB-level uniqueness:** partial unique index on `(createdBy, subject)` where `status = 'open'`.
- **Auth:** bcrypt (10 rounds), JWT, role read from the DB on every request, same error for wrong password and unknown email, dummy hash compare to avoid timing leaks, rate limit on auth routes.
- **Authenticated sockets:** JWT checked in the Socket.IO handshake, clients join rooms by role.
- **Teacher signup** requires an invite code, so nobody can self-promote.
- **Input validation** with Zod, request body size limit, `helmet`, CORS locked to `CLIENT_ORIGIN`.
- **XSS-safe:** React renders text as text. The old `innerHTML` templates are gone.
- **Central error handler:** no stack traces to clients, duplicate-key and bad-id errors mapped to 409/400.

## Known limitations (be upfront about these)

- Offers are not tied to a specific date or slot, only to a subject from the timetable.
- Notifications are role-wide feeds, not per-user read/unread.
- Socket auth is checked once at connect; a revoked user keeps the socket until it reconnects.
- No refresh tokens; JWT lasts 1 day and is stored in localStorage.
