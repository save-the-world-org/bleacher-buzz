// The production build as Infrared's image build runs it, for the gate (npm run build:image).
//
// Paketo's npm-install buildpack installs the packages in a layer outside the app and links them in
// (/workspace/node_modules -> /layers/paketo-buildpacks_npm-install/build-modules/node_modules), so a bundler that
// resolves nothing outside the app's own directory fails there and nowhere else. Next 16's Turbopack does, which is why
// package.json's build runs webpack. This builds a copy of the app in a directory of its own, with node_modules linked
// from this checkout, outside the copy, then removes the copy. Run npm ci first.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";

const root = join(import.meta.dirname, "..");
const modules = join(root, "node_modules");
if (!existsSync(join(modules, "next", "package.json"))) {
  console.error("build:image: node_modules has no next: run npm ci first");
  process.exit(1);
}

// What project.toml keeps out of the image build, and the builds' own outputs: the rest is the app.
const skipped = new Set([".git", "node_modules", ".next", ".next-build", ".infrared", ".claude", "AGENTS.md", "CLAUDE.md"]);
const kept = (source) => {
  const top = relative(root, source).split(sep)[0];
  return !skipped.has(top) && !top.endsWith(".tsbuildinfo");
};

const work = mkdtempSync(join(tmpdir(), "bleacher-buzz-image-"));
let status = 1;
try {
  const app = join(work, "workspace");
  cpSync(root, app, { recursive: true, filter: kept });
  symlinkSync(modules, join(app, "node_modules"), "dir");
  // The image build writes .next/, which next start serves.
  const env = { ...process.env };
  delete env.NEXT_BUILD_DIR;
  const build = spawnSync("npm", ["run", "build"], { cwd: app, env, stdio: "inherit" });
  if (build.error) console.error(`build:image: ${build.error.message}`);
  status = build.status ?? 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}
process.exit(status);
