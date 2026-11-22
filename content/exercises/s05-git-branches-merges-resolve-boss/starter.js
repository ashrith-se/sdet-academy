// Boss challenge: write the resolved package.json (valid JSON, no markers).
export const resolved = `{
  "name": "academy-tests",
  "version": "1.0.0",
  "scripts": {
<<<<<<< HEAD
    "test": "playwright test",
    "test:ui": "playwright test --ui"
=======
    "test": "playwright test --reporter=html",
    "lint": "eslint ."
>>>>>>> feature/lint
  },
  "devDependencies": {
    "@playwright/test": "1.63.0"
  }
}
`;
