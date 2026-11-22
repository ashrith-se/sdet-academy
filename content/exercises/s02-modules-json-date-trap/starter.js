// Debug mission: run it and read the TypeError.
export function loadUser(json) {
  const user = JSON.parse(json);
  return { name: user.name, year: user.createdAt.getUTCFullYear() };
}
