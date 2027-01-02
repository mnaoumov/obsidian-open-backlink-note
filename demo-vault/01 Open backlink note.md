# Open backlink note

`Open backlink note` takes you from a file to the note that links to it. It is made for attachments: an image or a PDF usually has exactly one note that embeds it, and from the attachment you want to get back to that note. It works the same for any file, a note included.

What happens depends on how many notes link to the file:

1. **One note**: it opens straight away.
2. **Several notes**: a picker lists them by path, and the one you choose opens.
3. **No note**: a notice says so, and nothing opens.

A link counts wherever Obsidian resolves it: in the body, in an embed, or in a property. A note that links only to itself does not count.

## One note links here

[Single target](<./Materials/01 Open backlink note/Single target.md>) is linked from [Only linker](<./Materials/01 Open backlink note/Only linker.md>) alone.

```codescript-toolkit-button
---
caption: Open the backlink note of Single target
---
await require('/demoSetup.ts').openBacklinkNoteOf(app, 'Single target');
```

Manual equivalent: open `Single target`, then run `Open Backlink Note: Open backlink note` from the Command Palette (`Ctrl+P` / `Cmd+P`).

## Several notes link here

[Shared target](<./Materials/01 Open backlink note/Shared target.md>) is linked from both [Linker A](<./Materials/01 Open backlink note/Linker A.md>) and [Linker B](<./Materials/01 Open backlink note/Linker B.md>), so the command asks which to open.

```codescript-toolkit-button
---
caption: Open the backlink note of Shared target
---
await require('/demoSetup.ts').openBacklinkNoteOf(app, 'Shared target');
```

Manual equivalent: open `Shared target`, run the command, and pick a note in the list. `Esc` closes the list and opens nothing.

## No note links here

[Unlinked target](<./Materials/01 Open backlink note/Unlinked target.md>) has no backlinks.

```codescript-toolkit-button
---
caption: Open the backlink note of Unlinked target
---
await require('/demoSetup.ts').openBacklinkNoteOf(app, 'Unlinked target');
```

Manual equivalent: open `Unlinked target` and run the command. A notice says that no note links to it.

## From a menu

The same entry, `Open backlink note`, is in the file menu: right-click a file in the file explorer, or open the `...` menu of a tab. It is in the editor's right-click menu too. A menu shows it only for a file that some note links to, so it never offers a step that leads nowhere. To take the entry out of the menus, or to move it into a submenu, use **Commands and menus** in the [settings](<./02 Settings.md>).
