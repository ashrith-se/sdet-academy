// Which version of node runs? The first folder in PATH that has one.
export const versionsInFolders = {
  '/opt/old-node/bin': 'v14',
  '/usr/local/bin': 'v24',
};

// 👉 YOUR TURN: put the folder with the NEW node (v24) before the old one
export const PATH = '/opt/old-node/bin:/usr/local/bin:/usr/bin';

// This part is already written. It walks PATH from left to right.
export function whichNode() {
  for (const folder of PATH.split(':')) {
    if (versionsInFolders[folder]) return versionsInFolders[folder];
  }
  return 'not found';
}
