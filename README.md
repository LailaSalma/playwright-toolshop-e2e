# playwright-toolshop-e2e

End-to-end UI tests for [Practice Software Testing](https://practicesoftwaretesting.com/) ("Toolshop"), a public demo web shop with a REST API and several user roles. The framework is written in TypeScript with Playwright Test. It runs on Chromium, Firefox and WebKit, and on two emulated phones.

> **Status: in progress.** The framework is being built in small pull requests. Configuration, page objects, custom fixtures, session reuse, API-based test data, environment config, network control, a tagged smoke suite, and visual and accessibility checks are in place. The tests cover login, account, favorites, product sorting on desktop and phone, the look of the login form, the accessibility of the contact form, and how the product list behaves when the API is slow, fails or sends unusual data. CI is next (see [Roadmap](#roadmap)).

## Tech stack

- [Playwright Test](https://playwright.dev/) (`@playwright/test` 1.65)
- TypeScript
- Node.js 22, 24 or 26 (the versions Playwright currently supports)
- [axe](https://github.com/dequelabs/axe-core-npm) (`@axe-core/playwright`) for accessibility checks
- [dotenv](https://github.com/motdotla/dotenv) to load local settings from `.env`

## Project structure

```
playwright-toolshop-e2e/
├── a11y/
│   └── axe-scan.ts          # findViolations(): scans one part of a page with axe
├── api/
│   └── toolshop-api.ts      # ToolshopApi: one method per Toolshop API call used in setup and cleanup
├── components/
│   └── favorite-card.ts     # FavoriteCard: one card in the favorites list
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
│   ├── contact-page.ts      # ContactPage: the contact form at /contact
│   ├── favorites-page.ts    # FavoritePage: the favorites list at /account/favorites
│   └── products-page.ts     # ProductsPage: the product list on the home page, with filters and sorting
├── reporting/
│   └── attach-json.ts       # attachJson(): saves data as evidence in the test report
├── tests/
│   ├── toolshop.setup.ts    # logs in once as the customer and saves the session
│   ├── login.spec.ts        # customer login through the form, starts as a guest
│   ├── account.spec.ts      # opens "My account" directly with the saved session
│   ├── favorites.spec.ts    # a fresh user sees a product favorited through the API
│   ├── product-sorting.spec.ts  # the list shows exactly the products the API returned for a sort
│   ├── product-sorting.mobile.spec.ts  # the same sort on a phone, where the filters are collapsed
│   ├── product-stock.spec.ts    # every card is labelled when the API reports products out of stock
│   ├── product-loading.spec.ts  # placeholders show while the API is slow, then the products replace them
│   ├── product-errors.spec.ts   # a lost connection to the API (known bug, see below)
│   ├── login-form.visual.spec.ts    # the login form matches its approved screenshot
│   ├── login-form.visual.spec.ts-snapshots/  # the approved screenshot (Linux)
│   └── contact-page.a11y.spec.ts    # axe finds no unknown WCAG A or AA violations in the contact form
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

Run the full regression suite:

```bash
npx playwright test
```

Other useful commands:

```bash
npx playwright test --grep @smoke        # smoke suite: the critical journeys
npx playwright test --project=chromium   # one project only
npx playwright test --ui                 # UI mode, for debugging
npx playwright show-report               # open the last HTML report
```

The approved screenshot for the visual check was made on Ubuntu. Other machines can draw fonts differently, and on macOS or Windows no baseline exists yet, so the check can fail there without a defect. To leave it out:

```bash
npx playwright test --grep-invert "Login form appearance"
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
- The `toolshop-setup` project runs `tests/*.setup.ts` and saves the customer session. The desktop and phone projects depend on it and load that session into every test.
- Projects pick their specs by file name:

| Project | Specs | Starts as |
| --- | --- | --- |
| `chromium`, `firefox`, `webkit` | all `*.spec.ts` files without a suffix below | customer |
| `mobile-chrome` (Pixel 7), `mobile-safari` (iPhone 15) | `*.mobile.spec.ts` | customer |
| `visual` (desktop Chromium) | `*.visual.spec.ts` | guest |
| `accessibility` (desktop Chromium) | `*.a11y.spec.ts` | guest |

- Tests run fully parallel. On CI (`CI` set), the config forbids `test.only`, retries failed tests twice, fails the run if any test is flaky, and uses the `dot`, `html` and `junit` reporters.
- Failure evidence: a screenshot on every failure, plus a trace and a video on the first retry.

## Design decisions

**Page objects hold locators and actions, and tests hold assertions.** `LoginPage.login(email, password)` fills the form and clicks the button, but it does not check where the user lands. The same method can then serve a valid-login test and an invalid-login test, each with its own expected result.

**Repeated widgets are components.** `FavoriteCard` is built around the element of one card, and its name and delete button are searched for only inside that element. `favoritePage.favoriteCard('Bolt Cutters')` therefore returns the parts of that card, even when the page shows several.

**Fixtures only construct page objects.** The `loginPage` fixture creates a `LoginPage` and passes it to the test. Navigation stays in the spec or its `beforeEach`, so a reader can see where each test starts. Fixtures that set up real state are named after that state (`newUser`, `favoriteProduct`) and clean up after themselves.

**Log in once per run, not once per test.** The setup project logs in through the form, waits until the "My account" page is showing, and saves the session to `playwright/.auth/customer.json`. Toolshop keeps the session token in localStorage, and Playwright's storage state saves it along with the cookies. The desktop and phone projects start from that file, so a test that needs a logged-in customer goes straight to its page. Two specs clear the session and use the login form: `login.spec.ts`, because login is what it tests, and `favorites.spec.ts`, because it needs its own new user. The account test fails when run without the session, so it passes because of the login and not because the page is public. The session file works like a password while it is valid, so `.gitignore` keeps `playwright/.auth/` out of the repo.

**Locators follow a fixed priority.** Role and accessible name come first, then `data-test` ids, and CSS or XPath only as a last resort. Page headings use role and name because every Toolshop heading shares the same `data-test="page-title"` id, so a test id would not tell them apart. CSS classes are used only for containers that have no role, text or test id of their own: the loading placeholders (`.card.skeleton`), a favorites card (`.card`, narrowed down by its heading) and the card around the login and contact forms (`.auth-form`).

**No hard waits.** The suite relies on Playwright's auto-waiting and web-first assertions such as `toBeVisible()`. There is no `waitForTimeout` anywhere. The only pause in the code is inside `delayProductQueries`, where it plays a slow server. The test itself still waits only through assertions that retry.

**Tests create their own data through the API.** All visitors of the public site share one database, and the browser projects run in parallel. A test that relies on existing records, or on the shared customer account, can break whenever someone else changes them. Two browsers adding the same favorite for the same customer get a `409 Conflict`, for example. So each test that needs user data gets its own user. `buildUser()` returns a complete user with a random part in the email, password and last name. The `newUser` fixture registers that user through the API before the test and deletes it as admin afterwards. `favoriteProduct` depends on `newUser`, adds one favorite through the API and deletes it after the test. Playwright runs teardowns in reverse order, so the favorite is gone before the user is deleted, which the API requires. Setting up through the API takes one request instead of a walk through the registration form, and a broken registration page cannot fail unrelated tests.

**Tests are independent.** Every test can run alone, in any order and next to any other test. The shared customer account is only read; a test that changes account data uses its own `newUser`. No test passes values to another through a variable outside the test.

**API calls live in one client.** `ToolshopApi` has one method per call (`login`, `registerUser`, `deleteUser`, `findProduct`, `addFavorite`, `deleteFavorite`), so the fixtures read as setup, `use`, teardown, without URLs, headers or JSON handling. The client is handed out as the `toolshopApi` fixture, the same way page objects are. Unlike page objects, its methods check the response status. Those checks are not test expectations; they make sure setup really happened, so a failed setup stops the test with a clear status code instead of a confusing UI failure later. One known gap: if a fixture fails after creating data but before handing it to the test, its own cleanup does not run, and the data stays in the shared database.

**Environment values come from the environment, and a missing one fails fast.** No URL or account is hardcoded, so the same code runs against the public site, a local Docker copy, or CI, where the values arrive as environment variables instead of a `.env` file. All variable names live in `config/env.ts`, behind small functions such as `customerCredentials()` and `toolshopApiUrl()`. There are no fallback values: a forgotten variable stops the run with its name in the error, instead of quietly testing the wrong environment. Each value is read where it is needed and when it is needed. `baseURL` is read while the config loads, because no test can run without it. Credentials and the API address are read inside fixtures and tests, so only the tests that need them fail. The `newUser` fixture reads the admin credentials before it registers the user, so a missing admin password stops the test before any data exists, instead of leaving an undeletable user behind.

**Tests wait for the response their action caused.** `ProductsPage.sortBy()` starts listening before it selects the sort option, then returns the matching response to the spec. Toolshop sends product queries with the HTTP `QUERY` method and puts the parameters in the JSON body, and the first page load goes to the same `/products` address. So the match checks the method, the path and the `sort` value in the request body, and an earlier or unrelated response cannot satisfy it. The sort spec uses that response as the expected value: the cards must show exactly its product names, in its order. It checks the status and that the list is not empty first, because an empty response and an empty page would otherwise match.

**Mocks change the network for one test, not the app.** `mocks/product-mocks.ts` intercepts the browser's product queries through `page.route`. A private helper, `routeProductQueries`, lets everything except `QUERY /products` through, so each mock only says what it does to the request: `markAllProductsOutOfStock` edits the real response, `delayProductQueries` holds the request for a set time before sending it on, and `abortProductQueries` cuts the connection. Editing a real response keeps every other field real, so a mock does not drift away from the API's actual format. Mocks are only used for states the shared database cannot produce on demand. The main flows, such as sorting, run against the real backend.

**Known bugs are recorded as expected failures.** The error test describes the correct behaviour: when the connection to the product API is lost, an error message (an element with the `alert` role) appears. Toolshop's first product load has no error handling, so no message appears and the test fails. It is marked with `test.fail()` and a description of the bug, so the suite stays green while the bug exists, and Playwright reports the test the day it starts passing. Because `test.fail()` accepts any failure, the test is kept to one navigation and one assertion.

**A failure should be readable from the report.** The longest journey, favorites, is split into named steps, so the report shows which part broke. It also attaches the ids of the user and product it created, because both are deleted when the test ends. The attachment is saved before the first step and never includes the password.

**The phone tests cover what changes on a phone.** On a narrow screen Toolshop hides sorting behind a Filters button, so the phone spec first checks that the sort list is hidden, then opens the panel and sorts. The phone projects run only specs like this one. They emulate screen size, touch and user agent in a desktop browser engine. They do not replace a real device or the real Safari on iOS.

**Screenshots compare one stable element.** The visual check covers the login card, which has no changing data. A full page would fail for harmless reasons, since the footer shows a build date. After an intended design change, look at the diff in the report first, then run `npx playwright test --project=visual --update-snapshots` and commit the new image.

**Accessibility findings are compared with a list.** The contact form is scanned against the WCAG 2.0 and 2.1 A and AA rules that axe can check, and the full findings are attached to the report. The spec holds a `KNOWN_VIOLATIONS` list, empty today. A known problem would be added there, so that a new one still fails the test. Automated rules find only some accessibility problems, and the page header and footer are not scanned yet.

## Flaky tests

A flaky test passes and fails without a code change. These rules keep the suite trustworthy:

- Retries are for evidence. Locally there are none. On CI a failed test runs again to record a trace, and `failOnFlakyTests` fails the run even if the retry passes.
- Fix the cause. Measure with `--repeat-each=20 --retries=0`, then repeat with `--workers=1`. If the failures stop, tests are colliding on shared data; if they continue, look for a timing problem. Repeat the first measurement to prove the fix.
- An assertion gets its own timeout only when a written requirement sets the number.
- A test that writes a file writes it to `testInfo.outputPath()`, so parallel tests cannot overwrite each other. No test writes files today.
- A flaky test that cannot be fixed at once is tagged `@quarantine`, with a link to its issue as an annotation. It leaves the blocking run (`--grep-invert @quarantine`), keeps running separately, and is fixed or deleted within two weeks. No test is quarantined today.

## Smoke and regression

`@smoke` marks the tests that should block a pull request: login, product sorting, and favorites. A smoke test covers a critical journey, runs against the real backend, is quick, and is red only when the product is broken. That rules out mocked tests, known bugs, and the visual check.

Regression is the full run and has no tag of its own, so a test cannot drop out because someone forgot to tag it.

## Roadmap

- [x] Base configuration for three browsers
- [x] Page objects for the login and account pages
- [x] Custom fixtures for page objects
- [x] Log in once and reuse the stored session (storage state, one role per project)
- [x] Create and clean up test data through the Toolshop API
- [x] Credentials and URLs from environment variables (`.env`)
- [x] Network control: waiting for responses, mocking, slow and failing backend responses
- [x] Smoke tag, phone projects, visual and accessibility checks
- [x] Named steps and attached test data in the report
- [ ] GitHub Actions pipeline with sharding, report artifacts and a Docker run
- [ ] ESLint, Prettier and type checking in CI