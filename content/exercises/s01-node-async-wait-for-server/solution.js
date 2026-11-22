export const TRIES = 20;
export const DELAY_MS = 100;

export async function waitForServer(url) {
  for (let i = 0; i < TRIES; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return true;
    } catch {
      // not ready yet
    }
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  }
  return false;
}
