import { describe, expect, it } from 'vitest'
import { PASSWORD_MIN, validateAuthForm, validateEmail, validateName, validateNewPassword } from './validation'

describe('validation', () => {
    it('rejects an empty name or a name with only spaces', () => {
        expect(validateName('')).toBe('Please enter your name.')
        expect(validateName('   ')).toBe('Please enter your name.')
    })

    it('rejects invalid email addresses', () => {
        for (const email of ['you', 'you@', '@example.com', 'you@example', 'you @example.com']) {
            expect(validateEmail(email)).toBe('Please enter a valid email address.')
        }
    })

    it('checks the minimum password length exactly on the boundary', () => {
        expect(validateNewPassword('x'.repeat(PASSWORD_MIN - 1))).toMatch('at least')
        expect(validateNewPassword('x'.repeat(PASSWORD_MIN))).toBeUndefined()
    })

    it('does not reveal the password rules when signing in', () => {
        // A short password on sign in is not checked against the rules,
        // so the error message cannot tell an attacker what is allowed.
        const errors = validateAuthForm('signin', { name: '', email: 'you@example.com', password: 'short' })
        expect(errors.password).toBeUndefined()
    })
})