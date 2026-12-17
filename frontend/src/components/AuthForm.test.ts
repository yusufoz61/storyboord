import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AuthForm from './AuthForm.vue'

describe('AuthForm', () => {
    it('shows errors and does not submit an empty form', async () => {
        const wrapper = mount(AuthForm)
        await wrapper.get('form').trigger('submit')

        expect(wrapper.findAll('[role="alert"]')).toHaveLength(3)
        expect(wrapper.emitted('submit')).toBeUndefined()
    })

    it('emits trimmed values for a valid form', async () => {
        const wrapper = mount(AuthForm)
        await wrapper.get('#name').setValue('  Yusuf  ')
        await wrapper.get('#email').setValue(' you@example.com ')
        await wrapper.get('#password').setValue('a-long-enough-passphrase')
        await wrapper.get('form').trigger('submit')

        expect(wrapper.emitted('submit')?.[0]).toEqual([
            { mode: 'create', name: 'Yusuf', email: 'you@example.com', password: 'a-long-enough-passphrase' },
        ])
    })

    it('hides the name field in sign-in mode', async () => {
        const wrapper = mount(AuthForm)
        await wrapper.get('[data-testid="mode-signin"]').trigger('click')
        expect(wrapper.find('#name').exists()).toBe(false)
    })
})