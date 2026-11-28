// has-method.ts - check if an object has a method with this name.
// A method is a property whose type is 'function'.
export function hasMethod(target: Record<string, unknown>, name: string): boolean {
  return typeof target[name] === 'function';
}
