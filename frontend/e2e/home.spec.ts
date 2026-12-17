import { expect, test } from '@playwright/test'

// Frontend-only end-to-end tests (the backend is not started).
// They check the main user flows in a real browser.

test('home page shows the start screen', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Start with a story.' })).toBeVisible()
  await expect(page.getByTestId('tagline')).toHaveText('A notebook for your next film')
})

test('a visitor can start a story without an account', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Create story →' }).click()
  await expect(page).toHaveURL('/stories/new')
  await expect(page.getByRole('heading', { name: 'New story' })).toBeVisible()
})

test('the account page shows errors for an empty form', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Sign in / Create account' }).click()
  await expect(page).toHaveURL('/account')

  await page.getByRole('button', { name: 'Create account →' }).click()
  await expect(page.getByRole('alert')).toHaveCount(3)
})

test('sign in mode hides the name field', async ({ page }) => {
  await page.goto('/account')
  await page.getByTestId('mode-signin').click()
  await expect(page.getByLabel('Name')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Sign in →' })).toBeVisible()
})

test('a valid form shows a status message', async ({ page }) => {
  await page.goto('/account')
  await page.getByLabel('Name').fill('Yusuf')
  await page.getByLabel('Email').fill('you@example.com')
  await page.getByLabel('Password').fill('a-long-enough-passphrase')
  await page.getByRole('button', { name: 'Create account →' }).click()
  await expect(page.getByRole('status')).toContainText('not connected')
})

test('unknown page does not crash the app', async ({ page }) => {
  // vite preview serves index.html for unknown paths (SPA fallback)
  await page.goto('/this-page-does-not-exist')
  await expect(page.getByText('Storyboard')).toBeVisible()
})