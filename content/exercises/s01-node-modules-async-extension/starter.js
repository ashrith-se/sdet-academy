import path from 'node:path';

// 👉 YOUR TURN: change the file name so its ending is .json
export const file = 'settings.txt';

// Already written: asks node:path for the ending of the file name.
export const ext = path.extname(file);
