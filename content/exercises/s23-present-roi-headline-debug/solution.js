// Debug mission: an honest ROI headline.
export function headline(r) {
  if (r.breakEvenMonths === null)
    return 'Does not pay back at this size.';
  return `Saves ${r.netHours} hours a month after maintenance. Pays back in ${r.breakEvenMonths} months.`;
}
