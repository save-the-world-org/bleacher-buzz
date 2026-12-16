// The production build as Infrared's image build runs it, and the image it leaves, for the gate (npm run build:image).
//
// Paketo's npm-install buildpack installs the packages in a layer outside the app and links them in
// (/workspace/node_modules -> /layers/paketo-buildpacks_npm-install/build-modules/node_modules), so a bundler that
// resolves nothing outside the app's own directory fails there and nowhere else. Next 16's Turbopack does, which is why
// package.json's build runs webpack. This builds a copy of the app in a directory of its own, with node_modules linked
// from this checkout, outside the copy. Then, as the image build's last step does (Paketo's source-removal), it keeps
// only what project.toml's BP_INCLUDE_FILES names, and checks nginx would have every page to serve. Last, it fills in
// nginx.conf's template actions as the nginx buildpack does at each start, and where nginx is installed, nginx -t checks
// the result. It removes the copy at the end. Run npm ci first.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";

const root = join(import.meta.dirname, "..");
const modules = join(root, "node_modules");
if (!existsSync(join(modules, "next", "package.json"))) {
  console.error("build:image: node_modules has no next: run npm ci first");
  process.exit(1);
}

// What project.toml keeps out of the image build, and the builds' own outputs: the rest is the app.
const skipped = new Set([".git", "node_modules", ".next", ".next-build", "out", ".infrared", ".claude", "AGENTS.md", "CLAUDE.md"]);
const kept = (source) => {
  const top = relative(root, source).split(sep)[0];
  return !skipped.has(top) && !top.endsWith(".tsbuildinfo");
};

// Go's filepath.Match for * and ?, which is all BP_INCLUDE_FILES needs here.
function matcher(glob) {
  if (/[[\\]/.test(glob)) throw new Error(`project.toml: this check does not read the class or escape in ${glob}`);
  const pattern = [...glob].map((c) => (c === "*" ? "[^/]*" : c === "?" ? "[^/]" : c.replace(/[.+^${}()|]/g, "\\$&")));
  return new RegExp(`^${pattern.join("")}$`);
}

// Paketo source-removal's BP_INCLUDE_FILES (colon-separated globs): a path stays when it matches a glob or the start of
// one, and a glob that ends in /* keeps all of the directory it names. Everything else goes.
function keepOnly(app, patterns) {
  const globs = [];
  for (const glob of patterns.split(":").filter(Boolean)) {
    const parts = glob.split("/");
    parts.forEach((_, i) =>
      globs.push({ re: matcher(parts.slice(0, i + 1).join("/")), whole: i === parts.length - 1 && glob.endsWith("/*") }),
    );
  }
  const visit = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const hit = globs.find((g) => g.re.test(relative(app, path)));
      const stat = lstatSync(path);
      if (!hit) {
        // node_modules is a link to this checkout's: only the link goes.
        if (stat.isSymbolicLink()) unlinkSync(path);
        else rmSync(path, { recursive: true, force: true });
      } else if (!hit.whole && stat.isDirectory()) {
        visit(path);
      }
    }
  };
  visit(app);
}

// Every page of the app as the export writes it: / is out/index.html, /edit/player is out/edit/player.html.
function pages(dir = join(root, "src", "app"), route = []) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      // A dynamic segment's pages are its params', and a private folder holds none.
      if (entry.name.startsWith("[") || entry.name.startsWith("_")) continue;
      // A route group is not in the address.
      const segment = /^\(.*\)$/.test(entry.name) ? [] : [entry.name];
      found.push(...pages(join(dir, entry.name), [...route, ...segment]));
    } else if (/^page\.(tsx|ts|jsx|js|mdx)$/.test(entry.name)) {
      found.push(route.length ? `${join("out", ...route)}.html` : join("out", "index.html"));
    }
  }
  return found;
}

// nginx.conf's template actions, filled in as the nginx buildpack's configure step does at each start (Go's
// text/template), for the forms the file uses.
function render(text, values) {
  return text.replace(/\{\{(.*?)\}\}/g, (action, inner) => {
    const expr = inner.trim();
    let m;
    if (expr === "port") return values.port;
    if (expr === "tempDir") return values.tempDir;
    if ((m = /^env "(\w+)"$/.exec(expr))) return values.env[m[1]] ?? "";
    if ((m = /^or \(env "(\w+)"\) "([^"]*)"$/.exec(expr))) return values.env[m[1]] || m[2];
    throw new Error(`nginx.conf: this check cannot fill in ${action}; it knows port, tempDir, env "NAME" and or (env "NAME") "default"`);
  });
}

function checkImage(app, work) {
  const include = /name\s*=\s*"BP_INCLUDE_FILES"\s*\n\s*value\s*=\s*"([^"]*)"/.exec(readFileSync(join(root, "project.toml"), "utf8"))?.[1];
  if (!include) throw new Error("project.toml sets no BP_INCLUDE_FILES, so the image would carry the source, its lockfile and the build's caches");
  keepOnly(app, include);
  const missing = ["nginx.conf", join("out", "404.html"), ...pages()].filter((path) => !existsSync(join(app, path)));
  if (missing.length) throw new Error(`the image would lack ${missing.join(", ")} (BP_INCLUDE_FILES keeps ${include})`);
  console.log(`build:image: the image keeps ${readdirSync(app).sort().join(", ")}, with all ${pages().length} pages`);

  const temp = join(work, "tmp");
  mkdirSync(temp);
  const conf = join(app, "nginx.conf");
  writeFileSync(conf, render(readFileSync(conf, "utf8"), { port: "8080", tempDir: temp, env: { API_URL: "http://localhost:8080" } }));
  // The nginx buildpack's own start: the app as the prefix, and the pid given on the command line.
  const nginx = spawnSync("nginx", ["-t", "-q", "-e", "stderr", "-p", app, "-c", conf, "-g", `pid ${join(temp, "nginx.pid")};`], { stdio: "inherit" });
  if (nginx.error?.code === "ENOENT") console.log("build:image: nginx is not installed here, so nginx -t did not check nginx.conf (an environment's start does)");
  else if (nginx.status !== 0) throw new Error("nginx -t refused nginx.conf");
  else console.log("build:image: nginx -t accepts nginx.conf");
}

const work = mkdtempSync(join(tmpdir(), "bleacher-buzz-image-"));
let status = 1;
try {
  const app = join(work, "workspace");
  cpSync(root, app, { recursive: true, filter: kept });
  symlinkSync(modules, join(app, "node_modules"), "dir");
  // The image build writes the export to out/, which nginx serves.
  const env = { ...process.env };
  delete env.NEXT_BUILD_DIR;
  const build = spawnSync("npm", ["run", "build"], { cwd: app, env, stdio: "inherit" });
  if (build.error) console.error(`build:image: ${build.error.message}`);
  status = build.status ?? 1;
  if (status === 0) {
    try {
      checkImage(app, work);
    } catch (error) {
      console.error(`build:image: ${error.message}`);
      status = 1;
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
process.exit(status);
