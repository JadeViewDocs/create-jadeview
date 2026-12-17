import { lstat, mkdir, mkdtemp, readdir, readFile, rename, rm, rmdir, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { choices, validateName } from "./options.mjs";
import { hosts, manifest } from "./profiles.mjs";

const templates = fileURLToPath(new URL("../templates", import.meta.url));

async function destinationState(target) {
  try {
    const stat = await lstat(target);
    if (!stat.isDirectory() || stat.isSymbolicLink() || (await readdir(target)).length) {
      throw new Error("destination is not an empty regular directory: " + basename(target));
    }
    return "empty";
  } catch (error) {
    if (error.code === "ENOENT") return "absent";
    throw error;
  }
}

function fill(content, tokens) {
  return content.replace(/\{\{([A-Z_]+)\}\}/g, (token, key) => {
    if (!Object.hasOwn(tokens, key)) throw new Error("unknown template token: " + token);
    return tokens[key];
  });
}

async function materialize(source, target, values) {
  await mkdir(target, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const input = join(source, entry.name);
    const output = join(target, fill(entry.name, values).replace(/^dot-/, "."));
    if (entry.isDirectory()) await materialize(input, output, values);
    else if (entry.isFile()) await writeFile(output, fill(await readFile(input, "utf8"), values), { flag: "wx" });
    else throw new Error("unsupported template entry: " + entry.name);
  }
}

export async function scaffold(options, cwd = process.cwd()) {
  const { name, framework, lang, sdk } = options;
  validateName(name);
  for (const [key, allowed] of Object.entries(choices)) {
    if (!allowed.includes(options[key])) throw new Error("invalid " + key);
  }
  const parent = resolve(cwd);
  const target = join(parent, name);
  await destinationState(target);
  const stage = await mkdtemp(join(parent, ".create-jadeview-"));
  let removedEmpty = false;
  try {
    const values = {
      PROJECT: name, FRAMEWORK: framework === "react" ? "React" : "Vue",
      FRONTEND_LANGUAGE: lang === "ts" ? "TypeScript" : "JavaScript", EXT: lang,
      ENTRY: framework === "react" ? "main." + (lang === "ts" ? "tsx" : "jsx") : "main." + lang,
      JSX: lang === "ts" ? "tsx" : "jsx",
      VITE_PLUGIN: "@vitejs/plugin-" + framework,
      STR: lang === "ts" ? ": string" : "",
      ASSERT_NODE: lang === "ts" ? "!" : "",
      REACT_FORM: lang === "ts" ? ": import(\"react\").FormEvent<HTMLFormElement>" : "",
      VUE_LANG: lang === "ts" ? ' lang="ts"' : "",
      HOST_SETUP: hosts[sdk].setup, HOST_LABEL: hosts[sdk].label, HOST_LINK: hosts[sdk].reference,
    };
    for (const layer of ["base", "frameworks/" + framework, "languages/" + lang, "hosts/" + sdk]) {
      await materialize(join(templates, layer), stage, values);
    }
    const pkg = manifest(options);
    const lock = JSON.parse(await readFile(join(templates, "locks", framework + "-" + lang + ".json"), "utf8"));
    if (JSON.stringify(lock.packages[""].dependencies) !== JSON.stringify(sortKeys(pkg.dependencies)) ||
        JSON.stringify(lock.packages[""].devDependencies) !== JSON.stringify(sortKeys(pkg.devDependencies))) {
      throw new Error("frontend lock no longer matches its template");
    }
    lock.name = name;
    lock.packages[""].name = name;
    await writeFile(join(stage, "package.json"), JSON.stringify(pkg, null, 2) + "\n", { flag: "wx" });
    await writeFile(join(stage, "package-lock.json"), JSON.stringify(lock, null, 2) + "\n", { flag: "wx" });
    if (await destinationState(target) === "empty") {
      await rmdir(target); // Fails safely if another process has added a file.
      removedEmpty = true;
    }
    await rename(stage, target);
    return target;
  } catch (error) {
    if (removedEmpty) {
      try { await mkdir(target); } catch (restore) { if (restore.code !== "EEXIST") error.cause = restore; }
    }
    if (dirname(stage) === parent && basename(stage).startsWith(".create-jadeview-")) {
      await rm(stage, { recursive: true, force: true });
    }
    throw error;
  }
}

function sortKeys(value) {
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
}
