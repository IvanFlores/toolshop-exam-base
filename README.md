# Examen Final — Web Automation (Toolshop)

Proyecto base Playwright + TypeScript para el examen final.
Enunciado completo: [`ENUNCIADO.md`](ENUNCIADO.md) · Formato de entrega: [`ENTREGA.md`](ENTREGA.md)

## 1. Preparación (≈5 min)

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
npm run test:legacy      # ejecuta el script inicial (insumo del Ejercicio 1.2)
```

## 2. Estructura

```
toolshop-exam-base/
├─ playwright.config.ts        ← baseURL desde .env, solo chromium
├─ .env.example                ← BASE_URL, API_URL, credenciales de prueba
├─ ENUNCIADO.md                ← consignas y ponderación
├─ ENTREGA.md                  ← plantilla que DEBES completar (Ejercicios 1 y 2)
└─ tests/
   ├─ legacy/initial-script.spec.ts          ← script inicial — NO modificar
   ├─ cart/TC01-search-and-add-to-cart.spec.ts       ← tu TC01 (Requerimiento 1)
   └─ checkout/TC02-checkout-authenticated-user.spec.ts ← tu TC02 (Requerimiento 2)
```

Puedes agregar carpetas propias (por ejemplo `src/pages/` para Page Objects, `src/data/`
para datos de prueba, o `tests/fixtures.ts`). Explica tu estructura en `ENTREGA.md`.

## 3. Comandos

| Comando | Uso |
|---|---|
| `npm test` | Ejecuta todas las pruebas |
| `npx playwright test tests/cart tests/checkout` | Ejecuta solo tu implementación |
| `npm run test:headed` | Ejecuta con navegador visible |
| `npm run test:ui` | Modo UI de Playwright (depuración) |
| `npm run typecheck` | Verifica tipos de TypeScript |
| `npm run report` | Abre el último reporte HTML |

## 4. Reglas de implementación

- Prohibido `page.waitForTimeout()`.
- Selectores recomendados por Playwright (`getByTestId`, `getByRole`, `getByLabel`, `getByPlaceholder`…).
  Toolshop expone atributos `data-test` → configura `testIdAttribute: 'data-test'` en
  `playwright.config.ts` si vas a usar `getByTestId`.
- Aserciones web-first (`await expect(locator).toHaveText(...)`, `toBeVisible()`, `toHaveURL()`…).
- Sin credenciales en el código: léelas de `process.env`.
- Si usaste IA, incluye en cada spec un comentario `// IA-AJUSTE: ...` con lo que corregiste a mano.

## 5. Entrega por Pull Request

La entrega es un **Pull Request** desde tu fork hacia este repositorio
(`anaelince/toolshop-exam-base`, rama `main`). El PR **no se mergea**: es solo el medio de entrega y revisión.

### 5.1 Pasos

1. **Fork** del repositorio en GitHub (botón *Fork*) y clona tu fork:

   ```powershell
   git clone https://github.com/<tu-usuario>/toolshop-exam-base.git
   cd toolshop-exam-base
   ```

2. **Crea tu rama** con el formato `exam/<apellido>-<nombre>` (minúsculas, sin tildes ni espacios):

   ```powershell
   git checkout -b exam/perez-juan
   ```

3. Trabaja y haz **commits pequeños** con el formato de la sección 5.2.
4. Completa `ENTREGA.md` (Ejercicios 1 y 2 + Parte teórica) y pega la salida de
   `npx playwright test tests/cart tests/checkout`.
5. Agrega una captura del reporte HTML en `evidence/report.png` (no subas `playwright-report/`).
6. **Push** de tu rama a tu fork y abre el PR hacia `anaelince/toolshop-exam-base:main`:

   ```powershell
   git push -u origin exam/perez-juan
   ```

   - **Título del PR:** `[Examen Final] Pérez Juan`
   - La descripción usa la plantilla automática — complétala.
7. La hora del **último commit** antes del cierre es la hora de entrega. Commits posteriores no se evalúan.

### 5.2 Formato de commits (Conventional Commits)

`tipo(scope): descripción en imperativo, minúsculas, sin punto final`

| Tipo | Uso |
|---|---|
| `docs` | Cambios en `ENTREGA.md` (casos de prueba, auditoría, propuesta, teoría) |
| `feat` | Nuevo test, Page Object, fixture o datos de prueba |
| `fix` | Corrección de un test que fallaba |
| `refactor` | Mejora de código sin cambiar el comportamiento |
| `chore` | Configuración (`playwright.config.ts`, `package.json`, `.gitignore`) |

Commits esperados (como mínimo, en este orden aproximado):

```text
docs(exam): add test case design for tc01 and tc02
docs(exam): add initial script audit
chore(config): set data-test as test id attribute
feat(cart): add tc01 search and add product to cart
feat(checkout): add tc02 checkout for authenticated user
docs(exam): add solution proposal and execution evidence
docs(exam): answer theory questions
```

### 5.3 No subir

`node_modules/` · `.env` · `test-results/` · `playwright-report/` (ya están en `.gitignore`).
Tampoco modifiques `tests/legacy/initial-script.spec.ts`.
