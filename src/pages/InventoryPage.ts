import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { Product } from '@data/products';
import { parseMoney } from '@utils/money';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';
  protected readonly heading = 'Products';

  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortSelect = page.getByTestId('product-sort-container');
  }

  item(product: Product): Locator {
    return this.items.filter({ hasText: product.name });
  }

  addButton(product: Product): Locator {
    return this.page.getByTestId(`add-to-cart-${product.slug}`);
  }

  removeButton(product: Product): Locator {
    return this.page.getByTestId(`remove-${product.slug}`);
  }

  async add(...products: Product[]): Promise<void> {
    for (const product of products) await this.addButton(product).click();
  }

  async remove(...products: Product[]): Promise<void> {
    for (const product of products) await this.removeButton(product).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async names(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async prices(): Promise<number[]> {
    return (await this.itemPrices.allTextContents()).map(parseMoney);
  }

  async openDetails(product: Product): Promise<void> {
    await this.item(product).getByTestId('inventory-item-name').click();
  }

  async imageSources(): Promise<string[]> {
    return this.items
      .locator('img.inventory_item_img')
      .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).getAttribute('src') ?? ''));
  }
}
