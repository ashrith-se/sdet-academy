// Values you can use:
//   trace:      'off' | 'on' | 'retain-on-failure' | 'on-first-retry'
//   screenshot: 'off' | 'on' | 'only-on-failure'
//   video:      'off' | 'on' | 'retain-on-failure' | 'on-first-retry'
//
// This object goes into the "use" part of playwright.config.
export const use = {
  // 👉 YOUR TURN: keep each one only when the test fails.
  trace: 'off',
  screenshot: 'off',
  video: 'off',
};
