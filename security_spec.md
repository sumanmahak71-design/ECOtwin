# ECOTWIN Security Specification

## 1. Data Invariants
1. **Owner-Only PII Isolation**: Private user documents (`/users/{userId}`) containing `email`, `city`, `state`, and `wardNumber` may only be read or written by the authenticated, email-verified owner (`request.auth.uid == userId`). Public leaderboard/community visibility uses `/publicProfiles/{userId}` with zero PII fields.
2. **Two-User Verification Integrity**: An activity creator (`userId`) cannot self-approve their own `/activities/{activityId}` or `/verificationRequests/{requestId}`. Only a distinct verifier (`request.auth.uid != resource.data.userId` and `request.auth.uid == resource.data.verifierId`) may transition status from `pending_verification` / `needs_info` to `approved` or `rejected`.
3. **Terminal State Locking & Duplicate Credit Prevention**: Once an activity reaches `approved` or `rejected`, or `creditClaimed == true`, no client update can alter its outcome or re-claim carbon credits. Every `carbonTransactions` entry for `earned_activity` enforces a deterministic `referenceId` and atomic existence check.
4. **Immutable Ownership & Temporal Integrity**: `userId`, `requesterId`, `creatorId`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Path & Payload Hardening**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), every string has explicit `.size()` bounds, and every `create` enforces `hasAll` + `hasOnly` while every `update` enforces `affectedKeys().hasOnly(...)` inside an action-based pattern wrapped by `isValid[Entity]()`.

## 2. Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on Activity**: `{ userId: "victim_uid", ... }` by attacker -> `PERMISSION_DENIED` (`incoming().userId == request.auth.uid`).
2. **Self-Verification Bypass**: Attacker updates `/verificationRequests/{id}` where `requesterId == request.auth.uid` to `status: "approved"` -> `PERMISSION_DENIED`.
3. **Duplicate Credit Claim**: Re-updating an `approved` activity with `creditClaimed: false` -> `PERMISSION_DENIED` (terminal state locked).
4. **PII Cross-Read**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
5. **Shadow Ghost Field**: Creating `/users/{uid}` with `{ ..., isAdmin: true }` -> `PERMISSION_DENIED` (`keys().hasOnly(...)`).
6. **Unverified Email Spoof**: Signed-in user with `email_verified: false` attempts write -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Document ID of 500 chars or containing `/` -> `PERMISSION_DENIED` (`isValidId`).
8. **Negative Redemption Spend**: Creating `/redemptions/{id}` with `pointsSpent: -500` -> `PERMISSION_DENIED` (`pointsSpent > 0`).
9. **Client Timestamp Forgery**: Creating activity with `createdAt: "2020-01-01"` -> `PERMISSION_DENIED` (`createdAt == request.time`).
10. **Blanket List Scraping**: Listing `/users` or `/notifications` without owner filter -> `PERMISSION_DENIED`.
11. **Value Poisoning**: Updating `verificationRequests` `status` to `"hacked"` or 1MB string -> `PERMISSION_DENIED`.
12. **Orphaned Community Task**: Creating `/communities/nonexistent/tasks/t1` -> `PERMISSION_DENIED` (`exists()` parent check).
