const { test, expect } = require('@playwright/test');

test('login screen remains usable on a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect(page.getByText('Welcome')).toBeVisible();

  const card = page.locator('div').filter({ hasText: 'Welcome' }).last();
  const cardBox = await card.boundingBox();

  expect(cardBox).not.toBeNull();
  expect(cardBox.x).toBeGreaterThanOrEqual(0);
  expect(cardBox.x + cardBox.width).toBeLessThanOrEqual(390);
});
