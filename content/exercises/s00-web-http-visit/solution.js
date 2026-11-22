export const PAGE = '/login.html';

export async function visit(baseUrl) {
  const response = await fetch(new URL(PAGE, baseUrl));
  return response.status;
}
