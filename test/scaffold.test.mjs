import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { choices, readOptions } from "../src/options.mjs";
import { scaffold } from "../src/scaffold.mjs";

const temp = async (run) => {
  const cwd = await mkdtemp(join(tmpdir(), "jade-scaffold-test-"));
  try { return await run(cwd); }
  finally { await rm(cwd, { recursive: true, force: true }); }
};
const flags = ["--lang", "ts", "--framework", "react", "--sdk", "rust"];
const ttys = { isTTY: false };

test("rejects missing non-interactive selections, unknown options and invalid names", async () => {
  await assert.rejects(readOptions(["sample"], ttys, ttys), /non-interactive/);
  await assert.rejects(readOptions(["..", ...flags], ttys, ttys), /project name/);
  await assert.rejects(readOptions(["con", ...flags], ttys, ttys), /project name/);
  await assert.rejects(readOptions(["7-app", ...flags], ttys, ttys), /project name/);
  await assert.rejects(readOptions(["jadeview", ...flags], ttys, ttys), /project name/);
  await assert.rejects(readOptions(["sample", ...flags, "--lang", "js"], ttys, ttys), /only once/);
  await assert.rejects(readOptions(["sample", ...flags, "--bad"], ttys, ttys), /Unknown option/);
  assert.equal((await readOptions(["--help"], ttys, ttys)).action, "help");
});

test("all twelve compositions have a Vite app, matching lock, and one host", () => temp(async (cwd) => {
  for (const lang of choices.lang) for (const framework of choices.framework) for (const sdk of choices.sdk) {
    const name = ["example", lang, framework, sdk].join("-");
    const output = await scaffold({ name, lang, framework, sdk }, cwd);
    const load = (file) => readFile(join(output, file), "utf8");
    const pkg = JSON.parse(await load("package.json"));
    const lock = JSON.parse(await load("package-lock.json"));
    assert.equal(lock.name, name);
    assert.equal(lock.packages[""].name, name);
    assert.deepEqual(lock.packages[""].dependencies, pkg.dependencies);
    assert.deepEqual(lock.packages[""].devDependencies, pkg.devDependencies);
    assert.match(pkg.scripts.dev, /^vite /);
    assert.match(pkg.scripts.build, /vite build/);
    assert.match(await load("web/vite.config.mjs"), /base: "\.\/"/);
    assert.match(await load("web/vite.config.mjs"), /127\.0\.0\.1/);
    assert.equal(JSON.parse(await load("web/src/routes.json")).length, 3);
    const host = sdk === "rust" ? "Cargo.lock" : sdk === "go" ? "go.sum" : "requirements.txt";
    assert.ok((await load("host/" + host)).length);
    assert.ok((await stat(join(output, ".gitignore"))).isFile());
    await assert.rejects(stat(join(output, ".git")), { code: "ENOENT" });
    await assert.rejects(stat(join(output, "node_modules")), { code: "ENOENT" });
    assert.ok(!/\{\{[A-Z_]+\}\}/.test(await load("README.md")));
  }
  assert.equal((await readdir(cwd)).length, 12);
}));

test("preserves nonempty directories and symlinks and can fill an empty directory", () => temp(async (cwd) => {
  const choice = { lang: "ts", framework: "react", sdk: "rust" };
  await mkdir(join(cwd, "existing"));
  await writeFile(join(cwd, "existing", "sentinel.txt"), "keep");
  await assert.rejects(scaffold({ ...choice, name: "existing" }, cwd), /not an empty/);
  assert.equal(await readFile(join(cwd, "existing", "sentinel.txt"), "utf8"), "keep");

  await symlink(join(cwd, "existing"), join(cwd, "linked"), process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(scaffold({ ...choice, name: "linked" }, cwd), /not an empty/);
  await mkdir(join(cwd, "empty"));
  await scaffold({ ...choice, name: "empty" }, cwd);
  assert.ok((await stat(join(cwd, "empty", "web", "index.html"))).isFile());
  assert.deepEqual((await readdir(cwd)).sort(), ["empty", "existing", "linked"]);
}));
