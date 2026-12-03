// ⚠️ SCRIPT INICIAL (record / código legado) — NO MODIFICAR ESTE ARCHIVO.
// Es el insumo del Ejercicio 1.2 (Auditoría). Tu implementación va en tests/cart/ y tests/checkout/.
// Puedes ejecutarlo con `npm run test:legacy` para observar su comportamiento.
import { test, expect } from '@playwright/test';

test('User can add a product to cart', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com/');

  await page.locator('input.form-control').fill('Pliers');
  await page.locator('button.btn-secondary').click();

  await page.waitForTimeout(3000);

  await page.locator('.card').first().click();

  await page.waitForTimeout(2000);

  await page.locator('#btn-add-to-cart').click();

  await page.waitForTimeout(2000);

  const cartCount = await page.locator('#lblCartCount').textContent();
  expect(cartCount).toBe('1');
});
