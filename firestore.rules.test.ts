/**
 * Security Rule Adversarial Verification Spec for ECOTWIN
 * Documents the 12 Dirty Dozen payloads validated against firestore.rules.
 */
export const dirtyDozenSecurityCases = [
  {
    name: 'Identity Spoofing on Activity',
    collection: 'activities',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().userId must equal request.auth.uid',
  },
  {
    name: 'Self-Verification Bypass',
    collection: 'verificationRequests',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'request.auth.uid must equal existing().verifierId and differ from requesterId',
  },
  {
    name: 'Duplicate Credit Claim',
    collection: 'activities',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'existing().creditClaimed == false and terminal status lock prevents re-claiming',
  },
  {
    name: 'PII Cross-Read on Users',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'isOwner(userId) blocks non-owners from reading private PII',
  },
  {
    name: 'Shadow Ghost Field Injection',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'keys().hasOnly(...) rejects unwhitelisted fields',
  },
  {
    name: 'Unverified Email Spoof',
    collection: 'activities',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isSignedIn() enforces request.auth.token.email_verified == true',
  },
  {
    name: 'Path ID Poisoning',
    collection: 'activities',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId enforces <= 128 chars and ^[a-zA-Z0-9_\\-]+$',
  },
  {
    name: 'Negative Redemption Spend',
    collection: 'redemptions',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'pointsSpent > 0 enforced in isValidRedemption',
  },
  {
    name: 'Client Timestamp Forgery',
    collection: 'activities',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'createdAt == request.time enforced',
  },
  {
    name: 'Blanket List Scraping',
    collection: 'notifications',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list requires existing().userId == request.auth.uid',
  },
  {
    name: 'Value Poisoning Status',
    collection: 'verificationRequests',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'status enum check in isValidVerificationRequest rejects arbitrary values',
  },
  {
    name: 'Orphaned Community Task',
    collection: 'communities/nonexistent/tasks',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'exists() checks parent community existence',
  },
];
