# Verifiable Certificates & PDF Generation System

## Eligibility & Issuance (`apps/web/src/lib/certificates/certificateService.ts`)

Certificates are issued only after server-side verification against persisted completions:

1. **Course Completion (`COURSE_COMPLETION`):** All lessons completed in a published Phase 10 course (`16/16`).
2. **Learning Path Completion (`PATH_COMPLETION`):** All courses completed in a published Phase 10 path; paths containing upcoming curriculum-preview courses remain locked with explicit explanation.
3. **Guided Project Completion (`PROJECT_COMPLETION`):** Guided project status is `COMPLETED` with verified submission and milestones.
4. **Assessment Mastery (`ASSESSMENT_MASTERY`):** Submitted Phase 11 assessment attempt with `passed = true`.

- Duplicate issuance for the same `(owner_token, certificate_type, target_id)` returns the existing active certificate (`alreadyExisted: true`).
- Recipient display names are validated with Zod (`2–80` characters) and paired with an explicit non-accreditation disclaimer: *"The recipient name is user-provided and reflects completion of an independent CodeOrbit learning activity, not an accredited academic degree or verified legal identity."*

## PDF & QR Generation (`pdfGenerator.ts` & `qrMatrix.ts`)

- `generateCertificatePdfBuffer()` builds a valid A4 Landscape PDF 1.4 (`842 × 595 pt`) in pure TypeScript with zero native or external binary dependencies (`%PDF-1.4` header, `%%EOF` trailer, Helvetica/Courier typography, border framing, recipient name, achievement title, completion/issue dates, verification code, verification URL, and non-accreditation disclaimer).
- `generateQrMatrix(verificationUrl)` encodes the verification URL into a deterministic 29×29 Version 3 QR matrix with finder patterns, timing patterns, alignment pattern, and deterministic data modules, rendered directly as PDF vector rectangles.

## Public Verification & Revocation

- Public verification route `/certificates/verify/[verificationCode]` and `GET /api/certificates/verify/[verificationCode]` require no authentication and return `VALID`, `REVOKED`, or `INVALID` status.
- Owner-scoped endpoints (`GET /api/certificates/[certificateId]`, `GET /api/certificates/[certificateId]/download`, `DELETE /api/certificates/[certificateId]`) enforce `owner_token` matching and return `403` for non-owners.

## UI & API Routes

- **Pages:** `/certificates`, `/certificates/[certificateId]`, `/certificates/verify/[verificationCode]`
- **API Routes:**
  - `GET /api/certificates`
  - `GET /api/certificates/eligibility`
  - `POST /api/certificates/issue`
  - `GET /api/certificates/[certificateId]`
  - `DELETE /api/certificates/[certificateId]` (revoke)
  - `GET /api/certificates/[certificateId]/download` (`application/pdf`)
  - `GET /api/certificates/verify/[verificationCode]`
