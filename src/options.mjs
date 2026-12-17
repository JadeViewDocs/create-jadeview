import { parseArgs } from "node:util";
import { createInterface } from "node:readline/promises";

export const choices = Object.freeze({
  lang: ["ts", "js"], framework: ["react", "vue"], sdk: ["rust", "go", "python"],
});

export const usage = [
  "Usage: npx create-jadeview@latest [project-name] [options]",
  "",
  "  --lang ts|js            Frontend language",
  "  --framework react|vue  Vite frontend",
  "  --sdk rust|go|python    JadeView native host",
  "  -h, --help             Show usage",
  "  -v, --version          Show version",
  "",
  "Recommended: npx create-jadeview@latest my-app --lang ts --framework react --sdk rust",
  "Without a terminal, supply the name and all three options.",
].join("\n");

export function validateName(name) {
  if (typeof name !== "string" || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) || name.length > 64 ||
      /^(jadeview|con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(name)) {
    throw new Error("use a non-reserved project name starting with a lowercase letter, with up to 64 letters, digits, and single hyphens");
  }
}

export async function readOptions(args, input = process.stdin, output = process.stdout) {
  const { values, positionals, tokens } = parseArgs({
    args, allowPositionals: true, tokens: true,
    options: {
      lang: { type: "string" }, framework: { type: "string" }, sdk: { type: "string" },
      help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" },
    },
  });
  if (values.help) return { action: "help" };
  if (values.version) return { action: "version" };
  if (positionals.length > 1) throw new Error("provide one project name");
  let [name] = positionals;
  if (name !== undefined) validateName(name);
  const selection = {};
  for (const [key, options] of Object.entries(choices)) {
    if (tokens.filter((token) => token.kind === "option" && token.name === key).length > 1) {
      throw new Error("specify --" + key + " only once");
    }
    if (values[key] !== undefined && !options.includes(values[key])) {
      throw new Error("--" + key + " must be one of: " + options.join(", "));
    }
    selection[key] = values[key];
  }
  if (!name || Object.values(selection).some((value) => !value)) {
    if (!input.isTTY || !output.isTTY) {
      throw new Error("non-interactive use requires a name, --lang, --framework, and --sdk; see --help");
    }
    const terminal = createInterface({ input, output });
    try {
      name ||= (await terminal.question("Project name (my-app): ")).trim() || "my-app";
      validateName(name);
      for (const [key, options] of Object.entries(choices)) {
        if (!selection[key]) {
          const answer = (await terminal.question(key + " (" + options.join("/") + "; default " + options[0] + "): ")).trim();
          selection[key] = answer || options[0];
          if (!options.includes(selection[key])) throw new Error("invalid " + key + ": " + answer);
        }
      }
    } finally {
      terminal.close();
    }
  }
  return { name, ...selection };
}
