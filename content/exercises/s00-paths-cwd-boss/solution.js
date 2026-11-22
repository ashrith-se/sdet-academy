import path from 'node:path';

export const start = '/home/sam/app/src';

export const steps = ['..', '..', 'data', 'reports'];

export function walk() {
  let here = start;
  for (const step of steps) {
    here = path.posix.resolve(here, step);
  }
  return here;
}
