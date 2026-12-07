# Authentication Architecture (`apps/web/src/lib/auth/authService.ts`)

## Password Hashing & Session Security

- **Password Hashing:** Node.js 22 `crypto.scryptSync` (`N=16384, r=8, p=1`, 16-byte random salt) verified with `crypto.timingSafeEqual`.
- **Sessions:** 256-bit random opaque tokens (`crypto.randomBytes(32).toString('base64url')`), SHA-256 hashed in `auth_sessions`, stored in `codeorbit_session` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production, 7-day TTL).
- **Rate Limiting:** `auth_rate_limits` enforces 15-minute sliding windows on registration, login, and classroom join-code attempts.
- **Password Recovery:** `auth_password_resets` stores single-use SHA-256 hashed reset tokens with 30-minute expiration; password change/reset invalidates all active sessions.
- **Super-Admin Bootstrap:** `bootstrapSuperAdmin()` is server/CLI-only; public registration always assigns `platformRole = 'USER'`.

## Routes & APIs

- **Pages:** `/auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `/account`, `/account/security`
- **APIs:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/change-password`, `/api/auth/forgot-password`, `/api/auth/reset-password`
