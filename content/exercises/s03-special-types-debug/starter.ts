export function readAge(json: string): number {
  const data: any = JSON.parse(json);
  return data.age;
}
