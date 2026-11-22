export interface Events {
  login: { user: string };
  logout: { user: string };
  error: { message: string };
}

export type Handlers<E> = {
  [K in keyof E & string as `on${Capitalize<K>}`]: (payload: E[K]) => void;
};

export function createRecorder(): { handlers: Handlers<Events>; lines: string[] } {
  const lines: string[] = [];
  const handlers: Handlers<Events> = {
    onLogin: (p) => {
      lines.push(`login:${p.user}`);
    },
    onLogout: (p) => {
      lines.push(`logout:${p.user}`);
    },
    onError: (p) => {
      lines.push(`error:${p.message}`);
    },
  };
  return { handlers, lines };
}

// ---- type tests: keep these lines (they are never executed) ----
export function neverRuns(): void {
  const { handlers } = createRecorder();
  handlers.onLogin({ user: "ada" });
  // @ts-expect-error user must be a string
  handlers.onLogin({ user: 5 });
  // @ts-expect-error there is no onBogus handler
  handlers.onBogus({});
}
