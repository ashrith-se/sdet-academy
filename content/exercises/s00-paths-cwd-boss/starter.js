import path from 'node:path';

export const start = '/home/sam/app/src';

// 👉 YOUR TURN: change this list so the walk ends in /home/sam/data/reports
export const steps = ['data', 'reports'];

// This part is already written. It follows the steps one by one.
export function walk() {
  let here = start;
  for (const step of steps) {
    here = path.posix.resolve(here, step);
  }
  return here;
}
