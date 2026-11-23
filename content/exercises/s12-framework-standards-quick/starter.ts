// Quick win: the folder plan of a small test framework.
// Folders: pages, tests, data, config, utils, fixtures
export const FOLDER_FOR: Record<string, string> = {
  // 👉 YOUR TURN: replace each 'TODO' with the right folder name.
  'page object': 'TODO',
  'test file': 'TODO',
  'test data file': 'TODO',
  'environment settings': 'TODO',
  'helper function': 'TODO',
  'custom fixture': 'TODO',
};

export function folderFor(kind: string): string {
  const folder = FOLDER_FOR[kind];
  if (!folder) {
    throw new Error(`Unknown kind of file: ${kind}`);
  }
  return folder;
}
