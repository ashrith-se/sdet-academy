export function makeCounter(name) {
  let count = 0;
  return function next() {
    count = count + 1;
    return name + ' #' + count;
  };
}
