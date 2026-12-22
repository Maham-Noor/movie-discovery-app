export const MIN_PASSWORD_LENGTH = 8

/** Each check returns what to fix, or nothing when the value is fine. */
export function checkEmail(email: string) {
  if (!email.trim()) return 'Enter your email address.'
  // Only catches obvious slips. Whether the address exists, only email can tell.
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Enter an address like name@example.com.'
}

export function checkPassword(password: string) {
  if (!password) return 'Enter your password.'
}

export function checkNewPassword(password: string) {
  if (!password) return 'Choose a password.'
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
}
