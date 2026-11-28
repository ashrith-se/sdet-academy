// Project 9, part 3: the README of the framework. A new teammate must be able to start from this file alone.
// The README is Markdown text. Code blocks use three tildes (~~~) here, because a backtick would end this JavaScript text.
export const readme = `\
# Shop Tests

Automated Playwright tests for the practice shop. All data is synthetic.

## Requirements

- Node.js 24 or newer
- npm 10 or newer

## Setup

~~~bash
npm ci
npx playwright install --with-deps chromium
~~~

## Run the tests

A new teammate needs three commands.

Run all tests:

~~~bash
npx playwright test
~~~

Run one test file:

~~~bash
npx playwright test tests/login.spec.ts
~~~

Open the HTML report after a run:

~~~bash
npx playwright show-report
~~~

## Environments and secrets

Choose the environment with the variable TEST_ENV. The values are local, staging and production. The default is local.
The password for staging and production is the secret TEST_PASSWORD. Set it in your shell or in the CI secret store.
Never type a password into a file in the repository.

## Folder structure

~~~text
tests/       the tests
pages/       page objects
components/  parts that many pages share
fixtures/    ready-made tools for tests
api/         API service classes
data/        data factories
config/      environments and settings
utils/       logger and small helpers
~~~

## Add a new test

1. Create a file in tests/ that ends with .spec.ts.
2. Import test and expect from the fixtures file, not from @playwright/test.
3. Use a page object. Do not write a locator inside the test.
4. Run the file on its own, then run all tests.
`;
