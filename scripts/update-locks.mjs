import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { choices } from "../src/options.mjs";
import { packages } from "../src/profiles.mjs";

const [selectedFramework, selectedLang, ...extra] = process.argv.slice(2);
if (extra.length || (selectedFramework && !choices.framework.includes(selectedFramework)) ||
    (selectedLang && !choices.lang.includes(selectedLang))) throw new Error("Expected [react|vue] [ts|js]");
const npm = process.env.npm_execpath;
if (!npm) throw new Error("Run through npm run locks:update");
const folder = fileURLToPath(new URL("../templates/locks/", import.meta.url));
await mkdir(folder, { recursive: true });
for (const framework of selectedFramework ? [selectedFramework] : choices.framework) {
  for (const lang of selectedLang ? [selectedLang] : choices.lang) {
    const temp = await mkdtemp(join(tmpdir(), "jade-lock-"));
    try {
      const packageJson = { name: "jade-starter", version: "0.1.0", private: true, ...packages(framework, lang) };
      await writeFile(join(temp, "package.json"), JSON.stringify(packageJson), { flag: "wx" });
      const command = spawnSync(process.execPath, [npm, "install", "--package-lock-only", "--ignore-scripts",
        "--no-audit", "--no-fund"], { cwd: temp, stdio: "inherit" });
      if (command.error) throw command.error;
      if (command.status !== 0) throw new Error("npm could not generate a lock for " + framework + "-" + lang);
      const lock = await readFile(join(temp, "package-lock.json"), "utf8");
      await writeFile(join(folder, framework + "-" + lang + ".json"), lock);
    } finally {
      if (dirname(temp).toLowerCase() === tmpdir().toLowerCase()) await rm(temp, { recursive: true, force: true });
    }
  }
}
