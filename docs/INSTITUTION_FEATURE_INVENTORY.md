# Institutional / Teams Feature Inventory (CodeOrbit Institution Tier)

**Reference Platform:** `https://programiz.pro/for-educators` and `https://programiz.pro/about`  
**Classification:** `INSTITUTION` (strictly isolated from individual `FREE` / `PRO` subscriptions).

---

## D1. Organization & Team Management
- **Reference URL:** `https://programiz.pro/for-educators`
- **Observed Behavior:** Universities, bootcamps, and companies can onboard cohorts/teams with separate seat licenses, pilot programs (e.g., 30-day pilot), and centralized administration.
- **Required Pages:** `/institution`, `/institution/[orgSlug]/settings`, `/institution/[orgSlug]/members`
- **Required Frontend Components:** `OrgDashboard`, `MemberInviteModal`, `SeatLicenseMeter`, `RoleBadge`.
- **Backend Requirements:** Organization-scoped RBAC (`ORG_ADMIN`, `INSTRUCTOR`, `STUDENT`), invite token workflow, seat-allocation enforcement.
- **Database Requirements:** `organizations`, `organization_members`, `organization_invitations`, `organization_licenses`.

## D2. Role-Based Access Control (Admin, Instructor, Student)
- **Classification:** `INSTITUTION`
- **Observed Behavior:** Distinct permissions for organization admins (billing, licenses, member management), instructors (classrooms, assignments, grading, analytics), and students (enrolled classrooms, assigned courses/projects, submissions).
- **Backend Requirements:** Server-side middleware validating `orgId` + `role` on every institutional endpoint; institutional permissions never bleed into individual `subscriptions`.

## D3. Classroom Management & Course Assignments
- **Reference URL:** `https://programiz.pro/for-educators`
- **Observed Behavior:** Instructors create classrooms/cohorts, assign courses or learning paths, distribute starter code + instructions via persistent shareable Playgrounds (1-link clone/edit/submit), and support Replit ZIP import/migration.
- **Required Pages:** `/institution/[orgSlug]/classrooms`, `/institution/[orgSlug]/classrooms/[classId]`, `/institution/[orgSlug]/assignments/[assignmentId]`
- **Required Frontend Components:** `ClassroomList`, `AssignmentBuilder`, `StarterCodeUploader`, `ReplitZipImporter`, `StudentSubmissionViewer`.
- **Database Requirements:** `classrooms`, `classroom_enrollments`, `assignments`, `assignment_submissions`.

## D4. Student Progress, Assessment Results & Institutional Reports
- **Classification:** `INSTITUTION`
- **Observed Behavior:** Instructors view per-student and cohort-wide progress, assessment scores, challenge completions, and exportable CSV/JSON reports.
- **Required Pages:** `/institution/[orgSlug]/analytics`, `/institution/[orgSlug]/reports`
- **Database Requirements:** `assignment_submissions`, `quiz_attempts`, `lesson_progress`, `audit_logs`.

## D5. LMS Integration Architecture
- **Reference URL:** `https://programiz.pro/for-educators` (mentions Canvas, Blackboard, Moodle)
- **Classification:** `INSTITUTION`
- **Observed Behavior:** Architecture prepared for LTI 1.3 / OAuth2 / Webhook grade-passback and roster sync with external LMS platforms (Canvas, Blackboard, Moodle) without hardcoding vendor secrets.
- **Backend Requirements:** `LmsIntegrationAdapter` interface, LTI launch & grade-passback endpoints (stubbed/documented cleanly until institution configures credentials).
- **Database Requirements:** `lms_integrations`, `lms_grade_sync_logs`.
