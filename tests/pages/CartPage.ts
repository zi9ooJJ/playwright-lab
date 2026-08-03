import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly continueButton: Locator;
  readonly checkoutButton: Locator;
  readonly itemName: Locator;

  constructor(page: Page) {
    this.page = page;
    this.continueButton = page.locator('[data-test="continue-shopping"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.itemName = page.locator('[data-test="inventory-item-name"]');
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async clickCheckout() {
    await this.checkoutButton.click();
  }
}
