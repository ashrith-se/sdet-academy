// A workflow that should split the tests into 4 parts (shards).
// The academy never runs it. A test reads the text as YAML.
// In a template string, write \${{ ... }} with a backslash before the dollar sign.
export const workflow: string = `
name: Sharded tests
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      # 👉 YOUR TURN: all four jobs run the same part. Use the matrix value instead of 1.
      - run: npx playwright test --shard=1/4
`;
