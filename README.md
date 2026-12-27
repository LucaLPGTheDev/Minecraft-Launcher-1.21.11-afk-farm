# Minecraft Multi-Instance Launcher

A Windows Electron dashboard that launches real graphical Minecraft instances through an installed copy of Prism Launcher.

## Features

- Select the Prism Launcher executable.
- Select and scan the Prism instances directory.
- Launch a selected Prism instance in its own Minecraft game window.
- Optional server address passed to Prism at launch.
- Optional Prism account profile selection.
- Launch multiple distinct Prism instances sequentially.

## Requirements

- Windows 10/11 x64.
- Prism Launcher installed separately.
- At least one Minecraft instance created in Prism.
- A Minecraft account authenticated through Prism for online-mode servers.

## Setup

1. Install Prism Launcher from https://prismlauncher.org/download/windows/.
2. Open Prism and sign in with your Minecraft account.
3. Create one or more Minecraft instances in Prism.
4. Build and install this dashboard.
5. Browse to prismlauncher.exe in this app.
6. Browse to Prism's instances folder, then click **Scan instances**.
7. Select an instance and click **Launch**. Enter a server address if you want Prism to join a server on startup.

Prism's documented command-line options are --launch <instance-id>, --server <address>, and --profile <profile-name>. See https://prismlauncher.org/wiki/getting-started/command-line-interface/.

## Build the Windows installer

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dist:win
```

The installer is written to dist/. In GitHub Actions, download the minecraft-multi-instance-launcher-windows artifact from the successful **Build Windows installer** workflow.

## Limitations

- Minecraft installation, authentication, versions, mods, and instance configuration are delegated to Prism Launcher.
- Each game window needs its own Prism instance entry. Duplicate an instance in Prism for a separate configuration.
- This app does not bypass Microsoft authentication or provide cracked-account access.
- Per-instance FPS limiting and automatic keyboard input are not implemented in this first graphical integration.
- Start with one or two game windows on older PCs. Multiple full Minecraft clients can exhaust RAM and CPU.
- Close each Minecraft game window normally to stop it.
