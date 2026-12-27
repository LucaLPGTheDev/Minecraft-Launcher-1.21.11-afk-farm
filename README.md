# Minecraft Multi-Instance Launcher

A Windows Electron dashboard for launching separate graphical Minecraft instances through an installed copy of Prism Launcher.

## First-time setup

1. Click **Get Prism Launcher** in the dashboard and install Prism from https://prismlauncher.org/download/windows/.
2. Open Prism and sign in with your Minecraft account.
3. In Prism, use **Add Instance** to create a Minecraft instance and wait for setup to finish.
4. In this dashboard, select `prismlauncher.exe` and Prism's `instances` folder.
5. Click **Scan instances**, select one or more distinct instances, then launch.

The **Open Prism / Create instance** button opens Prism's main window. Prism's documented CLI supports launching existing instances and importing archives, but does not document a command to create a new instance. This app therefore uses Prism's official instance-creation UI instead of writing undocumented internal instance files.

## Launch profiles

The account profile field accepts one name per line. Leave it empty to use Prism's default account. Enter one line to apply the same Prism profile to all selected instances, or exactly one line per selected instance in selection order. Profiles must already be authenticated in Prism. This does not provide cracked/offline authentication.

## Build

Requirements: Windows 10/11 x64, Node.js 20+, and npm.

```bash
npm install
npm run dist:win
```

The installer is written to `dist/`. In GitHub Actions, download the `minecraft-multi-instance-launcher-windows` artifact from the successful **Build Windows installer** workflow.

## Limitations

- Prism manages Minecraft versions, files, mods, and account authentication.
- Every simultaneously running game needs a distinct Prism instance.
- This app does not bypass Microsoft authentication or provide cracked-account access.
- Per-instance FPS limiting and automatic keyboard input are not implemented yet.
- Start with one graphical instance on older PCs; several full game windows can exhaust RAM and CPU.
- Close each Minecraft game window normally to stop it.
