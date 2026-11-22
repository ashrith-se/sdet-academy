export type Optionalise<T> = { [K in T]?: T[K] };

export type Routes = "/home" | "/cart";
export type Url = `https://example.test${Route}`;

export type IsArray<T> = T extends unknown[] ? true : false;
export const isList: IsArray<number[]> = false;

export const partial: Optionalise<{ a: number; b: string }> = { a: 1 };
export const url: Url = "https://example.test/cart";
