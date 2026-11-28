import { test, expect } from '@fixtures/test';
import { ALL_PRODUCTS, PRODUCTS } from '@data/products';
import type { SortOption } from '@pages/InventoryPage';

test.describe('Product catalogue', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('lists every product with its published price @smoke', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);
    for (const product of ALL_PRODUCTS) {
      await expect(inventoryPage.item(product).getByTestId('inventory-item-price')).toHaveText(`$${product.price}`);
    }
  });

  test('defaults to Name (A to Z) @regression', async ({ inventoryPage }) => {
    await expect(inventoryPage.sortSelect).toHaveValue('az');
    const names = await inventoryPage.names();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  const sortCases: { option: SortOption; label: string; check: 'name' | 'price'; dir: 1 | -1 }[] = [
    { option: 'az', label: 'Name (A to Z)', check: 'name', dir: 1 },
    { option: 'za', label: 'Name (Z to A)', check: 'name', dir: -1 },
    { option: 'lohi', label: 'Price (low to high)', check: 'price', dir: 1 },
    { option: 'hilo', label: 'Price (high to low)', check: 'price', dir: -1 },
  ];

  for (const { option, label, check, dir } of sortCases) {
    test(`sorts by ${label} @regression`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);
      if (check === 'name') {
        const names = await inventoryPage.names();
        expect(names).toEqual([...names].sort((a, b) => dir * a.localeCompare(b)));
      } else {
        const prices = await inventoryPage.prices();
        expect(prices).toEqual([...prices].sort((a, b) => dir * (a - b)));
      }
    });
  }

  test('product details match the catalogue tile @regression', async ({ inventoryPage, productPage, page }) => {
    const product = PRODUCTS.fleeceJacket;
    await inventoryPage.openDetails(product);
    await expect(page).toHaveURL(/inventory-item\.html\?id=\d+$/);
    await expect(productPage.name).toHaveText(product.name);
    expect(await productPage.priceValue()).toBe(product.price);
    await expect(productPage.description).not.toBeEmpty();

    await productPage.backToProducts.click();
    await inventoryPage.expectLoaded();
  });
});
