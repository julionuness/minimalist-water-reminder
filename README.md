# Minimalist Water Reminder

A minimalist desktop app that reminds you to drink water at regular intervals. Lives in the system tray and stays out of your way.

![preview](public/logo.png)

## Features

- System tray app — runs silently in the background
- Choose your reminder interval: 10m, 20m, 30m, 45m or 1h
- In-app notification overlay with sound when it's time to drink
- Auto-dismiss after 12 seconds if you don't respond
- Option to start automatically with Windows
- Compact 420×200 frameless window, dark minimalist design

## Install

1. Go to [Releases](../../releases)
2. Download `Water Reminder_x.x.x_x64-setup.exe`
3. Run the installer and follow the steps
4. The app will appear in your system tray

## Usage

- **Click the tray icon** to open/close the window
- **Select an interval** and click **Start**
- When the timer fires, a notification appears with two options:
  - **OK** — resets the timer and hides the window
  - **Disable** — stops the timer
- **Right-click the tray icon** → Quit to close the app

## Settings

Click the ⚙ icon in the top-right corner to access settings:

| Option | Description |
|---|---|
| Sound | Plays a sound when the reminder fires |
| Notifications | Enables the in-app notification overlay |
| Autostart | Launches the app automatically when Windows starts |

## Build from source

**Requirements:** [Node.js](https://nodejs.org) · [Rust](https://rustup.rs)

```bash
git clone https://github.com/your-username/minimalist-water-reminder
cd minimalist-water-reminder
npm install
npm run tauri build
```

The installer will be at:
```
src-tauri/target/release/bundle/nsis/Water Reminder_x.x.x_x64-setup.exe
```
