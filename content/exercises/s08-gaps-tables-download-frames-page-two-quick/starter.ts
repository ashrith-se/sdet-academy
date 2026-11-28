// people-page.ts - read one page of the people table from the lab API.
// The table has 25 people, 5 on each page.
export async function readPage(baseUrl: string, pageNumber: number): Promise<{ page: number; totalPages: number; names: string[] }> {
  // 👉 YOUR TURN: this always asks for page 1. Use pageNumber instead of the number 1.
  const res = await fetch(`${baseUrl}/api/lab/people?page=1`);
  const data = (await res.json()) as { page: number; totalPages: number; rows: { name: string }[] };
  return { page: data.page, totalPages: data.totalPages, names: data.rows.map((row) => row.name) };
}
