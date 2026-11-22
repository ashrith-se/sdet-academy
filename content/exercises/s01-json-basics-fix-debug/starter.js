// This text is meant to be valid JSON describing a tiny test project.
// JSON.parse(config) currently throws. Fix the TEXT between the backticks.
export const config = `{
  name: 'shop-tests',
  "version": "1.0.0", // first release
  "tags": ["smoke", "login",],
  "settings": { "retries": 2, "headless": true, }
}`;
