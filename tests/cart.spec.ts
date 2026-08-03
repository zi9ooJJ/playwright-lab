import { test, expect } from '@playwright/test';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';

test.use({ storageState: 'playwright/.auth/user.json' });

test.beforeEach(async ({ page }) => {
  const inventoryPage = new InventoryPage(page);
  await inventoryPage.goto();
  await inventoryPage.removeAllItems();
});

test('상품을 장바구니에 담으면 배지에 개수가 표시된다', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.addToCart('sauce-labs-backpack');
  await expect(inventoryPage.removeButton('sauce-labs-backpack')).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveText('1');
});

test('여러 개 중 하나만 제거해도 나머지는 영향받지 않는다', async ({
  page,
}) => {
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  await inventoryPage.addToCart('sauce-labs-backpack');
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.addToCart('sauce-labs-bike-light');
  await expect(inventoryPage.cartBadge).toHaveText('2');

  await inventoryPage.removeButton('sauce-labs-backpack').click();

  await expect(
    inventoryPage.addToCartButton('sauce-labs-backpack'),
  ).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.goToCart();

  await expect(cartPage.itemName).toHaveText('Sauce Labs Bike Light');
});

test('장바구니에서 상품을 제거하면 배지가 사라진다', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.addToCart('sauce-labs-backpack');
  await inventoryPage.removeButton('sauce-labs-backpack').click();

  await expect(inventoryPage.cartBadge).toBeHidden();
  await expect(
    inventoryPage.addToCartButton('sauce-labs-backpack'),
  ).toBeVisible();
});
