# playwright-toolshop-e2e

End-to-end UI tests for [Practice Software Testing](https://practicesoftwaretesting.com/) ("Toolshop"), a public demo web shop with a REST API and several user roles. The framework is written in TypeScript with Playwright Test and runs on Chromium, Firefox and WebKit.

> **Status: in progress.** The framework is being built in small pull requests. Configuration, page objects, custom fixtures, session reuse and API-based test data are in place, with login, account and favorites tests. Environment config, network mocking and CI are next (see [Roadmap](#roadmap)).

## Tech stack

- [Playwright Test](https://playwright.dev/) (`@playwright/test` 1.65)
- TypeScript
- Node.js 22, 24 or 26 (the versions Playwright currently supports)

## Project structure

```
playwright-toolshop-e2e/
├── api/
│   └── toolshop-api.ts      # ToolshopApi: one method per Toolshop API call used in setup and cleanup
├── data/
│   └── user-factory.ts      # buildUser(): a complete, unique user for every call
├── fixtures/
│   ├── test-fixtures.ts     # custom fixtures that hand page objects to tests
│   └── data-fixtures.ts     # fixtures that create test data through the API and delete it afterwards
├── pages/
│   ├── login-page.ts        # LoginPage: locators and actions for /auth/login
│   ├── account-page.ts      # AccountPage: the "My account" page at /account
│   └── favorites-page.ts    # FavoritePage: the favorites list at /account/favorites
├── tests/
│   ├── toolshop.setup.ts    # logs in once as the customer and saves the session
│   ├── login.spec.ts        # customer login through the form, starts as a guest
│   ├── account.spec.ts      # opens "My account" directly with the saved session
│   └── favorites.spec.ts    # a fresh user sees a product favorited through the API
├── playwright/.auth/        # session files written at run time (git-ignored)
├── playwright.config.ts     # base URL, test id attribute, projects, reporters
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

The tests run against the public site and its API (`https://api.practicesoftwaretesting.com`), so no local server is needed. They use the demo customer and admin accounts that the site publishes for practice, and they register throwaway users of their own.

## Configuration

All settings live in `playwright.config.ts`:

- `baseURL` is `https://practicesoftwaretesting.com`, so tests navigate with relative paths such as `/auth/login`.
- `testIdAttribute` is `data-test`, which is the attribute the app uses. `getByTestId('email')` therefore finds `data-test="email"`.
- The `toolshop-setup` project runs `tests/*.setup.ts` before anything else. The `chromium`, `firefox` and `webkit` projects depend on it and load the saved customer session from `playwright/.auth/customer.json` into every test.
- Tests run fully parallel. On CI (`CI` set), the config forbids `test.only`, retries failed tests twice, and adds `dot` and `junit` reporters next to the HTML report.
- Failure evidence: a screenshot on every failure, plus a trace and a video on the first retry.

The API base URL is defined once, in `api/toolshop-api.ts`, because only the API client builds API URLs.

## Design decisions

**Page objects hold locators and actions, and tests hold assertions.** `LoginPage.login(email, password)` fills the form and clicks the button, but it does not check where the user lands. The same method can then serve a valid-login test and an invalid-login test, each with its own expected result.

**Fixtures only construct page objects.** The `loginPage` fixture creates a `LoginPage` and passes it to the test. Navigation stays in the spec or its `beforeEach`, so a reader can see where each test starts. Fixtures that set up real state are named after that state (`newUser`, `favoriteProduct`) and clean up after themselves.

**Log in once per run, not once per test.** The setup project logs in through the form, waits until the "My account" page is showing, and saves the session to `playwright/.auth/customer.json`. Toolshop keeps the session token in localStorage, and Playwright's storage state saves it along with the cookies. Every browser project starts from that file, so a test that needs a logged-in customer goes straight to its page. Only `login.spec.ts` exercises the login form, and it clears the session so it starts as a guest. The account test fails when run without the session, so it passes because of the login and not because the page is public. The session file works like a password while it is valid, so `.gitignore` keeps `playwright/.auth/` out of the repo.

**Locators follow a fixed priority.** Role and accessible name come first, then `data-test` ids, and CSS or XPath only as a last resort. Page headings use role and name because every Toolshop heading shares the same `data-test="page-title"` id, so a test id would not tell them apart.

**No hard waits.** The suite relies on Playwright's auto-waiting and web-first assertions such as `toBeVisible()`. There is no `waitForTimeout` anywhere.

**Tests create their own data through the API.** All visitors of the public site share one database, and the browser projects run in parallel. A test that relies on existing records, or on the shared customer account, can break whenever someone else changes them. Two browsers adding the same favorite for the same customer get a `409 Conflict`, for example. So each test that needs user data gets its own user. `buildUser()` returns a complete user with a random part in the email, password and last name. The `newUser` fixture registers that user through the API before the test and deletes it as admin afterwards. `favoriteProduct` depends on `newUser`, adds one favorite through the API and deletes it after the test. Playwright runs teardowns in reverse order, so the favorite is gone before the user is deleted, which the API requires. Setting up through the API takes one request instead of a walk through the registration form, and a broken registration page cannot fail unrelated tests.

**API calls live in one client.** `ToolshopApi` has one method per call (`login`, `registerUser`, `deleteUser`, `findProduct`, `addFavorite`, `deleteFavorite`), so the fixtures read as setup, `use`, teardown, without URLs, headers or JSON handling. The client is handed out as the `toolshopApi` fixture, the same way page objects are. Unlike page objects, its methods check the response status. Those checks are not test expectations; they make sure setup really happened, so a failed setup stops the test with a clear status code instead of a confusing UI failure later. One known gap: if a fixture fails after creating data but before handing it to the test, its own cleanup does not run, and the data stays in the shared database.

## Roadmap

- [x] Base configuration for three browsers
- [x] Page objects for the login and account pages
- [x] Custom fixtures for page objects
- [x] Log in once and reuse the stored session (storage state, one role per project)
- [x] Create and clean up test data through the Toolshop API
- [ ] Credentials and base URL from environment variables (`.env`)
- [ ] Network mocking for slow and failing backend responses
- [ ] Tagged smoke and regression suites, visual and accessibility checks
- [ ] GitHub Actions pipeline with sharding, report artifacts and a Docker run
- [ ] ESLint, Prettier and type checking in CI