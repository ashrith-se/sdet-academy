// Boss mission: compare what package.json declares with what the lock root recorded.
export function lockInSync(pkg, lock) {
  // TODO
  return { inSync: true, missing: [], extra: [], changed: [] };
}
