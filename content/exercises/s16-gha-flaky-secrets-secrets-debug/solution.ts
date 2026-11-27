// The workflow runs every weekday at 02:30 UTC and reads the password from secrets.
// In a template string, write \${{ ... }} with a backslash before the dollar sign.
export const workflow: string = `
name: Nightly checks
on:
  schedule:
    - cron: '30 2 * * 1-5'
  workflow_dispatch:
jobs:
  nightly:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      BASE_URL: http://127.0.0.1:4320
      PRACTICE_PASSWORD: \${{ secrets.PRACTICE_PASSWORD }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
`;
