/**
 * Load relayer/src/i2-snapshot.ts from plain Node.
 * Uses native type stripping (Node >= 22.18) and falls back to the
 * typescript package when an older runtime is in use.
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "../src");

function dataUrl(code) {
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

async function loadWithTypescript() {
  const { default: ts } = await import("typescript");
  const transpile = (file) =>
    ts.transpileModule(readFileSync(resolve(SRC, file), "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText;
  const reconciler = dataUrl(transpile("reconciler.ts"));
  const snapshot = transpile("i2-snapshot.ts")
    .replace(/(['"])\.\/reconciler\.ts\1/, JSON.stringify(reconciler))
    .replace(/(['"])ethers\1/, JSON.stringify(import.meta.resolve("ethers")));
  return import(dataUrl(snapshot));
}

export async function loadI2Snapshot() {
  if (process.features.typescript) {
    return import("../src/i2-snapshot.ts");
  }
  return loadWithTypescript();
}
