# Start here

This is an [Obsidian](https://obsidian.md/) vault that documents the [Open Backlink Note](https://github.com/mnaoumov/obsidian-open-backlink-note/) plugin by demonstrating it. Every feature has a note that says what it does and why you would want it, and a button you can press to watch it happen.

Opens the note that links to the current file, or lets you pick one when several do.

## Your first minute

Below this paragraph is a **code button** — a captioned rectangle. It is not a picture of a button: **clicking it runs the code**, and the result appears underneath it. The `</>` toggle beside the caption reveals the code it runs, so nothing here is a black box.

```codescript-toolkit-button
---
caption: Open the backlink note of Single target
---
await require('/demoSetup.ts').openBacklinkNoteOf(app, 'Single target');
```

`Only linker` should now be open: it is the one note that links to `Single target`. That is the plugin's `Open backlink note` command, the same thing you get from `Open Backlink Note: Open backlink note` in the Command Palette (`Ctrl+P` / `Cmd+P`) while `Single target` is open.

Every button in this vault also states its **manual equivalent**, so you learn the real steps rather than depending on the buttons.

## Features

| Note | What it covers |
| --- | --- |
| [01 Open backlink note](<./01 Open backlink note.md>) | One backlink, several, or none, and the menu entries. |
| [02 Settings](<./02 Settings.md>) | Every setting, by the key it is stored under in `data.json`. |

## Materials

`Materials/` holds the notes the walkthroughs operate on, so you never have to build a fixture to see a feature working.
