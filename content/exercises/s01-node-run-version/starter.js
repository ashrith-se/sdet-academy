// TODO 1: turn "v24.22.1" into { major: 24, minor: 22, patch: 1 }; throw on garbage.
export function parseNodeVersion(text) {
  return { major: 0, minor: 0, patch: 0 };
}

// TODO 2: is version at least as new as required?
export function isAtLeast(version, required) {
  return false;
}
