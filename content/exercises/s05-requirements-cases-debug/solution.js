export function cases() {
  return [
    { title: 'search for mug finds exactly one product', type: 'positive', request: { method: 'GET', path: '/api/products?q=mug' }, expected: { status: 200, total: 1 } },
    { title: 'search ignores capital letters (MUG)', type: 'boundary', request: { method: 'GET', path: '/api/products?q=MUG' }, expected: { status: 200, total: 1 } },
    { title: 'a term with no match answers 200 with total 0', type: 'negative', request: { method: 'GET', path: '/api/products?q=zzz-nothing' }, expected: { status: 200, total: 0 } },
  ];
}
