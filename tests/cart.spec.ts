import { test, expect } from '@fixtures/test';
import { PRODUCTS } from '@data/products';

test.describe('Shopping cart', () => {
  test('adding and removing from the catalogue updates the badge @smoke', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.header.expectCartCount(0);

    await inventoryPage.add(PRODUCTS.backpack, PRODUCTS.bikeLight);
    await inventoryPage.header.expectCartCount(2);
    await expect(inventoryPage.removeButton(PRODUCTS.backpack)).toBeVisible();

    await inventoryPage.remove(PRODUCTS.backpack);
    await inventoryPage.header.expectCartCount(1);
    await expect(inventoryPage.addButton(PRODUCTS.backpack)).toBeVisible();
  });

  test('cart lists exactly what was added @regression', async ({ inventoryPage, cartPage }) => {
    const chosen = [PRODUCTS.onesie, PRODUCTS.fleeceJacket, PRODUCTS.redTShirt];
    await inventoryPage.goto();
    await inventoryPage.add(...chosen);
    await inventoryPage.header.openCart();

    await cartPage.expectLoaded();
    await expect(cartPage.itemNames).toHaveText(chosen.map((p) => p.name));
    for (const product of chosen) {
      await expect(cartPage.item(product).getByTestId('item-quantity')).toHaveText('1');
    }
  });

  test('items can be removed from the cart page @regression', async ({ seedCart, cartPage }) => {
    await seedCart(PRODUCTS.backpack, PRODUCTS.bikeLight);
    await cartPage.goto();
    await expect(cartPage.items).toHaveCount(2);

    await cartPage.remove(PRODUCTS.backpack);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText([PRODUCTS.bikeLight.name]);
    await cartPage.header.expectCartCount(1);
  });

  test('cart survives a page reload @regression', async ({ inventoryPage, page }) => {
    await inventoryPage.goto();
    await inventoryPage.add(PRODUCTS.boltTShirt);
    await page.reload();
    await inventoryPage.header.expectCartCount(1);
  });

  test('add to cart from the product details page @regression', async ({ inventoryPage, productPage }) => {
    await inventoryPage.goto();
    await inventoryPage.openDetails(PRODUCTS.bikeLight);
    await productPage.addToCart.click();
    await expect(productPage.remove).toBeVisible();
    await inventoryPage.header.expectCartCount(1);
  });

  test('continue shopping returns to the catalogue @regression', async ({ seedCart, cartPage, inventoryPage }) => {
    await seedCart(PRODUCTS.onesie);
    await cartPage.goto();
    await cartPage.continueShoppingButton.click();
    await inventoryPage.expectLoaded();
    await inventoryPage.header.expectCartCount(1);
  });
});
