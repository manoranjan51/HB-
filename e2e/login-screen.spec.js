const { test, expect } = require('@playwright/test');

test('renders the login screen and Google sign-in control', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('HB+ WORKSPACE')).toBeVisible();
  await expect(page.getByText('Welcome')).toBeVisible();
  await expect(
    page.getByText('Sign in with your verified @hbplus.fit Google account.')
  ).toBeVisible();

  await expect(
    page.getByText(/Configure Google sign-in|Sign in with Google|Signing in/)
  ).toBeVisible();
});
