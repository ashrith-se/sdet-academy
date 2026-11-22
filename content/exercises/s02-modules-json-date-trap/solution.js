export function loadUser(json) {
  const user = JSON.parse(json);
  return { name: user.name, year: new Date(user.createdAt).getUTCFullYear() };
}
