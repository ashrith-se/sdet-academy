// A pipeline settings file inside a JavaScript text. Line 1 of the YAML is the first line after the backtick.
// In this JavaScript file, write a secret reference with a backslash first: \${{ secrets.NAME }}
export const workflow = `\
name: Nightly checks
on: push
env:
  BASE_URL: http://127.0.0.1:4320
  # 👉 YOUR TURN: replace both typed values with secret references.
  API_TOKEN: fake-token-1234
  DB_PASSWORD: fake-password-5678
jobs:
  smoke:
    runs-on: ubuntu-latest
    steps:
      - run: echo "start"
`;
