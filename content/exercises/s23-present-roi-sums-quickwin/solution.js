// Quick win: the ROI sums.
export const example = { manualMinutes: 36, autoMinutes: 6, runsPerMonth: 40, buildHours: 60, maintenanceHours: 5 };
export function roi(i) {
  const savedHours = ((i.manualMinutes - i.autoMinutes) * i.runsPerMonth) / 60;
  const netHours = savedHours - i.maintenanceHours;
  const breakEvenMonths = netHours > 0 ? Math.ceil(i.buildHours / netHours) : null;
  return { savedHours, netHours, breakEvenMonths };
}
