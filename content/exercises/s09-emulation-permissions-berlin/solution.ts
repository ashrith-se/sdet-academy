// context-options.ts - the settings for a pretend visitor.
// Scene: a person sits in Berlin. Their browser speaks German and they like dark mode.
// A hidden test opens a context with these settings and checks what the page can see.

export const contextOptions: { locale: string; timezoneId: string; colorScheme: 'light' | 'dark' } = {
  // The language of the browser. German as used in Germany.
  locale: 'de-DE',

  // 👉 YOUR TURN: the time zone of Berlin. Replace TODO with: Europe/Berlin
  timezoneId: 'Europe/Berlin',

  // The colour scheme the visitor prefers: 'light' or 'dark'.
  colorScheme: 'dark',
};
