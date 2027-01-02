# Settings

Every setting `Open Backlink Note` stores, listed by the **key it is written under in `data.json`** rather than by its display label — that is what you see when you open the file, hit a sync conflict, or read a support thread.

Find them in Obsidian under **Settings → Community plugins → `Open Backlink Note`**.

## General

- `shouldOpenInNewTab`
  - on or off, shown in the settings tab as **Open in a new tab**. Off by default: the backlink note replaces the file in the current tab. On: it opens in a new tab, and the file stays open where it was.

## Commands and menus

The last section of the settings tab governs the `Open backlink note` entry of the file and editor menus. It is stored under `__obsidianLib.commandSwitches`:

- `hiddenCommandIds`
  - the commands taken out of the context menus. Empty by default. Turn the command's switch off, or click **Hide all**, to take the entry out; **Reset** brings it back. The command still runs from the Command Palette and its hotkeys.
- `shouldAddCommandsToSubmenu`
  - on or off. Off by default: the entry is in the menu itself. On: it is in a submenu named after the plugin.

## Try it

Change the setting without leaving this note. The change applies live, with no reload.

```codescript-toolkit-button
---
caption: Open backlink notes in a new tab
---
await require('/demoSetup.ts').setShouldOpenInNewTab(app, true);
```

Manual equivalent: turn on **Open in a new tab** in the settings tab.

Run a button in [01 Open backlink note](<./01 Open backlink note.md>) now and the note opens in a new tab. When you are done, put the setting back:

```codescript-toolkit-button
---
caption: Open backlink notes in the current tab
---
await require('/demoSetup.ts').setShouldOpenInNewTab(app, false);
```

Manual equivalent: turn **Open in a new tab** off again.
