#!/usr/bin/env node
import { readOptions, usage } from "../src/options.mjs";
import { scaffold } from "../src/scaffold.mjs";

try {
  const options = await readOptions(process.argv.slice(2));
  if (options.action === "help") console.log(usage);
  else if (options.action === "version") {
    const { readFile } = await import("node:fs/promises");
    const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
    console.log(pkg.version);
  } else {
    await scaffold(options);
    console.log("Created " + options.name + " (" + options.lang + ", " + options.framework + ", " + options.sdk + ").");
    console.log("Next: cd " + options.name + " and read README.md. No dependencies were installed.");
  }
} catch (error) {
  console.error("create-jadeview: " + error.message);
  process.exitCode = 1;
}
