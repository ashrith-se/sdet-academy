export function chooseLevel(f) {
  if (f.needsBrowser && f.userJourney) return { level: 'e2e', reason: 'A real user journey in a browser: end to end.' };
  if (f.pureLogic) return { level: 'unit', reason: 'Pure logic with no I/O: cheapest level, unit.' };
  if (f.deployedApp) return { level: 'system', reason: 'The running app checked over HTTP without a browser: system.' };
  if (f.realDependency) return { level: 'integration', reason: 'A real dependency is involved: integration.' };
  return { level: 'component', reason: 'One part with faked neighbours: component.' };
}
