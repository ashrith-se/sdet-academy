// Milestone 2: dummy documents and claims. The upload sends only a file name and a size. Fake money only.
const INS = '/api/insurance';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${INS}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

// This function sends the real requests. Do not change it.
export async function observe(base: string) {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const pat = (await call(base, 'POST', '/login', { email: 'pat@example.test', password: 'Policy123!' })).body.token;
  const upload = (fileName: string, sizeBytes: number) => call(base, 'POST', '/documents', { fileName, sizeBytes }, pat);
  const claim = (policyId: string, amountCents: number, extra: object = {}) =>
    call(base, 'POST', '/claims', { policyId, type: 'damage', amountCents, description: 'Water damage in the kitchen', ...extra }, pat);

  const pdf = await upload('receipt.pdf', 2048);
  const upper = await upload('PHOTO.PNG', 2048);
  const exe = await upload('setup.exe', 100);
  const biggest = await upload('biggest.pdf', 102400);
  const tooBig = await upload('big.pdf', 102401);
  const folder = await upload('docs/receipt.pdf', 10);
  const documents = await call(base, 'GET', '/documents', undefined, pat);

  const atCover = await claim('POL-1001', 5000000);
  const overCover = await claim('POL-1001', 5000001);
  const shortText = await call(base, 'POST', '/claims', { policyId: 'POL-1001', type: 'damage', amountCents: 1000, description: 'short' }, pat);
  const withDocument = await claim('POL-1001', 1000, { documentId: pdf.body.id });
  const othersPolicy = await claim('POL-2001', 1000);
  return {
    uploadPdf: pdf.status,
    firstDocumentId: pdf.body.id,
    upperCaseExtension: upper.status,
    exeCode: exe.body.code,
    largestAllowed: biggest.status,
    tooBigCode: tooBig.body.code,
    folderInName: folder.status,
    documentCount: documents.body.items.length,
    claimAtCover: atCover.status,
    claimStatus: atCover.body.status,
    overCoverCode: overCover.body.code,
    shortDescription: shortText.status,
    claimWithDocument: withDocument.body.documentId,
    claimOnOthersPolicy: othersPolicy.status,
  };
}

// 👉 YOUR TURN: write what a healthy insurance app must answer. Replace each placeholder.
// Upload rules: only .pdf or .png (any letter case), 1 to 102400 bytes. Claim rule: 1 cent up to the cover of the policy (POL-1001 covers 5000000 cents).
export const expected = {
  upperCaseExtension: 201, // PHOTO.PNG in capital letters
  exeCode: 'UNSUPPORTED_FILE_TYPE', // the error code for setup.exe
  largestAllowed: 201, // a file of exactly 102400 bytes
  tooBigCode: 'FILE_TOO_LARGE', // the error code for 102401 bytes
  claimAtCover: 201, // a claim of exactly the cover amount
  overCoverCode: 'CLAIM_OVER_COVER', // the error code for one cent more than the cover
  claimOnOthersPolicy: 403, // Pat sends a claim for POL-2001, which belongs to Lee
};
