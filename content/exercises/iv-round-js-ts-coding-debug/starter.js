// Round task 2: load many products at the same time and return the names in the same order as the ids.
// `load(id)` is a function that returns a Promise. It gives the name of one product.
export async function loadAll(ids, load) {
    const names = [];
    // 👉 YOUR TURN: this code returns an empty list. Find out why, then fix it.
    ids.forEach(async (id) => {
        names.push(await load(id));
    });
    return names;
}
