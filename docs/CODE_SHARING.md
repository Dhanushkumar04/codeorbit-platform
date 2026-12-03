# Code Sharing Workflow (Phase 5)

- **Share URL Format:** `/playground/web/project/{projectId}`
- **Saving & Sharing:** Clicking **Save** (`POST /api/projects`) or **Share** persists the project to SQLite and copies the shareable URL. Owners can update their saved project (`PUT /api/projects/[id]`) or toggle visibility (`PUBLIC_READONLY` ↔ `PRIVATE`).
- **Read-Only Shared View:** Non-owners opening a `PUBLIC_READONLY` link see the full project and live preview in read-only mode, with a **Fork to Edit** action to copy it into their own workspace.
- **Anonymous Ownership Limitation:** Because user accounts/auth are deferred to a later phase, ownership is bound to the browser's `codeorbit_owner_token` HTTP-only cookie; clearing cookies or switching browsers treats the user as a non-owner (requiring Fork to Edit).
