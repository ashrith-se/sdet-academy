// Debug mission: log the settings of a test run.
export interface Config {
  baseUrl: string;
  user: string;
  password: string;
}

export function describeConfig(config: Config): string {
  return `baseUrl=${config.baseUrl} user=${config.user} password=***`;
}
