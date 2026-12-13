# EuroResume Security Specification

## 1. Data Invariants
- Users may only read, create, update, or delete their own `/users/{userId}` profile and subcollections (`/resumes/{resumeId}`, `/coverLetters/{letterId}`).
- `ownerId` must always equal `request.auth.uid` and the path `{userId}` must equal `request.auth.uid`.
- All write operations require `request.auth != null` and `request.auth.token.email_verified == true`.
- `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on creation and update.
- All document IDs (`userId`, `resumeId`, `letterId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.

## 2. Adversarial Payloads Covered
1. Cross-user read on `/users/otherUid` -> DENIED.
2. Cross-user read on `/users/otherUid/resumes/cv1` -> DENIED.
3. Cross-user write with spoofed `ownerId` -> DENIED.
4. Unverified email user writing a CV -> DENIED.
5. Shadow field injection (`isAdmin: true`, `plan: "pro"`) on user profile or CV -> DENIED by `keys().hasOnly(...)`.
6. Modifying `createdAt` or `ownerId` on update -> DENIED.
7. Client-forged `updatedAt` timestamp not equal to `request.time` -> DENIED.
8. Oversized document ID (>128 chars) or invalid characters -> DENIED by `isValidId()`.
9. Oversized `title` (>160 chars) -> DENIED.
10. Invalid `data` type (string instead of map) -> DENIED.
11. Unauthenticated list query on `/users/{userId}/resumes` -> DENIED.
12. Root catch-all read/write on unknown collection `/admin/secrets` -> DENIED.
