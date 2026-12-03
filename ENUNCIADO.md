# Examen Final — Web Automation con Playwright

## Contexto y recursos

| Recurso | Valor |
|---|---|
| Aplicación web (UI) | <https://practicesoftwaretesting.com> |
| Swagger API | <https://api.practicesoftwaretesting.com/api/documentation> |
| Credenciales de prueba | `customer@practicesoftwaretesting.com` / `welcome01` |
| Proyecto base | Estructura inicial de Playwright (`playwright.config.ts`, carpeta `tests/`) — ver `README.md` |

## Requerimientos de negocio

Como QA Automation Engineer, debes diseñar e implementar pruebas automatizadas para una tienda
de herramientas online cubriendo los siguientes requerimientos:

1. **Búsqueda y carrito:** un usuario debe poder buscar un producto (ej. *Pliers* o *Hammer*),
   agregarlo al carrito y validar que el producto, la cantidad y el precio reflejados en el
   carrito sean correctos.
2. **Proceso de compra (Checkout):** un usuario autenticado debe poder completar el flujo de
   compra desde el carrito hasta la confirmación del pedido.

## Script inicial (record / código legado a analizar)

Archivo: `tests/legacy/initial-script.spec.ts`

```ts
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
```

## Consignas y ponderación (100 %)

### Ejercicio 1 — Análisis y diseño de pruebas (45 %) · *puede usarse el Prompt Guía 1*

1. **Diseño de casos de prueba (20 %):** identifica y documenta al menos 2 test cases alineados
   a los requerimientos (objetivo, precondiciones, pasos y resultado esperado).
2. **Auditoría del script inicial (25 %):** lista todos los errores, malas prácticas y riesgos
   de fragilidad del script entregado (selectores, sincronización, aserciones, cobertura y
   configuración), explicando brevemente por qué cada uno puede hacer fallar la prueba en el futuro.

### Ejercicio 2 — Estrategia e implementación en Playwright (55 %) · *puede usarse el Prompt Guía 2*

1. **Propuesta de solución (20 %):** para cada problema detectado en el Ejercicio 1, describe la
   solución técnica recomendada antes o junto a tu implementación.
2. **Implementación funcional (35 %):** implementa los casos de prueba dentro de la estructura
   inicial de Playwright:
   - Elimina esperas fijas (`waitForTimeout`) y usa sincronización basada en estado de UI o red.
   - Reemplaza selectores frágiles por estrategias recomendadas por Playwright
     (ej. `getByTestId`, `getByRole`, `getByPlaceholder`).
   - Utiliza aserciones web-first con auto-retrying (`expect(locator).toHaveText(...)`,
     `toBeVisible()`, etc.).
   - Cubre tanto la validación del carrito como el flujo de compra completo.
   - **Nota sobre uso de IA:** está permitido usar IA como apoyo, pero todo el código debe
     ejecutarse y pasar realmente contra Toolshop, y debes incluir un comentario breve indicando
     qué tuviste que ajustar manualmente de la sugerencia de la IA.

### Parte teórica (complementaria)

Responde las 10 preguntas de la sección *Parte teórica* de [`ENTREGA.md`](ENTREGA.md).

## Formato de entrega

- Fork de `anaelince/toolshop-exam-base` → rama `exam/<apellido>-<nombre>`.
- Commits con formato `tipo(scope): descripción` (Conventional Commits).
- Pull Request hacia `main` con el título `[Examen Final] Apellido Nombre`, usando la plantilla del PR.
- Completa [`ENTREGA.md`](ENTREGA.md). El detalle está en la sección *Entrega por Pull Request* del
  [`README.md`](README.md).
