// Quick win: a locator strategy that is open for extension.
type Strategy = (value: string) => string;

export const strategies: Record<string, Strategy> = {
  css: (value) => value,
  text: (value) => `text=${value}`,
  testId: (value) => `[data-testid="${value}"]`,
};

// This function is CLOSED. You never edit it when you add a new strategy.
export function toSelector(kind: string, value: string): string {
  const strategy = strategies[kind];
  if (!strategy) throw new Error(`Unknown locator kind: ${kind}`);
  return strategy(value);
}
