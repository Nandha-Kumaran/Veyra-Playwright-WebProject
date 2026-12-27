<p align="center">
  <img src="docs/banner.svg" alt="Nivrelo Playwright demo" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Nandha-Kumaran/Veyra-Playwright-WebProject/actions/workflows/playwright.yml"><img alt="Playwright tests" src="https://github.com/Nandha-Kumaran/Veyra-Playwright-WebProject/actions/workflows/playwright.yml/badge.svg"></a>
  <img alt="Playwright" src="https://img.shields.io/badge/Playwright-1.65-5CF28A?labelColor=0B0C0E&logo=playwright&logoColor=5CF28A">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-5CF28A?labelColor=0B0C0E&logo=typescript&logoColor=5CF28A">
  <img alt="Browsers" src="https://img.shields.io/badge/browsers-Chromium%20%C2%B7%20Firefox%20%C2%B7%20WebKit%20%C2%B7%20Mobile-5CF28A?labelColor=0B0C0E">
  <img alt="Licence" src="https://img.shields.io/badge/licence-MIT-5CF28A?labelColor=0B0C0E">
</p>

# Nivrelo Playwright demo

A production-style web test automation framework, built in public by **[Nivrelo](https://nivrelo.pages.dev/)** to show how we automate tests. It drives a real e-commerce storefront through login, catalogue, cart and checkout on four browser profiles, checks accessibility, and runs on every push in GitHub Actions.

> **This is a demo project.** It tests [Swag Labs](https://www.saucedemo.com), a public demo store that Sauce Labs provides for practising test automation. It is not a client engagement.

## At a glance

| | |
| --- | --- |
| **Stack** | Playwright Test, TypeScript (strict), axe-core |
| **System under test** | Swag Labs (`https://www.saucedemo.com`), configurable with `BASE_URL` |
| **Coverage** | Login, session and access control, catalogue and sorting, cart, checkout and order totals, accessibility, known defects |
| **Scale** | 47 scenarios per browser, about 140 test runs per pipeline across Chromium, Firefox, WebKit and a Pixel 7 mobile profile |
| **CI** | GitHub Actions: type check, parallel browser matrix, merged HTML report, nightly regression |
| **Evidence** | HTML report with traces, screenshots and video on failure, JUnit XML, axe reports attached per page |

## What it demonstrates

**Page Object Model.** Every screen is a class in [`src/pages`](src/pages) that owns its locators and actions. Specs read like user journeys and never touch a selector. Shared parts such as the header and burger menu are components reused by every page.

**Custom fixtures.** [`src/fixtures/test.ts`](src/fixtures/test.ts) extends Playwright's `test` so that page objects are injected into each test, `seedCart()` puts products in the cart through the app's own storage when the cart is a precondition rather than the subject, and `makeAxeBuilder()` gives a preconfigured WCAG 2.1 A/AA scanner.

**Log in once, reuse everywhere.** A `setup` project signs in through the real UI and saves the session. Every browser project depends on it, so specs start signed in and the login screen is only tested where login is the point.

**Data-driven tests.** Demo accounts, products, prices and error messages live in [`src/data`](src/data). Login runs once for each demo account, negative login cases come from a table, and checkout totals are verified for one, three and six item baskets, with tax calculated independently of the app.

**Known defects without muting the suite.** Swag Labs ships accounts with deliberate bugs. [`known-defects.spec.ts`](tests/known-defects.spec.ts) asserts the correct behaviour and marks each test with `test.fail()`. The suite stays green while the bug exists and goes red the moment it is fixed, so nobody forgets to remove the marker.

**Accessibility baseline.** [`accessibility.spec.ts`](tests/accessibility.spec.ts) scans the main pages with axe-core. Because the target is third-party, reviewed violations are kept in a baseline, and anything new fails the build. The full axe output is attached to the report for every page.

**Readable reports.** `test.step()` breaks the end-to-end checkout into named stages, so a failure shows exactly which stage broke. Failed tests keep a trace, screenshot and video.

**Tags for different runs.** `@smoke` for a fast confidence check, `@regression` for full coverage, `@a11y` for accessibility. The mobile project runs the smoke pack only.

## Project structure

```text
.
├── .github/workflows/playwright.yml   CI: type check, browser matrix, merged report, Pages
├── playwright.config.ts               Projects, reporters, retries, traces
├── src
│   ├── data                           Users, products, customers (test data, no logic)
│   ├── fixtures/test.ts               Page-object fixtures, seedCart, axe scanner
│   ├── pages                          Page objects and the header component
│   └── utils/money.ts                 Price parsing and rounding helpers
└── tests
    ├── auth.setup.ts                  Signs in once and stores the session
    ├── login.spec.ts                  Positive, negative and data-driven login
    ├── session.spec.ts                Logout, reset state, deep-link protection
    ├── inventory.spec.ts              Catalogue, prices, sorting, product details
    ├── cart.spec.ts                   Add, remove, persistence, navigation
    ├── checkout.spec.ts               End-to-end purchase, totals, form validation
    ├── accessibility.spec.ts          WCAG 2.1 A/AA scans with a baseline
    └── known-defects.spec.ts          Deliberate app bugs tracked with test.fail()
```

## Run it locally

You need Node.js 20 or later.

```sh
npm ci
npx playwright install --with-deps

npm test                 # everything, all browsers
npm run test:smoke       # fast smoke pack
npm run test:chromium    # one browser
npm run test:headed      # watch it run in Chromium
npm run test:ui          # Playwright UI mode
npm run report           # open the last HTML report
npm run typecheck        # strict TypeScript check
```

To point the suite at another environment, copy `.env.example` and set `BASE_URL`, or pass it inline: `BASE_URL=https://staging.example.com npm test`.

## Continuous integration

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs on every push to `main`, on every pull request, nightly at 02:00 UTC, and on demand from the Actions tab, where you can choose the smoke, regression or accessibility pack.

1. **Type check** fails fast on any TypeScript error.
2. **Browser matrix** runs Chromium, Firefox, WebKit and mobile Chrome in parallel, with two retries in CI and a trace kept on the first retry.
3. **Merge report** combines every browser's results into one HTML report and one JUnit file, uploaded as build artifacts.
4. **Publish** deploys the merged HTML report from `main` to GitHub Pages, so the latest results are one link away.

## Conventions

- Locators use the app's `data-test` attributes through `getByTestId()`, or accessible roles, never CSS chains or XPath.
- No fixed waits. Every check is a web-first assertion that retries until it passes or times out.
- Each test is independent and runs in its own browser context, so the whole suite runs fully parallel.
- Test data is generated per run, so parallel jobs never share a customer.

## Author

Built by **Nandha Kumar**, Founder of [Nivrelo](https://nivrelo.pages.dev) ([@Nandha-Kumaran](https://github.com/Nandha-Kumaran)).

Nivrelo is a test automation consultancy. We build [Playwright](https://nivrelo.pages.dev/playwright-testing/) and [Appium](https://nivrelo.pages.dev/appium-mobile-testing/) test suites, move [Selenium suites to Playwright](https://nivrelo.pages.dev/selenium-to-playwright/), set up frameworks and CI/CD, and maintain tests every month. The studio was called VEYRA until November 2026, so the repository names still use the old name. A companion mobile demo, [Veyra-Mobile-Appium](https://github.com/Nandha-Kumaran/Veyra-Mobile-Appium) (Java + Appium), shows the same approach on Android.

Licensed under the [MIT licence](LICENSE). Swag Labs is provided by Sauce Labs for practice and is not affiliated with Nivrelo.
