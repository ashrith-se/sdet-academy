// Symptoms: TypeError: Assignment to constant variable.  (and then another error)
export function makeCounter(name) {
  const count = 0;
  return function next() {
    // line 5 is this comment, the error points at the next line
    count = count + 1;
    return nmae + ' #' + count;
  };
}
