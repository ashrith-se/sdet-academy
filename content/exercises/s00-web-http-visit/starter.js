// 👉 YOUR TURN: this page does not exist. Change it to a page that does: /login.html
export const PAGE = '/nope.html';

// Already written for you: asks the server for PAGE and returns the status number.
export async function visit(baseUrl) {
  const response = await fetch(new URL(PAGE, baseUrl));
  return response.status;
}
