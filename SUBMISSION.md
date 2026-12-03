# Submission — Web Automation Final Exam

| Field | Value |
|---|---|
| Student | `<full name>` |
| Date | `<YYYY-MM-DD>` |
| Branch | `exam/<lastname>-<firstname>` |
| Pull Request | `<URL of the PR to anaelince/toolshop-exam-base>` |
| AI tool(s) used | `<none / Claude / Copilot / ChatGPT / Kiro …>` |
| Guide prompt used | `<none / Guide Prompt 1 / Guide Prompt 2 / both>` |

> Complete **every** section. Delete the `<...>` placeholder text.
> Anything not in this file or in the repository is not graded.

---

## Exercise 1 — Test analysis and design (45%)

### 1.1 Test case design (20%)

Two positive end-to-end TCs (one per requirement) plus one negative TC derived from REQ-1.
Values marked *observed 2026-12-03* were read on the live site in read-only mode; they are **not**
hardcoded in the specs: prices and names are captured at runtime (`{productName}`, `{unitPrice}`).

#### TC01 — Search a product and add it to the cart (product, quantity and price are correct)

| Field | Content |
|---|---|
| Requirement | `REQ-1 Search and cart` |
| Objective | Verify that a visitor can find a product with the search box, add it to the cart, and that the cart shows the **same product, quantity 1, unit price, line total and cart total** as the catalogue. Protects the core revenue path (wrong price/quantity in the cart = wrong order). |
| Type | Positive (happy path) |
| Preconditions | Anonymous visitor in a fresh browser context (empty cart, no session). Product *Pliers* exists and is in stock (*observed 2026-12-03*: id `01M8XWDS301XZ8MQR2E11K3S4E`). |
| Test data | Search term `Pliers` (`src/data/products.ts`). Quantity `1` (default). Expected price = `{unitPrice}` **captured from the search-result card** of the exact product *Pliers* (*observed* `$12.01`) — the catalogue is the oracle, so a price change in the DB does not break the test. |
| Postconditions | One cart (session-scoped) with 1 × Pliers is left in the browser context; it is discarded when the context closes — no cleanup needed. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open `/` | URL is `/`; search box (`search-query`) visible; at least one product card visible |
| 2 | Type `Pliers` in the search box and click **Search** | `GET /products/search?q=Pliers` returns 200; caption `Searched for: Pliers`; every result name contains "Pliers"; card *Pliers* visible with price `{unitPrice}` (e.g. `$12.01`) |
| 3 | Open the card whose name is exactly `Pliers` | URL matches `/product/{id}`; heading `product-name` = `Pliers`; `unit-price` = `{unitPrice}` without `$`; quantity input = `1` |
| 4 | Click **Add to cart** | Toast `Product added to shopping cart.` visible; cart badge (`cart-quantity`) = `1` |
| 5 | Click the cart icon (`nav-cart`) | URL is `/checkout`; exactly 1 cart row |
| 6 | Read the cart row and total | `product-title` = `Pliers`; `product-quantity` value = `1`; `product-price` = `{unitPrice}`; `line-price` = `{unitPrice}` × 1; `cart-total` = `{unitPrice}` |

#### TC02 — Authenticated user completes the checkout up to the order confirmation

| Field | Content |
|---|---|
| Requirement | `REQ-2 Checkout` |
| Objective | Verify that a signed-in customer can go from the cart through the 4 checkout steps (Cart → Sign in → Billing address → Payment) and gets a successful payment and an order confirmation with an invoice number. |
| Type | Positive (happy path, end-to-end) |
| Preconditions | Account `CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD` exists (read from `.env`, never written in code). Fresh browser context. The product to buy is in stock. |
| Test data | Credentials: `.env` (Secret). Product: `Pliers` (Reference, searched like TC01). Billing address: `src/data/checkout.ts` (country, postal code, house number, street, city, state). Payment method: `Cash on Delivery` (needs no extra card data → no sensitive data in the repo). |
| Postconditions | A new order/invoice is created for the shared customer account (accepted side effect on a public demo; no delete endpoint for customers). Cart is emptied by the order. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open `/auth/login` and sign in with `.env` credentials | URL is `/account`; heading `My account`; user menu (`nav-menu`) visible |
| 2 | Search `Pliers`, open the product and click **Add to cart** | Cart badge = `1`; `{unitPrice}` captured from the product page |
| 3 | Open the cart and click **Proceed to checkout** (`proceed-1`) | Step 2 shows the user is already logged in; `proceed-2` visible |
| 4 | Click **Proceed to checkout** (`proceed-2`) | Billing address form visible (`street`, `city`, `state`, `country`, `postal_code`) |
| 5 | Fill/verify the billing address and click **Proceed to checkout** (`proceed-3`) | Payment form visible (`payment-method`) |
| 6 | Select `Cash on Delivery` and click **Confirm** (`finish`) | `payment-success-message` = `Payment was successful` |
| 7 | Click **Confirm** (`finish`) again | Order confirmation visible: text `Thanks for your order! Your invoice number is INV-<digits>`; invoice number matches `/INV-\d+/` |

#### TC03 (optional, negative) — Search with no results

| Field | Content |
|---|---|
| Requirement | `REQ-1 Search and cart` |
| Objective | A search that matches nothing must show a clear "no results" state instead of stale products. |
| Type | Negative |
| Preconditions | Fresh context on `/` |
| Test data | Search term `zzz-no-such-tool` (cannot exist in the catalogue) |
| Postconditions | None |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open `/`, search `zzz-no-such-tool` | Results container switches to `search_completed`; `search-result-count` = `0 products found for 'zzz-no-such-tool'`; `no-results` = `There are no products found.`; 0 product cards (*observed 2026-12-03*) |

> Design note (observed): the caption `Searched for: …` appears **before** the results are replaced
> (container `data-test="search_started"` still shows the previous 9 cards and a stale count). The
> caption alone is therefore **not** a valid sync point — wait for `search_completed` or the
> `/products/search` response.

### 1.2 Initial script audit (25%)

List **each** problem separately. Categories: Selector · Synchronization · Assertion · Coverage · Configuration · Structure/Maintainability.

| ID | Line(s) | Category | Problem found | Why it can make the test fail (risk) | Severity (High/Medium/Low) |
|---|---|---|---|---|---|
| P01 | 10 | Selector | `button.btn-secondary` is a Bootstrap styling class shared by several buttons. | **Fails today**: strict mode violation, it resolves to 2 elements (`Filters` and `Search`) — see the run output below. Any new secondary button breaks it again. | High |
| P02 | 9 | Selector | `input.form-control` is a generic Bootstrap class, not the search box identity. | Every form input on the page has that class; adding any input to the home page (filters, newsletter) causes a strict-mode violation or fills the wrong field. | High |
| P03 | 14 | Selector / Coverage | `.card` + `.first()` picks a product **by position**, not by the searched name. | The order depends on sort/data: today the first card for "Pliers" is *Combination Pliers*, which is **Out of stock** (Add to cart disabled) — the test clicks the wrong product, and stale cards from before the search can also be clicked (see P05). | High |
| P04 | 12, 16, 20 | Synchronization | Fixed waits `waitForTimeout(3000/2000/2000)`. | 7 s wasted on every run; on a slow API/CI they are too short (flaky), on a fast one they are pure waste. They wait for *time*, not for the state the next step needs. | High |
| P05 | 10–14 | Synchronization | No wait for the search **result** (API response / `search_completed`). | Observed: the results list keeps the previous 9 cards (`search_started`) until `/products/search` returns, so `.card.first()` can click a product from the unfiltered list. | High |
| P06 | 18 | Selector | `#btn-add-to-cart` relies on an implementation id instead of the test contract (`data-test="add-to-cart"`) or role (`button "Add to cart"`). | Ids are renamed in refactors without notice; the app exposes `data-test` precisely to avoid this. | Medium |
| P07 | 22 | Selector | `#lblCartCount` implementation id for the cart badge (contract is `data-test="cart-quantity"`). | Same as P06; also the badge only exists after the first add, so `textContent()` can return `null` immediately. | Medium |
| P08 | 22–23 | Assertion | `expect(await locator.textContent()).toBe('1')` reads the value **once** (no retry). | If the badge updates a few ms later (async cart API), the assertion fails even though the app is correct; with the fixed wait removed it fails almost always. Needs `await expect(locator).toHaveText('1')`. | High |
| P09 | 6–23 | Coverage | The requirement is "product, quantity and **price** in the cart" but the script never opens the cart; it only checks a badge counter. | A wrong product, wrong price or wrong quantity in the cart would still pass (false positive). No check that the page loaded, that the search ran, or that the right product was opened. | High |
| P10 | 7 | Configuration | Absolute URL `https://practicesoftwaretesting.com/` hardcoded instead of `page.goto('/')` with `baseURL`. | Cannot run against another environment (local/staging/CI) without editing code; diverges from `playwright.config.ts`. | Medium |
| P11 | 9, 23 | Test data | Magic values `'Pliers'` and `'1'` inline; expected value assumes an empty cart. | Data changes require code edits; if the cart is not empty (shared state / reused context) the badge is not `1`. | Low |
| P12 | 1–24 | Structure / Maintainability | No Page Objects, no `test.step`, no fixtures, test title does not match what is verified; `testIdAttribute` not configured. | Locators are duplicated in every spec; one UI change requires editing every test; reports are hard to read when it fails. | Medium |

**Result of running the initial script** (`npm run test:legacy`, 2026-12-03):

```text
Running 1 test using 1 worker
  x  1 [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart (5.5s)

  1) [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart

    Error: locator.click: Error: strict mode violation: locator('button.btn-secondary') resolved to 2 elements:
        1) <button type="button" data-test="filters" ... class="btn btn-secondary d-block d-md-none btn-block mb-3">…</button> aka locator('button').filter({ hasText: 'Filters' })
        2) <button type="submit" data-test="search-submit" class="btn btn-secondary">Search </button> aka locator('[data-test="search-submit"]')

    > 10 |   await page.locator('button.btn-secondary').click();

  1 failed
    [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart
```

---

## Exercise 2 — Strategy and implementation (55%)

### 2.1 Solution proposal (20%)

One row per problem in table 1.2 (same ID).

| ID | Recommended technical solution | Playwright API / technique | Where it is applied (file:line) |
|---|---|---|---|
| P01 | `<how you solve it>` | `<e.g. getByPlaceholder, expect().toBeVisible(), waitForResponse>` | `<tests/cart/TC01-...spec.ts:NN>` |
| P02 | | | |
| P03 | | | |
| P04 | | | |
| P05 | | | |
| P06 | | | |
| P07 | | | |
| P08 | | | |

**Design decisions** (folder structure, Page Objects, fixtures, data and credential handling):

- `<decision and justification>`
- `<decision and justification>`

### 2.2 Functional implementation (35%)

| TC | Spec file | Status |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | `<passes / fails>` |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | `<passes / fails>` |

**Implementation checklist** (mark with `x`):

- [ ] No `waitForTimeout` in my code
- [ ] `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` locators (CSS only when justified with a comment)
- [ ] Web-first assertions (`await expect(locator)...`) — no `expect(await ...textContent())`
- [ ] TC01 validates **product, quantity and price** in the cart
- [ ] TC02 reaches the **order confirmation** and validates it
- [ ] After every navigation I assert that the page loaded
- [ ] Credentials read from `.env` / `process.env`, not written in code
- [ ] Tests are independent (each one can run on its own)
- [ ] `npm run typecheck` with no errors

**Execution evidence** (`npx playwright test tests/cart tests/checkout`):

```text
<paste the full command output here — it must show the tests passing>
```

HTML report: screenshot in `evidence/report.png` — [ ] included

### AI usage — manual adjustments

In addition to the `// AI-ADJUSTMENT:` comment in each spec, summarize here:

| # | What the AI suggested | What was wrong / why it did not work | What you adjusted manually |
|---|---|---|---|
| 1 | `<...>` | `<...>` | `<...>` |
| 2 | | | |

<!-- If you did not use AI, write: "No AI was used." -->

---

## Theory section (complementary)

Answer in your own words, 2 to 5 lines per question. Where it applies, use an example from the
initial script or from your implementation.

**T1. Auto-waiting.** Which checks (*actionability checks*) does Playwright run before executing
a `click()`? Why does that make `waitForTimeout()` unnecessary?

> Answer:

**T2. Web-first assertions.** What is the difference between
`expect(await locator.textContent()).toBe('1')` and `await expect(locator).toHaveText('1')`?
Which one reduces flakiness, and why?

> Answer:

**T3. Locators.** Rank from most to least recommended and justify:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
When is it acceptable to use CSS or XPath?

> Answer:

**T4. Strict mode.** What is a *strict mode violation* in Playwright? Explain why it happens when
running the initial script and how you fixed it.

> Answer:

**T5. Network vs. UI synchronization.** When would you use `page.waitForResponse()` and when a
UI assertion (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Give an example in Toolshop.

> Answer:

**T6. Page Object Model.** What should a Page Object contain and what should it not contain (for
example, assertions)? What concrete benefit does it give if the cart UI changes?

> Answer:

**T7. Fixtures.** What advantage do Playwright *fixtures* have over `beforeEach`/`afterEach`?
Describe a fixture with *setup* and *teardown* that would be useful for these tests (for example,
for the cart).

> Answer:

**T8. Independence and test data.** Everyone uses the same `customer@…` account and tests run in
parallel (`fullyParallel: true`). What risk does this create for the cart and the checkout? Why
should the expected price and the credentials not be *hardcoded* in the test, and where would you
get the expected price from deterministically?

> Answer:

**T9. API for setup.** How would you use the Toolshop API (Swagger) to make TC02 faster and more
stable? Which part of the flow must still be validated through the UI?

> Answer:

**T10. Responsible AI usage.** Name two risks of accepting AI-generated automation code without
review, and how you detected or mitigated them in this exam.

> Answer:

---

## Final comments (optional)

`<known limitations, improvements you would make with more time, difficulties you faced>`
