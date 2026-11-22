export function countItems(v: string | string[] | undefined): number {
  if (v === undefined) return 0;
  if (typeof v === "string") return v === "" ? 0 : v.split(",").length;
  return v.length;
}
