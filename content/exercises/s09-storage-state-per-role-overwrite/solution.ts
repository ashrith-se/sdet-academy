// save-states.ts - the setup step: sign in as each role and save one file for it.
//
// login(role) signs in and returns the state (cookies) of that role.
// save(file, state) writes the state to a file.
// Both are given to you, so this file does not need a browser.
export const roles: string[] = ['user', 'admin'];

export async function saveStates(
  login: (role: string) => Promise<{ cookie: string }>,
  save: (file: string, state: { cookie: string }) => Promise<void>,
): Promise<void> {
  for (const role of roles) {
    const state = await login(role);
    await save(`auth/${role}.json`, state);
  }
}
