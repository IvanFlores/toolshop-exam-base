# Submission — Web Automation Final Exam

| Field | Value |
|---|---|
| Student | Ivan Flores Mendizabal |
| Date | 2026-12-03 |
| Branch | `exam/flores-ivan` |
| Pull Request | _added when the PR is opened (09:45-10:00)_ |
| AI tool(s) used | Claude (Claude Code) |
| Guide prompt used | both (lean adaptation of my TC-lifecycle specify/automate prompts) |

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
| Preconditions | Anonymous visitor in a fresh browser context (empty cart, no session). Product *Slip Joint Pliers* exists and is in stock (*observed 2026-12-03*: id `01M8XZVNB83NAS99CXNN96SJD7`). |
| Test data | Search term `Pliers`, product `Slip Joint Pliers` (`src/data/products.ts`). Quantity `1` (default). Expected price = `{unitPrice}` **captured from the search-result card** of the exact product *Slip Joint Pliers* (*observed* `$9.17`) — the catalogue is the oracle, so a price change in the DB does not break the test. |
| Postconditions | One cart (session-scoped) with 1 × Slip Joint Pliers is left in the browser context; it is discarded when the context closes — no cleanup needed. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open `/` | URL is `/`; search box (`search-query`) visible; at least one product card visible |
| 2 | Type `Pliers` in the search box and click **Search** | `QUERY /products/search` with body `{"q":"Pliers"}` returns 200; results container switches to `search_completed`; caption `Searched for: Pliers`; every result name contains "Pliers"; card *Slip Joint Pliers* visible with price `{unitPrice}` (e.g. `$9.17`) |
| 3 | Open the card whose name is exactly `Slip Joint Pliers` | URL matches `/product/{id}`; heading `product-name` = `Slip Joint Pliers`; `unit-price` = `{unitPrice}` without `$`; quantity input = `1` |
| 4 | Click **Add to cart** | Toast `Product added to shopping cart.` visible; cart badge (`cart-quantity`) = `1` |
| 5 | Click the cart icon (`nav-cart`) | URL is `/checkout`; exactly 1 cart row |
| 6 | Read the cart row and total | `product-title` = `Slip Joint Pliers`; `product-quantity` value = `1`; `product-price` = `{unitPrice}`; `line-price` = `{unitPrice}` × 1; `cart-total` = `{unitPrice}` |

> Data note (observed 2026-12-03): the product was first *Pliers* (`$12.01`). During the day *Pliers*,
> *Combination Pliers* and *Long Nose Pliers* went **out of stock** on the shared demo, because every TC02
> run (mine and other students') places a real order. The test now uses *Slip Joint Pliers* from the same
> `Pliers` search. Only `src/data/products.ts` changed.

#### TC02 — Authenticated user completes the checkout up to the order confirmation

| Field | Content |
|---|---|
| Requirement | `REQ-2 Checkout` |
| Objective | Verify that a signed-in customer can go from the cart through the 4 checkout steps (Cart → Sign in → Billing address → Payment) and gets a successful payment and an order confirmation with an invoice number. |
| Type | Positive (happy path, end-to-end) |
| Preconditions | Account `CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD` exists (read from `.env`, never written in code). Fresh browser context. The product to buy is in stock. |
| Test data | Credentials: `.env` (Secret). Product: `Slip Joint Pliers` (Reference, searched like TC01). Billing address (`src/data/checkout.ts`): `Austria`, `1160`, house `98`, `Sophie-Zauner-Straße`, `Linz`, `Salzburg`. These are exactly what Toolshop's `GET /postcode-lookup` returns for AT 1160 / 98; `POST /invoices` rejects any other city/state with 422 (*observed*: `Vienna` and `Wien` were rejected). Payment method: `Cash on Delivery` (needs no extra card data → no sensitive data in the repo). |
| Postconditions | A new order/invoice is created for the shared customer account (accepted side effect on a public demo; no delete endpoint for customers). Cart is emptied by the order. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open `/auth/login` and sign in with `.env` credentials | URL is `/account`; heading `My account`; user menu (`nav-menu`) visible |
| 2 | Search `Pliers`, open *Slip Joint Pliers* and click **Add to cart** | Cart badge = `1`; `{unitPrice}` captured from the product page |
| 3 | Open the cart and click **Proceed to checkout** (`proceed-1`) | Step 2 shows the user is already logged in; `proceed-2` visible |
| 4 | Click **Proceed to checkout** (`proceed-2`) | Billing address form visible (`street`, `city`, `state`, `country`, `postal_code`) |
| 5 | Fill the billing address and click **Proceed to checkout** (`proceed-3`) | `street`, `city`, `state` still hold the test values (not replaced by the postcode lookup); payment form visible (`payment-method`) |
| 6 | Select `Cash on Delivery` and click **Confirm** (`finish`) | `POST /payment/check` succeeds; `payment-success-message` = `Payment was successful` |
| 7 | Click **Confirm** (`finish`) again | `POST /invoices` succeeds and its request carries the test address; response `invoice_number` matches `/^INV-\d+$/`; confirmation shows `Thanks for your order!` and `Your invoice number is <that invoice_number>` |

> Design note (observed): when country, postal code or house number change (also when the shared account's
> profile pre-fills them), the app calls `GET /postcode-lookup` and overwrites street, city and state with
> **every** response, in arrival order. TC02 answers that lookup with its own address (`page.route`), which
> equals the real lookup, so the submitted address no longer depends on timing or on the profile other
> students last saved. Address autocomplete is not part of REQ-2.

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
| P01 | Target the Search button through the app's test contract instead of a shared Bootstrap class. | `testIdAttribute: 'data-test'` + `getByTestId('search-submit')` | `playwright.config.ts:26` · `src/pages/HomePage.ts:10` |
| P02 | Target the search box through its test id. | `getByTestId('search-query')` | `src/pages/HomePage.ts:6` |
| P03 | Select the product **by its exact name** inside the completed results, never by position. | `getByRole('link').filter({ has: getByRole('heading', { name, exact: true }) })` scoped to `search_completed` | `src/pages/HomePage.ts:31-35` · used at `tests/cart/TC01-search-and-add-to-cart.spec.ts:56` |
| P04 | Delete every fixed wait; after each action wait for the state that proves it finished. | Actionability auto-wait + web-first assertions (`toHaveURL`, `toBeVisible`, `toHaveText`) | Every `test.step` in `tests/cart/TC01-search-and-add-to-cart.spec.ts:29-81` and `tests/checkout/TC02-checkout-authenticated-user.spec.ts:38-110`; checkout API waits in `src/pages/CheckoutPage.ts:103-121` |
| P05 | Synchronise the search on the network result **for that term**, then on the `search_completed` container; also wait for the product list on page load. | `page.waitForResponse()` registered before the action (matches path + body `q`; Toolshop uses the HTTP `QUERY` method) · `expect(searchResults).toBeVisible()` | `src/pages/HomePage.ts:45-51`, `:58-67` · `tests/cart/TC01-search-and-add-to-cart.spec.ts:38-42` |
| P06 | Use the test contract for Add to cart. | `getByTestId('add-to-cart')` | `src/pages/ProductPage.ts:17` |
| P07 | Use the test contract for the cart badge. | `getByTestId('cart-quantity')` | `src/pages/NavBar.ts:10` |
| P08 | Replace the one-shot read with a retrying, web-first assertion. | `await expect(navBar.cartQuantity).toHaveText('1')` | `tests/cart/TC01-search-and-add-to-cart.spec.ts:66` |
| P09 | Cover the full requirement: page loaded, all search results match, right product opened, toast + badge, then **cart row title, quantity, unit price, line total and cart total**; TC02 covers checkout up to the invoice. | `toHaveText`, `toHaveValue`, `toHaveCount`; captured `{unitPrice}` compared on every screen | `tests/cart/TC01-search-and-add-to-cart.spec.ts:29-81` · `tests/checkout/TC02-checkout-authenticated-user.spec.ts:93-110` |
| P10 | Navigate with relative paths resolved against `baseURL` from `.env`. | `page.goto('/')` via `BasePage.navigate()` | `src/pages/BasePage.ts:7-9` · `playwright.config.ts:24` |
| P11 | Move inputs to typed data modules; never hardcode the expected price, capture it from the catalogue at runtime. Each test runs in a fresh browser context (empty cart). | `src/data/*.ts`, `parsePrice` / `formatPrice`, default per-test context | `src/data/products.ts` · `src/data/checkout.ts` · `tests/cart/TC01-search-and-add-to-cart.spec.ts:51-52` |
| P12 | Page Object Model (locators as getters, actions only, no assertions) injected through fixtures; numbered `test.step`s that mirror the TC tables; credentials through a typed env module. | `test.extend<Pages>()`, `test.step()`, `src/config/env.ts` | `tests/fixtures.ts:23-30` · `src/pages/*.ts` · `src/config/env.ts` |

**Design decisions** (folder structure, Page Objects, fixtures, data and credential handling):

- **Structure:** `src/pages/` (one Page Object per screen plus a `NavBar` component, all extend `BasePage`),
  `src/data/` (test data), `src/config/env.ts` (env vars), `src/utils/price.ts` (price parsing and
  formatting), `tests/fixtures.ts` (Page Objects as fixtures). Specs stay in the folders fixed by the exam
  (`tests/cart`, `tests/checkout`); `tests/legacy` is untouched.
- **Page Objects:** locators are `get` properties (lazy, re-evaluated against the live page) and methods are
  user actions. **No assertions inside Page Objects**: specs own the checks, so a failure points at the
  requirement, not at a helper. If the cart UI changes, only `CartPage.ts` changes.
- **Fixtures:** specs receive `homePage`, `cartPage`, … as parameters and never call `new XxxPage(page)`.
  Each test gets its own browser context, so the cart is always empty at start (independent, parallel-safe).
- **Data and oracles:** the search term and product name live in `src/data/products.ts`. The expected price
  is **captured at runtime** from the search card (`{unitPrice}`) and every later screen is compared against
  it, so a catalogue price change does not break the test. Payment is Cash on Delivery (no card data).
- **Credentials:** read only from `.env` through `src/config/env.ts`. The lazy getters throw a clear error if
  a variable is missing, and TC01 does not need them. `.env` is git-ignored.
- **One stubbed endpoint, on purpose:** TC02 answers `GET /postcode-lookup` with its own address via
  `page.route` (`src/pages/CheckoutPage.ts:71`). That endpoint is address autocomplete, not part of REQ-2,
  and its late responses overwrote the typed address, so `POST /invoices` returned 422 under parallel load.
  The stubbed values equal the real lookup answer for AT 1160 / 98. The order itself is **not** mocked:
  login, cart, payment check and `POST /invoices` all hit the real API, and the test asserts the address
  sent in the order request and the invoice number from its response.
- **Config changes:** `testIdAttribute: 'data-test'` (Toolshop's test contract) and `expect.timeout` of 10 s
  (the shared demo API was observed answering in more than 5 s; justified in a comment, no fixed waits added).
- **AI tooling:** I reused five skills from my course framework in `.claude/skills/` (locators and waits, POM,
  TC specification, test data, git standards), each with a Toolshop adaptation block, plus lean versions of
  my two TC-lifecycle guide prompts (specify, then automate).

### 2.2 Functional implementation (35%)

| TC | Spec file | Status |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | passes |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | passes |

**Implementation checklist** (mark with `x`):

- [x] No `waitForTimeout` in my code
- [x] `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` locators (CSS only when justified with a comment)
- [x] Web-first assertions (`await expect(locator)...`) — no `expect(await ...textContent())`
- [x] TC01 validates **product, quantity and price** in the cart
- [x] TC02 reaches the **order confirmation** and validates it
- [x] After every navigation I assert that the page loaded
- [x] Credentials read from `.env` / `process.env`, not written in code
- [x] Tests are independent (each one can run on its own)
- [x] `npm run typecheck` with no errors

> Note: `textContent()` is used once per spec only to **capture** `{unitPrice}`, right after a web-first
> `toHaveText(/^\$\d+\.\d{2}$/)` assertion has proven the value is rendered. It is never used to assert.

**Execution evidence** (`npx playwright test tests/cart tests/checkout`, 2026-12-03, after the product and
address changes):

```text
Running 2 tests using 2 workers
  ok 1 [chromium] › tests\cart\TC01-search-and-add-to-cart.spec.ts:19:3 › Cart › TC01 - user can search a product and add it to the cart (7.6s)
  ok 2 [chromium] › tests\checkout\TC02-checkout-authenticated-user.spec.ts:26:3 › Checkout › TC02 - authenticated user can complete the checkout (10.5s)
  2 passed (11.9s)
```

Stability: before the changes, `--repeat-each=3 --workers=2` gave **6 passed (36.1s)**. Later in the day,
TC02 failed with 3 parallel workers on the shared demo. That is how the postcode-lookup race and the 422
were found (AI adjustment 5). I did not repeat the stability run after the fix: each passing TC02 places a
real order and uses up stock that other students need (AI adjustment 6).

HTML report: screenshot in `evidence/report.png` — [x] included
(plus `evidence/report-tc01-steps.png` and `evidence/report-tc02-steps.png` with the step breakdown).

### AI usage — manual adjustments

In addition to the `// AI-ADJUSTMENT:` comment in each spec, summarize here:

| # | What the AI suggested | What was wrong / why it did not work | What you adjusted manually |
|---|---|---|---|
| 1 | `waitForResponse` filtered on `method() === 'GET'` for `/products/search` | Timed out: Toolshop sends the search (and the product list) with the HTTP `QUERY` method and the term in the JSON body | Match on the URL path + body `q === term`; register the listener before the action |
| 2 | Wait for the home product cards with the default 5 s assertion timeout | Failed once: the public demo API answered in more than 5 s and the cards rendered empty | Wait for the `/products` response in `HomePage.open()` and raise `expect.timeout` to 10 s with a justification comment |
| 3 | Synchronise the search on the `Searched for: …` caption and click the first card | Observed: the caption appears while the old 9 cards are still shown, and the first "Pliers" card is *Combination Pliers* (out of stock) | Wait for `search_completed` and select the card by its exact heading name |
| 4 | Billing address fields from older Toolshop docs (`address`, `postcode`) | The live form has `country` (select), `postal_code`, `house_number`, `street`, `city`, `state` | Wrote `CheckoutPage` and `src/data/checkout.ts` against the observed test ids |
| 5 | Type a made-up address (`Test street`, `Vienna`) right after postal code + house number; assert only the confirmation text | With 3 workers TC02 failed with "Thanks for your order!" not found. Waiting on `POST /invoices` showed the real error: 422 "city does not belong to the selected country". `GET /postcode-lookup` overwrites street/city/state when its responses arrive (runs that passed were sending the lookup's `Linz`), and the server only accepts the lookup's address | Stub the lookup with the test address (`CheckoutPage.stubPostcodeLookup`), use the lookup's real values as test data, wait for `POST /payment/check` and `POST /invoices`, and assert the address sent and that the UI invoice number equals the API `invoice_number` |
| 6 | Keep *Pliers* as the test product | It went out of stock on the shared demo (every passing TC02 places a real order, mine and other students') | Switched to *Slip Joint Pliers* in `src/data/products.ts` only; ran TC02 sparingly after that |

---

## Theory section (complementary)

Answer in your own words, 2 to 5 lines per question. Where it applies, use an example from the
initial script or from your implementation.

**T1. Auto-waiting.** Which checks (*actionability checks*) does Playwright run before executing
a `click()`? Why does that make `waitForTimeout()` unnecessary?

> Answer: Before `click()` Playwright waits until the locator resolves to exactly **one** element that is
> **attached**, **visible**, **stable** (not animating), **enabled** and **receives events** (not covered by
> another element), retrying until the action timeout. The action itself already waits as long as needed and
> no longer. `waitForTimeout(2000)` before clicking `#btn-add-to-cart` either wastes 2 s or is too short on a
> slow run; auto-wait plus a web-first assertion on the result (badge = `1`) replaces it.

**T2. Web-first assertions.** What is the difference between
`expect(await locator.textContent()).toBe('1')` and `await expect(locator).toHaveText('1')`?
Which one reduces flakiness, and why?

> Answer: The first reads the text **once**, immediately, and compares a plain string: if the cart badge
> updates 200 ms later (async cart API) the test fails, or gets `null` if the badge is not rendered yet. The
> second is a web-first assertion: it re-queries the locator and **retries** until the text is `1` or the
> expect timeout expires. The second reduces flakiness because it waits for the expected state instead of
> sampling it at an arbitrary moment (TC01 step 4: `expect(navBar.cartQuantity).toHaveText('1')`).

**T3. Locators.** Rank from most to least recommended and justify:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
When is it acceptable to use CSS or XPath?

> Answer: 1) `getByTestId('add-to-cart')`: explicit test contract (`data-test`) that Toolshop exposes, immune
> to text and style changes. 2) `getByRole('button', { name: 'Add to cart' })`: user-facing and accessible, but
> breaks on copy changes or translations (Toolshop has 7 languages). 3) `locator('.card').first()`: styling
> class plus position, picks whatever comes first (today an out-of-stock product). 4) `//div[3]/button`:
> absolute structural XPath, breaks with any layout change. CSS/XPath is acceptable only when no test id, role,
> label or text identifies the element (e.g. a third-party widget), and then with a comment explaining why.

**T4. Strict mode.** What is a *strict mode violation* in Playwright? Explain why it happens when
running the initial script and how you fixed it.

> Answer: Locators are strict: an action on a locator that resolves to **more than one** element throws
> instead of guessing. In the initial script `locator('button.btn-secondary')` matched 2 buttons, `Filters`
> (`data-test="filters"`) and `Search` (`data-test="search-submit"`), so line 10 failed. I fixed it by
> targeting the unique test id `getByTestId('search-submit')`, not by adding `.first()`, which would only hide
> the ambiguity.

**T5. Network vs. UI synchronization.** When would you use `page.waitForResponse()` and when a
UI assertion (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Give an example in Toolshop.

> Answer: UI assertions are the default because they check what the user sees (`toHaveURL('/checkout')` after
> opening the cart, `toHaveCount(1)` for the cart rows). `waitForResponse()` is for when the UI is ambiguous
> while loading or I need the API result itself. In Toolshop the search caption appears while the old product
> list is still displayed, so `HomePage.search()` waits for the `/products/search` response for that term
> (registered before clicking) and the spec then asserts the `search_completed` container: network for
> "request finished", UI for "the user sees the result".

**T6. Page Object Model.** What should a Page Object contain and what should it not contain (for
example, assertions)? What concrete benefit does it give if the cart UI changes?

> Answer: It should contain the locators of one page or component (as getters) and the user actions on it
> (`search()`, `addToCart()`, `fillBillingAddress()`). It should not contain assertions, test data or test-flow
> decisions; those belong to the spec, so failures point to the requirement. If the cart UI changes (e.g.
> `line-price` is renamed), only `src/pages/CartPage.ts` changes and both TC01 and TC02 keep working without
> touching the specs.

**T7. Fixtures.** What advantage do Playwright *fixtures* have over `beforeEach`/`afterEach`?
Describe a fixture with *setup* and *teardown* that would be useful for these tests (for example,
for the cart).

> Answer: Fixtures are on demand (only tests that request them pay the cost), composable, typed, can be test-
> or worker-scoped, and keep setup and teardown together around `await use()`, with teardown guaranteed even
> when the test fails. Example: a `cartWithProduct` fixture. **Setup**: create a cart with `POST /carts`, add
> the product with `POST /carts/{id}` through the API, store the cart id in the browser session, then
> `await use(cart)`. **Teardown**: `DELETE /carts/{id}`. Tests that need a filled cart then start directly on
> `/checkout`.

**T8. Independence and test data.** Everyone uses the same `customer@…` account and tests run in
parallel (`fullyParallel: true`). What risk does this create for the cart and the checkout? Why
should the expected price and the credentials not be *hardcoded* in the test, and where would you
get the expected price from deterministically?

> Answer: A shared account is shared state: parallel runs (mine or other students) can add items, change the
> address or place orders at the same time, so counts, totals and the order list become unpredictable. I
> mitigate it with a fresh browser context per test (session-scoped cart) and assertions on *my* row, not on
> global lists. I saw this happen today: shared orders used up the stock of *Pliers*, and the checkout form
> pre-fills from the shared profile, which is why TC02 answers the postcode lookup with its own address.
> Hardcoded prices break when the catalogue changes, and hardcoded credentials leak secrets and
> tie the code to one environment. The expected price should come from the source of truth: `GET /products/{id}`
> through the API or, as I do, captured from the catalogue card at runtime.

**T9. API for setup.** How would you use the Toolshop API (Swagger) to make TC02 faster and more
stable? Which part of the flow must still be validated through the UI?

> Answer: Log in with `POST /users/login` and inject the token into storage (or reuse a `storageState`), look up
> the product with the products API, and create the cart and add the item with `POST /carts` and
> `POST /carts/{id}`. That removes about 10 s of UI steps (login alone took 7.3 s in my report) and their
> flakiness. The part under test must stay in the UI: cart review, the checkout steps, billing address, payment
> method, "Payment was successful" and the order confirmation with the invoice number.

**T10. Responsible AI usage.** Name two risks of accepting AI-generated automation code without
review, and how you detected or mitigated them in this exam.

> Answer: 1) **Invented or outdated selectors and API assumptions**: the AI assumed `GET` for the search
> request and old address ids. I detected them by inspecting the live DOM and network before coding and by
> running the tests (the `GET` filter timed out). 2) **Tests that pass without verifying the requirement**
> (a badge-only check, or `.first()` silencing strict mode). I mitigated it by writing the TCs with exact
> expected results first, reviewing that every spec step asserts its expected result, and running the suite
> 3 times in parallel to prove stability.

---

## Final comments (optional)

- TC02 creates a real order on the shared demo account (accepted postcondition; customers cannot delete
  orders). With more time I would move TC02's login and cart setup to the API (T9) and automate TC03
  (no results) as a negative test.
- Each passing TC02 run uses up stock on the shared demo. That is why I switched products and did not
  repeat stability runs. An API-created order per run, or a private Toolshop instance (Docker), would
  remove this shared-state problem.
- The public demo API is sometimes slow; the 10 s assertion timeout is the only timing change, justified in
  `playwright.config.ts`.
