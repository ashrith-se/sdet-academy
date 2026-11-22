export async function getHealthStatus(baseUrl) {
  const response = await fetch(new URL('/health', baseUrl));
  return response.status;
}
