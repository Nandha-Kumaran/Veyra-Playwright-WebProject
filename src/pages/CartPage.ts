import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { Product } from '@data/products';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';
  protected readonly heading = 'Your Cart';

  readonly items: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  item(product: Product): Locator {
    return this.items.filter({ hasText: product.name });
  }

  async remove(product: Product): Promise<void> {
    await this.page.getByTestId(`remove-${product.slug}`).click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
