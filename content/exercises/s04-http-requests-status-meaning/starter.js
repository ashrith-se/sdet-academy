// Mission: turn a status code into meaning.
export function describeStatus(code) {
  // TODO: return { family, fault } using the first digit of the code
  return { family: 'unknown', fault: 'nobody' };
}

export function reason(code) {
  // TODO: look the code up in a table of reason phrases
  return 'Unknown';
}
