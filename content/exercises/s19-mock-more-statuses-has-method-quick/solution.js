// has-method.js - check if an object has a method with this name.
// A method is a property whose type is 'function'.
export function hasMethod(target, name) {
  return typeof target[name] === 'function';
}
