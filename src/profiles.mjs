export const nodeEngine = ">=22.12.0";

export function packages(framework, lang) {
  const dependencies = { jadeview: "1.1.0" };
  const devDependencies = { vite: "7.3.8" };
  if (framework === "react") {
    Object.assign(dependencies, { react: "19.3.1", "react-dom": "19.3.1", "react-router-dom": "7.18.5" });
    devDependencies["@vitejs/plugin-react"] = "5.2.0";
    if (lang === "ts") Object.assign(devDependencies, { "@types/react": "19.2.7", "@types/react-dom": "19.2.3" });
  } else {
    Object.assign(dependencies, { vue: "3.5.25", "vue-router": "4.6.3" });
    devDependencies["@vitejs/plugin-vue"] = "6.1.1";
    if (lang === "ts") devDependencies["vue-tsc"] = "3.4.2";
  }
  if (lang === "ts") devDependencies.typescript = "5.9.3";
  return { dependencies, devDependencies, engines: { node: nodeEngine } };
}

export const hosts = {
  rust: {
    run: "cd host && cargo run --locked",
    dev: "cd host && cargo run --locked -- --dev",
    setup: "Install stable Rust (MSVC toolchain) and the Visual Studio C++ build tools. The pinned Rust SDK downloads and verifies the official JadeView 3.3.2 static library during its first Cargo build. The generator does not download this library.",
    label: "Rust",
    reference: "https://docs.rs/jadeview/0.1.0/jadeview/",
  },
  go: {
    run: "cd host && go run -mod=readonly .",
    dev: "cd host && go run -mod=readonly . --dev",
    setup: "Install Go 1.23 or newer. The pinned Go SDK supplies the native runtime for the selected architecture. Let Go download the pinned module on first use.",
    label: "Go",
    reference: "https://pkg.go.dev/github.com/luoxueyousheng/JadeViewGo/v3@v3.3.1",
  },
  python: {
    run: "host\\.venv\\Scripts\\python.exe host\\main.py",
    dev: "host\\.venv\\Scripts\\python.exe host\\main.py --dev",
    setup: "Install Python 3.11 x64 and create a project-only virtual environment:\n\n" +
      "```powershell\npy -3.11 -m venv host/.venv\n.\\host\\.venv\\Scripts\\python.exe -m pip install -r host/requirements.txt\n```",
    label: "Python",
    reference: "https://pypi.org/project/jadeui/3.3.0/",
  },
};

export function manifest({ name, lang, framework, sdk }) {
  const check = framework === "react" ? "tsc" : "vue-tsc";
  return {
    name, version: "0.1.0", private: true, type: "module",
    ...packages(framework, lang),
    scripts: {
      dev: "vite --config web/vite.config.mjs",
      build: (lang === "ts" ? check + " --noEmit -p web/tsconfig.json && " : "") + "vite build --config web/vite.config.mjs",
      "desktop:dev": hosts[sdk].dev,
      desktop: hosts[sdk].run,
    },
  };
}
