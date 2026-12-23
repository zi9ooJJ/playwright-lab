import { test, expect } from '@playwright/test';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';

test.use({ storageState: 'playwright/.auth/user.json' });

test.beforeEach(async ({ page }) => {
  const inventoryPage = new InventoryPage(page);
  await inventoryPage.goto();
  await inventoryPage.addToCart('sauce-labs-backpack');
  await inventoryPage.goToCart();
  await page.waitForURL('**/cart.html');
});

test('Continue Shopping 버튼을 누르면 상품 목록 페이지로 이동한다', async ({
  page,
}) => {
  const cartPage = new CartPage(page);
  await cartPage.clickContinue();

  await expect(page).toHaveURL(/inventory\.html/);
});

test('Checkout 버튼을 누르면 배송정보 입력 화면으로 이동한다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();

  await expect(page).toHaveURL(/checkout-step-one\.html/);
});

test('배송정보 입력 화면에서 Cancel 버튼을 누르면 장바구니 화면으로 이동한다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="cancel"]').click();

  await expect(page).toHaveURL(/cart\.html/);
});

test('First Name을 입력하지 않고 Continue를 누르면 에러 메세지가 노출된다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();

  await expect(page.locator('[data-test="error"]')).toHaveText(
    'Error: First Name is required',
  );
});

test('Last Name을 입력하지 않고 Continue를 누르면 에러 메세지가 노출된다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();

  await expect(page.locator('[data-test="error"]')).toHaveText(
    'Error: Last Name is required',
  );
});

test('Zip/Postal Code를 입력하지 않고 Continue를 누르면 에러 메세지가 노출된다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="continue"]').click();

  await expect(page.locator('[data-test="error"]')).toHaveText(
    'Error: Postal Code is required',
  );
});

test('배송정보를 모두 입력하고 Continue를 누르면 주문 확인 화면으로 이동한다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();

  await expect(page).toHaveURL(/checkout-step-two\.html/);
});

test('주문 확인 화면에서 담은 상품과 가격 정보를 확인할 수 있다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();
  await page.waitForURL('**/checkout-step-two.html');

  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText(
    'Sauce Labs Backpack',
  );

  const itemPrice = parseFloat(
    (
      await page.locator('[data-test="inventory-item-price"]').innerText()
    ).replace('$', ''),
  );
  const subtotal = parseFloat(
    (await page.locator('[data-test="subtotal-label"]').innerText()).match(
      /[\d.]+/,
    )![0],
  );
  const tax = parseFloat(
    (await page.locator('[data-test="tax-label"]').innerText()).match(
      /[\d.]+/,
    )![0],
  );
  const total = parseFloat(
    (await page.locator('[data-test="total-label"]').innerText()).match(
      /[\d.]+/,
    )![0],
  );

  expect(subtotal).toBeCloseTo(itemPrice, 2);
  expect(total).toBeCloseTo(subtotal + tax, 2);
});

test('주문 확인 화면에서 Cancel 버튼을 누르면 주문이 취소되고 상품 목록 화면으로 이동한다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();
  await page.waitForURL('**/checkout-step-two.html');

  await page.locator('[data-test="cancel"]').click();

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText(
    '1',
  );
});

test('Finish 버튼을 누르면 주문 완료 안내와 Back Home / Generate PDF order 버튼이 노출된다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();
  await page.waitForURL('**/checkout-step-two.html');

  await page.locator('[data-test="finish"]').click();

  await expect(page).toHaveURL(/checkout-complete\.html/);
  await expect(page.locator('[data-test="complete-header"]')).toHaveText(
    'Thank you for your order!',
  );
  await expect(page.locator('[data-test="back-to-products"]')).toBeVisible();
  await expect(page.locator('[data-test="generate-pdf-order"]')).toBeVisible();
});

test('Back Home 버튼을 누르면 상품 목록 화면으로 이동한다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();
  await page.waitForURL('**/checkout-step-two.html');

  await page.locator('[data-test="finish"]').click();
  await page.waitForURL('**/checkout-complete.html');

  await page.locator('[data-test="back-to-products"]').click();

  await expect(page).toHaveURL(/inventory\.html/);
});

test('Generate PDF order 버튼을 누르면 주문내역 PDF 파일이 다운로드된다', async ({
  page,
}) => {
  await page.locator('[data-test="checkout"]').click();
  await page.waitForURL('**/checkout-step-one.html');

  await page.locator('[data-test="firstName"]').fill('Jane');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();
  await page.waitForURL('**/checkout-step-two.html');

  await page.locator('[data-test="finish"]').click();
  await page.waitForURL('**/checkout-complete.html');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('[data-test="generate-pdf-order"]').click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
});
