/**
 * Mock Authentication Credentials
 * Maps advisor emails to passwords for demo authentication
 *
 * In production, this would be replaced with a real auth system
 * (OAuth, JWT, database-backed auth, etc.)
 */

export interface UserCredential {
  email: string;
  password: string;
  advisorId: string;
}

// Risely team credentials for SDK demo
// All team members have access to all students
export const mockCredentials: UserCredential[] = [
  {
    email: 'ahmed@risely.ai',
    password: 'advisor123',
    advisorId: 'ADV001',
  },
  {
    email: 'sadia@risely.ai',
    password: 'advisor123',
    advisorId: 'ADV002',
  },
  {
    email: 'safee@risely.ai',
    password: 'advisor123',
    advisorId: 'ADV003',
  },
  {
    email: 'shahryar@risely.ai',
    password: 'advisor123',
    advisorId: 'ADV004',
  },
  {
    email: 'omair@risely.ai',
    password: 'advisor123',
    advisorId: 'ADV005',
  },
  {
    email: 'hamzah@risely.ai',
    password: 'advisor123',
    advisorId: 'ADV006',
  },
];

/**
 * Authenticate a user with email and password
 * Returns the advisor ID if successful, null otherwise
 */
export function authenticateUser(email: string, password: string): string | null {
  const credential = mockCredentials.find(
    (cred) => cred.email.toLowerCase() === email.toLowerCase() && cred.password === password
  );
  return credential?.advisorId ?? null;
}

/**
 * Get credential info by email (without exposing password)
 */
export function getCredentialByEmail(email: string): Omit<UserCredential, 'password'> | null {
  const credential = mockCredentials.find(
    (cred) => cred.email.toLowerCase() === email.toLowerCase()
  );
  if (!credential) return null;
  return {
    email: credential.email,
    advisorId: credential.advisorId,
  };
}

/**
 * Check if an email exists in the system
 */
export function emailExists(email: string): boolean {
  return mockCredentials.some(
    (cred) => cred.email.toLowerCase() === email.toLowerCase()
  );
}
