# Windows validation

The sample apps were generated with the locally packed CLI through `npx --package`, not a direct source invocation. All twelve combinations ran on Windows x64 in separate test desktops. The current npm name is not published.

- **Development:** each project started its own Vite server and the native window loaded `http://127.0.0.1:5173/`.
- **Production:** Vite built `web/dist` with relative asset URLs. Each native host mounted that directory as a `jade://` frontend, observed in WebView2 as an `https://jade.<app>` address. Production did not use Vite or a `file://` fallback.
- Every run checked a Unicode echo, the native host's empty-message error, no horizontal overflow at a 320 CSS-pixel viewport, navigation to Guide, a new document after reloading `#/guide`, and navigation to About.
- React and Vue were also opened in a plain Edge preview: both displayed the no-host message instead of returning a fake echo.
- Each project installed its locked frontend dependencies. Rust passed its tests and formatting check, Go passed module verification and its tests and formatting check, and Python passed Ruff after installing the pinned wheel in its own environment. No x86, ARM64, or non-Windows runtime coverage is claimed.

| Frontend | Language | Host | Vite dev | Built frontend | JadeView x64 runtime |
| --- | --- | --- | --- | --- | --- |
| React | TypeScript | Rust | Pass | Pass | 3.3.2 |
| React | TypeScript | Go | Pass | Pass | 3.3.0 |
| React | TypeScript | Python | Pass | Pass | 3.3.0 |
| React | JavaScript | Rust | Pass | Pass | 3.3.2 |
| React | JavaScript | Go | Pass | Pass | 3.3.0 |
| React | JavaScript | Python | Pass | Pass | 3.3.0 |
| Vue | TypeScript | Rust | Pass | Pass | 3.3.2 |
| Vue | TypeScript | Go | Pass | Pass | 3.3.0 |
| Vue | TypeScript | Python | Pass | Pass | 3.3.0 |
| Vue | JavaScript | Rust | Pass | Pass | 3.3.2 |
| Vue | JavaScript | Go | Pass | Pass | 3.3.0 |
| Vue | JavaScript | Python | Pass | Pass | 3.3.0 |
