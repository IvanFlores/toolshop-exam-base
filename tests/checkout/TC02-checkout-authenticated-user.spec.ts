import { test, expect } from '@playwright/test';

// Requerimiento 2 — Proceso de compra (Checkout).
// Reemplaza este esqueleto por tu implementación del TC02 (ver ENTREGA.md → Ejercicio 1.1).
// Credenciales: usa process.env.CUSTOMER_EMAIL / CUSTOMER_PASSWORD (.env) — no las escribas en el código.
//
// Nota sobre uso de IA (obligatorio si usaste IA):
// IA-AJUSTE: <qué tuviste que corregir manualmente de la sugerencia de la IA y por qué>

test.describe('Checkout', () => {
  test.fixme('TC02 - authenticated user can complete the checkout', async ({ page }) => {
    await test.step('Precondición: usuario autenticado', async () => {
      await page.goto('/auth/login');
      // TODO: login y aserción que pruebe que la sesión está iniciada
    });

    // TODO: agregar producto, carrito → login/dirección → pago → confirmación
    // TODO: validar la confirmación del pedido
    expect(true).toBe(true);
  });
});
