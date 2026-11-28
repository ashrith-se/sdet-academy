import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './insurance-documents.ts';

const base = process.env.PRACTICE_URL;
const truth = {
  uploadPdf: 201,
  firstDocumentId: 'DOC-1002',
  upperCaseExtension: 201,
  exeCode: 'UNSUPPORTED_FILE_TYPE',
  largestAllowed: 201,
  tooBigCode: 'FILE_TOO_LARGE',
  folderInName: 422,
  documentCount: 4,
  claimAtCover: 201,
  claimStatus: 'submitted',
  overCoverCode: 'CLAIM_OVER_COVER',
  shortDescription: 422,
  claimWithDocument: 'DOC-1002',
  claimOnOthersPolicy: 403,
};
const must = ['upperCaseExtension', 'exeCode', 'largestAllowed', 'tooBigCode', 'claimAtCover', 'overCoverCode', 'claimOnOthersPolicy'];
const why = {
  upperCaseExtension: 'The extension check ignores letter case. PHOTO.PNG is a png file, so the upload is created: 201.',
  exeCode: 'An .exe file is not a pdf or png. The error code is UNSUPPORTED_FILE_TYPE.',
  largestAllowed: 'The limit is 102400 bytes. A file of exactly that size is allowed: 201.',
  tooBigCode: 'One byte over the limit is refused. The error code is FILE_TOO_LARGE.',
  claimAtCover: 'The claim may be as high as the cover. Exactly the cover is allowed: 201.',
  overCoverCode: 'One cent over the cover is refused. The error code is CLAIM_OVER_COVER.',
  claimOnOthersPolicy: 'POL-2001 belongs to Lee. Pat is logged in but it is not his data: 403.',
  uploadPdf: 'A good upload answers 201.',
  firstDocumentId: 'The seed has DOC-1001, so the first new document is DOC-1002.',
  folderInName: 'A file name with a folder is bad input: 422.',
  documentCount: 'Three uploads were accepted, plus one seed document.',
  claimStatus: 'A new claim starts as submitted.',
  shortDescription: 'The description needs at least 10 characters: 422.',
  claimWithDocument: 'A claim may link to a document of the same customer.',
};

test('your expected answers describe a healthy insurance app', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the insurance app answers the way a healthy app should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the app answered ${JSON.stringify(actual[k])} but a healthy app answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
