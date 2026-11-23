// A stack trace is a list of "at ..." lines. The first line is where the error happened.
// Library frames (from node_modules) often come first. YOUR code is the part you can change.
export const sample = `Error: expect(received).toBe(expected) // Object.is equality
    at assertCount (/work/node_modules/playwright/lib/matchers/expect.js:120:15)
    at checkCart (/work/node_modules/playwright/lib/common/helpers.js:44:9)
    at /work/tests/cart.spec.ts:14:22
    at /work/node_modules/playwright/lib/worker/workerMain.js:310:11`;

// 👉 YOUR TURN: the folder name that only YOUR frames contain (not the library frames).
export const MY_CODE_FOLDER = '';

export function firstFrameInMyCode(stack: string): string | undefined {
  return stack
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('at '))
    .find((line) => line.includes(MY_CODE_FOLDER));
}
