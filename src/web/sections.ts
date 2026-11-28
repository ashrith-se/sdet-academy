import type { Language } from '../shared/schemas.js';

export interface NavSection {
  id: string;
  label: string;
  hint: string;
  /** LessonMeta.section this entry shows (defaults to id). Lets one data section be presented as separate courses. */
  dataSection?: string;
  /** Opening this entry selects this language path. */
  language?: Language;
}

/** Sections backed by LessonMeta.section ids. */
export const SECTIONS: NavSection[] = [
  { id: 'getting-started', label: 'Getting Started', hint: 'Your first missions: how computers, terminals, Node and npm really work' },
  { id: 'js-foundations', label: 'JS Programming Foundation', hint: 'JavaScript from variables to async/await', dataSection: 'programming-foundations', language: 'js' },
  { id: 'ts-foundations', label: 'TS Programming Foundation', hint: 'TypeScript types, generics and strict mode', dataSection: 'programming-foundations', language: 'ts' },
  { id: 'web-foundations', label: 'Web Foundations', hint: 'How the web works: URLs, HTML, CSS, the DOM and HTTP' },
  { id: 'testing-foundations', label: 'Testing & SDET Foundations', hint: 'Test design, risk and the testing mindset' },
  { id: 'playwright-academy', label: 'Playwright Academy', hint: 'Locators, assertions, waiting and fixtures' },
  { id: 'interactive-elements', label: 'Interactive Elements Lab', hint: 'Forms, dialogs, uploads, drag and drop' },
  { id: 'api-testing', label: 'API Testing Academy', hint: 'Requests, contracts and API assertions' },
  { id: 'network-mocking', label: 'Network Mocking Lab', hint: 'Routing, stubbing and fault injection' },
  { id: 'framework-engineering', label: 'Framework Engineering', hint: 'Page objects, config and architecture' },
  { id: 'debugging-reliability', label: 'Debugging & Reliability Lab', hint: 'Traces, flakiness and root causes' },
  { id: 'cicd-reporting', label: 'CI/CD & Reporting', hint: 'Pipelines, reports and quality gates' },
  { id: 'projects', label: 'Projects & Capstone', hint: 'Build something real end to end' },
  { id: 'interview-centre', label: 'Interview Centre', hint: 'Practice questions and scenarios' },
  { id: 'skill-mastery', label: 'Skill Mastery', hint: 'Evidence-based skill states' },
  { id: 'knowledge-library', label: 'Knowledge Library', hint: 'Reference material and glossaries' },
];

/** Where a sidebar entry leads. A few entries have their own page instead of the lesson list. */
const OWN_PAGE: Record<string, string> = { 'skill-mastery': '/mastery', 'interview-centre': '/interview', 'knowledge-library': '/library' };
export const sectionPath = (id: string) => OWN_PAGE[id] ?? `/section/${id}`;

export function sectionLabel(id: string): string {
  return SECTIONS.find((s) => s.id === id)?.label ?? id;
}

/** The sidebar entry that presents a lesson: JS-only lessons live under the JS entry, TS-only under TS. */
export function navIdForLesson(section: string, languages: Language[]): string {
  const entries = SECTIONS.filter((s) => (s.dataSection ?? s.id) === section);
  if (entries.length <= 1) return entries[0]?.id ?? section;
  const lang = languages.length === 1 ? languages[0] : undefined;
  return (entries.find((e) => e.language === lang) ?? entries[0]!).id;
}
