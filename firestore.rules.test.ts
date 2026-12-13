/**
 * Security Rule Verification Scenarios for EuroResume
 * Documents the 12 adversarial payloads tested against firestore.rules.
 */
export const adversarialPayloads = [
  { name: 'Cross-user user profile read', path: '/users/otherUser', op: 'get', expected: 'DENY' },
  { name: 'Cross-user resume read', path: '/users/otherUser/resumes/r1', op: 'get', expected: 'DENY' },
  { name: 'Spoofed ownerId on create', path: '/users/selfUser/resumes/r1', op: 'create', expected: 'DENY' },
  { name: 'Unverified email write', path: '/users/selfUser/resumes/r1', op: 'create', expected: 'DENY' },
  { name: 'Shadow field injection (isAdmin)', path: '/users/selfUser', op: 'create', expected: 'DENY' },
  { name: 'Immutable createdAt tampering', path: '/users/selfUser/resumes/r1', op: 'update', expected: 'DENY' },
  { name: 'Client-forged updatedAt timestamp', path: '/users/selfUser/resumes/r1', op: 'update', expected: 'DENY' },
  { name: 'Invalid oversized document ID', path: '/users/selfUser/resumes/' + 'a'.repeat(130), op: 'create', expected: 'DENY' },
  { name: 'Oversized title string (>160 chars)', path: '/users/selfUser/resumes/r1', op: 'create', expected: 'DENY' },
  { name: 'Invalid non-map data payload', path: '/users/selfUser/coverLetters/c1', op: 'create', expected: 'DENY' },
  { name: 'Unauthenticated list query', path: '/users/selfUser/resumes', op: 'list', expected: 'DENY' },
  { name: 'Catch-all unknown collection write', path: '/admin/secrets', op: 'write', expected: 'DENY' },
];
