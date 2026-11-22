export async function getHealthStatus(baseUrl) {
  // 👉 YOUR TURN: add the word await before fetch(...)
  const response = fetch(new URL('/health', baseUrl));
  return response.status;
}
