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

// TODO: fill in the settings described in the instructions
export function makeTsconfig(kind: "app" | "tests"): TsConfig {
  return {
    compilerOptions: { target: "ES5", module: "CommonJS", strict: false },
    include: [],
  };
}
