// decisionTable.js
// List every combination of the three conditions with the expected shipping fee.
export function rows() {
  return [
    { member: true, coupon: true, big: true, fee: 0 },
    { member: true, coupon: true, big: false, fee: 0 },
    { member: true, coupon: false, big: true, fee: 0 },
    { member: true, coupon: false, big: false, fee: 2.99 },
    // TODO: the four combinations with member: false
  ];
}
