// A pipeline settings file inside a JavaScript text. Line 1 of the YAML is the first line after the backtick.
// In this JavaScript file, write a secret reference with a backslash first: \${{ secrets.NAME }}
export const workflow = `\
name: Nightly checks
on: push
env:
  BASE_URL: http://127.0.0.1:4320
  API_TOKEN: \${{ secrets.API_TOKEN }}
  DB_PASSWORD: \${{ secrets.DB_PASSWORD }}
jobs:
  smoke:
    runs-on: ubuntu-latest
    steps:
      - run: echo "start"
`;
