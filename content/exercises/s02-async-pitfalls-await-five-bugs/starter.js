// Debug mission: five async bugs.
export async function doubled(getNumber) {
  const n = getNumber();
  return n * 2;
}

export async function totalOf(ids, getPrice) {
  let total = 0;
  ids.forEach(async (id) => {
    total += await getPrice(id);
  });
  return total;
}

export async function allNames(ids, getName) {
  return ids.map(async (id) => getName(id));
}

export async function isAdmin(getRole) {
  const role = getRole();
  if (role === 'admin') return true;
  return Boolean(role) && false;
}

export async function saveAll(items, save) {
  items.forEach((item) => save(item));
}
