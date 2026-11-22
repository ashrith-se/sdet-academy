// 👉 YOUR TURN: how many times should we knock before giving up?
export const TRIES = 1;
export const DELAY_MS = 100; // pause between knocks

// Already written: knock, wait, knock again.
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
