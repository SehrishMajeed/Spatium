import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { validPilotPlan } from "../data/sample-plans.ts";

// The pilot fixture has no exterior blank cells. Keep its canonical source intact.
const walls = new Set(Array.from("┌┐└┘─│├┤┬┴┼"));
const input = validPilotPlan.split("\n").map((row) =>
  Array.from(row, (cell) => walls.has(cell) ? cell : ".").join("")
).join("\n");
const renderer = resolve("vendor/patex/target/release", process.platform === "win32" ? "patex.exe" : "patex");
const output = resolve("public/patex-sample.png");
mkdirSync(resolve("public"), { recursive: true });
const result = spawnSync(renderer, ["-", "--style", "blueprint", "--tile", "24", "--elev", "12", "-o", output], {
  input, encoding: "utf8", timeout: 30_000,
});
if (result.error || result.status !== 0) {
  throw new Error(result.error?.message ?? result.stderr ?? "PaTeX render failed");
}
mkdirSync(resolve(".local-ai"), { recursive: true });
writeFileSync(resolve(".local-ai/patex-sample.txt"), input + "\n");
console.log(result.stderr.trim());
