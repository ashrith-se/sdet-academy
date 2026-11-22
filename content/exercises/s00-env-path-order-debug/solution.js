export const versionsInFolders = {
  '/opt/old-node/bin': 'v14',
  '/usr/local/bin': 'v24',
};

export const PATH = '/usr/local/bin:/opt/old-node/bin:/usr/bin';

export function whichNode() {
  for (const folder of PATH.split(':')) {
    if (versionsInFolders[folder]) return versionsInFolders[folder];
  }
  return 'not found';
}
