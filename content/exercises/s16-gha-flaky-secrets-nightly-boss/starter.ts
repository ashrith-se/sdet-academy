// Boss challenge: a safe nightly workflow.
// The academy never runs it. A test reads the text as YAML.
// In a template string, write \${{ ... }} with a backslash before the dollar sign.
export const workflow: string = `
name: Nightly Playwright run
on:
  # 👉 YOUR TURN 1: run every day at 01:15 UTC. Add "schedule:" with one "- cron:" line.
  workflow_dispatch:
permissions:
  contents: read
jobs:
  nightly:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    # 👉 YOUR TURN 2: use the GitHub environment named staging.
    env:
      BASE_URL: http://127.0.0.1:4320
      # 👉 YOUR TURN 3: add PRACTICE_PASSWORD. Read it from the secret with the same name.
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: \${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report
          # 👉 YOUR TURN 4: keep the report for 14 days.
`;
