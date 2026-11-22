export type Optionalise<T> = { [K in keyof T]?: T[K] };

export type Routes = "/home" | "/cart";
export type Url = `https://example.test${Routes}`;

export type IsArray<T> = T extends unknown[] ? true : false;
export const isList: IsArray<number[]> = true;

export const partial: Optionalise<{ a: number; b: string }> = { a: 1 };
export const url: Url = "https://example.test/cart";
