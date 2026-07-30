import { test, expect } from '@playwright/test';

test.use({ storageState: 'playwright/.auth/user.json' });

test.beforeEach(async ({ page }) => {
  await page.goto('https://www.saucedemo.com/inventory.html');
  const removeButtons = page.locator('[data-test^="remove-"]');
  while ((await removeButtons.count()) > 0) {
    await removeButtons.first().click();
  }
});

test('상품을 장바구니에 담으면 배지에 개수가 표시된다', async ({ page }) => {
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

  await expect(
    page.locator('[data-test="remove-sauce-labs-backpack"]'),
  ).toBeVisible();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText(
    '1',
  );
});

test('여러 개 중 하나만 제거해도 나머지는 영향받지 않는다', async ({
  page,
}) => {
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText(
    '1',
  );

  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();

  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText(
    '2',
  );

  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();

  await expect(
    page.locator('[data-test="add-to-cart-sauce-labs-backpack"]'),
  ).toBeVisible();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText(
    '1',
  );

  await page.locator('[data-test="shopping-cart-link"]').click();

  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText(
    'Sauce Labs Bike Light',
  );
});

test('장바구니에서 상품을 제거하면 배지가 사라진다', async ({ page }) => {
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();

  await expect(page.locator('[data-test="shopping-cart-badge"]')).toBeHidden();
  await expect(
    page.locator('[data-test="add-to-cart-sauce-labs-backpack"]'),
  ).toBeVisible();
});
