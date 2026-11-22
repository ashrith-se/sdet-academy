export function isOrderId(text) {
  return typeof text === 'string' && /^ORD-\d{5}$/.test(text);
}

export function isHexColor(text) {
  return typeof text === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(text);
}
