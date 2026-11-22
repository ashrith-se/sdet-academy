// Symptom: http://shop.test is reported as secure.
export function isSecure(text) {
  return text.includes('http');
}
