// Quick win: the folder plan of a small test framework.
// Folders: pages, tests, data, config, utils, fixtures
export const FOLDER_FOR: Record<string, string> = {
  'page object': 'pages',
  'test file': 'tests',
  'test data file': 'data',
  'environment settings': 'config',
  'helper function': 'utils',
  'custom fixture': 'fixtures',
};

export function folderFor(kind: string): string {
  const folder = FOLDER_FOR[kind];
  if (!folder) {
    throw new Error(`Unknown kind of file: ${kind}`);
  }
  return folder;
}
