export async function doubled(getNumber) {
  const n = await getNumber();
  return n * 2;
}

export async function totalOf(ids, getPrice) {
  let total = 0;
  for (const id of ids) {
    total += await getPrice(id);
  }
  return total;
}

export async function allNames(ids, getName) {
  return Promise.all(ids.map((id) => getName(id)));
}

export async function isAdmin(getRole) {
  const role = await getRole();
  return role === 'admin';
}

export async function saveAll(items, save) {
  for (const item of items) {
    await save(item);
  }
}
