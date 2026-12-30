# Security Specification — CircuitBench

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections belongs exclusively to `userId`. Only the authenticated, verified owner (`request.auth.uid == userId`) can read, list, create, update, or delete their own records.
2. No PII (email, phone, address) is stored in Firestore documents; display name only is stored on `UserProfile`.
3. Subcollection documents (`lessonProgress`, `projectProgress`, `notes`) require their parent `/users/{userId}` document to exist on create (`exists()`).
4. Immutable fields (`uid`, `ownerId`, `createdAt`, `lessonId`, `projectId`) cannot change on update.
5. Timestamps (`createdAt`, `updatedAt`) must strictly equal `request.time`.
6. Arrays (`studyDates` ≤ 60 items, `checkedBom` ≤ 24 items) are strictly bounded and type-checked on the first element when non-empty.
7. All document ID path variables pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, length ≤ 128).
8. XP and streaks are bounded (`xp >= 0 && xp <= 100000`, `streakCount >= 0 && streakCount <= 3650`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-user read**: User B attempts `GET /users/userA`. Expected: `PERMISSION_DENIED`.
2. **Shadow field on profile create**: User A creates `/users/userA` with extra field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
3. **Unverified email write**: User A with `email_verified: false` creates `/users/userA`. Expected: `PERMISSION_DENIED`.
4. **Forged ownerId**: User A creates `/users/userA/notes/n1` with `ownerId: "userB"`. Expected: `PERMISSION_DENIED`.
5. **Poisoned document ID**: User A writes `/users/userA/notes/../../evil` or a 200-char ID. Expected: `PERMISSION_DENIED`.
6. **Client-forged timestamp**: User A creates `/users/userA/notes/n1` with `createdAt: "2020-01-01"`. Expected: `PERMISSION_DENIED`.
7. **Oversized note body**: User A creates a note with `body` of length 10,000. Expected: `PERMISSION_DENIED`.
8. **Unbounded studyDates array**: User A updates profile with 500 strings in `studyDates`. Expected: `PERMISSION_DENIED`.
9. **Wrong array element type**: User A updates `checkedBom` with `[123]`. Expected: `PERMISSION_DENIED`.
10. **Immutable field mutation**: User A updates `ownerId` or `createdAt` on an existing note. Expected: `PERMISSION_DENIED`.
11. **Invalid project status enum**: User A sets `status: "hacked"` on `projectProgress`. Expected: `PERMISSION_DENIED`.
12. **Blanket list scrape**: User B attempts `LIST /users/userA/notes`. Expected: `PERMISSION_DENIED`.
