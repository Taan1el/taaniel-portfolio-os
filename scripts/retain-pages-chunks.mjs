import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, writeFileSync } from "node:fs";

// Cached pages may still request lazy imports from the previous release.
// Record only fresh output so retained chunks expire on the following deploy.
const previous = "refs/remotes/origin/gh-pages";
const manifest = "release-chunks.txt";
const chunk = /^[\w.-]+-[\w-]{8}\.(?:m?js|css|wasm)$/;
const current = readdirSync("dist/assets").filter(name => chunk.test(name));
writeFileSync(`dist/${manifest}`, current.join("\n"));

const git = (...args) => execFileSync("git", args, { maxBuffer: 64 * 1024 * 1024 });
const hasManifest = git("ls-tree", "--name-only", previous, manifest).length > 0;
const files = hasManifest
  ? git("show", `${previous}:${manifest}`)
  : git("ls-tree", "--name-only", `${previous}:assets`);

for (const name of files.toString().split("\n")) {
  if (!chunk.test(name) || existsSync(`dist/assets/${name}`)) continue;
  writeFileSync(`dist/assets/${name}`, git("show", `${previous}:assets/${name}`));
}
