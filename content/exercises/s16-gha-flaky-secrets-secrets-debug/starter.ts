// The team wants this workflow every weekday at 02:30 UTC.
// The academy never runs it. A test reads the text as YAML.
// In a template string, write \${{ ... }} with a backslash before the dollar sign.
export const workflow: string = `
name: Nightly checks
on:
  schedule:
    # 👉 YOUR TURN 1: this should run Monday to Friday at 02:30 UTC. Fix the cron text.
    - cron: '2 30 * * 1-5'
  workflow_dispatch:
jobs:
  nightly:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      BASE_URL: http://127.0.0.1:4320
      # 👉 YOUR TURN 2: a password is typed into the file. Read it from secrets instead.
      PRACTICE_PASSWORD: Password123!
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
