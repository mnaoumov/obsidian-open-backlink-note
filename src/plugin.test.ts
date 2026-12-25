import type {
  Editor,
  MarkdownFileInfo,
  PluginManifest,
  TFile,
  WorkspaceLeaf
} from 'obsidian';
import type { MockInstance } from 'vitest';

import { noopAsync } from '@mnaoumov/typescript-lib/function';
import { waitForAllAsyncOperations } from '@mnaoumov/typescript-test-toolkit/async-operation-tracking';
import { strictProxy } from '@mnaoumov/typescript-test-toolkit/strict-proxy';
import { Plugin as ObsidianPlugin } from 'obsidian';
import {
  App,
  Menu,
  Plugin as PluginHost
} from 'obsidian-test-mocks/obsidian';
import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { BacklinkNoteOpener } from './backlink-note-opener.ts';
import { Plugin } from './plugin.ts';

const MANIFEST: PluginManifest = {
  author: 'test',
  description: 'test',
  id: 'test-plugin',
  minAppVersion: '0.0.0',
  name: 'Test Plugin',
  version: '0.0.0'
};

interface Fixture {
  readonly linked: TFile;
  readonly orphan: TFile;
  readonly plugin: Plugin;
}

interface OpenedMenu {
  readonly menu: Menu;
  readonly setSectionSubmenuSpy: MockInstance<Menu['setSectionSubmenu']>;
}

async function loadPlugin(data?: unknown): Promise<Fixture> {
  const app = App.createConfigured__();
  const linked = app.vault.createSync__('linked.md', '# Linked').asOriginalType2__();
  const orphan = app.vault.createSync__('orphan.md', '# Orphan').asOriginalType2__();
  app.vault.createSync__('source.md', '[[linked]]');
  const plugin = new Plugin(app.asOriginalType__(), MANIFEST);
  vi.spyOn(plugin, 'loadData').mockResolvedValue(data);
  await plugin.onload();
  return { linked, orphan, plugin };
}

function menuTitles(menu: Menu): string[] {
  return menu.menuItems__.map((item) => typeof item.title__ === 'string' ? item.title__ : item.title__.textContent);
}

// The first test loads the whole plugin module graph cold, which can pass the 5s default on a loaded machine.
describe('OpenBacklinkNote', { timeout: 30_000 }, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('extends the Obsidian Plugin class', () => {
    expect(Plugin.prototype).toBeInstanceOf(ObsidianPlugin);
  });

  // The plugin's own `onload` runs here, so this proves the commands are registered, not only imported.
  it('registers the Open backlink note command for the active file, and Report a bug', async () => {
    const openSpy = vi.spyOn(BacklinkNoteOpener.prototype, 'open').mockResolvedValue(undefined);
    const { linked, plugin } = await loadPlugin();
    const commands = PluginHost.fromOriginalType2__(plugin).commands__;
    expect(commands.has('report-bug')).toBe(true);
    expect(commands.has('request-feature')).toBe(true);
    expect(commands.has('start-discussion')).toBe(true);

    const command = commands.get('open-backlink-note');
    vi.spyOn(plugin.app.workspace, 'getActiveFile').mockReturnValue(null);
    expect(command?.checkCallback?.(true)).toBe(false);

    vi.spyOn(plugin.app.workspace, 'getActiveFile').mockReturnValue(linked);
    expect(command?.checkCallback?.(true)).toBe(true);
    command?.checkCallback?.(false);
    await waitForAllAsyncOperations();
    expect(openSpy).toHaveBeenCalledWith(linked);
    plugin.unload();
  });

  it('opens the backlink note in the tab the loaded settings choose', async () => {
    const { linked, plugin } = await loadPlugin();
    const openFile = vi.fn(async (_file: TFile) => noopAsync());
    const getLeafSpy = vi.spyOn(plugin.app.workspace, 'getLeaf').mockReturnValue(strictProxy<WorkspaceLeaf>({ openFile }));
    vi.spyOn(plugin.app.workspace, 'getActiveFile').mockReturnValue(linked);

    PluginHost.fromOriginalType2__(plugin).commands__.get('open-backlink-note')?.checkCallback?.(false);
    await waitForAllAsyncOperations();

    expect(getLeafSpy).toHaveBeenCalledWith(false);
    expect(openFile.mock.calls.map(([file]) => file.path)).toEqual(['source.md']);
    plugin.unload();
  });

  it('adds the file-menu entry only for a file some note links to', async () => {
    const openSpy = vi.spyOn(BacklinkNoteOpener.prototype, 'open').mockResolvedValue(undefined);
    const { linked, orphan, plugin } = await loadPlugin();

    const orphanMenu = Menu.create2__();
    plugin.app.workspace.trigger('file-menu', orphanMenu.asOriginalType__(), orphan, 'file-explorer');
    expect(menuTitles(orphanMenu)).not.toContain('Open backlink note');

    const linkedMenu = Menu.create2__();
    plugin.app.workspace.trigger('file-menu', linkedMenu.asOriginalType__(), linked, 'file-explorer');
    const item = linkedMenu.menuItems__.find((menuItem) => menuItem.title__ === 'Open backlink note');
    expect(item).toBeDefined();
    item?.onClick__?.(new MouseEvent('click'));
    await waitForAllAsyncOperations();
    expect(openSpy).toHaveBeenCalledWith(linked);
    plugin.unload();
  });

  it('adds the editor-menu entry only for a note some note links to', async () => {
    const openSpy = vi.spyOn(BacklinkNoteOpener.prototype, 'open').mockResolvedValue(undefined);
    const { linked, orphan, plugin } = await loadPlugin();
    const editor = strictProxy<Editor>({});

    const noFileMenu = Menu.create2__();
    plugin.app.workspace.trigger('editor-menu', noFileMenu.asOriginalType__(), editor, strictProxy<MarkdownFileInfo>({ file: null }));
    expect(menuTitles(noFileMenu)).not.toContain('Open backlink note');

    const orphanMenu = Menu.create2__();
    plugin.app.workspace.trigger('editor-menu', orphanMenu.asOriginalType__(), editor, strictProxy<MarkdownFileInfo>({ file: orphan }));
    expect(menuTitles(orphanMenu)).not.toContain('Open backlink note');

    const linkedMenu = Menu.create2__();
    plugin.app.workspace.trigger('editor-menu', linkedMenu.asOriginalType__(), editor, strictProxy<MarkdownFileInfo>({ file: linked }));
    const item = linkedMenu.menuItems__.find((menuItem) => menuItem.title__ === 'Open backlink note');
    expect(item).toBeDefined();
    item?.onClick__?.(new MouseEvent('click'));
    await waitForAllAsyncOperations();
    expect(openSpy).toHaveBeenCalledWith(linked);
    plugin.unload();
  });

  it('keeps the entry at the top level of both menus by default', async () => {
    const { linked, plugin } = await loadPlugin();
    for (const { menu, setSectionSubmenuSpy } of openMenus(plugin, linked)) {
      expect(menuTitles(menu)).toContain('Open backlink note');
      expect(setSectionSubmenuSpy).not.toHaveBeenCalled();
    }
    plugin.unload();
  });

  it('groups the entry under the plugin name in both menus when the submenu switch is on', async () => {
    const { linked, plugin } = await loadPlugin({ __obsidianLib: { commandSwitches: { shouldAddCommandsToSubmenu: true } } });
    for (const { setSectionSubmenuSpy } of openMenus(plugin, linked)) {
      expect(setSectionSubmenuSpy).toHaveBeenCalledWith('Test Plugin', { icon: '', title: 'Test Plugin' });
    }
    plugin.unload();
  });

  it('keeps the command but drops the entry from both menus when its switch is off', async () => {
    const { linked, plugin } = await loadPlugin({ __obsidianLib: { commandSwitches: { hiddenCommandIds: ['open-backlink-note'] } } });
    for (const { menu } of openMenus(plugin, linked)) {
      expect(menuTitles(menu)).not.toContain('Open backlink note');
    }
    expect(PluginHost.fromOriginalType2__(plugin).commands__.has('open-backlink-note')).toBe(true);
    plugin.unload();
  });
});

function openMenu(open: (menu: Menu) => void): OpenedMenu {
  const menu = Menu.create2__();
  const setSectionSubmenuSpy = vi.spyOn(menu, 'setSectionSubmenu');
  open(menu);
  return { menu, setSectionSubmenuSpy };
}

function openMenus(plugin: Plugin, file: TFile): OpenedMenu[] {
  return [
    openMenu((menu) => {
      plugin.app.workspace.trigger('file-menu', menu.asOriginalType__(), file, 'file-explorer');
    }),
    openMenu((menu) => {
      plugin.app.workspace.trigger('editor-menu', menu.asOriginalType__(), strictProxy<Editor>({}), strictProxy<MarkdownFileInfo>({ file }));
    })
  ];
}
