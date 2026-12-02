/** User-friendly auth error translations (never expose raw Firebase codes). */
export function readableError(cause: unknown): string {
  const code = (cause as { code?: string })?.code ?? ''
  const rawMessage = cause instanceof Error ? cause.message : ''
  switch (code) {
    case 'CANCELLED':
      return 'Google sign-in was cancelled.'
    case 'NO_CREDENTIAL':
      return rawMessage || 'No Google account is available on this device.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email address and password do not match our records.'
    case 'auth/email-already-in-use':
      return 'An account with that email address already exists. Try signing in instead.'
    case 'auth/weak-password':
      return 'Please choose a password with at least 6 characters.'
    case 'auth/too-many-requests':
      return 'Too many attempts right now. Please wait a moment and try again.'
    case 'auth/requires-recent-login':
      return 'For your security, please verify your sign-in before deleting your account.'
    case 'auth/popup-closed-by-user':
      return 'The sign-in window was closed before finishing.'
    case 'auth/popup-blocked':
      return 'Pop-ups are blocked by your browser. Allow pop-ups for this site and try again.'
    case 'auth/operation-not-allowed':
      return 'Email sign-in is not enabled for this build yet.'
    case 'auth/network-request-failed':
      return 'You appear to be offline. Check your connection and try again.'
    default:
      return code
        ? `Unable to complete that request (${code.replace('auth/', '').replace(/-/g, ' ')}).`
        : rawMessage || 'Unable to complete that request. Please try again.'
  }
}
