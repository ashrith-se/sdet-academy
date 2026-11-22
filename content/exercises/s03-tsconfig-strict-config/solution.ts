export interface CompilerOptions {
  target: "ES2020" | "ES2022" | "ESNext";
  module: "NodeNext" | "ESNext" | "CommonJS";
  moduleResolution?: "NodeNext" | "Bundler" | "Node10";
  strict: boolean;
  skipLibCheck?: boolean;
  noUncheckedIndexedAccess?: boolean;
  noEmit?: boolean;
  outDir?: string;
}

export interface TsConfig {
  compilerOptions: CompilerOptions;
  include: string[];
  exclude?: string[];
}

export function makeTsconfig(kind: "app" | "tests"): TsConfig {
  const base: CompilerOptions = {
    target: "ES2022",
    module: "NodeNext",
    moduleResolution: "NodeNext",
    strict: true,
    skipLibCheck: true,
  };
  const exclude = ["node_modules", "dist"];
  if (kind === "app") {
    return { compilerOptions: { ...base, outDir: "dist" }, include: ["src"], exclude };
  }
  return { compilerOptions: { ...base, noEmit: true, noUncheckedIndexedAccess: true }, include: ["tests"], exclude };
}
