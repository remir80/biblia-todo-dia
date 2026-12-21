# Security Spec — A Bíblia Todo Dia

## Data Invariants
1. Every document under `/users/{userId}`, `/users/{userId}/plans/{planId}`, and `/users/{userId}/notes/{noteId}` belongs strictly to the authenticated user whose `request.auth.uid == userId`.
2. Writes require `request.auth != null`, `request.auth.token.email_verified == true`, and matching `userId`.
3. `userId`, `planId` (on plan docs), and `createdAt` (on user/note docs) are immutable after creation.
4. `createdAt` and `updatedAt` must equal `request.time`.
5. No PII (email, phone, address) is stored in Firestore documents; only Firebase Auth UID is stored.
6. All string lengths, array sizes, map sizes, enum values, and document IDs are strictly validated.
7. Default-deny catch-all closes every other path.

## Dirty Dozen Adversarial Payloads
1. **Unauthenticated read/write** to `/users/u1/notes/n1` → `PERMISSION_DENIED`.
2. **Cross-user read** of `/users/u2/notes/n1` by `u1` → `PERMISSION_DENIED`.
3. **Cross-user write** setting `userId: "u2"` inside `/users/u1/notes/n1` → `PERMISSION_DENIED`.
4. **Unverified email write** (`email_verified: false`) → `PERMISSION_DENIED`.
5. **Shadow field injection** (`isAdmin: true` on `UserSettings` or `ReadingNote`) → `PERMISSION_DENIED`.
6. **Oversized note content** (`content.length === 10001`) → `PERMISSION_DENIED`.
7. **Empty note content** (`content: ""`) → `PERMISSION_DENIED`.
8. **Invalid dateKey format** (`dateKey: "21/12/2026"`) → `PERMISSION_DENIED`.
9. **Client-forged timestamp** (`updatedAt` != `request.time`) → `PERMISSION_DENIED`.
10. **Immutable field tampering** (changing `userId` or `createdAt` on update) → `PERMISSION_DENIED`.
11. **Invalid planId enum** (`activePlanId: "fake-plan"`) → `PERMISSION_DENIED`.
12. **Poisoned document ID** (`noteId` with spaces, slashes, or >128 chars) → `PERMISSION_DENIED`.
