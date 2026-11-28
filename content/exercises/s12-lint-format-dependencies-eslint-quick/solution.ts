// Quick win: an ESLint "flat config" is a list of objects.
export const config = [
  {
    files: ['**/*.js'],
    rules: {
      eqeqeq: 'error', // done for you: use === and never ==
      'no-unused-vars': 'error',
      'prefer-const': 'warn',
      'no-console': 'off',
    },
  },
];
