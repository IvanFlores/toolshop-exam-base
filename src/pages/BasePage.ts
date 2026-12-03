import type { Page } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Relative path, resolved against baseURL from playwright.config.ts */
  async navigate(path = '/'): Promise<void> {
    await this.page.goto(path);
  }
}
