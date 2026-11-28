// Boss challenge: team style and version policy.

// Part 1: the Prettier config. Replace each placeholder with the team rule.
export const prettier = {
  printWidth: 0,
  tabWidth: 0,
  semi: false,
  singleQuote: false,
  trailingComma: '',
};

// Part 2: which versions may npm install for each range?
export const candidates = ['1.4.1', '1.4.2', '1.4.9', '1.9.0', '2.0.0'];

// 👉 YOUR TURN: fill the empty lists. The first range is done for you.
export const allowed: Record<string, string[]> = {
  '^1.4.2': ['1.4.2', '1.4.9', '1.9.0'],
  '~1.4.2': [],
  '1.4.2': [],
  '*': [],
};

// Part 3: the lockfile and the CI install command.
export const lockfile = '';
export const ciInstall = '';
