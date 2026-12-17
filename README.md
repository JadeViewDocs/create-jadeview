# create-jadeview

Scaffold JadeView desktop apps with Vite and Go, Rust, or Python. Pick JavaScript or TypeScript, React or Vue, and your native host. Every combination uses Vite and the [JadeView Web SDK](https://jade.run/).

## Quick start

The npm package is not published yet. For this source version, use the local tarball steps below. After publication, the command will be:

```sh
npx create-jadeview@latest my-app
```

After publication, for CI or a shell without an interactive terminal:

```sh
npx create-jadeview@latest my-app --lang ts --framework react --sdk rust
```

TypeScript, React, and Rust are the suggested starting point. This command writes starter files; it does not install dependencies, launch processes, download native libraries, or initialize Git. It will not overwrite a nonempty destination. Use a non-reserved name that starts with a lowercase letter and contains only lowercase letters, digits, and single hyphens.

## Run the app

Use Windows x64, Node.js 22.12 or newer, npm, and the Microsoft Edge WebView2 Runtime. Install your selected host toolchain using the generated project's README.

```powershell
cd my-app
npm ci
npm run dev
```

In a second terminal in the same folder:

```powershell
npm run desktop:dev
```

The desktop host loads the fixed loopback address `http://127.0.0.1:5173`. Try Echo in the desktop window. A plain browser renders the same pages but explains that native IPC is unavailable.

For a local production build and launch:

```powershell
npm run build
npm run desktop
```

Each host serves the same `web/dist` through JadeView's `jade://` protocol, without running Vite. The scaffold includes a responsive sidebar, two static screens, hash-based navigation, and a native Echo example with validation errors. This is a starter, not an installer.

| SDK | Dependency |
| --- | --- |
| Frontend | [jadeview 1.1.0](https://www.npmjs.com/package/jadeview/v/1.1.0) |
| Rust | [jadeview 0.1.0](https://docs.rs/jadeview/0.1.0/jadeview/) |
| Go | [JadeViewGo/v3 v3.3.1](https://pkg.go.dev/github.com/luoxueyousheng/JadeViewGo/v3@v3.3.1) |
| Python | [jadeui 3.3.0](https://pypi.org/project/jadeui/3.3.0/) |

The Go tag is the SDK version; its Windows x64 package embeds JadeView 3.3.0. The Rust SDK links JadeView 3.3.2.

[Windows validation matrix](docs/windows-validation.md)

## Develop the generator

```sh
npm test
npm pack
```

Run the packed CLI locally without publishing it:

```sh
npx --yes --package=./create-jadeview-0.1.0.tgz create-jadeview test-app --lang ts --framework react --sdk rust
```

Templates combine shared assets, one framework, one language, and one host. If you update the frontend dependency versions in `src/profiles.mjs`, regenerate the four frontend lockfiles with `npm run locks:update` and exercise the packed CLI again.

[JadeView website](https://jade.run/)
