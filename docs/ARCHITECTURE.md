# StudyCircle: Software Architecture Document

| | |
|---|---|
| **Project** | StudyCircle, Study Group Organizer |
| **Course** | CSM399 Capstone Project, Group 10 |
| **Document** | Software Architecture Document (SAD) |
| **Version** | 0.2 |
| **Status** | Draft, pending ratification by the team |
| **Date** | 2026-12-28 |
| **Companion** | [API.md](./API.md), the HTTP interface contract |

## Document control

This document is the authoritative description of the StudyCircle system structure, its boundaries and its ownership. Where the code and this document disagree, the disagreement is a defect and MUST be resolved in the same pull request that exposes it.

The key words MUST, MUST NOT, SHOULD and MAY are used as defined in RFC 2119. Numbered requirements (for example `R-4`, `INV-3`, `SEC-7`) are stable identifiers and are cited in code review. Identifiers are never reused.

---

## 1. Purpose and scope

### 1.1 Purpose
StudyCircle is a web application that lets university students find peers taking the same courses, create and join study groups, and organise study sessions. The design focus is usability, consistency, accessibility and responsiveness, as stated in the Design Document.

### 1.2 In scope (Release 1)
- Account registration, login and logout
- Study groups: create, search, view, update, delete
- Membership: join and leave
- Student dashboard: own groups and upcoming sessions
- Notice board: the group leader publishes announcements to members

### 1.3 Out of scope (Release 1)
File uploads and shared resources, join-approval workflow, notifications and email, recurring sessions, profile editing, password reset, removal of members by the leader, private groups, account deletion.

Out-of-scope items MUST NOT be implemented in Release 1. They are tracked in the backlog.

---

## 2. Architectural drivers

| ID | Driver | Consequence |
|---|---|---|
| D-1 | Small team: two backend and one to two frontend contributors | Single repository, few moving parts, strict module boundaries to avoid merge conflicts |
| D-2 | Contributors work on Windows and macOS, and some use AI coding tools | Cross-platform tooling only. Conventions are written down and enforced by review and automation |
| D-3 | Fixed capstone timeline | Minimal infrastructure: one process, one embedded database |
| D-4 | Application holds personal data and arranges in-person meetings | Security and privacy controls are part of the baseline (section 9) |
| D-5 | Capacity limits on groups | Membership changes MUST be correct under concurrent requests (INV-4) |

Quality attributes in priority order: correctness, security, maintainability, simplicity, performance.

---

## 3. System overview

### 3.1 Logical view

```
Browser (React + Vite)
    |  HTTPS, JSON, cookie session, single origin
    v
Express server (Node.js)
    routes  ->  services  ->  repositories  ->  SQLite (better-sqlite3)
```

### 3.2 Deployment view
- One repository using npm workspaces: `client/` and `server/`.
- **Production:** one Node.js process. Express serves the compiled client from `client/dist` and the API under `/api`. The browser sees one origin. CORS is not enabled.
- **Development:** Vite serves the client on port 5173 and proxies `/api` to Express on port 3001.
- One SQLite database file on local disk, accessed by exactly one server process.

### 3.3 Technology baseline

| Concern | Technology |
|---|---|
| Client | React, Vite, JavaScript |
| Server | Node.js 20 or later, Express 5, JavaScript (ES modules) |
| Database | SQLite through `better-sqlite3` |
| Validation | zod |
| Password hashing | argon2id (`argon2` package) |
| Rate limiting | `express-rate-limit` |
| Testing | `node:test` |

---

## 4. Repository structure

```
studycircle/
  AGENTS.md                      rules for AI coding tools
  docs/
    ARCHITECTURE.md
    API.md
  client/src/
    api/                         sole location of network calls
    pages/                       one folder per screen
    components/                  shared UI
    hooks/
  server/src/
    index.js                     process start-up only
    app.js                       constructs the Express app and mounts modules
    config.js                    reads and validates environment variables
    db/
      connection.js              opens the database and applies pragmas
      migrate.js                 applies migrations
      migrations/                NNNN_description.sql, append-only
    shared/
      errors.js                  AppError and error codes
      validate.js                zod integration
      middleware/                requireAuth, csrf, rateLimit, errorHandler
    modules/
      auth/                      routes.js, service.js, repository.js, schemas.js
      groups/                    routes.js, service.js, repository.js, schemas.js
      announcements/             routes.js, service.js, repository.js, schemas.js
  server/test/
```

---

## 5. Layering and dependency rules

| ID | Requirement |
|---|---|
| R-1 | Dependencies run in one direction only: `routes` to `service` to `repository`. A layer MUST NOT call upward or skip a layer. |
| R-2 | A **route** parses and validates input, calls exactly one service function, and shapes the HTTP response. It MUST NOT contain business rules or SQL. |
| R-3 | A **service** implements business rules, authorisation decisions and transaction boundaries. It MUST NOT reference `req`, `res` or any Express object. |
| R-4 | A **repository** is the only place SQL appears. Every statement MUST be parameterised. Repositories MUST NOT enforce business rules. |
| R-5 | A module MUST NOT import another module's repository. Cross-module access goes through the other module's service, or through `req.user` for the authenticated identity. |
| R-6 | The server is the authority for identity and derived values. `userId`, `leaderId`, `memberCount` and roles MUST NOT be accepted from the client. |
| R-7 | The client MUST perform network calls only through `client/src/api/`. Components MUST NOT call `fetch` directly. |
| R-8 | JSON field names are camelCase. Database column names are snake_case. Repositories perform the mapping. |
| R-9 | A change to the HTTP interface MUST update `API.md` in the same pull request as the code. |
| R-10 | Shared code in `server/src/shared/` MUST be feature-neutral. Feature logic belongs in a module. |

---

## 6. Modules and ownership

| Module | Responsibility | Owner |
|---|---|---|
| `auth` | Registration, login, logout, sessions, password hashing, CSRF token issue | Backend A (TBD) |
| `groups` | Group lifecycle, search, membership, dashboard query | Backend B (TBD) |
| `announcements` | Notice board | Backend B (TBD) |
| `shared/middleware` | Authentication guard, CSRF check, rate limiting, error handling | Backend A (TBD) |
| `db` | Connection, migrations | Backend A and B jointly |
| `client` | All user interface and `client/src/api/` | Frontend (TBD) |

Approval rules:
- A pull request is approved by the owner of each area it modifies.
- Changes to `db/`, `shared/` or any rule in section 5 require approval from both backend owners.
- Changes to `API.md` require approval from the owning backend and a frontend contributor.

---

## 7. Data architecture

### 7.1 Conceptual model

```
users 1 ---- * sessions
users 1 ---- * study_groups        (as leader)
users * ---- * study_groups        (through group_members)
study_groups 1 ---- * announcements
users 1 ---- * announcements       (as author)
```

### 7.2 Schema (Release 1)

```sql
users(
  id INTEGER PK, full_name TEXT, email TEXT UNIQUE COLLATE NOCASE,
  programme TEXT NULL, password_hash TEXT, created_at TEXT)

sessions(
  token_hash TEXT PK, user_id -> users ON DELETE CASCADE, csrf_token TEXT,
  created_at TEXT, last_seen_at TEXT, expires_at TEXT)

study_groups(
  id INTEGER PK, course TEXT, topic TEXT, meets_at TEXT, location TEXT,
  max_members INTEGER CHECK (max_members >= 2), leader_id -> users,
  created_at TEXT, updated_at TEXT)

group_members(
  group_id -> study_groups ON DELETE CASCADE, user_id -> users ON DELETE CASCADE,
  joined_at TEXT, PRIMARY KEY (group_id, user_id))

announcements(
  id INTEGER PK, group_id -> study_groups ON DELETE CASCADE,
  author_id -> users, body TEXT, created_at TEXT)
```

Indexes: `study_groups(meets_at)`, `group_members(user_id)`, `announcements(group_id, created_at)`.

### 7.3 Data conventions

| ID | Requirement |
|---|---|
| DATA-1 | Timestamps are stored as ISO 8601 UTC text with a trailing `Z`. |
| DATA-2 | Identifiers are integers. |
| DATA-3 | `PRAGMA foreign_keys = ON` MUST be applied on every connection. |
| DATA-4 | Email addresses are stored lowercase. |

### 7.4 Migrations

| ID | Requirement |
|---|---|
| MIG-1 | Schema changes are made only through numbered SQL files in `server/src/db/migrations/`, applied in order and recorded in a `schema_migrations` table. |
| MIG-2 | A migration that has been merged to `main` MUST NOT be edited. A correction is a new migration. |
| MIG-3 | A pull request contains at most one migration file. |
| MIG-4 | Migrations run automatically at server start. A fresh clone MUST reach the current schema with no manual step. |
| MIG-5 | When two pull requests use the same number, the later merge renumbers its file. |

---

## 8. Domain rules

Domain invariants are enforced in the service layer (R-3) and are covered by tests (section 12).

| ID | Invariant |
|---|---|
| INV-1 | Email addresses are unique, compared case-insensitively. |
| INV-2 | The creator of a group is its leader and is automatically a member. The leader counts toward `maxMembers`. |
| INV-3 | A user MAY join a group only if the group is not full, the user is not already a member, and `meetsAt` is in the future. |
| INV-4 | Joining executes as a single transaction that counts members, checks capacity and inserts the membership. |
| INV-5 | The leader MUST NOT leave their own group. The leader MAY delete it. |
| INV-6 | Only the leader MAY update or delete a group, or create or delete its announcements. |
| INV-7 | `maxMembers` MUST NOT be lowered below the current member count. |
| INV-8 | Any authenticated user MAY view a group's course, topic, time, location, leader name and member count. Only members MAY view the member list and announcements. |
| INV-9 | Search results exclude groups whose meeting time has passed unless explicitly requested. |
| INV-10 | Deleting a group deletes its memberships and announcements. |

---

## 9. Security architecture

### 9.1 Authentication and sessions
Reference: OWASP Session Management Cheat Sheet.

| ID | Requirement |
|---|---|
| SEC-1 | Passwords are hashed with argon2id using library defaults. Length is 10 to 128 characters. No composition rules apply. Hashes MUST NOT be logged or returned. |
| SEC-2 | Sessions are stored server-side in the `sessions` table. The cookie carries only a random token of at least 128 bits. The table stores a hash of the token, never the token. |
| SEC-3 | The session cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, has no `Domain` attribute, and is `Secure` in production. Its name is `__Host-sid` in production and `sid` in development. It is a session cookie with no `Max-Age`. |
| SEC-4 | A new session is issued at login. The previous session identifier is discarded. |
| SEC-5 | Logout deletes the session on the server and clears the cookie. |
| SEC-6 | Idle timeout and absolute timeout are enforced on the server. Values: 30 minutes idle, 8 hours absolute (AD-11). |
| SEC-7 | Session tokens MUST NOT be stored in `localStorage` or `sessionStorage`. |

### 9.2 Request integrity
Reference: OWASP Cross-Site Request Forgery Prevention Cheat Sheet.

| ID | Requirement |
|---|---|
| SEC-8 | No `GET` request changes state. |
| SEC-9 | Every `POST`, `PATCH` and `DELETE` request MUST carry header `X-CSRF-Token` equal to the token stored in the session. Register and login are exempt because no session exists yet. They remain protected by SEC-10 (AD-12). |
| SEC-10 | Every state-changing request MUST carry an `Origin` header matching the application origin. |
| SEC-11 | CORS is not enabled. |

### 9.3 Input, output and abuse
| ID | Requirement |
|---|---|
| SEC-12 | All request bodies, query parameters and path parameters are validated with zod. Unknown fields are rejected. |
| SEC-13 | SQL statements are parameterised. The characters `%` and `_` are escaped in search terms used with `LIKE`. |
| SEC-14 | Fields are selected explicitly. A request body MUST NOT be spread into a query or object. |
| SEC-15 | Login is limited to 10 attempts per 15 minutes per IP address and email. Registration is limited to 30 per hour per IP address by default, and the value is configurable (AD-13). |
| SEC-16 | Login returns the same response for an unknown email and a wrong password. For an unknown email the server performs a dummy hash comparison so that response time does not reveal account existence. |
| SEC-17 | `helmet` defaults are applied. JSON bodies are limited to 100 KB. |
| SEC-18 | Announcements are plain text. The client renders them with React's default escaping. `dangerouslySetInnerHTML` MUST NOT be used. |
| SEC-19 | Logs MUST NOT contain passwords, session tokens or full request bodies. |
| SEC-20 | When deployed behind a proxy, `trust proxy` is configured explicitly. |

### 9.4 Privacy
Member names and announcements are visible only to members (INV-8). The application stores no telephone numbers, home addresses or government identifiers.

---

## 10. Cross-cutting conventions

| Concern | Convention |
|---|---|
| Errors | Services throw `AppError` with a code from the registry in `API.md`. A single error handler converts it to the HTTP response. Unexpected errors return `INTERNAL` with no detail. |
| Configuration | Read once in `config.js` from environment variables and validated at start-up. The process MUST exit if a required value is missing. `.env` files are never committed. |
| Time | Stored and transmitted in UTC. Converted to local time only in the browser. |
| Logging | Structured, one line per request, without sensitive data (SEC-19). |
| API naming | Plural nouns, lowercase, kebab-case if multi-word. |

---

## 11. Persistence constraints (SQLite)

| ID | Constraint |
|---|---|
| DB-1 | The database runs in WAL mode with a `busy_timeout` configured. |
| DB-2 | SQLite permits one writer at a time. Write transactions MUST be short and MUST NOT wait on network calls. |
| DB-3 | Exactly one server process opens the database file. The file MUST be on a local disk, not a network share. |
| DB-4 | The deployment environment MUST provide persistent storage for the database file (see OD-3). |
| DB-5 | Backups use the SQLite backup mechanism, not a plain copy of a live file. |
| DB-6 | Ghana observes UTC+0 all year, so time zone defects are invisible on local machines. The test suite MUST be run at least once with `TZ=America/New_York`. |

---

## 12. Testing strategy

| ID | Requirement |
|---|---|
| TEST-1 | Tests use `node:test`. Each test builds its own `:memory:` database. |
| TEST-2 | Every endpoint has a success test and a validation-failure test. Where applicable it also has an unauthenticated test and a forbidden test. |
| TEST-3 | The following scenarios MUST be covered: joining a full group, joining twice, joining a past group, leader attempting to leave, non-leader modifying a group, non-member reading announcements, missing or invalid CSRF token. |
| TEST-4 | A pull request that changes behaviour includes tests for that behaviour. |

---

## 13. Architecture decisions

| ID | Decision | Rationale | Alternatives considered |
|---|---|---|---|
| AD-1 | JavaScript for client and server | Team familiarity, lowest setup cost | TypeScript |
| AD-2 | Express 5 on Node.js | Team familiarity, large ecosystem, matches Design Document | Fastify, NestJS |
| AD-3 | SQLite via better-sqlite3 | No database server to install, full SQL, adequate for scale, portable to PostgreSQL | PostgreSQL, JSON Server |
| AD-4 | Server-side cookie sessions | Immediate revocation, token not readable by scripts, simple logout | JWT in headers |
| AD-5 | Single repository with npm workspaces | One clone, one install, shared tooling | Separate repositories |
| AD-6 | Single origin, no CORS | Removes a class of misconfiguration and simplifies cookies | Separate API origin |
| AD-7 | Backend work divided by feature area | Minimises file overlap between contributors | Division by layer |
| AD-8 | Release 1 limited to core features | Fits the timeline, matches the wireframes | Files, approvals, notifications |
| AD-9 | One meeting time per group | Matches the simplest reading of the wireframes. Recurrence needs a `sessions` table | Recurring sessions (see OD-2) |
| AD-10 | Registration is restricted to the student email domain, without verification. Resolves OD-1 | Limits casual sign-ups without a mail service. A person can still enter an address that is not theirs, and `EMAIL_TAKEN` reveals that an address is registered. Both are accepted for Release 1 | Open registration, email verification |
| AD-11 | Sessions end after 30 minutes idle or 8 hours in total. Resolves OD-4 | Limits exposure on shared computers | Longer sessions |
| AD-12 | Register and login need no CSRF token but MUST pass the `Origin` check | The token is stored in the session, which does not exist yet | Pre-session tokens |
| AD-13 | 30 registrations per hour per IP address | A class on campus Wi-Fi can share one address. The earlier limit of 5 would block it | 5 per hour |

---

## 14. Open decisions

| ID | Question | Options | Impact if unresolved | Decide by |
|---|---|---|---|---|
| OD-2 | Is a group a single meeting or a recurring schedule? | (a) Single meeting (AD-9). (b) Recurring, which adds a `sessions` table | Changes the schema and the dashboard query | Before the first migration |
| OD-3 | Where does the demonstration environment run, and how does the database file persist? | Local machine, or hosted with a persistent volume | Determines DB-4 and cookie `Secure` handling | Before integration testing |
| OD-5 | Controls for safety of in-person meetings | None in Release 1, or add report and block | Product and privacy risk | Before release |

Each decision is recorded in section 13 once resolved, and the corresponding rows here are closed.

---

## 15. Prior art

One comparable product was reviewed in detail. A wider search returned further student-built and app-store study-group tools that were not examined.

**Akknoledge (University of Illinois Chicago).** Free, campus-only platform for forming study groups.
- Access limited to students with a verified university email.
- Search by course, time and location. Groups can be created by students and may be private.
- Calendar integration, share links and QR codes. Required academic-integrity agreement.
- Reported results: about 750 students and 90 groups in its first term. The satisfaction figure published in the source is the founders' own survey and is not independently verified. Growth was attributed mainly to in-class demonstrations and campus partnerships.

Implications recorded for this project: verified identity (AD-10) and search by course, time and location are central. Private groups and share links are the most likely next features and are in the backlog. Adoption depends on distribution as much as on software.

---

## 16. Change management

| ID | Rule |
|---|---|
| CM-1 | All changes reach `main` through a pull request with at least one approval under section 6. |
| CM-2 | A pull request that alters the HTTP interface updates `API.md` (R-9). A pull request that alters the schema adds one migration (MIG-3). |
| CM-3 | A change to sections 5, 8, 9 or 11 of this document requires approval from both backend owners and is recorded in the revision history. |
| CM-4 | Decisions are added to section 13 with a new identifier. Superseded decisions are marked, not deleted. |

### Revision history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-22 | Initial draft |
| 0.2 | 2026-12-28 | Resolve OD-1 and OD-4. Clarify SEC-9 for register and login. Raise the registration limit in SEC-15 |

---

## 17. References

- OWASP, Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP, Cross-Site Request Forgery Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
- UIC Today, students launch free online platform to connect study groups: https://today.uic.edu/students-launch-free-online-platform-to-connect-study-buddies/
- SQLite, Write-Ahead Logging: https://sqlite.org/wal.html
- IETF RFC 2119, Key words for use in RFCs
