export interface ApiUser {
  id: number;
  email: string;
  nickname?: string;
}

export const fromApi: ApiUser = { id: 7, email: "ada@example.test", nickname: "ada" };

export const draft: ApiUser = { id: 8, email: "draft@example.test" };

export function displayName(u: ApiUser): string {
  return (u.nickname ?? u.email.split("@")[0]).toUpperCase();
}
