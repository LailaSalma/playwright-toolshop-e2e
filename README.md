# playwright-toolshop-e2e

End-to-end UI tests for [Practice Software Testing](https://practicesoftwaretesting.com/) ("Toolshop"), a public demo web shop with a REST API and several user roles. The framework is written in TypeScript with Playwright Test and runs on Chromium, Firefox and WebKit.

> **Status: in progress.** The framework is being built in small pull requests. Configuration, page objects, custom fixtures, session reuse, API-based test data, environment config and network control are in place. The tests cover login, account, favorites, product sorting, and how the product list behaves when the API is slow, fails or sends unusual data. Tagged suites and CI are next (see [Roadmap](#roadmap)).

## Tech stack

- [Playwright Test](https://playwright.dev/) (`@playwright/test` 1.65)
- TypeScript
- Node.js 22, 24 or 26 (the versions Playwright currently supports)
- [dotenv](https://github.com/motdotla/dotenv) to load local settings from `.env`

## Project structure

```
playwright-toolshop-e2e/
├── api/
│   └── toolshop-api.ts      # ToolshopApi: one method per Toolshop API call used in setup and cleanup
├── config/
│   └── env.ts               # reads environment variables and fails fast when one is missing
├── data/
│   └── user-factory.ts      # buildUser(): a complete, unique user for every call
├── fixtures/
│   ├── test-fixtures.ts     # custom fixtures that hand page objects to tests
│   └── data-fixtures.ts     # fixtures that create test data through the API and delete it afterwards
├── mocks/
│   └── product-mocks.ts     # changes, delays or breaks the browser's product requests for one test
├── pages/
│   ├── login-page.ts        # LoginPage: locators and actions for /auth/login
│   ├── account-page.ts      # AccountPage: the "My account" page at /account
│   ├── favorites-page.ts    # FavoritePage: the favorites list at /account/favorites
│   └── products-page.ts     # ProductsPage: the product list on the home page, with sorting
├── tests/
│   ├── toolshop.setup.ts    # logs in once as the customer and saves the session
│   ├── login.spec.ts        # customer login through the form, starts as a guest
│   ├── account.spec.ts      # opens "My account" directly with the saved session
│   ├── favorites.spec.ts    # a fresh user sees a product favorited through the API
│   ├── product-sorting.spec.ts  # the list shows exactly the products the API returned for a sort
│   ├── product-stock.spec.ts    # every card is labelled when the API reports products out of stock
│   ├── product-loading.spec.ts  # placeholders show while the API is slow, then the products replace them
│   └── product-errors.spec.ts   # a lost connection to the API (known bug, see below)
├── playwright/.auth/        # session files written at run time (git-ignored)
├── .env.example             # template for .env: variable names and public demo values
├── playwright.config.ts     # loads .env, base URL, test id attribute, projects, reporters
└── package.json
```

Specs import `test` and `expect` from the fixtures files instead of `@playwright/test`. A test asks for what it needs by name, such as `{ loginPage, accountPage }`, and receives a fresh instance, so specs contain no setup code and no `new`. `data-fixtures.ts` builds on `test-fixtures.ts`, so a spec that imports it gets the page objects and the data fixtures (`newUser`, `favoriteProduct`) together.

## Getting started

Clone the repo and install the dependencies and browsers:

```bash
git clone https://github.com/LailaSalma/playwright-toolshop-e2e.git
cd playwright-toolshop-e2e
npm ci
npx playwright install --with-deps
```

Create your local environment file from the template:

```bash
cp .env.example .env
```

`.env.example` holds the public demo accounts and addresses of practicesoftwaretesting.com, so the copy works as it is. `.env` is git-ignored and never committed. Without it, the run stops at once with `Missing environment variable ...`.

Run the whole suite on all three browsers:

```bash
npx playwright test
```

Other useful commands:

```bash
npx playwright test --project=chromium   # one browser only
npx playwright test --ui                 # UI mode, for debugging
npx playwright show-report               # open the last HTML report
```

By default the tests run against the public site and its API, so no local server is needed. They use the demo customer and admin accounts that the site publishes for practice, and they register throwaway users of their own.

## Configuration

### Environment variables

Everything that differs between environments comes from environment variables. Locally they are loaded from `.env`; a variable that is already set in the shell wins over the file.

| Variable | Used for | Value in `.env.example` |
| --- | --- | --- |
| `TOOLSHOP_BASE_URL` | the web UI, as Playwright's `baseURL` | `https://practicesoftwaretesting.com` |
| `TOOLSHOP_API_URL` | the API client | `https://api.practicesoftwaretesting.com` |
| `TOOLSHOP_CUSTOMER_EMAIL`, `TOOLSHOP_CUSTOMER_PASSWORD` | the customer login (setup project and login test) | public demo customer |
| `TOOLSHOP_ADMIN_EMAIL`, `TOOLSHOP_ADMIN_PASSWORD` | deleting test users after each test | public demo admin |

URLs are written without a trailing slash. To run against a local Docker copy of Toolshop, set `TOOLSHOP_BASE_URL` and `TOOLSHOP_API_URL` in `.env` to the local addresses (`http://localhost:4200` and `http://localhost:8091`). Change both together, so the UI and the API point at the same database.

One-off overrides work from the shell without editing `.env`:

```bash
TOOLSHOP_BASE_URL=http://localhost:4200 TOOLSHOP_API_URL=http://localhost:8091 npx playwright test
```

### Playwright settings

The remaining settings live in `playwright.config.ts`:

- `baseURL` comes from `TOOLSHOP_BASE_URL`, so tests navigate with relative paths such as `/auth/login`.
- `testIdAttribute` is `data-test`, which is the attribute the app uses. `getByTestId('email')` therefore finds `data-test="email"`.
- The `toolshop-setup` project runs `tests/*.setup.ts` before anything else. The `chromium`, `firefox` and `webkit` projects depend on it and load the saved customer session from `playwright/.auth/customer.json` into every test.
- Tests run fully parallel. On CI (`CI` set), the config forbids `test.only`, retries failed tests twice, and adds `dot` and `junit` reporters next to the HTML report.
- Failure evidence: a screenshot on every failure, plus a trace and a video on the first retry.

## Design decisions

**Page objects hold locators and actions, and tests hold assertions.** `LoginPage.login(email, password)` fills the form and clicks the button, but it does not check where the user lands. The same method can then serve a valid-login test and an invalid-login test, each with its own expected result.

**Fixtures only construct page objects.** The `loginPage` fixture creates a `LoginPage` and passes it to the test. Navigation stays in the spec or its `beforeEach`, so a reader can see where each test starts. Fixtures that set up real state are named after that state (`newUser`, `favoriteProduct`) and clean up after themselves.

**Log in once per run, not once per test.** The setup project logs in through the form, waits until the "My account" page is showing, and saves the session to `playwright/.auth/customer.json`. Toolshop keeps the session token in localStorage, and Playwright's storage state saves it along with the cookies. Every browser project starts from that file, so a test that needs a logged-in customer goes straight to its page. Only `login.spec.ts` exercises the login form, and it clears the session so it starts as a guest. The account test fails when run without the session, so it passes because of the login and not because the page is public. The session file works like a password while it is valid, so `.gitignore` keeps `playwright/.auth/` out of the repo.

**Locators follow a fixed priority.** Role and accessible name come first, then `data-test` ids, and CSS or XPath only as a last resort. Page headings use role and name because every Toolshop heading shares the same `data-test="page-title"` id, so a test id would not tell them apart. The one CSS locator is `loadingCards` (`.card.skeleton`): the loading placeholders have no role, text or test id, so their styling class is the only handle.

**No hard waits.** The suite relies on Playwright's auto-waiting and web-first assertions such as `toBeVisible()`. There is no `waitForTimeout` anywhere. The only pause in the code is inside `delayProductQueries`, where it plays a slow server. The test itself still waits only through assertions that retry.

**Tests create their own data through the API.** All visitors of the public site share one database, and the browser projects run in parallel. A test that relies on existing records, or on the shared customer account, can break whenever someone else changes them. Two browsers adding the same favorite for the same customer get a `409 Conflict`, for example. So each test that needs user data gets its own user. `buildUser()` returns a complete user with a random part in the email, password and last name. The `newUser` fixture registers that user through the API before the test and deletes it as admin afterwards. `favoriteProduct` depends on `newUser`, adds one favorite through the API and deletes it after the test. Playwright runs teardowns in reverse order, so the favorite is gone before the user is deleted, which the API requires. Setting up through the API takes one request instead of a walk through the registration form, and a broken registration page cannot fail unrelated tests.

**API calls live in one client.** `ToolshopApi` has one method per call (`login`, `registerUser`, `deleteUser`, `findProduct`, `addFavorite`, `deleteFavorite`), so the fixtures read as setup, `use`, teardown, without URLs, headers or JSON handling. The client is handed out as the `toolshopApi` fixture, the same way page objects are. Unlike page objects, its methods check the response status. Those checks are not test expectations; they make sure setup really happened, so a failed setup stops the test with a clear status code instead of a confusing UI failure later. One known gap: if a fixture fails after creating data but before handing it to the test, its own cleanup does not run, and the data stays in the shared database.

**Environment values come from the environment, and a missing one fails fast.** No URL or account is hardcoded, so the same code runs against the public site, a local Docker copy, or CI, where the values arrive as environment variables instead of a `.env` file. All variable names live in `config/env.ts`, behind small functions such as `customerCredentials()` and `toolshopApiUrl()`. There are no fallback values: a forgotten variable stops the run with its name in the error, instead of quietly testing the wrong environment. Each value is read where it is needed and when it is needed. `baseURL` is read while the config loads, because no test can run without it. Credentials and the API address are read inside fixtures and tests, so only the tests that need them fail. The `newUser` fixture reads the admin credentials before it registers the user, so a missing admin password stops the test before any data exists, instead of leaving an undeletable user behind.

**Tests wait for the response their action caused.** `ProductsPage.sortBy()` starts listening before it selects the sort option, then returns the matching response to the spec. Toolshop sends product queries with the HTTP `QUERY` method and puts the parameters in the JSON body, and the first page load goes to the same `/products` address. So the match checks the method, the path and the `sort` value in the request body, and an earlier or unrelated response cannot satisfy it. The sort spec uses that response as the expected value: the cards must show exactly its product names, in its order. It checks the status and that the list is not empty first, because an empty response and an empty page would otherwise match.

**Mocks change the network for one test, not the app.** `mocks/product-mocks.ts` intercepts the browser's product queries through `page.route`. A private helper, `routeProductQueries`, lets everything except `QUERY /products` through, so each mock only says what it does to the request: `markAllProductsOutOfStock` edits the real response, `delayProductQueries` holds the request for a set time before sending it on, and `abortProductQueries` cuts the connection. Editing a real response keeps every other field real, so a mock does not drift away from the API's actual format. Mocks are only used for states the shared database cannot produce on demand. The main flows, such as sorting, run against the real backend.

**Known bugs are recorded as expected failures.** The error test describes the correct behaviour: when the connection to the product API is lost, an error message (an element with the `alert` role) appears. Toolshop's first product load has no error handling, so no message appears and the test fails. It is marked with `test.fail()` and a description of the bug, so the suite stays green while the bug exists, and Playwright reports the test the day it starts passing. Because `test.fail()` accepts any failure, the test is kept to one navigation and one assertion.

## Roadmap

- [x] Base configuration for three browsers
- [x] Page objects for the login and account pages
- [x] Custom fixtures for page objects
- [x] Log in once and reuse the stored session (storage state, one role per project)
- [x] Create and clean up test data through the Toolshop API
- [x] Credentials and URLs from environment variables (`.env`)
- [x] Network control: waiting for responses, mocking, slow and failing backend responses
- [ ] Tagged smoke and regression suites, visual and accessibility checks
- [ ] GitHub Actions pipeline with sharding, report artifacts and a Docker run
- [ ] ESLint, Prettier and type checking in CI