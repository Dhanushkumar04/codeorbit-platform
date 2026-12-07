# Institutional Analytics & CSV Export

## Analytics Endpoints
- `GET /api/institutions/[slug]/analytics`: Organization-scoped counts (`classrooms`, `students`, `assignments`, `submissions`, `graded`), gated by `analytics.read.organization`.
- `GET /api/classrooms/[classroomId]/analytics`: Classroom-scoped `enrolledStudents`, `publishedAssignments`, `totalSubmissions`, `pendingReviews`, `gradedCount`, and `averageScore`, gated by `analytics.read.class`.

## CSV Grade Export (`GET /api/classrooms/[classroomId]/export`)
- Gated by `analytics.export` and `requireClassroomAccess(..., { requireStaff: true })`.
- `escapeCsvCell()` protects against spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`) by prefixing with `'` and applies RFC-4180 quoting.
