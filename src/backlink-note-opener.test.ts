import type { PluginNoticeComponent } from '@mnaoumov/obsidian-lib/components/plugin-notice-component';
import type {
  Notice,
  PaneType,
  TFile,
  WorkspaceLeaf
} from 'obsidian';

import { selectItem } from '@mnaoumov/obsidian-lib/modals/select-item';
import { noopAsync } from '@mnaoumov/typescript-lib/function';
import { strictProxy } from '@mnaoumov/typescript-test-toolkit/strict-proxy';
import { App } from 'obsidian-test-mocks/obsidian';
import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { BacklinkNoteOpener } from './backlink-note-opener.ts';
import { PluginSettings } from './plugin-settings.ts';

vi.mock('@mnaoumov/obsidian-lib/modals/select-item', () => ({
  selectItem: vi.fn()
}));

interface Fixture {
  readonly notices: string[];
  readonly opened: string[];
  readonly opener: BacklinkNoteOpener;
  readonly paneTypes: (boolean | PaneType | undefined)[];
  readonly target: TFile;
}

function createFixture(notes: Record<string, string>, settings = new PluginSettings()): Fixture {
  const mockApp = App.createConfigured__();
  const target = mockApp.vault.createSync__('!!files/Note/target.png', '').asOriginalType2__();
  for (const [path, content] of Object.entries(notes)) {
    mockApp.vault.createSync__(path, content);
  }

  const app = mockApp.asOriginalType__();
  const opened: string[] = [];
  const paneTypes: (boolean | PaneType | undefined)[] = [];
  vi.spyOn(app.workspace, 'getLeaf').mockImplementation((newLeaf?: boolean | PaneType) => {
    paneTypes.push(newLeaf);
    return strictProxy<WorkspaceLeaf>({
      openFile: vi.fn((file: TFile) => {
        opened.push(file.path);
        return noopAsync();
      })
    });
  });

  const notices: string[] = [];
  const pluginNoticeComponent = strictProxy<PluginNoticeComponent>({
    showNotice: vi.fn((message: DocumentFragment | string) => {
      notices.push(typeof message === 'string' ? message : message.textContent);
      return strictProxy<Notice>({});
    })
  });

  return {
    notices,
    opened,
    opener: new BacklinkNoteOpener({ app, getSettings: () => settings, pluginNoticeComponent }),
    paneTypes,
    target
  };
}

describe('BacklinkNoteOpener', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.mocked(selectItem).mockReset();
  });

  it('shows a notice and opens nothing when no note links to the file', async () => {
    const fixture = createFixture({ 'Other.md': 'No links' });
    await fixture.opener.open(fixture.target);
    expect(fixture.notices).toEqual(['No note links to !!files/Note/target.png.']);
    expect(fixture.opened).toEqual([]);
  });

  it('opens the only backlink note straight away, in the current tab by default', async () => {
    const fixture = createFixture({ 'Note.md': '![[target.png]]' });
    await fixture.opener.open(fixture.target);
    expect(selectItem).not.toHaveBeenCalled();
    expect(fixture.opened).toEqual(['Note.md']);
    expect(fixture.paneTypes).toEqual([false]);
  });

  it('opens it in a new tab when the setting asks for one', async () => {
    const settings = new PluginSettings();
    settings.shouldOpenInNewTab = true;
    const fixture = createFixture({ 'Note.md': '![[target.png]]' }, settings);
    await fixture.opener.open(fixture.target);
    expect(fixture.paneTypes).toEqual(['tab']);
  });

  it('asks which note to open when several link to the file', async () => {
    const fixture = createFixture({ 'A.md': '![[target.png]]', 'B.md': '[[target.png]]' });
    vi.mocked(selectItem).mockImplementation((params) => {
      expect(params.items.map((item) => params.itemTextFunction(item))).toEqual(['A.md', 'B.md']);
      expect(params.placeholder).toBe('Pick one of the 2 notes linking to target.png');
      return Promise.resolve(params.items[1] ?? null);
    });
    await fixture.opener.open(fixture.target);
    expect(fixture.opened).toEqual(['B.md']);
  });

  it('opens nothing when the picker is dismissed', async () => {
    const fixture = createFixture({ 'A.md': '![[target.png]]', 'B.md': '[[target.png]]' });
    vi.mocked(selectItem).mockResolvedValue(null);
    await fixture.opener.open(fixture.target);
    expect(fixture.opened).toEqual([]);
    expect(fixture.notices).toEqual([]);
  });
});
