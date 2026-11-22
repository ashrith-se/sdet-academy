export interface ApiUser {
  id: number;
  email: string;
  nickname?: string;
}

export const fromApi: ApiUser = { id: 7, email: "ada@example.test", Nickname: "ada" };

export const draft: ApiUser = { id: 8 };

export function displayName(u: ApiUser): string {
  return u.nickname.toUpperCase();
}
