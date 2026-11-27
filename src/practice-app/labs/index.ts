import type { Express, Request } from 'express';

/** What a lab module gets from the practice app. */
export interface LabContext {
  /** Active planted-bug ids for this request (cookie `mutant`, header `x-mutant`). */
  mutants(req: Pick<Request, 'headers'>): Set<string>;
  /** Who is logged in for this request (Bearer token or `session` cookie from POST /api/login), or undefined. */
  identify(req: Pick<Request, 'headers'>): { email: string; role: 'user' | 'admin' } | undefined;
  /** Registers a function that clears this lab's in-memory state when POST /__reset is called. */
  onReset(fn: () => void): void;
}

export interface LabModule {
  /** Planted bugs this lab owns: id -> one-line description. Ids must start with `lab-`, `api-`, `net-` or `q-`. */
  mutants: Record<string, string>;
  register(app: Express, ctx: LabContext): void;
}

import { elementsA } from './elements-a.js';
import { elementsB } from './elements-b.js';
import { apiLab } from './api-lab.js';
import { networkLab } from './network-lab.js';
import { qualityLab } from './quality-lab.js';

export const LABS: LabModule[] = [elementsA, elementsB, apiLab, networkLab, qualityLab];
export const LAB_MUTANTS: Record<string, string> = Object.assign({}, ...LABS.map((l) => l.mutants));
