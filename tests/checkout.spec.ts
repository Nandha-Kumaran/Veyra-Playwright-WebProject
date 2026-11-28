import { test, expect } from '@fixtures/test';
import { PRODUCTS, TAX_RATE } from '@data/products';
import { buildCustomer } from '@data/customers';
import { sum, toCents } from '@utils/money';

test.describe('Checkout', () => {
  test('a customer can buy two products end to end @smoke', async ({
    inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    const basket = [PRODUCTS.backpack, PRODUCTS.fleeceJacket];

    await test.step('add products to the cart', async () => {
      await inventoryPage.goto();
      await inventoryPage.add(...basket);
      await inventoryPage.header.expectCartCount(basket.length);
    });

    await test.step('review the cart and start checkout', async () => {
      await inventoryPage.header.openCart();
      await cartPage.expectLoaded();
      await expect(cartPage.itemNames).toHaveText(basket.map((p) => p.name));
      await cartPage.checkout();
    });

    await test.step('enter customer details', async () => {
      await checkoutInfoPage.expectLoaded();
      await checkoutInfoPage.submit(buildCustomer());
    });

    await test.step('verify the order totals', async () => {
      await checkoutOverviewPage.expectLoaded();
      const expectedSubtotal = sum(basket.map((p) => p.price));
      const expectedTax = toCents(expectedSubtotal * TAX_RATE);

      const totals = await checkoutOverviewPage.totals();
      expect(totals.subtotal).toBe(expectedSubtotal);
      expect(totals.tax).toBe(expectedTax);
      expect(totals.total).toBe(toCents(expectedSubtotal + expectedTax));
    });

    await test.step('place the order', async () => {
      await checkoutOverviewPage.finish();
      await checkoutCompletePage.expectOrderConfirmed();
    });

    await test.step('cart is emptied after purchase', async () => {
      await inventoryPage.header.expectCartCount(0);
      await checkoutCompletePage.backHomeButton.click();
      await inventoryPage.expectLoaded();
    });
  });

  test('overview shows payment and shipping details @regression', async ({
    seedCart,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    await seedCart(PRODUCTS.onesie);
    await cartPage.goto();
    await cartPage.checkout();
    await checkoutInfoPage.submit(buildCustomer());

    await expect(checkoutOverviewPage.itemNames).toHaveText([PRODUCTS.onesie.name]);
    await expect(checkoutOverviewPage.paymentInfo).toHaveText(/SauceCard #\d+/);
    await expect(checkoutOverviewPage.shippingInfo).toHaveText('Free Pony Express Delivery!');
  });

  // Totals are recalculated for every basket size, not just the happy path.
  const baskets = [
    [PRODUCTS.onesie],
    [PRODUCTS.bikeLight, PRODUCTS.boltTShirt, PRODUCTS.redTShirt],
    Object.values(PRODUCTS),
  ];

  for (const basket of baskets) {
    test(`totals are correct for ${basket.length} item(s) @regression`, async ({
      seedCart,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
    }) => {
      await seedCart(...basket);
      await cartPage.goto();
      await cartPage.checkout();
      await checkoutInfoPage.submit(buildCustomer());

      expect(await checkoutOverviewPage.itemPriceValues()).toEqual(basket.map((p) => p.price));
      const subtotal = sum(basket.map((p) => p.price));
      const tax = toCents(subtotal * TAX_RATE);
      expect(await checkoutOverviewPage.totals()).toEqual({ subtotal, tax, total: toCents(subtotal + tax) });
    });
  }

  const missingFieldCases = [
    { field: 'first name', customer: buildCustomer({ firstName: '' }), error: 'Error: First Name is required' },
    { field: 'last name', customer: buildCustomer({ lastName: '' }), error: 'Error: Last Name is required' },
    { field: 'postal code', customer: buildCustomer({ postalCode: '' }), error: 'Error: Postal Code is required' },
  ];

  for (const { field, customer, error } of missingFieldCases) {
    test(`missing ${field} blocks checkout @regression`, async ({ seedCart, cartPage, checkoutInfoPage }) => {
      await seedCart(PRODUCTS.backpack);
      await cartPage.goto();
      await cartPage.checkout();
      await checkoutInfoPage.submit(customer);

      await expect(checkoutInfoPage.error).toHaveText(error);
      await checkoutInfoPage.expectLoaded();
    });
  }

  test('cancelling from the overview keeps the cart @regression', async ({
    seedCart,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    inventoryPage,
  }) => {
    await seedCart(PRODUCTS.backpack, PRODUCTS.onesie);
    await cartPage.goto();
    await cartPage.checkout();
    await checkoutInfoPage.submit(buildCustomer());
    await checkoutOverviewPage.cancelButton.click();

    await inventoryPage.expectLoaded();
    await inventoryPage.header.expectCartCount(2);
  });
});
