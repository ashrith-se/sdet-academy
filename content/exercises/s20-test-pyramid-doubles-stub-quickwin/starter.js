// The shop adds tax to a price. It asks a "tax service" for the rate.
// In a test we do not call the real service. We give the function a STUB instead.
// A stub is a tiny helper that always gives the same answer.
export function totalWithTax(price, getRate) {
  return price * (1 + getRate());
}

export function makeStubRate() {
  // 👉 YOUR TURN: the stub must always answer with 0.2 (20 percent). Change the 0.
  return () => 0;
}
