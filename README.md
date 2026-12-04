# playwright-toolshop-e2e

End-to-end UI tests for [Practice Software Testing](https://practicesoftwaretesting.com/) ("Toolshop"), a public demo web shop with a REST API and several user roles. The framework is written in TypeScript with Playwright Test and runs on Chromium, Firefox and WebKit.

> **Status: in progress.** The framework is being built in small pull requests. Configuration, page objects, custom fixtures and session reuse are in place, with a login test and an account test. API-based test data, environment config and CI are next (see [Roadmap](#roadmap)).

## Tech stack

- [Playwright Test](https://playwright.dev/) (`@playwright/test` 1.65)
- TypeScript
- Node.js 22, 24 or 26 (the versions Playwright currently supports)

## Project structure

```
playwright-toolshop-e2e/
├── fixtures/
│   └── test-fixtures.ts     # custom fixtures that hand page objects to tests
├── pages/
│   ├── login-page.ts        # LoginPage: locators and actions for /auth/login
│   └── account-page.ts      # AccountPage: the "My account" page at /account
├── tests/
│   ├── toolshop.setup.ts    # logs in once as the customer and saves the session
│   ├── login.spec.ts        # customer login through the form, starts as a guest
│   └── account.spec.ts      # opens "My account" directly with the saved session
├── playwright/.auth/        # session files written at run time (git-ignored)
├── playwright.config.ts     # base URL, test id attribute, projects, reporters
└── package.json
```

Specs import `test` and `expect` from `fixtures/test-fixtures.ts` instead of `@playwright/test`. A test asks for the page objects it needs by name (`{ loginPage, accountPage }`) and receives a fresh instance, so specs contain no setup code and no `new`.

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

The tests run against the public site, so no local server is needed. They use the demo customer account that the site publishes for practice.

## Configuration

All settings live in `playwright.config.ts`:

- `baseURL` is `https://practicesoftwaretesting.com`, so tests navigate with relative paths such as `/auth/login`.
- `testIdAttribute` is `data-test`, which is the attribute the app uses. `getByTestId('email')` therefore finds `data-test="email"`.
- The `toolshop-setup` project runs `tests/*.setup.ts` before anything else. The `chromium`, `firefox` and `webkit` projects depend on it and load the saved customer session from `playwright/.auth/customer.json` into every test.
- Tests run fully parallel. On CI (`CI` set), the config forbids `test.only`, retries failed tests twice, and adds `dot` and `junit` reporters next to the HTML report.
- Failure evidence: a screenshot on every failure, plus a trace and a video on the first retry.

## Design decisions

**Page objects hold locators and actions, and tests hold assertions.** `LoginPage.login(email, password)` fills the form and clicks the button, but it does not check where the user lands. The same method can then serve a valid-login test and an invalid-login test, each with its own expected result.

**Fixtures only construct page objects.** The `loginPage` fixture creates a `LoginPage` and passes it to the test. Navigation stays in the spec or its `beforeEach`, so a reader can see where each test starts. Fixtures that set up real state (for example test data created through the API) will be named after that state and will clean up after themselves.

**Log in once per run, not once per test.** The setup project logs in through the form, waits until the "My account" page is showing, and saves the session to `playwright/.auth/customer.json`. Toolshop keeps the session token in localStorage, and Playwright's storage state saves it along with the cookies. Every browser project starts from that file, so a test that needs a logged-in customer goes straight to its page. Only `login.spec.ts` exercises the login form, and it clears the session so it starts as a guest. The account test fails when run without the session, so it passes because of the login and not because the page is public. The session file works like a password while it is valid, so `.gitignore` keeps `playwright/.auth/` out of the repo.

**Locators follow a fixed priority.** Role and accessible name come first, then `data-test` ids, and CSS or XPath only as a last resort. Page headings use role and name because every Toolshop heading shares the same `data-test="page-title"` id, so a test id would not tell them apart.

**No hard waits.** The suite relies on Playwright's auto-waiting and web-first assertions such as `toBeVisible()`. There is no `waitForTimeout` anywhere.

**Tests must create their own data.** All visitors of the public site share one database, and all tests in this suite share one customer account. A test cannot rely on records that someone else may change or delete. Upcoming tests will create unique data through the Toolshop API and remove it afterwards.

## Roadmap

- [x] Base configuration for three browsers
- [x] Page objects for the login and account pages
- [x] Custom fixtures for page objects
- [x] Log in once and reuse the stored session (storage state, one role per project)
- [ ] Create and clean up test data through the Toolshop API
- [ ] Credentials and base URL from environment variables (`.env`)
- [ ] Network mocking for slow and failing backend responses
- [ ] Tagged smoke and regression suites, visual and accessibility checks
- [ ] GitHub Actions pipeline with sharding, report artifacts and a Docker run
- [ ] ESLint, Prettier and type checking in CI