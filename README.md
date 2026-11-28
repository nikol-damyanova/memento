# Memento

**Your workspace. Your workflow. Your way.**

Memento is a customizable desktop productivity application designed to bring tasks, notes, calendars, and personal organization into one flexible workspace.

Rather than forcing everyone into the same productivity system, Memento aims to give users control over how their workspace looks, feels, and works.

## Features

- **Task management** — Create, organize, and track tasks.
- **Calendar** — Keep track of events, dates, and upcoming commitments.
- **Notes and diary** — Capture ideas, thoughts, and personal entries.
- **Customizable widgets** — Build a workspace around the tools you actually use.
- **Themes and personalization** — Make the application feel like your own.
- **Desktop experience** — A dedicated desktop application built with Electron.

## Philosophy

Productivity is personal. Different people organize their lives in different ways, and software should reflect that.

Memento is built around the idea that the same underlying functionality can have radically different presentations. Your workspace should adapt to you, rather than the other way around.

The long-term vision includes a modular widget ecosystem, deeper customization, user-created skins, and a community-driven approach to personalization.

## Technology

- React
- TypeScript
- Electron
- Vite
- CSS

<img width="1673" height="991" alt="Screenshot from 2026-11-28 21-18-07" src="https://github.com/user-attachments/assets/a55964c5-2641-4c31-b2c0-af905db02247" />
<img width="1673" height="991" alt="Screenshot from 2026-11-28 21-18-54" src="https://github.com/user-attachments/assets/da2e0581-57a3-4d75-9620-efef4a7489db" />
<img width="492" height="782" alt="Screenshot from 2026-11-28 21-19-22" src="https://github.com/user-attachments/assets/b2e9c5ae-a387-468a-953e-4604cc4ca925" />


## Installation

Download the latest Linux `.deb` package from the [GitHub Releases](https://github.com/nikol-damyanova/memento/releases) page.

Install it on Ubuntu or another Debian-based distribution:

```bash
sudo apt install ./memento_1.0.0_amd64.deb
```

Launch Memento from your application menu.

## Development

Clone the repository:

```bash
git clone https://github.com/nikol-damyanova/memento.git
cd memento
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Launch the desktop application:

```bash
npm run desktop
```

Build the production frontend:

```bash
npm run build
```

Package the Linux desktop application:

```bash
npm run desktop:package
```

## Project Status

Memento is actively under development. Features, interfaces, and architecture may change as the project evolves.

## License

License information will be added once the project's distribution and contribution terms are finalized.
