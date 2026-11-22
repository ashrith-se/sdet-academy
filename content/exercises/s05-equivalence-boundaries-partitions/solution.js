// One representative per class of the bulk discount rule.
export function partitions() {
  return [
    -5, // invalid: below 1
    5, // valid: 1-9 gets 0%
    20, // valid: 10-49 gets 5%
    70, // valid: 50-99 gets 10%
    150, // invalid: above 99
    2.5, // invalid: not a whole number
  ];
}
