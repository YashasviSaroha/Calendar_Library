import { defineConfig } from "tsup";

const shared = {
  format: ["esm", "cjs"] as ("esm" | "cjs")[],
  dts: true,
  splitting: false,
  treeshake: true,
  sourcemap: false,
};

export default defineConfig([
  {
    ...shared,
    entry: {
      index: "src/index.ts",
      grid: "src/grid/index.ts",
      navigation: "src/navigation/index.ts",
      selection: "src/selection/index.ts",
      events: "src/events/index.ts",
      recurrence: "src/recurrence/index.ts",
      locale: "src/locale/index.ts",
    },
    clean: true,
  },
  {
    ...shared,
    entry: { react: "src/react/index.ts" },
    external: ["react"],
    clean: false,
  },
]);
