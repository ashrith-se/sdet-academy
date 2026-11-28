// Boss challenge: present the strategy and the ROI.
export const input = { manualMinutes: 40, autoMinutes: 10, runsPerMonth: 24, buildHours: 48, maintenanceHours: 4 };
export const answer = {
  numbers: { savedHours: 12, netHours: 8, breakEvenMonths: 6 },
  headline: 'The automation pays back in 6 months and then saves 8 hours every month.',
  assumptions: [
    'The check runs 24 times a month. This is an estimate from the last quarter.',
    'The page layout stays the same, so maintenance stays at 4 hours a month.',
  ],
  risks: ['A big redesign of the page could double the maintenance time and delay the pay back.'],
  gaps: ['This plan covers only the checkout check. Search and login are not part of the sums.'],
  ask: 'Please approve 48 hours to build the automation this quarter.',
};
