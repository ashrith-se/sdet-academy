export const resolved = `{
  "name": "academy-tests",
  "version": "1.0.0",
  "scripts": {
    "test": "playwright test --reporter=html",
    "test:ui": "playwright test --ui",
    "lint": "eslint ."
  },
  "devDependencies": {
    "@playwright/test": "1.63.0"
  }
}
`;
