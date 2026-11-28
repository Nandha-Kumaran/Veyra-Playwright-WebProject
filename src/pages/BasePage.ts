import { expect, type Locator, type Page } from '@playwright/test';
import { HeaderComponent } from './HeaderComponent';

/** Shared behaviour for every page object: navigation, title check, header. */
export abstract class BasePage {
  readonly header: HeaderComponent;
  readonly title: Locator;

  protected abstract readonly path: string;
  protected abstract readonly heading: string;

  constructor(readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${this.path.replace('.', '\\.')}$`));
    await expect(this.title).toHaveText(this.heading);
  }
}
