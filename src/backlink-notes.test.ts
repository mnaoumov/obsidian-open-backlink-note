import { App } from 'obsidian-test-mocks/obsidian';
import {
  describe,
  expect,
  it
} from 'vitest';

import { getBacklinkNotes } from './backlink-notes.ts';

describe('getBacklinkNotes', () => {
  it('lists every note linking to the file once, sorted by path', () => {
    const app = App.createConfigured__();
    const target = app.vault.createSync__('target.md', '# Target');
    app.vault.createSync__('b.md', '[[target]] and [[target]] again');
    app.vault.createSync__('a.md', '![[target]]');
    app.vault.createSync__('c.md', 'No links here');

    const notes = getBacklinkNotes(app.asOriginalType__(), target.asOriginalType2__());

    expect(notes.map((note) => note.path)).toEqual(['a.md', 'b.md']);
  });

  it('skips a note that links only to itself', () => {
    const app = App.createConfigured__();
    const target = app.vault.createSync__('target.md', 'See [[target]]');

    expect(getBacklinkNotes(app.asOriginalType__(), target.asOriginalType2__())).toEqual([]);
  });

  // The link index can outlive a file for a moment while a delete is processed, so a source with no file is skipped.
  it('skips a source the vault no longer has', () => {
    const app = App.createConfigured__();
    const target = app.vault.createSync__('target.md', '# Target');
    app.metadataCache.resolvedLinks['gone.md'] = { 'target.md': 1 };

    expect(getBacklinkNotes(app.asOriginalType__(), target.asOriginalType2__())).toEqual([]);
  });
});
