// check-report.ts - download the CSV report and check it. It must throw an Error when the report is wrong.
export async function checkReport(baseUrl: string): Promise<string[]> {
  const res = await fetch(`${baseUrl}/api/lab/download/report.csv`);
  if (res.status !== 200) throw new Error(`Expected status 200 but got ${res.status}.`);

  const disposition = res.headers.get('content-disposition') ?? '';
  if (!disposition.includes('filename="report.csv"')) throw new Error(`The file name is wrong: ${disposition}`);

  const expected = 'id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n';
  const body = await res.text();
  if (body !== expected) throw new Error(`The report content is wrong. Expected ${JSON.stringify(expected)} but got ${JSON.stringify(body)}.`);
  return [expected, body];
}
