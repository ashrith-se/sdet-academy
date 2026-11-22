export function pyramidHealth({ unit, integration, e2e }) {
  if (e2e > unit) return 'inverted';
  if (unit >= integration && integration >= e2e && unit > e2e) return 'pyramid';
  return 'mixed';
}
