# Feature Entitlement Matrix (Backend-Enforced)

All entitlements MUST be evaluated server-side by `EntitlementService.check(userId, featureKey, context)` before returning protected data or executing privileged actions. Frontend UI checks are strictly for UX (showing upgrade prompts), never security.

| Feature Key | FREE | FREE_TRIAL | PRO | INSTITUTION | Enforcement Rule |
|---|---|---|---|---|---|
| `tutorials.read` | Allow | Allow | Allow | Allow | Public route |
| `references.read` | Allow | Allow | Allow | Allow | Public route |
| `examples.read` | Allow | Allow | Allow | Allow | Public route |
| `compiler.execute.single` | Allow (rate-limited) | Allow | Allow (higher quota) | Allow (higher quota) | Per-IP / per-user rate limit |
| `compiler.snippet.save` | Auth Required (max 20) | Allow | Allow (unlimited) | Allow (unlimited) | `session.userId` required |
| `visualizer.trace.basic` | Allow (rate-limited) | Allow | Allow | Allow | Public route, CPU/step cap |
| `visualizer.trace.advanced` | Deny (403) | Allow | Allow | Allow | Server checks active PRO/Trial/Org |
| `courses.catalog.read` | Allow | Allow | Allow | Allow | Public metadata |
| `courses.lesson.preview` | Allow (Lesson 1) | Allow | Allow | Allow | `lesson.isFreePreview` check |
| `courses.lesson.full` | Deny (403) | Allow | Allow | Allow (if org licensed) | Active `PRO` / `FREE_TRIAL` / `INSTITUTION` |
| `paths.enroll` | Preview only | Allow | Allow | Allow | Entitlement check on enrollment |
| `playground.project.persist` | Deny (401/403) | Allow | Allow | Allow | Matches observed `401` on `programiz.pro/ide` |
| `challenges.submit.free` | Allow (marked `isFree`) | Allow | Allow | Allow | `challenge.isFree \|\| hasPro` |
| `challenges.submit.pro` | Deny (403) | Allow | Allow | Allow | Active `PRO` / `FREE_TRIAL` / `INSTITUTION` |
| `assessments.submit` | Deny (403) | Allow | Allow | Allow | Active `PRO` / `FREE_TRIAL` / `INSTITUTION` |
| `projects.guided.access` | Deny (403) | Allow | Allow | Allow | Active `PRO` / `FREE_TRIAL` / `INSTITUTION` |
| `ai.sensai.assist` | Allow (5/day quota) | Allow (25/day) | Allow (unlimited/fair-use) | Allow (org quota) | `ai_usage` daily counter check |
| `ai.lab.access` | Deny (403) | Allow (preview) | Allow | Allow | Active `PRO` / `INSTITUTION` |
| `certificates.generate` | Deny (403) | Deny (403) | Allow (if criteria met) | Allow (if criteria met) | Requires paid `PRO`/`INSTITUTION` + 100% completion |
| `certificates.download` | Allow (if previously earned) | Allow (if previously earned) | Allow | Allow | Historical earned certs remain downloadable |
| `institution.org.manage` | Deny (403) | Deny (403) | Deny (403) | Allow (`ORG_ADMIN`) | Strict `organization_members` role check |
| `institution.classroom.teach` | Deny (403) | Deny (403) | Deny (403) | Allow (`INSTRUCTOR`/`ORG_ADMIN`) | Classroom ownership + org role check |
| `admin.panel.access` | Deny (403) | Deny (403) | Deny (403) | Deny (403) | Global `users.role === 'ADMIN'` only |
