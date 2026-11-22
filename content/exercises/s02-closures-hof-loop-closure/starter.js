// Debug mission: all getters return undefined.
export function makeGetters(names) {
  const getters = [];
  for (var i = 0; i < names.length; i++) {
    getters.push(function () {
      return names[i];
    });
  }
  return getters;
}
