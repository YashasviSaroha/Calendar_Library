import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    grid: "src/grid/index.ts",
    navigation: "src/navigation/index.ts",
    selection: "src/selection/index.ts",
    events: "src/events/index.ts",
    recurrence: "src/recurrence/index.ts",
    locale: "src/locale/index.ts",
    react: "src/react/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  splitting: false,
  treeshake: true,
  clean: true,
  sourcemap: false,
});
