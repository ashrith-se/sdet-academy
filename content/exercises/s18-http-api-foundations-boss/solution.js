// predict.js - guess the status code of five requests. Use the contract from the lesson.
// Status code families: 2xx worked, 4xx the caller made a mistake, 5xx the server failed.
export function predictions() {
  return {
    // 👉 YOUR TURN: replace each 0 with a status code.
    noToken: 401, // GET /api/v1/tickets with no token at all
    ownTicket: 200, // the user reads ticket 1001 (it belongs to the user)
    otherUsersTicket: 403, // the user reads ticket 2001 (it belongs to the admin)
    missingTicket: 404, // the user reads ticket 9999 (it does not exist)
    createdTicket: 201, // the user creates a ticket with a valid title
  };
}
