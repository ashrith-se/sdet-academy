// TODO: turn "rwxr-xr--" into three {read, write, execute} objects.
export function parseMode(text) {
  // TODO: throw an Error unless text has exactly 9 characters
  return { owner: {}, group: {}, others: {} };
}
