// The practice app runs on your own computer; baseUrl looks like http://127.0.0.1:4320
export async function probeApp(baseUrl) {
  // TODO 1: GET /health and read status + JSON body
  // TODO 2: GET /login.html: status, media type (without charset) and whether it has a <form
  // TODO 3: GET /nope.html and read the status
  return { health: { status: 0, body: null }, login: { status: 0, mediaType: '', hasForm: false }, missing: { status: 0 } };
}
