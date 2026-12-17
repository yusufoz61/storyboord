import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import AppHeader from './AppHeader.vue'
import { routes } from '../router'

describe('AppHeader', () => {
    it('shows the tagline of the current page', async () => {
        const router = createRouter({ history: createMemoryHistory(), routes })
        await router.push('/account')
        await router.isReady()
        const wrapper = mount(AppHeader, { global: { plugins: [router] } })

        expect(wrapper.get('[data-testid="tagline"]').text()).toBe('Account · optional')
    })
})