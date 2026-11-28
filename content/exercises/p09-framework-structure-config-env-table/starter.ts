// Project 9, part 1: the environments file of a framework (file: config/environments.ts in a real project).
// One table holds the settings of every environment. Tests ask for a name. They never copy a web address.

export type EnvName = 'local' | 'staging' | 'production';
export type Environment = { name: EnvName; baseUrl: string; apiUrl: string; allowWrites: boolean };

export const ENVIRONMENTS: Record<EnvName, Environment> = {
  local: { name: 'local', baseUrl: 'http://127.0.0.1:4320', apiUrl: 'http://127.0.0.1:4320/api', allowWrites: true },
  staging: { name: 'staging', baseUrl: 'https://staging.shop.example.test', apiUrl: 'https://staging.shop.example.test/api', allowWrites: true },
  production: { name: 'production', baseUrl: 'https://shop.example.test', apiUrl: 'https://shop.example.test/api', allowWrites: false },
};

// Returns the settings for one environment name.
// No name (undefined or an empty text) means the local environment.
export function getEnvironment(name: string | undefined): Environment {
  const wanted = name === undefined || name === '' ? 'local' : name;
  // 👉 YOUR TURN: if wanted is not one of the table keys, throw an Error. Otherwise return that table entry.
  // The message must be: Unknown environment "prod". Choose one of: local, staging, production.
  // (Use your own text in place of prod. Build the list of names from the table, do not type it twice.)
  return ENVIRONMENTS.local;
}
