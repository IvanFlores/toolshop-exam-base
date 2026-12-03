# Entrega — Examen Final Web Automation

| Campo | Valor |
|---|---|
| Estudiante | `<nombre completo>` |
| Fecha | `<AAAA-MM-DD>` |
| Rama | `exam/<apellido>-<nombre>` |
| Pull Request | `<URL del PR hacia anaelince/toolshop-exam-base>` |
| Herramienta(s) de IA usadas | `<ninguna / Claude / Copilot / ChatGPT / Kiro …>` |
| Prompt guía usado | `<ninguno / Prompt Guía 1 / Prompt Guía 2 / ambos>` |

> Completa **todas** las secciones. Borra los textos de ejemplo `<...>`.
> Lo que no esté en este archivo o en el repositorio no se evalúa.

---

## Ejercicio 1 — Análisis y diseño de pruebas (45 %)

### 1.1 Diseño de casos de prueba (20 %)

Mínimo 2 TCs: uno por requerimiento. Copia el bloque para cada TC.

#### TC01 — `<título>`

| Campo | Contenido |
|---|---|
| Requerimiento | `REQ-1 Búsqueda y carrito` |
| Objetivo | `<qué comportamiento valida este TC y por qué importa>` |
| Tipo | `<positivo / negativo / borde>` |
| Precondiciones | `<estado necesario antes de empezar: usuario, carrito vacío, producto existente…>` |
| Datos de prueba | `<producto, cantidad, precio esperado y de dónde sale ese valor>` |
| Postcondiciones | `<estado en que queda el sistema / limpieza necesaria>` |

| # | Paso (una acción) | Resultado esperado (exacto y verificable) |
|---|---|---|
| 1 | `<acción>` | `<resultado>` |
| 2 | `<acción>` | `<resultado>` |
| 3 | `<acción>` | `<resultado>` |

#### TC02 — `<título>`

| Campo | Contenido |
|---|---|
| Requerimiento | `REQ-2 Checkout` |
| Objetivo | `<...>` |
| Tipo | `<...>` |
| Precondiciones | `<...>` |
| Datos de prueba | `<dirección, método de pago, producto…>` |
| Postcondiciones | `<...>` |

| # | Paso (una acción) | Resultado esperado (exacto y verificable) |
|---|---|---|
| 1 | `<acción>` | `<resultado>` |
| 2 | `<acción>` | `<resultado>` |
| 3 | `<acción>` | `<resultado>` |

<!-- TC03+ opcionales: casos negativos o de borde (ej. cantidad > 1, búsqueda sin resultados). -->

### 1.2 Auditoría del script inicial (25 %)

Lista **cada** problema por separado. Categorías: Selector · Sincronización · Aserción · Cobertura · Configuración · Estructura/Mantenibilidad.

| ID | Línea(s) | Categoría | Problema detectado | Por qué puede hacer fallar la prueba (riesgo) | Severidad (Alta/Media/Baja) |
|---|---|---|---|---|---|
| P01 | `<n>` | `<categoría>` | `<qué está mal>` | `<consecuencia concreta>` | `<...>` |
| P02 | | | | | |
| P03 | | | | | |
| P04 | | | | | |
| P05 | | | | | |
| P06 | | | | | |
| P07 | | | | | |
| P08 | | | | | |

**Resultado de ejecutar el script inicial** (`npm run test:legacy`):

```text
<pega aquí el resumen de la salida: pasó / falló, mensaje de error>
```

---

## Ejercicio 2 — Estrategia e implementación (55 %)

### 2.1 Propuesta de solución (20 %)

Una fila por cada problema de la tabla 1.2 (mismo ID).

| ID | Solución técnica recomendada | API / técnica de Playwright | Dónde se aplica (archivo:línea) |
|---|---|---|---|
| P01 | `<cómo lo resuelves>` | `<ej. getByPlaceholder, expect().toBeVisible(), waitForResponse>` | `<tests/cart/TC01-...spec.ts:NN>` |
| P02 | | | |
| P03 | | | |
| P04 | | | |
| P05 | | | |
| P06 | | | |
| P07 | | | |
| P08 | | | |

**Decisiones de diseño** (estructura de carpetas, Page Objects, fixtures, manejo de datos y credenciales):

- `<decisión y justificación>`
- `<decisión y justificación>`

### 2.2 Implementación funcional (35 %)

| TC | Archivo spec | Estado |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | `<pasa / falla>` |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | `<pasa / falla>` |

**Checklist de la implementación** (marca con `x`):

- [ ] Ningún `waitForTimeout` en mi código
- [ ] Selectores `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` (CSS solo justificado con comentario)
- [ ] Aserciones web-first (`await expect(locator)...`) — sin `expect(await ...textContent())`
- [ ] TC01 valida **producto, cantidad y precio** en el carrito
- [ ] TC02 llega hasta la **confirmación del pedido** y la valida
- [ ] Después de cada navegación verifico que la página cargó
- [ ] Credenciales leídas desde `.env` / `process.env`, no escritas en el código
- [ ] Los tests son independientes (cada uno se puede ejecutar solo)
- [ ] `npm run typecheck` sin errores

**Evidencia de ejecución** (`npx playwright test tests/cart tests/checkout`):

```text
<pega aquí la salida completa del comando — debe mostrar los tests pasando>
```

Reporte HTML: captura en `evidence/report.png` — [ ] incluida

### Uso de IA — ajustes manuales

Además del comentario `// IA-AJUSTE:` en cada spec, resume aquí:

| # | Qué sugirió la IA | Qué estaba mal / por qué no funcionaba | Qué ajustaste manualmente |
|---|---|---|---|
| 1 | `<...>` | `<...>` | `<...>` |
| 2 | | | |

<!-- Si no usaste IA, escribe: "No se usó IA." -->

---

## Parte teórica (complementaria)

Responde con tus propias palabras, de 2 a 5 líneas por pregunta. Cuando aplique, usa un ejemplo
del script inicial o de tu implementación.

**T1. Auto-waiting.** ¿Qué verificaciones (*actionability checks*) hace Playwright antes de
ejecutar un `click()`? ¿Por qué eso hace innecesario `waitForTimeout()`?

> Respuesta:

**T2. Aserciones web-first.** ¿Cuál es la diferencia entre
`expect(await locator.textContent()).toBe('1')` y `await expect(locator).toHaveText('1')`?
¿Cuál reduce la inestabilidad (*flakiness*) y por qué?

> Respuesta:

**T3. Selectores.** Ordena de más a menos recomendable y justifica:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
¿En qué caso es aceptable usar CSS o XPath?

> Respuesta:

**T4. Strict mode.** ¿Qué es un *strict mode violation* en Playwright? Explica por qué ocurre al
ejecutar el script inicial y cómo lo corregiste.

> Respuesta:

**T5. Sincronización por red vs. por UI.** ¿Cuándo usarías `page.waitForResponse()` y cuándo una
aserción sobre la UI (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Da un ejemplo en Toolshop.

> Respuesta:

**T6. Page Object Model.** ¿Qué debe contener un Page Object y qué no debe contener (por ejemplo,
aserciones)? ¿Qué ventaja concreta aporta si cambia la UI del carrito?

> Respuesta:

**T7. Fixtures.** ¿Qué ventaja tienen las *fixtures* de Playwright sobre `beforeEach`/`afterEach`?
Describe una fixture con *setup* y *teardown* útil para estos tests (por ejemplo, para el carrito).

> Respuesta:

**T8. Independencia y datos de prueba.** Todos usan la misma cuenta `customer@…` y los tests
corren en paralelo (`fullyParallel: true`). ¿Qué riesgo trae esto para el carrito y el checkout?
¿Por qué el precio esperado y las credenciales no deben quedar *hardcodeados* en el test, y de
dónde obtendrías el precio esperado de forma determinística?

> Respuesta:

**T9. API para setup.** ¿Cómo usarías la API de Toolshop (Swagger) para que el TC02 sea más rápido
y estable? ¿Qué parte del flujo se tiene que seguir validando obligatoriamente por la UI?

> Respuesta:

**T10. Uso responsable de IA.** Menciona dos riesgos de aceptar sin revisión el código de
automatización generado por IA y cómo los detectaste o mitigaste en este examen.

> Respuesta:

---

## Comentarios finales (opcional)

`<limitaciones conocidas, mejoras que harías con más tiempo, dificultades encontradas>`
