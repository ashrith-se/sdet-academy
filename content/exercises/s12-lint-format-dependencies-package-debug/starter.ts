// Debug mission: this object is the content of package.json.
export const pkg = {
  name: 'shop-tests',
  version: '1.0.0',
  private: true,
  scripts: {
    // 👉 YOUR TURN: fix the three problems in this file.
    test: 'playwrite test',
    lint: 'eslint .',
  },
  dependencies: {
    '@playwright/test': '1.63.0',
    dotenv: '16.4.5',
  } as Record<string, string>,
  devDependencies: {
    eslint: '^9.0.0',
    typescript: 'latest',
  } as Record<string, string>,
};
