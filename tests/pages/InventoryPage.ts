import { Page, Locator } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  async goto() {
    await this.page.goto('https://www.saucedemo.com/inventory.html');
  }

  addToCartButton(itemSlug: string): Locator {
    return this.page.locator(`[data-test="add-to-cart-${itemSlug}"]`);
  }

  removeButton(itemSlug: string): Locator {
    return this.page.locator(`[data-test="remove-${itemSlug}"]`);
  }

  async addToCart(itemSlug: string) {
    await this.addToCartButton(itemSlug).click();
  }

  async removeAllItems() {
    // [data-test^="remove-"] 로 시작하는 모든 버튼을 count()가 0 될 때까지 클릭
    const removeButtons = this.page.locator('[data-test^="remove-"]');
    while ((await removeButtons.count()) > 0) {
      await removeButtons.first().click();
    }
  }

  async goToCart() {
    await this.cartLink.click();
  }
}
