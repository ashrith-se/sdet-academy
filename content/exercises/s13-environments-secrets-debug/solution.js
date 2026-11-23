// Debug mission: log the settings of a test run.
export function describeConfig(config) {
  return `baseUrl=${config.baseUrl} user=${config.user} password=***`;
}
