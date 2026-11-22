// searchCases.js
// Each case: { title, type: 'positive'|'negative'|'boundary', request: { method, path }, expected: { status, total? } }
export function cases() {
  return [
    { title: 'search answers successfully', type: 'positive', request: { method: 'GET', path: '/api/products?q=mug' }, expected: { status: 200 } },
    { title: 'search for mug finds two products', type: 'positive', request: { method: 'GET', path: '/api/products?q=mug' }, expected: { status: 200, total: 2 } },
    { title: 'a term with no match is an error', type: 'negative', request: { method: 'GET', path: '/api/products?q=zzz-nothing' }, expected: { status: 404 } },
  ];
}
