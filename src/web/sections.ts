export interface NavSection {
  id: string;
  label: string;
  hint: string;
}

/** Sections backed by LessonMeta.section ids. */
export const SECTIONS: NavSection[] = [
  { id: 'getting-started', label: 'Getting Started', hint: 'Set up and learn how the academy works' },
  { id: 'programming-foundations', label: 'Programming Foundations', hint: 'JavaScript and TypeScript essentials' },
  { id: 'web-foundations', label: 'Web Foundations', hint: 'HTML, CSS, DOM, HTTP and browsers' },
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

export function sectionLabel(id: string): string {
  return SECTIONS.find((s) => s.id === id)?.label ?? id;
}
