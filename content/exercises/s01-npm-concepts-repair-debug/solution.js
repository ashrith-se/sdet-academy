export const pkg = {
  name: 'shop-tests',
  version: '1.0.0',
  private: true,
  type: 'module',
  scripts: { test: "playwright test" },
  dependencies: { express: "^5.0.0" },
  devDependencies: { "@playwright/test": "^1.63.0" },
};
