import { type Locator, type Page } from '@playwright/test';
import { parseMoney } from '@utils/money';

export class ProductDetailsPage {
  readonly name: Locator;
  readonly price: Locator;
  readonly description: Locator;
  readonly addToCart: Locator;
  readonly remove: Locator;
  readonly backToProducts: Locator;

  constructor(readonly page: Page) {
    this.name = page.getByTestId('inventory-item-name');
    this.price = page.getByTestId('inventory-item-price');
    this.description = page.getByTestId('inventory-item-desc');
    this.addToCart = page.getByTestId('add-to-cart');
    this.remove = page.getByTestId('remove');
    this.backToProducts = page.getByTestId('back-to-products');
  }

  async priceValue(): Promise<number> {
    return parseMoney(await this.price.textContent());
  }
}
