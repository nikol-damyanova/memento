# Little Notes on Ubuntu

This app includes an Electron desktop wrapper. It uses the same local-first notebook as the web preview. Desktop data lives in Electron's application profile; the browser and desktop app do not share storage. Use Export / Import to transfer notes.

## Run locally

With Node.js 22+ and pnpm installed:

```sh
pnpm install
pnpm desktop
```

The Widget mode button makes the same window compact and always-on-top. Full notebook restores its previous size. Window positioning and always-on-top may be restricted by your Ubuntu Wayland compositor. This is an app window, not a GNOME Shell extension.

## Build an Ubuntu AppImage

```sh
pnpm desktop:package
chmod +x release/*.AppImage
```

Launch the generated AppImage from `release/`. Some Ubuntu installations require FUSE support for AppImages. Build on the target Linux architecture. Do not disable Electron's sandbox.

No account, server, or cloud synchronization is used. Export backups regularly; deleting application data removes your notes. Google Fonts are fetched when available, with local font fallbacks when offline.
