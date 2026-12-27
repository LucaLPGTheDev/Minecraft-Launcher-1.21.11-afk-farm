# Minecraft Multi-Instance Test Launcher

A starter Electron desktop app for managing up to 40 **headless Mineflayer protocol clients** against a private Minecraft test server.

## Features in this scaffold

- Individual selection and launch.
- Batch launch presets: 1, 5, 10, 20, and 40.
- Instances start sequentially with a short delay.
- Stop an individual instance or all instances.
- Optional Auto Jump every 10 seconds.
- Displays each username and connection state.
- Host guard restricts connections to localhost and private-network addresses.

## Requirements

- Node.js 20 or newer
- A private Minecraft server you control, configured for offline-mode testing if using these test usernames

## Run

```bash
npm install
npm start
```

## Important scope notes

This is a **headless protocol-client** launcher, not a graphical Minecraft launcher. Headless clients do not render frames, so a 10 FPS cap is not meaningful for them. A separate graphical mode with a 10 FPS limit has not been implemented in this initial scaffold.

Offline usernames are accepted only by servers configured to allow offline-mode connections. This app does not bypass Mojang/Microsoft authentication or make offline accounts work on online-mode servers.

Use only on a private test server you own or are authorized to test. Do not point multi-instance load tests at public servers.

## Current limitations

- The UI is a first working scaffold; connection profiles, persistent settings, logs, and packaging are not yet included.
- The host guard is a basic local/private-network restriction, not a substitute for server-side access controls.
- The graphical Minecraft instance mode and its FPS cap remain future work.
