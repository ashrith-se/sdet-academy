export function makeGetters(names) {
  const getters = [];
  for (let i = 0; i < names.length; i++) {
    getters.push(function () {
      return names[i];
    });
  }
  return getters;
}
