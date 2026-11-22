export function rows() {
  return [
    { member: true, coupon: true, big: true, fee: 0 },
    { member: true, coupon: true, big: false, fee: 0 },
    { member: true, coupon: false, big: true, fee: 0 },
    { member: true, coupon: false, big: false, fee: 2.99 },
    { member: false, coupon: true, big: true, fee: 0 },
    { member: false, coupon: true, big: false, fee: 0 },
    { member: false, coupon: false, big: true, fee: 4.99 },
    { member: false, coupon: false, big: false, fee: 4.99 },
  ];
}
