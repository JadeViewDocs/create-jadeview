# {{PROJECT}}

A JadeView desktop app with {{FRAMEWORK}}, {{FRONTEND_LANGUAGE}} and a {{HOST_LABEL}} native host.

## Requirements

- Windows x64 with the Microsoft Edge WebView2 Runtime.
- Node.js 22.12 or newer and npm.
- {{HOST_SETUP}}

## Develop

In the project root, install the pinned frontend dependencies and start Vite:

```powershell
npm ci
npm run dev
```

Then, in a second terminal in the same project root:

```powershell
npm run desktop:dev
```

Vite uses `http://127.0.0.1:5173`. Use the desktop window to test IPC; the browser preview only renders the frontend and displays a no-host message when you invoke Echo.

## Build and run locally

```powershell
npm run build
npm run desktop
```

The host serves the same `web/dist` files through JadeView's `jade://` protocol. The built page does not need Vite or a local HTTP server. Hash URLs such as `#/guide` can be reloaded even when no server-side route exists. This is a build-and-run example, not an installer.

The Echo page calls the native host with JSON. Try a short message to see the reply or an empty one to see the host's validation error. The sidebar and routes come from one table under `web/src`.

- [JadeView website](https://jade.run/)
- [{{HOST_LABEL}} SDK reference]({{HOST_LINK}})
