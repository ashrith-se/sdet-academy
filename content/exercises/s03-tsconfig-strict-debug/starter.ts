export interface CompilerOptions {
  target: "ES2020" | "ES2022" | "ESNext";
  module: "NodeNext" | "ESNext" | "CommonJS";
  strict: boolean;
  skipLibCheck?: boolean;
  outDir?: string;
}

export const config: { compilerOptions: CompilerOptions; include: string[] } = {
  compilerOptions: { target: "es2022", module: "NodeNext", strcit: true, skipLibCheck: "yes", outDir: "dist" },
  include: "src",
};
