// A GitHub Actions workflow inside a text. Line 1 of the YAML is the first line after the backtick.
// In this file, a secret or expression is written with a backslash first: \${{ ... }}. The starter already does this.
export const workflow: string = `\
name: Practice app tests
on:
  push:
    branches: [main]
  pull_request:
jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      # 👉 YOUR TURN: add the five missing steps here, in the order given in the instructions.
`;
