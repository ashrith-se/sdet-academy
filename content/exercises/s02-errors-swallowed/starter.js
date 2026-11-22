// Debug mission: the error gets swallowed.
export function loadConfig(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    console.log('config failed');
  }
}
