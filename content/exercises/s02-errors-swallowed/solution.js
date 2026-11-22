export function loadConfig(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`Invalid config: ${e.message}`, { cause: e });
  }
}
