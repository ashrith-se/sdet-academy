// Quick win: an ESLint "flat config" is a list of objects.
export const config = [
  {
    files: ['**/*.js'],
    rules: {
      eqeqeq: 'error', // done for you: use === and never ==
      // 👉 YOUR TURN: replace each 'TODO' with 'off', 'warn' or 'error'.
      'no-unused-vars': 'TODO',
      'prefer-const': 'TODO',
      'no-console': 'TODO',
    },
  },
];
