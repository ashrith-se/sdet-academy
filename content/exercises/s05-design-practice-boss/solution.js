export const plan = {
  questions: [
    'Is an order of exactly $20.00 eligible for SAVE10?',
    'Is the coupon still valid during the whole day of 2026-12-31, in which time zone?',
    'Can a coupon be combined with the member shipping discount, and what does the shopper see if not?',
    'Which message is shown for an invalid or expired code?',
  ],
  scenarios: [
    { name: 'SAVE10 on a $50 order gives 10% off', type: 'positive', level: 'unit', automate: true },
    { name: 'save10 in lower case is accepted like SAVE10', type: 'positive', level: 'unit', automate: true },
    { name: 'order of $19.99 gets no discount', type: 'boundary', level: 'unit', automate: true },
    { name: 'order of exactly $20.00 gets the discount', type: 'boundary', level: 'api', automate: true },
    { name: 'coupon used on 2027-01-01 is rejected as expired', type: 'boundary', level: 'api', automate: true },
    { name: 'unknown code NOPE99 is rejected with a clear message', type: 'negative', level: 'api', automate: true },
    { name: 'second coupon on the same order is refused', type: 'negative', level: 'api', automate: true },
    { name: 'shopper applies SAVE10 at checkout and sees the discounted total', type: 'positive', level: 'e2e', automate: true },
    { name: 'explore odd coupon inputs: spaces, emoji, very long text', type: 'negative', level: 'manual', automate: false },
  ],
};
