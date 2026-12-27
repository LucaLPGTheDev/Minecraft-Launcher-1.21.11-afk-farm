# Minecraft Multi-Instance Launcher

A Windows Electron dashboard for launching separate graphical Minecraft instances through an installed copy of Prism Launcher.

## First-time setup

1. Install Prism from https://prismlauncher.org/download/windows/.
2. If using Microsoft authentication, sign in to your Minecraft account in Prism.
3. In Prism, use **Add Instance** to create a Minecraft instance and wait for setup to finish.
4. In this dashboard, select `prismlauncher.exe` and Prism's `instances` folder.
5. Click **Scan instances**, select one or more distinct instances, then launch.

The **Open Prism / Create instance** button opens Prism's main window. Prism's documented CLI supports launching existing instances and importing archives, but does not document a command to create a new instance. This app therefore uses Prism's official instance-creation UI instead of writing undocumented internal instance files.

## Account modes

### Microsoft account

Choose **Microsoft account** to use an account profile already configured in Prism. Leave the identity field empty to use Prism's default account. Enter one profile name to use it for all selected instances, or one profile per selected instance in selection order.

### Offline username for local testing

Choose **Offline username** to pass Prism's official `--offline <username>` launch option. This app restricts this mode to `localhost`, loopback, RFC1918 private IPv4 addresses, and `.local` hostnames. Enter one unique Minecraft username (3–16 letters, numbers, or underscores) per selected instance.

This mode is intended for local/private-LAN test servers configured to accept offline-mode connections. It cannot authenticate players to online-mode servers and is not a replacement for Microsoft authentication. Prism's current development source implements this CLI option; update Prism if the installed release does not recognize it.

## Build

Requirements: Windows 10/11 x64, Node.js 20+, and npm.

```bash
npm install
npm test
npm run dist:win
```

The installer is written to `dist/`. In GitHub Actions, download the `minecraft-multi-instance-launcher-windows` artifact from the successful **Build Windows installer** workflow.

## Limitations

- Prism manages Minecraft versions, files, mods, and account authentication.
- This app launches existing Prism instances; it does not yet create them automatically.
- Every simultaneously running game needs a distinct Prism instance.
- Per-instance FPS limiting and automatic keyboard input are not implemented yet.
- Start with one graphical instance on older PCs; several full game windows can exhaust RAM and CPU.
- Close each Minecraft game window normally to stop it.
