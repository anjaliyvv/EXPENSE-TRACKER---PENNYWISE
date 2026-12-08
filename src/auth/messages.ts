const M: Record<string, string> = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-not-found': 'No account found for that email.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/email-already-in-use': 'An account with this email already exists. Try signing in.',
  'auth/weak-password': 'Choose a stronger password (at least 6 characters).',
  'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the sign-in popup. Allow popups and try again.',
  'auth/operation-not-allowed': 'This sign-in method isn’t enabled in the Firebase console yet.',
  'auth/unauthorized-domain': 'This domain isn’t authorised in Firebase Authentication settings.',
};
export function authMessage(e: unknown): string {
  const code = (e as { code?: string } | null)?.code;
  return (code && M[code]) || 'Something went wrong. Please try again.';
}
