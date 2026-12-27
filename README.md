# Minecraft Multi-Instance Launcher

A Windows-installable Electron desktop app for managing up to 40 **headless Mineflayer protocol clients** against a private Minecraft test server.

## Included

- Windows NSIS installer build.
- Individual selection and launch.
- Batch presets: 1, 5, 10, 20, and 40.
- Sequential instance startup and individual/all stop controls.
- Optional Auto Jump every 10 seconds.
- Per-instance username and connection status.
- Host guard for localhost and private-network addresses.

## Build the Windows installer

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dist:win
```

The installer is written to `dist/`. On GitHub, open **Actions → Build Windows installer → Run workflow**. After the run succeeds, download the `minecraft-multi-instance-launcher-windows` artifact from that workflow run. The artifact contains the installer executable.

Pushing changes to `main` that affect `package.json`, `src/`, or this workflow also triggers a build.

## Run from source

```bash
npm install
npm start
```

## Authentication and account scope

This build supports username-only **offline-mode testing**. It does not crack accounts, steal credentials, bypass Microsoft/Mojang authentication, or turn offline usernames into authenticated premium accounts. Username-only connections work only when the server owner has deliberately configured the server for offline-mode testing. Use a private server you own or have permission to test.

## Important product distinction

This installer opens a desktop launcher, but the current instances are **headless protocol clients**, not full graphical Minecraft game windows. Headless clients do not render frames, so a 10 FPS cap does not apply. A Dawn-style graphical client requires a separate integration with a legitimate Minecraft installation and client-side modifications; that is not included in this build.

Do not use multi-instance tests against public servers. The private-host restriction is a basic guard, not a replacement for server-side access controls.
