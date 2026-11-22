const PHONE = /\d{3}.\d{3}.\d{4}/g;

export function isPhone(text) {
  return PHONE.test(text);
}
