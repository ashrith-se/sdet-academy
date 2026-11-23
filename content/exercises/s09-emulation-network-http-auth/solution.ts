// auth-options.ts - the settings that let a test pass a Basic-auth login box.
// Scene: a staging page is protected by HTTP authentication.
// The browser would show a login box. A test cannot type in it, so we give the answer in advance.
// The lab user is "tester". The lab password is "open-sesame". (Made-up, for this lesson only.)

export const contextOptions: { httpCredentials: { username: string; password: string } } = {
  httpCredentials: {
    username: 'tester',
    // 👉 YOUR TURN: replace TODO with the lab password: open-sesame
    password: 'open-sesame',
  },
};
