// The bugs live exactly where the price (or validity) changes, so test on both sides of every edge.
export function ageTests() {
  return [-1, 0, 12, 13, 64, 65, 120, 121];
}
