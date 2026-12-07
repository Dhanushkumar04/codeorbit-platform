# Phase 14 Setup & Production Considerations

## Local Development Setup
- No Docker, WSL, or external database server required; uses Node.js 22 `node:sqlite` (`apps/web/data/phase14.db`).
- Run `npm run dev` (or `npm run build; npm run start`) from `D:\Orbit`.
- Anonymous Phase 1–13 owner-cookie workflows remain separate from authenticated Phase 14 accounts.

## Production Considerations & Limitations
- **Database:** Local SQLite is single-node; horizontally scaled multi-instance deployments require PostgreSQL or managed distributed SQLite.
- **Email Delivery:** No SMTP/email provider is configured; password reset and invitation tokens operate via documented development-only boundaries (`devResetToken` / `devInvitationToken`, omitted when `NODE_ENV=production`).
- **PRO Entitlements:** Organization membership does not automatically unlock individual Phase 10 PRO content.
