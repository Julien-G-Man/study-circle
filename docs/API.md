# StudyCircle: HTTP API Contract

| | |
|---|---|
| **Project** | StudyCircle, CSM399 Capstone Project, Group 10 |
| **Document** | HTTP API Contract |
| **Version** | 0.2 |
| **Status** | Draft, pending ratification by the team |
| **Date** | 2026-12-28 |
| **Companion** | [ARCHITECTURE.md](./ARCHITECTURE.md) |

This document is the single source of truth for the interface between `client/` and `server/`. The server implements it and the client consumes it. A change to the interface MUST update this document in the same pull request as the code (ARCHITECTURE.md, R-9). Requirement keywords follow RFC 2119.

## 1. Conventions

| Topic | Rule |
|---|---|
| Base path | `/api` |
| Format | JSON only. Requests send `Content-Type: application/json` |
| Keys | camelCase |
| IDs | integers |
| Times | ISO 8601 in UTC with `Z`, e.g. `2026-03-04T14:00:00.000Z` |
| Authentication | Cookie `sid` (`__Host-sid` in production). The browser sends it automatically. Use `credentials: 'same-origin'` |
| CSRF | Every `POST`, `PATCH`, `DELETE` must send header `X-CSRF-Token: <token>`, except register and login, which happen before a session exists. All of them, including register and login, must come from the application origin. `GET` never changes state |
| Unknown fields | Rejected with `VALIDATION_ERROR` |
| Empty responses | `204` has no body |
| Same origin | Client and API share one origin. CORS is not enabled |

### Errors

Every error has this shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": [{ "field": "email", "message": "Must be a valid email" }]
  }
}
```

`details` appears only for `VALIDATION_ERROR`. The frontend switches on `code`, never on `message`.

| Status | `code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Body, query or path failed validation |
| 401 | `UNAUTHENTICATED` | No valid session, or the session expired |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password (same message for both) |
| 403 | `FORBIDDEN` | Logged in, but not allowed (not the leader, not a member) |
| 403 | `CSRF_INVALID` | Missing or wrong CSRF token or origin |
| 404 | `NOT_FOUND` | Resource does not exist |
| 409 | `EMAIL_TAKEN` | Register with an email already in use |
| 409 | `ALREADY_MEMBER` | Join a group the user is already a member of |
| 409 | `GROUP_FULL` | Join a full group |
| 409 | `GROUP_CLOSED` | Join a group whose meeting time has passed |
| 409 | `LEADER_CANNOT_LEAVE` | Leader tries to leave their own group |
| 409 | `CAPACITY_BELOW_MEMBERS` | Lower `maxMembers` below the current member count |
| 429 | `RATE_LIMITED` | Too many requests. Header `Retry-After` in seconds |
| 500 | `INTERNAL` | Unexpected error. No details are exposed |

### Pagination

List endpoints take `limit` (1 to 50, default 20) and `offset` (0 or more, default 0) and return:

```json
{ "items": [], "total": 0, "limit": 20, "offset": 0 }
```

## 2. Shared types

```ts
User = {
  id: number
  fullName: string
  email: string
  programme: string | null
  createdAt: string
}

PersonRef = { id: number, fullName: string }

Group = {
  id: number
  course: string
  topic: string
  meetsAt: string          // UTC
  location: string
  maxMembers: number
  memberCount: number
  leader: PersonRef
  isMember: boolean        // for the current user
  isLeader: boolean        // for the current user
  createdAt: string
}

Member = { id: number, fullName: string, joinedAt: string, isLeader: boolean }

Announcement = { id: number, groupId: number, author: PersonRef, body: string, createdAt: string }
```

### Validation rules

| Field | Rule |
|---|---|
| `fullName` | 2 to 100 characters, trimmed |
| `email` | Valid, up to 254 characters, stored lowercase. Registration accepts only the configured student domain |
| `programme` | Optional, up to 100 characters |
| `password` | 10 to 128 characters |
| `course` | 2 to 100 characters |
| `topic` | 2 to 200 characters |
| `meetsAt` | UTC ISO string, in the future and no more than 1 year ahead. Checked when creating a group and when an edit changes the time |
| `location` | 2 to 200 characters |
| `maxMembers` | Integer 2 to 100 |
| `body` (announcement) | 1 to 2000 characters, plain text |

## 3. Auth

### `POST /api/auth/register`
Creates an account and logs the user in. Public. Rate limited.

Request
```json
{ "fullName": "Ama Mensah", "email": "ama@example.com", "programme": "BSc Computer Science", "password": "correct horse battery" }
```
`201` and a `Set-Cookie`
```json
{ "user": { "id": 1, "fullName": "Ama Mensah", "email": "ama@example.com", "programme": "BSc Computer Science", "createdAt": "2026-03-01T09:00:00.000Z" }, "csrfToken": "..." }
```
Errors: `400 VALIDATION_ERROR`, `403 CSRF_INVALID` (wrong origin), `409 EMAIL_TAKEN`, `429 RATE_LIMITED`.

### `POST /api/auth/login`
Public. Rate limited. Starts a **new** session.

Request `{ "email": "...", "password": "..." }`
`200` and a `Set-Cookie` with `{ "user": User, "csrfToken": string }`
Errors: `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`, `403 CSRF_INVALID` (wrong origin), `429 RATE_LIMITED`.

### `POST /api/auth/logout`
Requires login and CSRF token. Deletes the session on the server and clears the cookie.
`204`. Errors: `401`, `403 CSRF_INVALID`.

### `GET /api/auth/me`
Requires login. Returns the current user and a CSRF token. The client calls this on app load to learn whether it is logged in.
`200` `{ "user": User, "csrfToken": string }`. Error: `401 UNAUTHENTICATED`.

## 4. Groups

All endpoints here require login.

### `GET /api/groups`
Search and list. Sorted by `meetsAt` ascending.

| Query | Meaning |
|---|---|
| `q` | Matches course or topic, case-insensitive, contains |
| `course` | Course contains, case-insensitive |
| `location` | Location contains, case-insensitive |
| `date` | `YYYY-MM-DD`, groups meeting on that UTC day |
| `availableOnly` | `true` hides full groups. Default `false` |
| `includePast` | `true` includes past groups. Default `false` |
| `limit`, `offset` | Pagination |

`200` `{ "items": Group[], "total", "limit", "offset" }`

### `POST /api/groups`
Creates a group. The caller becomes leader and first member.

Request
```json
{ "course": "Database Systems", "topic": "SQL and Database Design", "meetsAt": "2026-03-10T14:00:00.000Z", "location": "Study Room 2", "maxMembers": 20 }
```
`201` `{ "group": Group }`. Errors: `400`, `401`, `403 CSRF_INVALID`.

### `GET /api/groups/:id`
`200` `{ "group": Group }`. Errors: `401`, `404`.

### `PATCH /api/groups/:id`
Leader only. Any subset of `course`, `topic`, `meetsAt`, `location`, `maxMembers`. Send at least one. A changed `meetsAt` must be in the future. The other fields can still be edited after the meeting time has passed.
`200` `{ "group": Group }`. Errors: `400`, `401`, `403 FORBIDDEN`, `404`, `409 CAPACITY_BELOW_MEMBERS`.

### `DELETE /api/groups/:id`
Leader only. Also deletes members and announcements.
`204`. Errors: `401`, `403`, `404`.

### `GET /api/me/groups`
Groups the current user belongs to, for the dashboard.

| Query | Meaning |
|---|---|
| `upcoming` | `true` (default) shows only future meetings. `false` shows all |
| `limit`, `offset` | Pagination |

`200` `{ "items": Group[], "total", "limit", "offset" }`

## 5. Membership

### `POST /api/groups/:id/members`
The current user joins. No body. Runs in one transaction.
`201` `{ "group": Group }`
Errors: `401`, `403 CSRF_INVALID`, `404`, `409 ALREADY_MEMBER`, `409 GROUP_FULL`, `409 GROUP_CLOSED`.

### `DELETE /api/groups/:id/members/me`
The current user leaves.
`204`. Errors: `401`, `404` (group missing or not a member), `409 LEADER_CANNOT_LEAVE`.

### `GET /api/groups/:id/members`
Members only.
`200` `{ "items": Member[] }`. Errors: `401`, `403 FORBIDDEN`, `404`.

## 6. Notice board

### `GET /api/groups/:id/announcements`
Members only. Newest first.
`200` `{ "items": Announcement[], "total", "limit", "offset" }`. Errors: `401`, `403`, `404`.

### `POST /api/groups/:id/announcements`
Leader only.
Request `{ "body": "Next session is moved to Wednesday." }`
`201` `{ "announcement": Announcement }`. Errors: `400`, `401`, `403`, `404`.

### `DELETE /api/groups/:id/announcements/:announcementId`
Leader only.
`204`. Errors: `401`, `403`, `404`.

## 7. Health

### `GET /api/health`
Public. `200` `{ "status": "ok" }`. Confirms the server and database respond.

## 8. Screen to endpoint map

| Screen | Calls |
|---|---|
| App load | `GET /api/auth/me` |
| Registration and login | `POST /api/auth/register`, `POST /api/auth/login` |
| Dashboard | `GET /api/me/groups`, `GET /api/groups?availableOnly=true` |
| Study groups (search, create, join) | `GET /api/groups`, `POST /api/groups`, `POST /api/groups/:id/members` |
| Group details and notice board | `GET /api/groups/:id`, `GET /api/groups/:id/members`, `GET /api/groups/:id/announcements`, `POST /api/groups/:id/announcements` |
| Leave or delete a group | `DELETE /api/groups/:id/members/me`, `DELETE /api/groups/:id` |

## 9. Client requirements

- The CSRF token MUST be held in memory (a variable or React state) and MUST NOT be stored in `localStorage`.
- On any `401` response, the client redirects to the login page.
- `meetsAt` is displayed in the user's local time and transmitted in UTC.
- Until an endpoint is implemented, it MAY be mocked inside `client/src/api/` so that pages do not change when the real endpoint is delivered.

## 10. Out of scope for version 0.1

File uploads, join approval, notifications, email, password reset, profile editing, removing members, recurring sessions, private groups, account deletion.
