// Client-side validation for the account form.
// This is for usability only: the backend must check everything again
// (never trust the client – OWASP Input Validation).
// Password rules follow NIST SP 800-63B rev. 4 (used by the OWASP
// Authentication Cheat Sheet): minimum 15 characters when the password is
// the only factor (8 is only enough with MFA, which we do not have),
// and allow at least 64 characters.

export type AuthMode = 'create' | 'signin'

export interface AuthValues {
    name: string
    email: string
    password: string
}

export type AuthErrors = Partial<Record<keyof AuthValues, string>>

export const NAME_MAX = 50
export const EMAIL_MAX = 254
export const PASSWORD_MIN = 15
export const PASSWORD_MAX = 64

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateName(name: string): string | undefined {
    const value = name.trim()
    if (value.length === 0) return 'Please enter your name.'
    if (value.length > NAME_MAX) return `Name can be at most ${NAME_MAX} characters.`
    return undefined
}

export function validateEmail(email: string): string | undefined {
    const value = email.trim()
    if (value.length === 0) return 'Please enter your email address.'
    if (value.length > EMAIL_MAX) return 'This email address is too long.'
    if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email address.'
    return undefined
}

export function validateNewPassword(password: string): string | undefined {
    // No trim: spaces are allowed in passwords.
    if (password.length === 0) return 'Please create a password.'
    if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`
    if (password.length > PASSWORD_MAX) return `Use at most ${PASSWORD_MAX} characters.`
    return undefined
}

export function validateAuthForm(mode: AuthMode, values: AuthValues): AuthErrors {
    const errors: AuthErrors = {}

    if (mode === 'create') {
        const name = validateName(values.name)
        if (name) errors.name = name
    }

    const email = validateEmail(values.email)
    if (email) errors.email = email

    if (mode === 'create') {
        const password = validateNewPassword(values.password)
        if (password) errors.password = password
    } else if (values.password.length === 0) {
        // On sign in we do not show the password rules:
        // that would tell an attacker what passwords are possible.
        errors.password = 'Please enter your password.'
    }

    return errors
}

export function hasErrors(errors: AuthErrors): boolean {
    return Object.keys(errors).length > 0
}