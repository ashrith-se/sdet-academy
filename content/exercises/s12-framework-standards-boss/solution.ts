// Mini boss: check a project's file list against three rules.
export function reviewProject(paths: string[]): string[] {
  const problems: string[] = [];
  for (const path of paths) {
    if (path.startsWith('tests/') && !path.endsWith('.spec.ts')) problems.push(`${path}: test files must end with .spec.ts`);
    if (path === '.env' || path.endsWith('/.env')) problems.push(`${path}: secret file must not be committed`);
    if (path.startsWith('pages/') && !path.endsWith('Page.ts')) problems.push(`${path}: page objects must end with Page.ts`);
  }
  return problems;
}
