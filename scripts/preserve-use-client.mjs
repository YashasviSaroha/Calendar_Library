import { readFileSync, writeFileSync } from "node:fs";

for (const file of ["dist/react.js", "dist/react.cjs"]) {
  const text = readFileSync(file, "utf8");
  if (!text.startsWith('"use client"')) {
    writeFileSync(file, `"use client";\n${text}`);
  }
}
