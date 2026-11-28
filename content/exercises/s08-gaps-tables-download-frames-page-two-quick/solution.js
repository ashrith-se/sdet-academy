// people-page.js - read one page of the people table from the lab API.
// The table has 25 people, 5 on each page.
export async function readPage(baseUrl, pageNumber) {
  const res = await fetch(`${baseUrl}/api/lab/people?page=${pageNumber}`);
  const data = await res.json();
  return { page: data.page, totalPages: data.totalPages, names: data.rows.map((row) => row.name) };
}
