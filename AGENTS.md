# Open Backlink Note

Follow the shared Obsidian workspace conventions.

## Architecture

- `src/backlink-notes.ts` is pure: `getBacklinkNotes` reads `metadataCache.resolvedLinks` and returns the notes that link to a file, once each, sorted by path. A self-link is not a backlink, and a source the vault no longer has is skipped.
- `src/backlink-note-opener.ts` acts on that list: one note opens straight away, several go through `selectItem` from `obsidian-lib`, none shows a notice. The `shouldOpenInNewTab` setting picks `getLeaf('tab')` over `getLeaf(false)`.
- `src/open-backlink-note-command-handler.ts` is a `FileCommandHandler`: the command palette acts on the active file, and the file menu comes from the base class. It adds the editor-menu entry itself in `onRegistered`, so it also applies the command switches itself (the base class does that for the file menu only). Both menus show the entry only for a file that some note links to.

## Validation

The standard gate and the no-app demo-vault coverage suite. The desktop integration suite and the demo-vault button suite drive a real Obsidian; the demo-vault suite also needs `CodeScript Toolkit` in `demo-vault/.obsidian/plugins/`, which opening `demo-vault/` in Obsidian once installs.

A release runs the no-app and demo-vault suites but not `test:integration:desktop`, so run that by hand. `npm run capture:screenshots` rewrites `images/screenshots/`, which the README shows.
