// Debug mission: this object is the content of package.json.
export const pkg = {
  name: 'shop-tests',
  version: '1.0.0',
  private: true,
  scripts: {
    test: 'playwright test',
    lint: 'eslint .',
  },
  dependencies: {
    dotenv: '16.4.5',
  } as Record<string, string>,
  devDependencies: {
    '@playwright/test': '1.63.0',
    eslint: '^9.0.0',
    typescript: '5.9.3',
  } as Record<string, string>,
};
