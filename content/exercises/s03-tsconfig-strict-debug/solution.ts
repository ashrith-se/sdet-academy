export interface CompilerOptions {
  target: "ES2020" | "ES2022" | "ESNext";
  module: "NodeNext" | "ESNext" | "CommonJS";
  strict: boolean;
  skipLibCheck?: boolean;
  outDir?: string;
}

export const config: { compilerOptions: CompilerOptions; include: string[] } = {
  compilerOptions: { target: "ES2022", module: "NodeNext", strict: true, skipLibCheck: true, outDir: "dist" },
  include: ["src"],
};
