import { Page, Locator } from '@playwright/test';

export class CheckoutCompletePage {
  readonly page: Page;
  readonly completeMessage: Locator;
  readonly backButton: Locator;
  readonly generatePDFButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.completeMessage = page.locator('[data-test="complete-header"]');
    this.backButton = page.locator('[data-test="back-to-products"]');
    this.generatePDFButton = page.locator('[data-test="generate-pdf-order"]');
  }

  async clickBack() {
    await this.backButton.click();
  }

  async clickGenerate() {
    await this.generatePDFButton.click();
  }
}
