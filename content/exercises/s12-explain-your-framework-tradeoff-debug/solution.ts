// Debug mission: put each sentence in the right field.
export const sentences: Record<string, string> = {
  s1: 'We create test data through the API and not through the pages.',
  s2: 'The set-up steps do not test the pages, so a broken form could go unnoticed.',
  s3: 'The set-up is much faster and fails less often.',
  p1: 'When a page changes, we fix one file and not every test.',
  p2: 'We use a page object for every page.',
  p3: 'It adds one more layer that new teammates must learn.',
};

export const tradeoffs = [
  { option: 's1', cost: 's2', reason: 's3' },
  { option: 'p2', cost: 'p3', reason: 'p1' },
];
