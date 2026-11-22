const PHONE = /^\d{3}\.\d{3}\.\d{4}$/;

export function isPhone(text) {
  return PHONE.test(text);
}
