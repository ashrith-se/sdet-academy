// Boss challenge: turn one slow job into 4 shards, then merge the reports.
// The academy never runs this workflow. A test reads it as YAML.
// In a template string, write \${{ ... }} with a backslash before the dollar sign.
export const workflow: string = `
name: Sharded tests
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    # 👉 YOUR TURN 1: add a strategy block here.
    #    fail-fast is false, and the matrix has shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      # 👉 YOUR TURN 2: run only this job's part of the suite, out of 4 parts.
      - run: npx playwright test --reporter=blob
      - uses: actions/upload-artifact@v4
        if: \${{ !cancelled() }}
        with:
          # 👉 YOUR TURN 3: each shard needs its own artifact name. Add the shard number.
          name: blob-report
          path: blob-report
          retention-days: 1

  merge-reports:
    needs: [test]
    if: \${{ !cancelled() }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - uses: actions/download-artifact@v4
        with:
          path: all-blob-reports
          pattern: blob-report-*
          merge-multiple: true
      - run: npx playwright merge-reports --reporter=html ./all-blob-reports
      - uses: actions/upload-artifact@v4
        with:
          name: html-report
          path: playwright-report
          retention-days: 14
`;
