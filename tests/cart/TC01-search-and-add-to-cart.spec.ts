import { test, expect } from '@playwright/test';

// Requerimiento 1 — Búsqueda y carrito.
// Reemplaza este esqueleto por tu implementación del TC01 (ver ENTREGA.md → Ejercicio 1.1).
//
// Nota sobre uso de IA (obligatorio si usaste IA):
// IA-AJUSTE: <qué tuviste que corregir manualmente de la sugerencia de la IA y por qué>

test.describe('Cart', () => {
  test.fixme('TC01 - user can search a product and add it to the cart', async ({ page }) => {
    await test.step('Precondición: la página de inicio cargó', async () => {
      await page.goto('/');
      // TODO: aserción que pruebe que la página cargó
    });

    // TODO: buscar, abrir el producto, agregar al carrito
    // TODO: validar producto, cantidad y precio en el carrito
    expect(true).toBe(true);
  });
});
